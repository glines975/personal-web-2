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
await page.waitForSelector(".ai-works-page.is-folder-open", { timeout: 5000 });
await page.waitForTimeout(3500);

await page.locator('.ai-works-tab-hit[aria-label="Page II"]').click({ force: true });
await page.waitForTimeout(500);

const info = await page.evaluate(() => {
  const body = document.querySelector(".ai-sheet-body");
  const article = document.querySelector(".ai-sheet-article");
  const inner = document.querySelector(".ai-works-sheet-inner");
  const sheet = document.querySelector(".ai-works-sheet");
  const pageImg =
    document.querySelector(".ai-works-image-page-ii") ||
    document.querySelector(".ai-works-image-page");

  if (!body || !inner || !sheet || !pageImg) return { missing: true };

  const br = body.getBoundingClientRect();
  const ar = article.getBoundingClientRect();
  const ir = inner.getBoundingClientRect();
  const sr = sheet.getBoundingClientRect();
  const pr = pageImg.getBoundingClientRect();
  const cs = getComputedStyle(inner);

  // Beige page right edge ≈ page image right (before roman tabs stick out).
  // Sheet aligns with the page artboard; tabs are baked into the right of that image.
  const bodyRight = br.right;
  const articleRight = ar.right;
  const innerContentRight = ir.right; // after padding box... getBoundingClientRect is border box
  // inner padding-right forms the gap to the sheet/page edge
  const padRightPx = parseFloat(cs.paddingRight);
  const sheetRight = sr.right;
  const pageRight = pr.right;

  return {
    css: {
      sheetInnerPadding: cs.padding,
      sheetInnerPaddingRight: cs.paddingRight,
      articleWidth: getComputedStyle(article).width,
      articleMax: "min(100%, 63cqw)",
    },
    px: {
      bodyToInnerRight: Math.round(ir.right - bodyRight),
      bodyToSheetRight: Math.round(sheetRight - bodyRight),
      bodyToPageImgRight: Math.round(pageRight - bodyRight),
      articleToSheetRight: Math.round(sheetRight - articleRight),
      paddingRightPx: Math.round(padRightPx),
      bodyRight: Math.round(bodyRight),
      sheetRight: Math.round(sheetRight),
      pageRight: Math.round(pageRight),
      articleW: Math.round(ar.width),
      innerW: Math.round(ir.width),
    },
  };
});

console.log(JSON.stringify(info, null, 2));
await browser.close();
