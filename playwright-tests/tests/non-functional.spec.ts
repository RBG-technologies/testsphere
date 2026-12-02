import { expect, test } from '@playwright/test';

test.describe('Non-Functional Tests: Accessibility, Responsiveness & Performance', () => {
  test('pages load within acceptable latency and expose accessible labels', async ({ page }) => {
    const start = Date.now();
    await page.goto('/products');
    const loadMs = Date.now() - start;
    expect(loadMs).toBeLessThan(5000);

    await expect(page.getByRole('searchbox', { name: 'Search products' })).toBeVisible();
    await expect(page.getByRole('navigation', { name: 'Primary navigation' })).toBeVisible();
  });

  test('offline / network failure shows user-friendly error on login', async ({ page }) => {
    await page.goto('/login');
    await page.route('**/api/auth/login', (route) => route.abort());
    await page.getByTestId('login-email').fill('customer@testsphere.com');
    await page.getByTestId('login-password').fill('Customer@123');
    await page.getByTestId('login-button').click();

    await expect(page.getByTestId('login-error')).toBeVisible();
  });
});

