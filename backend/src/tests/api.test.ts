import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { after, before, describe, it } from 'node:test';

process.env.APP_ENV = 'QA';
process.env.SQLITE_PATH = './data/testsphere-api-test.db';

const dbFile = path.resolve(process.cwd(), process.env.SQLITE_PATH);
if (fs.existsSync(dbFile)) {
  fs.unlinkSync(dbFile);
}

const { createApp } = await import('../app.js');
const { seedDatabase } = await import('../db/seedService.js');

let server: http.Server;
let baseUrl = '';

async function api(urlPath: string, init: RequestInit = {}, token?: string) {
  const headers = new Headers(init.headers || {});
  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) headers.set('Authorization', `Bearer ${token}`);
  const res = await fetch(`${baseUrl}${urlPath}`, { ...init, headers });
  const body = await res.json().catch(() => ({}));
  return { status: res.status, body };
}

async function loginAs(email: string, password: string): Promise<string> {
  const res = await api('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  assert.equal(res.status, 200, `Login failed for ${email}: ${JSON.stringify(res.body)}`);
  return res.body.token as string;
}

describe('TestSphere REST API & Bug Injection Integration Suite', () => {
  before(async () => {
    await seedDatabase(true);
    const app = createApp();
    await new Promise<void>((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        const addr = server.address();
        if (addr && typeof addr === 'object') {
          baseUrl = `http://127.0.0.1:${addr.port}`;
        }
        resolve();
      });
    });
  });

  after(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  });

  it('System health & OpenAPI docs endpoints work', async () => {
    const health = await api('/api/health');
    assert.equal(health.status, 200);
    assert.equal(health.body.environment, 'QA');

    const spec = await api('/api/openapi.json');
    assert.equal(spec.status, 200);
    assert.ok(spec.body.paths['/api/auth/login']);
  });

  it('Authentication: valid login, invalid login, forgot/reset password, and RBAC', async () => {
    const bad = await api('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'customer@testsphere.com', password: 'WrongPassword1' }),
    });
    assert.equal(bad.status, 401);

    const token = await loginAs('customer@testsphere.com', 'Customer@123');
    const me = await api('/api/auth/me', {}, token);
    assert.equal(me.status, 200);
    assert.equal(me.body.user.role, 'customer');

    const forbiddenInstructor = await api('/api/instructor/bugs', {}, token);
    assert.equal(forbiddenInstructor.status, 403);

    const forbiddenAdmin = await api('/api/admin/orders', {}, token);
    assert.equal(forbiddenAdmin.status, 403);

    const forgot = await api('/api/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email: 'customer2@testsphere.com' }),
    });
    assert.equal(forgot.status, 200);
    assert.ok(forgot.body.resetToken);

    const reset = await api('/api/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ token: forgot.body.resetToken, newPassword: 'NewPassword@123' }),
    });
    assert.equal(reset.status, 200);

    const newLogin = await loginAs('customer2@testsphere.com', 'NewPassword@123');
    assert.ok(newLogin);
  });

  it('Products, Dashboard, Cart, Checkout, Simulated Payment & Order Lifecycle', async () => {
    const dashboard = await api('/api/dashboard/summary');
    assert.equal(dashboard.status, 200);
    assert.equal(dashboard.body.kpis.totalProducts, 30);
    assert.equal(dashboard.body.kpis.totalCustomers, 10);
    assert.equal(dashboard.body.kpis.totalOrders, 15);

    const products = await api('/api/products?limit=12&page=1');
    assert.equal(products.status, 200);
    assert.equal(products.body.items.length, 12);
    assert.equal(products.body.pagination.total, 30);

    const customerToken = await loginAs('customer@testsphere.com', 'Customer@123');

    const addCart = await api(
      '/api/cart',
      { method: 'POST', body: JSON.stringify({ productId: 1, quantity: 1 }) },
      customerToken
    );
    assert.equal(addCart.status, 200);
    assert.equal(addCart.body.items.length, 1);

    // Simulate payment failure (card ending 0000)
    const failedPay = await api(
      '/api/orders',
      {
        method: 'POST',
        body: JSON.stringify({
          customerName: 'Aarav Sharma',
          customerEmail: 'customer@testsphere.com',
          customerPhone: '+91 98450 11001',
          shippingAddress: {
            line1: '42, 12th Main Road, Indiranagar',
            city: 'Bengaluru',
            state: 'Karnataka',
            postalCode: '560038',
            country: 'India',
          },
          sameAsShipping: true,
          deliveryOption: 'standard',
          paymentMethod: 'credit_card',
          paymentDetails: {
            cardNumber: '4242424242420000',
            expiryMonth: '12',
            expiryYear: '2028',
            cvv: '123',
          },
        }),
      },
      customerToken
    );
    assert.equal(failedPay.status, 402);

    const okOrder = await api(
      '/api/orders',
      {
        method: 'POST',
        body: JSON.stringify({
          customerName: 'Aarav Sharma',
          customerEmail: 'customer@testsphere.com',
          customerPhone: '+91 98450 11001',
          shippingAddress: {
            line1: '42, 12th Main Road, Indiranagar',
            city: 'Bengaluru',
            state: 'Karnataka',
            postalCode: '560038',
            country: 'India',
          },
          sameAsShipping: true,
          deliveryOption: 'express',
          paymentMethod: 'upi',
          idempotencyKey: 'test-idem-key-1',
          paymentDetails: { upiId: 'aarav@okaxis' },
        }),
      },
      customerToken
    );
    assert.equal(okOrder.status, 201);
    assert.ok(okOrder.body.order.orderNumber);

    const cancelRes = await api(
      `/api/orders/${okOrder.body.order.id}/cancel`,
      { method: 'POST', body: JSON.stringify({ reason: 'Automated test cancellation' }) },
      customerToken
    );
    assert.equal(cancelRes.status, 200);
    assert.equal(cancelRes.body.status, 'Cancelled');
  });

  it('Instructor Bug Management controls bug behavior & Defect Lifecycle works', async () => {
    const instructorToken = await loginAs('instructor@testsphere.com', 'Instructor@123');
    const testerToken = await loginAs('tester@testsphere.com', 'Tester@123');

    // Verify BUG-024 is active in QA (product/:id returns price as string)
    const detailBuggy = await api('/api/products/1');
    assert.equal(typeof detailBuggy.body.product.price, 'string');

    // Instructor marks BUG-024 as fixed
    const fixRes = await api(
      '/api/instructor/bugs/BUG-024',
      { method: 'PATCH', body: JSON.stringify({ fixed: true, enabled: false }) },
      instructorToken
    );
    assert.equal(fixRes.status, 200);

    const detailFixed = await api('/api/products/1');
    assert.equal(typeof detailFixed.body.product.price, 'number');

    const createDefect = await api(
      '/api/defects',
      {
        method: 'POST',
        body: JSON.stringify({
          title: 'Product detail price returned as string',
          environment: 'QA',
          module: 'Products',
          stepsToReproduce: '1. GET /api/products/1\n2. Inspect typeof price',
          expectedResult: 'number',
          actualResult: 'string',
          severity: 'Medium',
          priority: 'P2',
        }),
      },
      testerToken
    );
    assert.equal(createDefect.status, 201);

    const defectId = createDefect.body.id;
    for (const nextStatus of ['Open', 'Assigned', 'In Progress', 'Fixed', 'Ready for QA', 'Retest Passed', 'Closed']) {
      const upd = await api(
        `/api/defects/${defectId}`,
        { method: 'PUT', body: JSON.stringify({ status: nextStatus }) },
        instructorToken
      );
      assert.equal(upd.status, 200);
      assert.equal(upd.body.status, nextStatus);
    }

    const resetAll = await api('/api/instructor/reset-data', { method: 'POST' }, instructorToken);
    assert.equal(resetAll.status, 200);

    const detailRestored = await api('/api/products/1');
    assert.equal(typeof detailRestored.body.product.price, 'string');
  });

  it('Playwright Playground API enforces environment isolation, exercises, assessments, mocks & wishlist', async () => {
    const customerToken = await loginAs('customer@testsphere.com', 'Customer@123');

    // 1. Environments configuration
    const envRes = await api('/api/playground/environments');
    assert.equal(envRes.status, 200);
    assert.ok(envRes.body.environments.DEV);
    assert.ok(envRes.body.environments.QA);
    assert.ok(envRes.body.environments.UAT);

    // 2. Banking environment isolation & transfer cap (UAT max = 25000, DEV max = 50000)
    const uatOverCap = await api(
      '/api/playground/apps/banking',
      {
        method: 'POST',
        headers: { 'X-Target-Env': 'UAT' },
        body: JSON.stringify({
          recordType: 'transaction',
          title: 'Over Cap Test Transfer',
          data: { amount: 30000, recipient: 'Priya Nair' },
        }),
      },
      customerToken
    );
    assert.equal(uatOverCap.status, 400);

    const devWithinCap = await api(
      '/api/playground/apps/banking',
      {
        method: 'POST',
        headers: { 'X-Target-Env': 'DEV' },
        body: JSON.stringify({
          recordType: 'transaction',
          title: 'Valid DEV Transfer',
          data: { amount: 2000, recipient: 'Priya Nair' },
        }),
      },
      customerToken
    );
    assert.equal(devWithinCap.status, 201);

    // 3. Exercise submission & progress tracking
    const attemptRes = await api(
      '/api/playground/exercises/EX-API-001/attempt',
      {
        method: 'POST',
        headers: { 'X-Target-Env': 'QA' },
        body: JSON.stringify({ answer: '400' }),
      },
      customerToken
    );
    assert.equal(attemptRes.status, 200);
    assert.equal(attemptRes.body.passed, true);

    // 4. Server-graded assessment submission (answer key is stripped from GET)
    const asmList = await api('/api/playground/assessments');
    assert.equal(asmList.status, 200);
    assert.equal(asmList.body.assessments[0].questions[0].correctIndex, undefined);

    const asmSubmit = await api(
      '/api/playground/assessments/ASM-ELEM-01/submit',
      {
        method: 'POST',
        headers: { 'X-Target-Env': 'QA' },
        body: JSON.stringify({ answers: { q1: 1, q2: 1, q3: 1, q4: 1 }, durationSeconds: 20 }),
      },
      customerToken
    );
    assert.equal(asmSubmit.status, 200);
    assert.equal(asmSubmit.body.passed, true);
    assert.equal(asmSubmit.body.percentage, 100);

    // 5. Mock CRUD + Wishlist toggle
    const badMock = await api('/api/playground/mock/items', {
      method: 'POST',
      body: JSON.stringify({ name: '' }),
    });
    assert.equal(badMock.status, 400);

    const okMock = await api('/api/playground/mock/items', {
      method: 'POST',
      body: JSON.stringify({ name: 'Playwright Mock Item' }),
    });
    assert.equal(okMock.status, 201);

    const wishRes = await api(
      '/api/playground/wishlist/toggle',
      {
        method: 'POST',
        body: JSON.stringify({ productId: 1 }),
      },
      customerToken
    );
    assert.equal(wishRes.status, 200);
    assert.equal(wishRes.body.wishlisted, true);
  });
});
