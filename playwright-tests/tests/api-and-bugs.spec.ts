import { expect, test } from '@playwright/test';

const API_URL = (process.env.API_URL || 'http://localhost:4001/api').replace(/\/$/, '');

test.describe('REST API & Environment-Specific Bug Verification', () => {
  test('Playwright APIRequestContext verifies products, auth, and bug state', async ({ request }) => {
    const health = await request.get(`${API_URL}/health`);
    expect(health.status()).toBe(200);
    const healthJson = await health.json();
    expect(['DEV', 'QA', 'UAT']).toContain(healthJson.environment);

    const loginRes = await request.post(`${API_URL}/auth/login`, {
      data: { email: 'customer@testsphere.com', password: 'Customer@123' },
    });
    expect(loginRes.status()).toBe(200);
    const { token } = await loginRes.json();

    const productsRes = await request.get(`${API_URL}/products?limit=30`);
    expect(productsRes.status()).toBe(200);
    const productsJson = await productsRes.json();
    expect(productsJson.items.length).toBe(30);

    // Non-instructor cannot inspect bug management dashboard API
    const forbidden = await request.get(`${API_URL}/instructor/bugs`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(forbidden.status()).toBe(403);
  });
});

