import { test, expect } from '@playwright/test';

// Core flow: the contact form is the site's primary conversion point.
// These tests exercise the client-side validation and AJAX submission wired
// up in mail/contact.js (jQuery + jqBootstrapValidation loaded from CDN).

test.describe('contact form', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/contact.html', { waitUntil: 'load' });
    // contact.js binds validation on jQuery ready; wait for that to be live.
    await page.waitForFunction(
      () => typeof window.jQuery === 'function' && window.jQuery('#contactForm').length > 0,
    );
  });

  test('renders all required fields and the submit button', async ({ page }) => {
    await expect(page.locator('#name')).toBeVisible();
    await expect(page.locator('#email')).toBeVisible();
    await expect(page.locator('#subject')).toBeVisible();
    await expect(page.locator('#message')).toBeVisible();
    await expect(page.locator('#sendMessageButton')).toBeVisible();
  });

  test('blocks submission and shows validation messages when empty', async ({ page }) => {
    await page.locator('#sendMessageButton').click();
    // jqBootstrapValidation surfaces the data-validation-required-message text.
    const errors = page.locator('.help-block.text-danger');
    await expect(errors.first()).toContainText(/please enter/i, { timeout: 5000 });
    // No success banner should appear for an empty form.
    await expect(page.locator('#success .alert-success')).toHaveCount(0);
  });

  test('submits filled fields and reports the AJAX outcome', async ({ page }) => {
    await page.fill('#name', 'Ada Lovelace');
    await page.fill('#email', 'ada@example.com');
    await page.fill('#subject', 'Counselling enquiry');
    await page.fill('#message', 'I would like to book a session.');
    await page.locator('#sendMessageButton').click();
    // The static test server has no PHP backend, so contact.php resolves to a
    // non-2xx response and contact.js renders its error banner. Either the
    // success or the error alert proves the AJAX submission path executed.
    await expect(page.locator('#success .alert')).toBeVisible({ timeout: 8000 });
  });
});
