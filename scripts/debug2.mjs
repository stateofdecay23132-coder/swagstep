import { chromium } from "playwright-core";

const browser = await chromium.launch({
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
  args: ["--no-sandbox"],
});
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const failures = [];
page.on("requestfailed", (req) => failures.push(`${req.url()} :: ${req.failure()?.errorText}`));
await page.goto("http://127.0.0.1:4173/", { waitUntil: "networkidle" });

const img = page.locator('img[src="/img/editorial-wall.jpg"]');
await img.scrollIntoViewIfNeeded();
await page.waitForTimeout(2500);
const info = await img.evaluate((node) => {
  const el = node;
  const r = el.getBoundingClientRect();
  return {
    complete: el.complete,
    nat: el.naturalWidth,
    w: Math.round(r.width),
    h: Math.round(r.height),
    display: getComputedStyle(el).display,
    opacity: getComputedStyle(el).opacity,
    visibility: getComputedStyle(el).visibility,
    filter: getComputedStyle(el).filter,
  };
});
console.log("img", JSON.stringify(info));
console.log("failed", failures.slice(0, 5));
await page.screenshot({ path: "C:/Users/Danil/Documents/sta_blabla/shots/editorial-check.png" });
await browser.close();
