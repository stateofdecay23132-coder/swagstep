import { chromium } from "playwright-core";

const browser = await chromium.launch({
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
  args: ["--no-sandbox"],
});
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto("http://127.0.0.1:4173/shop", { waitUntil: "networkidle" });
await page.waitForTimeout(500);

const boxes = await page.$$eval(".card-img", (nodes) =>
  nodes.slice(0, 6).map((n) => {
    const cs = getComputedStyle(n);
    const r = n.getBoundingClientRect();
    return { h: Math.round(r.height), w: Math.round(r.width), ratio: cs.aspectRatio, pos: cs.position };
  }),
);
console.log("card-img boxes", JSON.stringify(boxes));

const art = await page.$$eval("article", (nodes) =>
  nodes.slice(0, 4).map((n) => ({ h: Math.round(n.getBoundingClientRect().height) })),
);
console.log("articles", JSON.stringify(art));

await page.goto("http://127.0.0.1:4173/", { waitUntil: "networkidle" });
const editorial = await page.$$eval("img", (nodes) =>
  nodes
    .filter((n) => n.src.includes("editorial"))
    .map((n) => {
      const r = n.getBoundingClientRect();
      return { src: n.src.split("/").pop(), w: Math.round(r.width), h: Math.round(r.height), complete: n.complete, nat: n.naturalWidth };
    }),
);
console.log("editorial", JSON.stringify(editorial));

await browser.close();
