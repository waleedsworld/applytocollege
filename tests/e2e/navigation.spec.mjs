import { test, expect } from '@playwright/test';

// Core flow: a visitor navigates the site through the top navbar.
test('navbar links move the visitor between core pages', async ({ page }) => {
  await page.goto('/index.html', { waitUntil: 'domcontentloaded' });

  const hops = [
    { text: 'About', expectUrl: /about\.html$/, title: /About/i },
    { text: 'Services', expectUrl: /service\.html$/, title: /Services/i },
    { text: 'Pricing', expectUrl: /pricing\.html$/, title: /Pricing/i },
    { text: 'Contact', expectUrl: /contact\.html$/, title: /Contact/i },
  ];

  for (const hop of hops) {
    await page.goto('/index.html', { waitUntil: 'domcontentloaded' });
    await page.locator('.navbar-nav >> text=' + hop.text).first().click();
    await expect(page).toHaveURL(hop.expectUrl);
    await expect(page).toHaveTitle(hop.title);
  }
});

test('the Home / brand link returns to the home page', async ({ page }) => {
  await page.goto('/contact.html', { waitUntil: 'domcontentloaded' });
  await page.locator('.navbar-nav >> text=Home').first().click();
  await expect(page).toHaveURL(/index\.html$/);
  await expect(page).toHaveTitle(/ApplyToCollege/i);
});
