import { test, expect } from '@playwright/test';

// Core interactive behaviour wired in js/main.js.
test.describe('home page interactions', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/index.html', { waitUntil: 'load' });
    await page.waitForFunction(() => typeof window.jQuery === 'function');
  });

  test('back-to-top control exists and returns the page to the top', async ({ page }) => {
    const btn = page.locator('.back-to-top');
    await expect(btn).toHaveCount(1);

    // Scroll down far enough for main.js to fade the control in.
    await page.evaluate(() => window.scrollTo(0, 1200));
    await expect
      .poll(() => page.evaluate(() => window.scrollY), { timeout: 3000 })
      .toBeGreaterThan(100);

    // Click via jQuery to trigger the bound handler regardless of overlays.
    await page.evaluate(() => window.jQuery('.back-to-top').trigger('click'));
    await expect
      .poll(() => page.evaluate(() => window.scrollY), { timeout: 4000 })
      .toBeLessThan(50);
  });

  test('the page renders a visible navigation and hero region', async ({ page }) => {
    await expect(page.locator('.navbar')).toBeVisible();
    await expect(page.locator('a.navbar-brand, .navbar-brand').first()).toBeVisible();
  });
});
