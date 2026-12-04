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

const info = await page.evaluate(() => {
  const body = document.querySelector(".ai-sheet-article.is-tab-one .ai-sheet-body");
  const article = document.querySelector(".ai-sheet-article.is-tab-one");
  const sheet = document.querySelector(".ai-works-sheet");
  const pageImg = document.querySelector(".ai-works-image-page");
  const tabIV = document.querySelector('.ai-works-tab-hit[aria-label="Page IV"]');

  if (!body || !article || !sheet || !pageImg) return { missing: true };

  const br = body.getBoundingClientRect();
  const ar = article.getBoundingClientRect();
  const sr = sheet.getBoundingClientRect();
  const pr = pageImg.getBoundingClientRect();
  const tr = tabIV ? tabIV.getBoundingClientRect() : null;

  return {
    px: {
      bodyToTabLeft: tr ? Math.round(tr.left - br.right) : null,
      bodyToSheetRight: Math.round(sr.right - br.right),
      bodyToPageImgRight: Math.round(pr.right - br.right),
      articleToTabLeft: tr ? Math.round(tr.left - ar.right) : null,
      bodyRight: Math.round(br.right),
      tabLeft: tr ? Math.round(tr.left) : null,
      sheetRight: Math.round(sr.right),
      pageRight: Math.round(pr.right),
    },
  };
});

console.log(JSON.stringify(info, null, 2));
await browser.close();
