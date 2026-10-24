import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const publicScreenshotsDir = join(root, "public/screenshots");
const repoScreenshotsDir = join(root, "screenshots");

mkdirSync(publicScreenshotsDir, { recursive: true });
mkdirSync(repoScreenshotsDir, { recursive: true });

async function takeScreenshots() {
  console.log("[screenshot] Launching Chromium...");
  const browser = await chromium.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-dev-shm-usage"],
  });

  // 1. Dark Mode Desktop View
  const page = await browser.newPage({ viewport: { width: 1360, height: 850 } });
  await page.goto("http://127.0.0.1:3000/", { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(1500);

  console.log("[screenshot] Capturing Hero Dark Mode...");
  await page.screenshot({ path: join(publicScreenshotsDir, "hero-dark.png") });
  await page.screenshot({ path: join(repoScreenshotsDir, "hero-dark.png") });

  // 2. Light Mode Desktop View
  console.log("[screenshot] Toggling Light Mode...");
  const themeToggle = page.locator('button[aria-label="Switch to light mode"]');
  if (await themeToggle.count() > 0) {
    await themeToggle.first().click();
    await page.waitForTimeout(1000);
  } else {
    await page.evaluate(() => {
      document.documentElement.dataset.theme = "light";
    });
    await page.waitForTimeout(800);
  }

  console.log("[screenshot] Capturing Hero Light Mode...");
  await page.screenshot({ path: join(publicScreenshotsDir, "hero-light.png") });
  await page.screenshot({ path: join(repoScreenshotsDir, "hero-light.png") });

  // Switch back to dark for project deep-dive showcase
  await page.evaluate(() => {
    document.documentElement.dataset.theme = "dark";
  });
  await page.waitForTimeout(600);

  // 3. Projects & Interactive Visualizations Section
  console.log("[screenshot] Capturing Projects Grid...");
  const workSection = page.locator("#work");
  await workSection.scrollIntoViewIfNeeded();
  await page.waitForTimeout(1000);
  await page.screenshot({ path: join(publicScreenshotsDir, "projects-grid.png") });
  await page.screenshot({ path: join(repoScreenshotsDir, "projects-grid.png") });

  // 4. Modal Deep Dive
  console.log("[screenshot] Capturing Project Detail Modal...");
  const viewDetailsBtn = page.locator("button:has-text('View details')").first();
  if (await viewDetailsBtn.count() > 0) {
    await viewDetailsBtn.click();
    await page.waitForTimeout(800);
    await page.screenshot({ path: join(publicScreenshotsDir, "project-modal.png") });
    await page.screenshot({ path: join(repoScreenshotsDir, "project-modal.png") });
    // Close modal
    await page.keyboard.press("Escape");
    await page.waitForTimeout(500);
  }

  // 5. Mobile Viewport (Dark Mode)
  console.log("[screenshot] Capturing Mobile View...");
  const mobilePage = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await mobilePage.goto("http://127.0.0.1:3000/", { waitUntil: "domcontentloaded" });
  await mobilePage.waitForTimeout(1200);
  await mobilePage.screenshot({ path: join(publicScreenshotsDir, "mobile-dark.png") });
  await mobilePage.screenshot({ path: join(repoScreenshotsDir, "mobile-dark.png") });

  await browser.close();
  console.log("[screenshot] All screenshots captured successfully!");
}

takeScreenshots().catch((err) => {
  console.error("[screenshot] Error:", err);
  process.exit(1);
});
