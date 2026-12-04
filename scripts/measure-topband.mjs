import { chromium } from "playwright";
import fs from "fs";

const browser = await chromium.launch({ headless: true });
fs.mkdirSync("scripts/ai-open-check", { recursive: true });

async function run(vw, vh, tag) {
  const page = await browser.newPage({ viewport: { width: vw, height: vh } });
  await page.goto("http://localhost:3000/", { waitUntil: "networkidle" });
  await page.mouse.move(vw / 2, vh / 2);
  await page.mouse.click(vw / 2, vh / 2).catch(() => {});
  await page.waitForTimeout(1500);
  await page.locator('button[aria-label="Featured Works"]').click({ force: true });
  await page.waitForTimeout(700);
  await page.locator('.folder-hit[aria-label="AI Works"]').click({ force: true });
  await page.waitForSelector(".ai-works-page.is-folder-open", { timeout: 6000 });
  await page.waitForTimeout(3000);

  const data = await page.evaluate(() => {
    const q = (s) => document.querySelector(s);
    const sr = q(".ai-works-sheet").getBoundingClientRect();
    const r = (sel) => {
      const el = q(sel);
      if (!el) return null;
      const b = el.getBoundingClientRect();
      return { x: b.left - sr.left, y: b.top - sr.top, w: b.width, h: b.height };
    };
    const frac = (sel) => {
      const b = r(sel);
      if (!b) return null;
      return { fx: +(b.x / sr.width).toFixed(4), fy: +(b.y / sr.height).toFixed(4), fw: +(b.w / sr.width).toFixed(4), fh: +(b.h / sr.height).toFixed(4) };
    };
    return {
      sheet: { w: +sr.width.toFixed(1), h: +sr.height.toFixed(1) },
      abs: { title: r(".ai-sheet-title"), media: r(".ai-sheet-media"), lead: r(".ai-sheet-lead"), body: r(".ai-sheet-body") },
      frac: { title: frac(".ai-sheet-title"), media: frac(".ai-sheet-media"), lead: frac(".ai-sheet-lead"), body: frac(".ai-sheet-body") },
    };
  });

  const box = await page.locator(".ai-works-sheet").first().boundingBox();
  if (box) await page.screenshot({ path: `scripts/ai-open-check/${tag}.png`, clip: { x: box.x, y: box.y, width: box.width, height: Math.min(box.height, vh) } });
  await page.close();
  return { vw, vh, ...data };
}

const a = await run(1440, 900, "vp-1440");
const b = await run(1180, 742, "vp-1180");
console.log(JSON.stringify({ a, b }, null, 2));
console.log("invariance (fraction diff <=0.002 expected):", JSON.stringify({
  title: Math.max(Math.abs(a.frac.title.fx - b.frac.title.fx), Math.abs(a.frac.title.fy - b.frac.title.fy)),
  media: Math.max(Math.abs(a.frac.media.fx - b.frac.media.fx), Math.abs(a.frac.media.fy - b.frac.media.fy), Math.abs(a.frac.media.fw - b.frac.media.fw)),
}, null, 2));
await browser.close();
