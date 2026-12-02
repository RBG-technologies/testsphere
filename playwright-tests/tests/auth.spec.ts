import { expect, test } from '@playwright/test';

test.describe('Module 1: User Authentication & RBAC', () => {
  test('displays active environment indicator badge', async ({ page }) => {
    await page.goto('/');
    const badge = page.getByTestId('env-badge');
    await expect(badge).toBeVisible();
    await expect(badge).toHaveText(/DEV|QA|UAT/);
  });

  test('valid customer login and password masking toggle', async ({ page }) => {
    await page.goto('/login');
    const passwordInput = page.getByTestId('login-password');
    await expect(passwordInput).toHaveAttribute('type', 'password');

    await page.getByTestId('toggle-password-visibility').click();
    await expect(passwordInput).toHaveAttribute('type', 'text');

    await page.getByTestId('login-email').fill('customer@testsphere.com');
    await passwordInput.fill('Customer@123');
    await page.getByTestId('login-button').click();

    await expect(page).toHaveURL(/\/dashboard/);
    await expect(page.getByTestId('nav-profile')).toBeVisible();
  });

  test('invalid credentials show error message', async ({ page }) => {
    await page.goto('/login');
    await page.getByTestId('login-email').fill('customer@testsphere.com');
    await page.getByTestId('login-password').fill('WrongPass123!');
    await page.getByTestId('login-button').click();

    await expect(page.getByTestId('login-error')).toBeVisible();
  });

  test('unauthorized customer cannot access instructor bug lab', async ({ page }) => {
    await page.goto('/login');
    await page.getByTestId('login-email').fill('customer@testsphere.com');
    await page.getByTestId('login-password').fill('Customer@123');
    await page.getByTestId('login-button').click();
    await expect(page).toHaveURL(/\/dashboard/);

    await page.goto('/instructor/bugs');
    await expect(page.getByTestId('unauthorized-page')).toBeVisible();
  });
});

