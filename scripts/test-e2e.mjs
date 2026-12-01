import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const PORT = 4179;
const BASE = process.argv[2] || `http://127.0.0.1:${PORT}`;

async function waitForServer(url, timeoutMs = 20000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 400));
  }
  throw new Error(`Timed out waiting for preview server at ${url}`);
}

let serverProc = null;
if (!process.argv[2]) {
  serverProc = spawn("npx.cmd", ["vite", "preview", "--host", "127.0.0.1", "--port", String(PORT)], {
    cwd: ROOT,
    stdio: "ignore",
    shell: true,
  });
}

let browser;
try {
  await waitForServer(BASE);
  console.log(`E2E: Connected to ${BASE}`);

  browser = await chromium.launch({
    executablePath: CHROME,
    headless: true,
    args: ["--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader"],
  });

  const errors = [];
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();

  // Intercept Supabase & /api/order /api/contact so E2E tests never write fake rows into production DB
  let interceptedOrderPayload = null;
  let interceptedContactPayload = null;
  await page.route("**/*.supabase.co/**", async (route) => {
    await route.fulfill({
      status: 201,
      contentType: "application/json",
      body: JSON.stringify({ id: 9999 }),
    });
  });
  await page.route("**/api/order", async (route) => {
    interceptedOrderPayload = route.request().postDataJSON();
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ ok: true, id: interceptedOrderPayload?.id || "SW-E2E", savedToDb: true }),
    });
  });
  await page.route("**/api/contact", async (route) => {
    interceptedContactPayload = route.request().postDataJSON();
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ ok: true, id: "MSG-E2E" }),
    });
  });

  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(`CONSOLE ERROR: ${msg.text()}`);
  });
  page.on("pageerror", (err) => {
    errors.push(`PAGE ERROR: ${err.message}`);
  });

  // 1. Footer routes & Home rendering
  console.log("1/7 Checking Home, rolling countdown & footer links...");
  await page.goto(BASE + "/", { waitUntil: "networkidle" });
  const footerHrefs = await page.locator("footer a[href^='/']").evaluateAll((els) =>
    els.map((e) => e.getAttribute("href")),
  );
  for (const expected of ["/contact", "/shipping", "/returns", "/size-guide", "/faq", "/terms"]) {
    assert.ok(footerHrefs.includes(expected), `Footer missing link to ${expected}`);
  }

  // Verify drop countdown isn't 00:00:00:00
  const homeText = await page.locator("main").innerText();
  assert.ok(!/00\s+days\s+00\s+hrs\s+00\s+min\s+00\s+sec/i.test(homeText), "Drop countdown should not be expired");

  // 2. Bilingual EN -> RU switch + persistence across reload (Home marquee & About stats)
  console.log("2/7 Checking EN/RU translation & persistence...");
  await page.getByRole("button", { name: "Language" }).click();
  await page.waitForTimeout(200);
  const ruMarqueeVisible = await page.getByText("Дроп 04 — уже в продаже").first().isVisible();
  assert.ok(ruMarqueeVisible, "Russian marquee text must be visible after switching to RU");
  await page.reload({ waitUntil: "networkidle" });
  assert.ok(
    await page.getByText("Дроп 04 — уже в продаже").first().isVisible(),
    "RU language preference must persist after reload",
  );
  await page.goto(BASE + "/about", { waitUntil: "networkidle" });
  const aboutText = await page.locator("main").innerText();
  assert.ok(aboutText.includes("Ремонтов") || aboutText.includes("РЕМОНТОВ"), "About stats must be localized in RU");
  // Switch back to EN for remaining tests
  await page.getByRole("button", { name: "Язык" }).click();
  await page.waitForTimeout(150);

  // 3. Catalog URL filter & reload persistence
  console.log("3/7 Checking /shop URL filter persistence...");
  await page.goto(BASE + "/shop", { waitUntil: "networkidle" });
  await page.locator("button", { hasText: "Running" }).first().click();
  await page.waitForURL(/category=run/);
  await page.reload({ waitUntil: "networkidle" });
  assert.match(page.url(), /category=run/, "Shop category filter must persist in URL on reload");

  // 4. Product 3D Viewer & Add to cart
  console.log("4/7 Checking Product 3D Viewer & Cart flow...");
  await page.goto(BASE + "/product/flight-high", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: /3D Model/i }).first().click();
  const canvas = page.locator("canvas").first();
  await canvas.waitFor({ state: "visible", timeout: 10000 });
  const box = await canvas.boundingBox();
  assert.ok(box && box.width > 100 && box.height > 100, "3D WebGL canvas must render at interactive size");

  // Click camera preset to make sure presets are interactive
  await page.getByRole("button", { name: "Profile" }).click();
  await page.getByRole("button", { name: "Sole" }).click();

  // Select size 9 & add to cart
  await page.getByRole("button", { name: /^9$/ }).first().click();
  await page.getByRole("button", { name: /Add to cart —/i }).first().click();
  await page.waitForTimeout(300);

  // Navigate to Cart and verify reload persistence + promo SWAG10
  await page.goto(BASE + "/cart", { waitUntil: "networkidle" });
  await page.reload({ waitUntil: "networkidle" });
  assert.ok(await page.getByText("Flight High").first().isVisible(), "Cart item must persist across reload");

  await page.locator("#promo").fill("SWAG10");
  await page.getByRole("button", { name: "Apply" }).click();
  await page.waitForTimeout(200);
  assert.ok(await page.getByText(/SWAG10/i).first().isVisible(), "Promo SWAG10 confirmation should appear");

  // 5. Checkout validation & order submission
  console.log("5/7 Checking Checkout validation & submission...");
  await page.goto(BASE + "/checkout", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: /Place order/i }).click();
  assert.ok(await page.getByText(/valid email/i).isVisible(), "Empty checkout submit must be blocked with email error");

  await page.locator("#email").fill("buyer@swagstep.test");
  await page.locator("#firstName").fill("Danil");
  await page.locator("#lastName").fill("Test");
  await page.locator("#address").fill("Tverskaya 10");
  await page.locator("#city").fill("Moscow");
  await page.locator("#zip").fill("125009");
  await page.locator("#card").fill("4242424242424242");
  await page.locator("#expiry").fill("12/29");
  await page.locator("#cvc").fill("123");
  await page.getByRole("button", { name: /Place order/i }).click();

  await page.waitForURL(/\/order\/SW-/, { timeout: 10000 });
  assert.ok(interceptedOrderPayload, "Order submission must call /api/order");
  assert.equal(interceptedOrderPayload.email, "buyer@swagstep.test");
  await page.getByText(/SW-/).first().waitFor({ state: "visible", timeout: 5000 });

  // 6. All footer pages + /contact form submission
  console.log("6/7 Checking all footer support pages & /contact submission...");
  for (const route of ["/shipping", "/returns", "/size-guide", "/faq", "/terms"]) {
    await page.goto(BASE + route, { waitUntil: "networkidle" });
    const h1Text = await page.locator("h1").first().innerText();
    assert.ok(h1Text.trim().length > 2, `Route ${route} must render a non-empty H1`);
  }

  await page.goto(BASE + "/contact", { waitUntil: "networkidle" });
  await page.locator("input[type='text']").fill("Danil");
  await page.locator("input[type='email']").fill("danil@swagstep.test");
  await page.locator("textarea").fill("Question about sizing for Flight High");
  await page.getByRole("button", { name: /Send message/i }).click();
  await page.getByText(/Thank you!/i).waitFor({ state: "visible", timeout: 5000 });
  assert.ok(interceptedContactPayload, "Contact form must post to /api/contact");

  // 7. Mobile responsiveness check (390x844, zero horizontal overflow)
  console.log("7/7 Checking mobile 390px layout across key routes...");
  await page.setViewportSize({ width: 390, height: 844 });
  for (const route of ["/", "/shop", "/product/flight-high", "/contact", "/size-guide", "/checkout"]) {
    await page.goto(BASE + route, { waitUntil: "networkidle" });
    const overflow = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    assert.ok(
      overflow.scrollWidth <= overflow.innerWidth + 1,
      `Horizontal overflow on mobile ${route}: scrollWidth=${overflow.scrollWidth} > innerWidth=${overflow.innerWidth}`,
    );
  }

  assert.equal(errors.length, 0, `Expected 0 browser console/page errors, got:\n${errors.join("\n")}`);
  console.log("ALL E2E ACCEPTANCE CHECKS PASSED (0 errors)!");
} finally {
  if (browser) await browser.close();
  if (serverProc) {
    try {
      spawn("taskkill", ["/pid", String(serverProc.pid), "/f", "/t"], { stdio: "ignore", shell: true });
    } catch {
      serverProc.kill();
    }
  }
}
