import { chromium } from "playwright";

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

const info = await page.evaluate(async () => {
  const lead = document.querySelector(".ai-sheet-lead");
  const body = document.querySelector(".ai-sheet-body p");
  await document.fonts.ready;
  const leadFont = document.fonts.getRaw?.() || null;
  // FontFaceSet.check and measure
  const probe = (el, ch) => {
    const cs = getComputedStyle(el);
    // Use Canvas to see if fonts match upright metrics
    const c = document.createElement("canvas");
    const ctx = c.getContext("2d");
    ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const w1 = ctx.measureText(ch).width;
    ctx.font = `italic ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const w2 = ctx.measureText(ch).width;
    ctx.font = `normal ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const w3 = ctx.measureText(ch).width;
    return { wComputed: w1, wItalic: w2, wNormal: w3, sameAsNormal: Math.abs(w1 - w3) < 0.01, sameAsItalic: Math.abs(w1 - w2) < 0.01 };
  };
  return {
    leadProbe: probe(lead, "工"),
    bodyProbe: probe(body, "工"),
    leadStyle: getComputedStyle(lead).fontStyle,
    bodyStyle: getComputedStyle(body).fontStyle,
  };
});
console.log(JSON.stringify(info, null, 2));
await browser.close();
