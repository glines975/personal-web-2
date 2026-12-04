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
fs.mkdirSync("scripts/ai-open-check", { recursive: true });
await page.screenshot({ path: "scripts/ai-open-check/tabs-check.png", fullPage: false });
const box = await page.evaluate(() => {
  const stage = document.querySelector(".ai-works-stage");
  const pageImg = document.querySelector(".ai-works-image-page");
  const sr = stage.getBoundingClientRect();
  const pr = pageImg.getBoundingClientRect();
  return {
    stage: { w: sr.width, h: sr.height, right: sr.right },
    page: { left: pr.left, right: pr.right, w: pr.width },
    pagePastStage: pr.right - sr.right,
    overflow: getComputedStyle(stage).overflow,
  };
});
console.log(JSON.stringify(box, null, 2));
await browser.close();
