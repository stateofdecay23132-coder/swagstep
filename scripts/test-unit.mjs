import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

import orderHandler from "../api/order.js";
import contactHandler from "../api/contact.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

function createMockRes() {
  const res = {
    statusCode: 200,
    headers: {},
    body: null,
    setHeader(k, v) {
      this.headers[k] = v;
    },
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(data) {
      this.body = data;
      return this;
    },
  };
  return res;
}

function collectKeyShape(obj, prefix = "") {
  const keys = [];
  for (const key of Object.keys(obj)) {
    const full = prefix ? `${prefix}.${key}` : key;
    const val = obj[key];
    if (Array.isArray(val)) {
      keys.push(`${full}[array:${val.length}]`);
      val.forEach((item, idx) => {
        if (item && typeof item === "object") {
          keys.push(...collectKeyShape(item, `${full}[${idx}]`));
        }
      });
    } else if (val && typeof val === "object") {
      keys.push(...collectKeyShape(val, full));
    } else {
      keys.push(`${full}:${typeof val}`);
    }
  }
  return keys.sort();
}

test("3D GLB model asset exists and has valid glTF binary header", () => {
  const glbPath = path.join(ROOT, "public", "models", "sneaker_shoe.glb");
  assert.ok(fs.existsSync(glbPath), "public/models/sneaker_shoe.glb must exist");
  const fd = fs.openSync(glbPath, "r");
  const buf = Buffer.alloc(4);
  fs.readSync(fd, buf, 0, 4, 0);
  fs.closeSync(fd);
  assert.equal(buf.toString("ascii"), "glTF", "sneaker_shoe.glb must start with glTF magic bytes");
  const size = fs.statSync(glbPath).size;
  assert.ok(size > 100_000, `sneaker_shoe.glb size looks too small: ${size}`);
});

test("All product images referenced in src/data/products.ts exist in public/img/", () => {
  const src = fs.readFileSync(path.join(ROOT, "src", "data", "products.ts"), "utf8");
  const matches = [...src.matchAll(/["'](\/img\/[^"']+)["']/g)].map((m) => m[1]);
  assert.ok(matches.length >= 24, `Expected >= 24 product image references, found ${matches.length}`);
  for (const rel of new Set(matches)) {
    const abs = path.join(ROOT, "public", rel.replace(/^\//, ""));
    assert.ok(fs.existsSync(abs), `Missing product image asset: ${rel}`);
  }
});

test("EN and RU i18n dictionaries in src/i18n/messages.ts have identical key structure", async () => {
  const tsSource = fs.readFileSync(path.join(ROOT, "src", "i18n", "messages.ts"), "utf8");
  const jsResult = ts.transpileModule(tsSource, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  });
  const encoded = Buffer.from(jsResult.outputText, "utf8").toString("base64");
  const mod = await import(`data:text/javascript;base64,${encoded}`);
  assert.ok(mod.en && mod.ru, "Both en and ru exports must exist");

  const enKeys = collectKeyShape(mod.en);
  const ruKeys = collectKeyShape(mod.ru);
  assert.deepEqual(enKeys, ruKeys, "EN and RU dictionaries must have matching nested keys and types");
});

test("POST /api/order validates method, required fields, email, cart lines, and returns 200 on valid order", async () => {
  const prevUrl = process.env.VITE_SUPABASE_URL;
  const prevKey = process.env.VITE_SUPABASE_ANON_KEY;
  const prevResend = process.env.RESEND_API_KEY;
  delete process.env.VITE_SUPABASE_URL;
  delete process.env.SUPABASE_URL;
  delete process.env.VITE_SUPABASE_ANON_KEY;
  delete process.env.SUPABASE_ANON_KEY;
  delete process.env.RESEND_API_KEY;

  try {
    // 1. Wrong HTTP method -> 405
    const res405 = createMockRes();
    await orderHandler({ method: "GET" }, res405);
    assert.equal(res405.statusCode, 405);
    assert.equal(res405.body.ok, false);

    // 2. Missing required fields -> 400
    const res400Missing = createMockRes();
    await orderHandler({ method: "POST", body: { email: "a@b.com" } }, res400Missing);
    assert.equal(res400Missing.statusCode, 400);

    // 3. Invalid email -> 400
    const res400Email = createMockRes();
    await orderHandler(
      {
        method: "POST",
        body: {
          email: "not-an-email",
          firstName: "Alex",
          lastName: "Miller",
          address: "Main St 1",
          city: "Berlin",
          zip: "10115",
          total: 180,
          lines: [{ id: "p01::9::Red", productId: "p01", size: 9, color: "Red", qty: 1 }],
        },
      },
      res400Email,
    );
    assert.equal(res400Email.statusCode, 400);

    // 4. Empty cart -> 400
    const res400Cart = createMockRes();
    await orderHandler(
      {
        method: "POST",
        body: {
          email: "alex@example.com",
          firstName: "Alex",
          lastName: "Miller",
          address: "Main St 1",
          city: "Berlin",
          zip: "10115",
          total: 180,
          lines: [],
        },
      },
      res400Cart,
    );
    assert.equal(res400Cart.statusCode, 400);

    // 5. Valid payload -> 200
    const res200 = createMockRes();
    await orderHandler(
      {
        method: "POST",
        body: {
          id: "SW-TEST123",
          email: "alex@example.com",
          firstName: "Alex",
          lastName: "Miller",
          address: "Main St 1",
          city: "Berlin",
          zip: "10115",
          country: "Germany",
          shipping: "standard",
          total: 180,
          lines: [{ id: "p01::9::Red", productId: "p01", size: 9, color: "Red", qty: 1 }],
        },
      },
      res200,
    );
    assert.equal(res200.statusCode, 200);
    assert.equal(res200.body.ok, true);
    assert.equal(res200.body.id, "SW-TEST123");
  } finally {
    if (prevUrl !== undefined) process.env.VITE_SUPABASE_URL = prevUrl;
    if (prevKey !== undefined) process.env.VITE_SUPABASE_ANON_KEY = prevKey;
    if (prevResend !== undefined) process.env.RESEND_API_KEY = prevResend;
  }
});

test("POST /api/contact validates method, required fields, email, and returns 200 on valid inquiry", async () => {
  const prevResend = process.env.RESEND_API_KEY;
  delete process.env.RESEND_API_KEY;

  try {
    const res405 = createMockRes();
    await contactHandler({ method: "GET" }, res405);
    assert.equal(res405.statusCode, 405);

    const res400Empty = createMockRes();
    await contactHandler({ method: "POST", body: { name: "Danil", email: "d@example.com", message: "" } }, res400Empty);
    assert.equal(res400Empty.statusCode, 400);

    const res400Email = createMockRes();
    await contactHandler({ method: "POST", body: { name: "Danil", email: "bad", message: "Hi" } }, res400Email);
    assert.equal(res400Email.statusCode, 400);

    const res200 = createMockRes();
    await contactHandler(
      { method: "POST", body: { name: "Danil", email: "danil@example.com", subject: "sizing", message: "Need US 9 advice" } },
      res200,
    );
    assert.equal(res200.statusCode, 200);
    assert.equal(res200.body.ok, true);
    assert.match(res200.body.id, /^MSG-/);
  } finally {
    if (prevResend !== undefined) process.env.RESEND_API_KEY = prevResend;
  }
});
