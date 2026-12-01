import { chromium } from "playwright-core";
import fs from "node:fs";

const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const BASE = process.argv[2] || "http://127.0.0.1:4173";
const OUT = "C:/Users/Danil/Documents/sta_blabla/shots";
fs.mkdirSync(OUT, { recursive: true });

const routes = [
  ["home", "/"],
  ["shop", "/shop"],
  ["product", "/product/flight-high"],
  ["cart", "/cart"],
  ["wishlist", "/wishlist"],
  ["about", "/about"],
  ["contact", "/contact"],
  ["shipping", "/shipping"],
  ["returns", "/returns"],
  ["faq", "/faq"],
  ["sizeguide", "/size-guide"],
  ["terms", "/terms"],
  ["checkout", "/checkout"],
  ["notfound", "/nope"],
];

const browser = await chromium.launch({ executablePath: CHROME, headless: true, args: ["--no-sandbox"] });
const errors = [];

async function session(width, height, tag) {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(`[${tag}] ${msg.text().slice(0, 200)}`);
  });
  page.on("pageerror", (err) => errors.push(`[${tag}] PAGEERROR ${err.message.slice(0, 200)}`));

  for (const [name, path] of routes) {
    await page.goto(BASE + path, { waitUntil: "networkidle", timeout: 30000 });
    await page.addStyleTag({ content: ".reveal{opacity:1!important;transform:none!important}" });
    // Scroll through the page so lazy-loaded images are fetched before the shot.
    await page.evaluate(async () => {
      const step = window.innerHeight * 0.8;
      for (let y = 0; y < document.body.scrollHeight; y += step) {
        window.scrollTo(0, y);
        await new Promise((resolve) => setTimeout(resolve, 90));
      }
      window.scrollTo(0, 0);
    });
    await page.waitForTimeout(900);
    await page.screenshot({ path: `${OUT}/${tag}-${name}.png`, fullPage: true });
    console.log("shot", tag, name, path);
  }

  // cart + drawer interaction on desktop
  if (tag === "desktop") {
    await page.goto(BASE + "/product/flight-high", { waitUntil: "networkidle" });
    await page.getByRole("button", { name: /^9$/ }).first().click();
    await page.getByRole("button", { name: /Add to cart —/ }).first().click();
    await page.waitForTimeout(900);
    await page.screenshot({ path: `${OUT}/desktop-cartdrawer.png` });
    console.log("shot desktop cartdrawer");
  }

  await ctx.close();
}

await session(1440, 900, "desktop");
await session(390, 844, "mobile");

fs.writeFileSync(`${OUT}/console-errors.txt`, errors.join("\n") || "none", "utf8");
console.log("errors:", errors.length);
await browser.close();
