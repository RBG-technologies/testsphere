import { expect, test } from '@playwright/test';

test.describe('Core E-Commerce Flow: Browse -> Cart -> Checkout -> Order', () => {
  test('customer searches product, adds to cart, and checks out with Cash on Delivery', async ({ page }) => {
    await page.goto('/login');
    await page.getByTestId('login-email').fill('customer@testsphere.com');
    await page.getByTestId('login-password').fill('Customer@123');
    await page.getByTestId('login-button').click();
    await expect(page).toHaveURL(/\/dashboard/);

    await page.getByTestId('nav-products').click();
    await expect(page.getByTestId('product-grid')).toBeVisible();

    await page.getByTestId('product-search').fill('Keyboard');
    await page.getByTestId('product-search-submit').click();
    await expect(page.getByText('TactileKey Mechanical Keyboard')).toBeVisible();

    await page.getByTestId('add-to-cart').first().click();
    await expect(page.getByTestId('cart-badge')).not.toHaveText('0');

    await page.getByTestId('nav-cart').click();
    await expect(page.getByTestId('cart-items-list')).toBeVisible();
    await expect(page.getByTestId('cart-quantity').first()).toBeVisible();

    await page.getByTestId('checkout-button').click();
    await expect(page).toHaveURL(/\/checkout/);

    await page.getByTestId('shipping-line1').fill('42, 12th Main Road, Indiranagar');
    await page.getByTestId('shipping-city').fill('Bengaluru');
    await page.getByTestId('shipping-state').fill('Karnataka');
    await page.getByTestId('shipping-postal').fill('560038');
    await page.getByTestId('payment-method-cod').click();
    await page.getByTestId('place-order-button').click();

    await expect(page).toHaveURL(/\/orders\/\d+/);
    await expect(page.getByTestId('order-detail-number')).toBeVisible();
  });
});

