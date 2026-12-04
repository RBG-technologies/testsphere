import { expect, test } from '@playwright/test';

test.describe('Playwright Automation Testing Playground', () => {
  test('switches DEV / QA / UAT environments globally without losing current route', async ({ page }) => {
    await page.goto('/elements/inputs');
    await expect(page.getByTestId('global-env-switcher')).toBeVisible();

    await page.getByTestId('switch-env-UAT').click();
    await expect(page).toHaveURL(/\/elements\/inputs/);

    await page.getByTestId('switch-env-DEV').click();
    await expect(page).toHaveURL(/\/elements\/inputs/);
  });

  test('practices alerts, frames, and shadow DOM elements', async ({ page }) => {
    await page.goto('/elements/alerts');
    page.once('dialog', async (dialog) => {
      await dialog.accept('RBG-TEST');
    });
    await page.getByTestId('btn-native-prompt').click();
    await expect(page.getByTestId('prompt-value')).toContainText('RBG-TEST');

    await page.goto('/elements/frames');
    const nestedBtn = page
      .frameLocator('[data-testid="iframe-nested-outer"]')
      .frameLocator('[data-testid="inner-child-iframe"]')
      .getByTestId('nested-frame-btn');
    await nestedBtn.click();
    await expect(page.getByTestId('frame-parent-log')).toContainText('Nested Level-2 button clicked');
  });

  test('interacts with Banking practice app and API playground', async ({ page }) => {
    await page.goto('/apps/banking');
    await expect(page.getByTestId('bank-acc-number')).toBeVisible();

    await page.goto('/api-playground');
    await page.getByTestId('api-preset-post-invalid-payload--400-').click();
    await page.getByTestId('api-send-btn').click();
    await expect(page.getByTestId('api-response-status')).toHaveText('HTTP 400');
  });
});

