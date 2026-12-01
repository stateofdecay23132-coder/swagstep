import { chromium } from "playwright-core";
import fs from "node:fs";
import path from "node:path";

const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const queries = process.argv.slice(2);
const OUT = "C:/Users/Danil/Documents/sta_blabla/_tools/unsplash";
fs.mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({
  executablePath: CHROME,
  headless: true,
  args: ["--no-sandbox", "--disable-blink-features=AutomationControlled"],
});

const ctx = await browser.newContext({
  viewport: { width: 1440, height: 1200 },
  userAgent:
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36",
  locale: "en-US",
});

const page = await ctx.newPage();
const collected = [];

for (const q of queries) {
  const url = `https://unsplash.com/s/photos/${encodeURIComponent(q)}?orientation=squarish`;
  console.log("open", url);
  try {
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 45000 });
    await page.waitForTimeout(3500);
    for (let i = 0; i < 4; i++) {
      await page.mouse.wheel(0, 1600);
      await page.waitForTimeout(1200);
    }
    const items = await page.$$eval("figure img, a[href*='/photos/'] img", (imgs) =>
      imgs
        .map((img) => ({
          src: img.currentSrc || img.src,
          alt: img.alt || "",
          w: img.naturalWidth,
        }))
        .filter((i) => i.src && i.src.includes("images.unsplash.com/photo-")),
    );
    console.log(q, "found", items.length);
    for (const it of items) {
      const id = it.src.match(/photo-[0-9a-z-]+/)?.[0];
      if (!id) continue;
      collected.push({ query: q, id, alt: it.alt, base: `https://images.unsplash.com/${id}` });
    }
  } catch (e) {
    console.log(q, "ERR", e.message.slice(0, 160));
  }
}

const uniq = new Map();
for (const c of collected) if (!uniq.has(c.id)) uniq.set(c.id, c);
console.log("unique", uniq.size);
fs.writeFileSync(path.join(OUT, "list.json"), JSON.stringify([...uniq.values()], null, 1));

for (const c of uniq.values()) {
  const dest = path.join(OUT, `${c.id}.jpg`);
  if (fs.existsSync(dest)) continue;
  const img = await ctx.newPage();
  try {
    const resp = await img.goto(`${c.base}?w=1400&q=80&fm=jpg&fit=max`, { timeout: 30000 });
    if (!resp || !resp.ok()) {
      console.log("dl fail", c.id, resp && resp.status());
      await img.close();
      continue;
    }
    const buf = await resp.body();
    fs.writeFileSync(dest, buf);
    console.log("saved", c.id, buf.length);
  } catch (e) {
    console.log("dl err", c.id, e.message.slice(0, 80));
  }
  await img.close();
}

await browser.close();
