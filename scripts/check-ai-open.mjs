import { chromium } from "playwright";
import fs from "fs";

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto("http://localhost:3000/", { waitUntil: "domcontentloaded", timeout: 60000 });
const skip = page.locator("button").filter({ hasText: /skip|跳过/i }).first();
if (await skip.count()) await skip.click({ timeout: 1500 }).catch(() => {});
await page.waitForTimeout(300);
if (await page.locator(".sealed-scroll").count()) {
  await page.locator(".sealed-scroll").first().click({ force: true }).catch(() => {});
  await page.waitForTimeout(1500);
}
if (await page.locator(".portal").count()) {
  await page.mouse.click(720, 450).catch(() => {});
  await page.waitForTimeout(2000);
}
await page.locator('button[aria-label="Featured Works"]').click({ force: true });
await page.waitForTimeout(800);
await page.locator('.folder-hit[aria-label="AI Works"]').click({ force: true });
await page.waitForSelector(".ai-works-page");
await page.waitForSelector(".ai-works-image-closed");
// Let React's auto-open fire, then reset for a clean measured run
await page.waitForFunction(() => document.querySelector(".ai-works-stage.is-open"), { timeout: 5000 });
await page.waitForTimeout(4000);

const out = "scripts/ai-open-check";
fs.mkdirSync(out, { recursive: true });

await page.evaluate(() => {
  const stage = document.querySelector(".ai-works-stage");
  const pageImg = document.querySelector(".ai-works-image-page");
  const root = document.querySelector(".ai-works-page");
  root?.classList.remove("is-folder-open");
  stage?.classList.remove("is-open");
  if (pageImg) {
    pageImg.style.transition = "none";
    pageImg.style.transform = "translateX(-86%)";
  }
});
await page.waitForTimeout(50);
await page.evaluate(() => {
  const pageImg = document.querySelector(".ai-works-image-page");
  if (pageImg) {
    void pageImg.offsetWidth;
    pageImg.style.transition = "";
    pageImg.style.transform = "";
  }
});
await page.waitForTimeout(50);

const closedInfo = await page.evaluate(() => {
  const closed = document.querySelector(".ai-works-image-closed");
  const pageImg = document.querySelector(".ai-works-image-page");
  return {
    closedOpacity: closed ? getComputedStyle(closed).opacity : null,
    pageTransform: pageImg ? getComputedStyle(pageImg).transform : null,
    pageTransition: pageImg ? getComputedStyle(pageImg).transition : null,
  };
});
await page.screenshot({ path: `${out}/open-before.png`, fullPage: false });
console.log(JSON.stringify({ ms: "closed", info: closedInfo }));

await page.evaluate(() => {
  document.querySelector(".ai-works-page")?.classList.add("is-folder-open");
  document.querySelector(".ai-works-stage")?.classList.add("is-open");
});
const tOpen = performance.now();
// force sync sample ASAP
const first = await page.evaluate(() => {
  const closed = document.querySelector(".ai-works-image-closed");
  const pageImg = document.querySelector(".ai-works-image-page");
  const m = pageImg ? getComputedStyle(pageImg).transform : null;
  let tx = null;
  if (m && m.startsWith("matrix(")) tx = Number(m.slice(7, -1).split(",")[4]);
  return {
    closedOpacity: closed ? getComputedStyle(closed).opacity : null,
    tx,
    transition: pageImg ? getComputedStyle(pageImg).transitionDuration : null,
  };
});
console.log(JSON.stringify({ ms: 0, elapsed: 0, info: first }));

for (const ms of [200, 600, 1200, 1800, 2400, 3000, 3600, 4000]) {
  const wait = ms - (performance.now() - tOpen);
  if (wait > 0) await page.waitForTimeout(wait);
  await page.screenshot({ path: `${out}/open-${ms}.png`, fullPage: false });
  const info = await page.evaluate(() => {
    const closed = document.querySelector(".ai-works-image-closed");
    const pageImg = document.querySelector(".ai-works-image-page");
    const m = pageImg ? getComputedStyle(pageImg).transform : null;
    let tx = null;
    if (m && m.startsWith("matrix(")) tx = Number(m.slice(7, -1).split(",")[4]);
    return { closedOpacity: closed ? getComputedStyle(closed).opacity : null, tx };
  });
  console.log(JSON.stringify({ ms, elapsed: Math.round(performance.now() - tOpen), info }));
}
await browser.close();
