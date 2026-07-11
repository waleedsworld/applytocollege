import { test, expect } from '@playwright/test';

// Every shipped page must load with a 200 and render its branded title.
const PAGES = [
  { path: '/index.html', title: /ApplyToCollege/i },
  { path: '/about.html', title: /About/i },
  { path: '/service.html', title: /Services/i },
  { path: '/pricing.html', title: /Pricing/i },
  { path: '/blog.html', title: /Blog/i },
  { path: '/single.html', title: /Article/i },
  { path: '/contact.html', title: /Contact/i },
];

for (const { path, title } of PAGES) {
  test(`page loads: ${path}`, async ({ page }) => {
    const resp = await page.goto(path, { waitUntil: 'domcontentloaded' });
    expect(resp?.ok(), `${path} did not return 2xx`).toBeTruthy();
    await expect(page).toHaveTitle(title);
    // The shared navbar brand should be present on every page.
    await expect(page.locator('.navbar')).toBeVisible();
  });
}

test('root path serves the home page', async ({ page }) => {
  const resp = await page.goto('/', { waitUntil: 'domcontentloaded' });
  expect(resp?.ok()).toBeTruthy();
  await expect(page).toHaveTitle(/ApplyToCollege/i);
});
