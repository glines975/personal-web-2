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

const info = await page.evaluate(() => {
  const lead = document.querySelector(".ai-sheet-lead");
  if (!lead) return { err: "no lead" };
  const cs = getComputedStyle(lead);
  return {
    text: lead.textContent.slice(0, 50),
    fontStyle: cs.fontStyle,
    fontFamily: cs.fontFamily,
    fontSize: cs.fontSize,
    fontWeight: cs.fontWeight,
    font: cs.font,
    articleClass: lead.closest(".ai-sheet-article")?.className,
  };
});
console.log(JSON.stringify(info, null, 2));
fs.mkdirSync("scripts/ai-open-check", { recursive: true });
await page.locator(".ai-sheet-lead").screenshot({ path: "scripts/ai-open-check/lead-ii.png" });
await browser.close();
