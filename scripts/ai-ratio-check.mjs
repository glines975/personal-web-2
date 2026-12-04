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
await page.waitForTimeout(2800);

fs.mkdirSync("scripts/ai-ratio-check", { recursive: true });

const measure = async () => page.evaluate(() => {
  const pick = (sel) => {
    const el = document.querySelector(sel);
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { w: Math.round(r.width), h: Math.round(r.height), left: Math.round(r.left), right: Math.round(r.right), top: Math.round(r.top), bottom: Math.round(r.bottom) };
  };
  return {
    article: pick(".ai-sheet-article"),
    media: pick(".ai-sheet-media"),
    frame: pick(".ai-sheet-media-frame"),
    img: pick(".ai-sheet-media-img"),
    lead: pick(".ai-sheet-lead"),
    body: pick(".ai-sheet-body"),
    sheetInner: pick(".ai-works-sheet-inner"),
  };
});

// Tab I (default)
await page.screenshot({ path: "scripts/ai-ratio-check/tab-I.png" });
const I = await measure();

// Switch to Tab II
await page.locator('.ai-works-tab-hit[aria-label="Page II"]').click({ force: true });
await page.waitForTimeout(600);
await page.screenshot({ path: "scripts/ai-ratio-check/tab-II.png" });
const II = await measure();

console.log("TAB I", JSON.stringify(I, null, 2));
console.log("TAB II", JSON.stringify(II, null, 2));

await browser.close();
