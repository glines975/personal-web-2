import { chromium } from "playwright";
import fs from "fs";

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto("http://localhost:3000/", { waitUntil: "networkidle" });

const skip = page.locator("button").filter({ hasText: /skip|跳过/i }).first();
if (await skip.count()) await skip.click({ timeout: 1500 }).catch(() => {});
await page.waitForTimeout(300);

if (await page.locator(".sealed-scroll").count()) {
  await page.locator(".sealed-scroll").first().click({ force: true }).catch(() => {});
  await page.waitForTimeout(1200);
}
if (await page.locator(".portal").count()) {
  await page.mouse.click(720, 450).catch(() => {});
  await page.waitForTimeout(1800);
}

await page.locator('button[aria-label="Featured Works"]').click({ force: true });
await page.waitForTimeout(800);
await page.locator('.folder-hit[aria-label="AI Works"]').click({ force: true });
await page.waitForSelector(".ai-works-page.is-folder-open", { timeout: 5000 });
await page.waitForTimeout(3500);

await page.waitForSelector(".ai-sheet-media-img", { timeout: 5000 });
await page.waitForFunction(() => {
  const img = document.querySelector(".ai-sheet-media-img");
  return img instanceof HTMLImageElement && img.complete && img.naturalWidth > 0;
});

fs.mkdirSync("scripts/ai-open-check", { recursive: true });
await page.screenshot({ path: "scripts/ai-open-check/tabs-2.1.png", fullPage: false });

const info = await page.evaluate(() => {
  const media = document.querySelector(".ai-sheet-article.is-tab-one .ai-sheet-media");
  const frame = document.querySelector(".ai-sheet-article.is-tab-one .ai-sheet-media-frame");
  const img = document.querySelector(".ai-sheet-media-img");
  if (!media || !frame || !(img instanceof HTMLImageElement)) return { missing: true };

  const mr = media.getBoundingClientRect();
  const fr = frame.getBoundingClientRect();
  const ir = img.getBoundingClientRect();

  return {
    natural: { w: img.naturalWidth, h: img.naturalHeight },
    naturalRatio: +(img.naturalWidth / img.naturalHeight).toFixed(4),
    frame: { w: Math.round(fr.width), h: Math.round(fr.height) },
    frameRatio: +(fr.width / fr.height).toFixed(4),
    imgBox: { w: Math.round(ir.width), h: Math.round(ir.height) },
    mediaBox: { w: Math.round(mr.width), h: Math.round(mr.height) },
    mediaPadding: getComputedStyle(media).padding,
    hasImageClass: media.classList.contains("has-image"),
    src: img.currentSrc || img.src,
  };
});

console.log(JSON.stringify(info, null, 2));
await browser.close();
