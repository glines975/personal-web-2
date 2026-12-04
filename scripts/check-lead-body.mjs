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
await page.waitForSelector(".ai-works-page.is-folder-open", { timeout: 8000 });
await page.waitForTimeout(3500);
await page.locator('.ai-works-tab-hit[aria-label="Page II"]').click({ force: true });
await page.waitForTimeout(600);

fs.mkdirSync("scripts/ai-open-check", { recursive: true });

const clip = await page.evaluate(() => {
  const lead = document.querySelector(".ai-sheet-lead");
  const body = document.querySelector(".ai-sheet-body");
  const a = lead.getBoundingClientRect();
  const b = body.getBoundingClientRect();
  const top = Math.min(a.top, b.top) - 8;
  const bottom = Math.max(a.bottom, b.bottom) + 8;
  const left = Math.min(a.left, b.left) - 8;
  const right = Math.max(a.right, b.right) + 8;
  return {
    x: Math.max(0, left),
    y: Math.max(0, top),
    width: right - left,
    height: bottom - top,
  };
});
await page.screenshot({ path: "scripts/ai-open-check/lead-body-ii.png", clip });

const styles = await page.evaluate(() => {
  const pick = (el) => {
    const cs = getComputedStyle(el);
    return {
      fontStyle: cs.fontStyle,
      fontWeight: cs.fontWeight,
      fontFamily: cs.fontFamily,
      fontSize: cs.fontSize,
      fontSynthesis: cs.fontSynthesis,
      transform: cs.transform,
    };
  };
  return {
    lead: pick(document.querySelector(".ai-sheet-lead")),
    body: pick(document.querySelector(".ai-sheet-body p")),
  };
});
console.log(JSON.stringify(styles, null, 2));
await browser.close();
