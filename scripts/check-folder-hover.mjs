import { chromium } from "playwright";

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto("http://localhost:3000/", { waitUntil: "networkidle" });

// Skip intro if present
const skip = page.locator(".portal-skip, [aria-label*='skip' i], button:has-text('SKIP')").first();
if (await skip.count()) {
  await skip.click({ timeout: 2000 }).catch(() => {});
}
await page.waitForTimeout(800);

// Click Featured Works castle hit
const featured = page.locator('button[aria-label="Featured Works"]');
await featured.waitFor({ timeout: 8000 });
await featured.click({ force: true });
await page.waitForTimeout(600);

const overlayOpen = await page.locator(".portfolio-overlay.is-open").count();
const slots = await page.locator(".folder-slot").count();
const hits = await page.locator(".folder-hit").count();

const leftHit = page.locator('.folder-hit[aria-label="Architectural Works"]');
const box = await leftHit.boundingBox();
await leftHit.hover({ force: true });
await page.waitForTimeout(500);

const hovered = await page.locator(".folder-slot.is-hovered").count();
const fluoroOpacity = await page.locator(".folder-slot.is-hovered .folder-fluoro").evaluate((el) => getComputedStyle(el).opacity).catch(() => "n/a");
const imgTransform = await page.locator(".folder-slot.is-hovered .folder-cover-img").evaluate((el) => getComputedStyle(el).transform).catch(() => "n/a");
const glowOpacity = await page.locator(".folder-slot.is-hovered .folder-cover-glow").evaluate((el) => getComputedStyle(el).opacity).catch(() => "n/a");

await page.screenshot({ path: "scripts/folder-hover-check.png", fullPage: false });

console.log(JSON.stringify({ overlayOpen, slots, hits, box, hovered, fluoroOpacity, glowOpacity, imgTransform }, null, 2));
await browser.close();
