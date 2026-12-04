import bcrypt from 'bcryptjs';
import { BUG_CATALOG } from '../bugs/bugCatalog.js';
import { config } from '../config/env.js';
import { db } from './database.js';
import { ensurePlaygroundSeeded } from './playgroundSeed.js';
import { SEED_ACCOUNTS, SEED_CATEGORIES, SEED_COUPONS, SEED_PRODUCTS } from './seedData.js';

const INDIAN_CITIES = [
  { city: 'Bengaluru', state: 'Karnataka', pin: '560038', street: '12th Main Road, Indiranagar' },
  { city: 'Mumbai', state: 'Maharashtra', pin: '400001', street: 'MG Road, Fort' },
  { city: 'Hyderabad', state: 'Telangana', pin: '500081', street: 'HITEC City, Madhapur' },
  { city: 'Pune', state: 'Maharashtra', pin: '411001', street: 'Bund Garden Road, Camp' },
  { city: 'Chennai', state: 'Tamil Nadu', pin: '600001', street: 'Anna Salai, Mylapore' },
  { city: 'New Delhi', state: 'Delhi', pin: '110001', street: 'Connaught Place, Block B' },
];

export async function seedDatabase(forceReset = false): Promise<{ seeded: boolean; env: string }> {
  await db.init();

  if (!forceReset) {
    const existing = await db.get<{ cnt: number }>('SELECT COUNT(*) as cnt FROM users');
    if (existing && Number(existing.cnt) > 0) {
      await ensurePlaygroundSeeded(false);
      return { seeded: false, env: config.appEnv };
    }
  }

  await db.resetAllData();

  // 1. Seed Users
  const userIdByEmail = new Map<string, number>();
  for (const acc of SEED_ACCOUNTS) {
    const hash = await bcrypt.hash(acc.password, 10);
    const res = await db.run(
      `INSERT INTO users (email, password_hash, full_name, phone, role) VALUES ($1, $2, $3, $4, $5)`,
      [acc.email, hash, acc.fullName, acc.phone, acc.role]
    );
    userIdByEmail.set(acc.email, res.lastInsertRowid);
  }

  // Seed sample Indian addresses for primary customer & tester
  const customerId = userIdByEmail.get('customer@testsphere.com')!;
  const testerId = userIdByEmail.get('tester@testsphere.com')!;
  await db.run(
    `INSERT INTO addresses (user_id, label, full_name, phone, line1, line2, city, state, postal_code, country, is_default)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
    [customerId, 'Home', 'Aarav Sharma', '+91 98450 11001', '42, 12th Main Road, Indiranagar', 'Near Metro Station', 'Bengaluru', 'Karnataka', '560038', 'India', 1]
  );
  await db.run(
    `INSERT INTO addresses (user_id, label, full_name, phone, line1, line2, city, state, postal_code, country, is_default)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
    [customerId, 'Office', 'Aarav Sharma', '+91 98450 11099', 'Level 8, Cyber Towers, HITEC City', 'Phase 2', 'Hyderabad', 'Telangana', '500081', 'India', 0]
  );
  await db.run(
    `INSERT INTO addresses (user_id, label, full_name, phone, line1, line2, city, state, postal_code, country, is_default)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
    [testerId, 'QA Lab', 'Priya Nair', '+91 98450 11002', 'Plot 14, Sector 18, Udyog Vihar', 'Floor 3', 'Gurugram', 'Haryana', '122015', 'India', 1]
  );

  // 2. Seed Categories
  const categoryIdBySlug = new Map<string, number>();
  for (const cat of SEED_CATEGORIES) {
    const res = await db.run(
      `INSERT INTO categories (name, slug, description) VALUES ($1, $2, $3)`,
      [cat.name, cat.slug, cat.description]
    );
    categoryIdBySlug.set(cat.slug, res.lastInsertRowid);
  }

  // 3. Seed 30 Products
  const productRows: Array<{ id: number; name: string; price: number; sku: string }> = [];
  for (const p of SEED_PRODUCTS) {
    const catId = categoryIdBySlug.get(p.categorySlug)!;
    const imageUrl = `/api/assets/products/${p.sku}.svg`;
    const res = await db.run(
      `INSERT INTO products (sku, name, slug, description, category_id, brand, price, stock, rating, review_count, popularity, image_url)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)`,
      [p.sku, p.name, p.slug, p.description, catId, p.brand, p.price, p.stock, p.rating, p.reviewCount, p.popularity, imageUrl]
    );
    productRows.push({ id: res.lastInsertRowid, name: p.name, price: p.price, sku: p.sku });
  }

  // Seed initial product reviews
  await db.run(
    `INSERT INTO reviews (product_id, user_id, author_name, rating, comment) VALUES ($1, $2, $3, $4, $5)`,
    [productRows[0].id, customerId, 'Aarav Sharma', 5, 'Blazing fast compile times and crisp 14-inch display. Worth every rupee!']
  );
  await db.run(
    `INSERT INTO reviews (product_id, user_id, author_name, rating, comment) VALUES ($1, $2, $3, $4, $5)`,
    [productRows[1].id, testerId, 'Priya Nair', 5, 'Great tactile switches for long Playwright test writing sessions.']
  );
  await db.run(
    `INSERT INTO reviews (product_id, user_id, author_name, rating, comment) VALUES ($1, $2, $3, $4, $5)`,
    [productRows[2].id, customerId, 'Aarav Sharma', 4, 'Comfortable ear cushions and solid ANC on daily metro commutes.']
  );

  // 4. Seed 5 Coupons
  for (const c of SEED_COUPONS) {
    await db.run(
      `INSERT INTO coupons (code, discount_type, discount_value, min_order_amount, max_discount, is_active, expires_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [c.code, c.discount_type, c.discount_value, c.min_order_amount, c.max_discount, c.is_active, c.expires_at]
    );
  }

  // 5. Seed 15 Sample Orders across all 7 statuses
  const statuses = [
    'Delivered', 'Delivered', 'Delivered', 'Shipped', 'Shipped',
    'Processing', 'Processing', 'Confirmed', 'Confirmed', 'Pending',
    'Pending', 'Cancelled', 'Returned', 'Delivered', 'Shipped',
  ];
  const paymentMethods = ['upi', 'credit_card', 'debit_card', 'cod'];
  const customerEmails = [
    'customer@testsphere.com', 'customer2@testsphere.com', 'customer3@testsphere.com',
    'customer4@testsphere.com', 'customer5@testsphere.com', 'customer6@testsphere.com',
    'customer7@testsphere.com', 'customer8@testsphere.com', 'customer9@testsphere.com',
    'customer10@testsphere.com',
  ];

  for (let i = 0; i < 15; i++) {
    const email = customerEmails[i % customerEmails.length];
    const uid = userIdByEmail.get(email)!;
    const account = SEED_ACCOUNTS.find((a) => a.email === email)!;
    const prodA = productRows[(i * 2) % (productRows.length - 1)];
    const prodB = productRows[(i * 2 + 3) % (productRows.length - 1)];
    const qtyA = (i % 2) + 1;
    const qtyB = 1;
    const subtotal = Number((prodA.price * qtyA + prodB.price * qtyB).toFixed(2));
    const discount = i % 4 === 0 ? Number((subtotal * 0.1).toFixed(2)) : 0;
    const tax = Number(((subtotal - discount) * 0.08).toFixed(2));
    const shipping = subtotal >= 1999 ? 0 : 99;
    const total = Number((subtotal - discount + tax + shipping).toFixed(2));
    const status = statuses[i];
    const payMethod = paymentMethods[i % paymentMethods.length];
    const payStatus = status === 'Cancelled' ? 'Refunded' : payMethod === 'cod' && status === 'Pending' ? 'Pending' : 'Paid';
    const orderNumber = `TS-${config.appEnv}-${String(1001 + i)}`;
    const loc = INDIAN_CITIES[i % INDIAN_CITIES.length];
    const addr = JSON.stringify({
      fullName: account.fullName,
      phone: account.phone,
      line1: `${10 + i * 3}, ${loc.street}`,
      city: loc.city,
      state: loc.state,
      postalCode: loc.pin,
      country: 'India',
    });

    const orderRes = await db.run(
      `INSERT INTO orders (
        order_number, user_id, status, subtotal, discount_amount, tax_amount, shipping_amount, total_amount,
        coupon_code, delivery_option, payment_method, payment_status, payment_reference,
        customer_name, customer_email, customer_phone, shipping_address_json, billing_address_json
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18)`,
      [
        orderNumber, uid, status, subtotal, discount, tax, shipping, total,
        discount > 0 ? 'WELCOME10' : null,
        i % 3 === 0 ? 'express' : 'standard',
        payMethod, payStatus, `PAY-${config.appEnv}-${10000 + i}`,
        account.fullName, account.email, account.phone, addr, addr,
      ]
    );

    const orderId = orderRes.lastInsertRowid;
    await db.run(
      `INSERT INTO order_items (order_id, product_id, product_name, unit_price, quantity, line_total)
       VALUES ($1,$2,$3,$4,$5,$6)`,
      [orderId, prodA.id, prodA.name, prodA.price, qtyA, Number((prodA.price * qtyA).toFixed(2))]
    );
    await db.run(
      `INSERT INTO order_items (order_id, product_id, product_name, unit_price, quantity, line_total)
       VALUES ($1,$2,$3,$4,$5,$6)`,
      [orderId, prodB.id, prodB.name, prodB.price, qtyB, Number((prodB.price * qtyB).toFixed(2))]
    );
    await db.run(
      `INSERT INTO order_tracking_events (order_id, status, note) VALUES ($1, $2, $3)`,
      [orderId, 'Pending', 'Order placed by customer']
    );
    if (status !== 'Pending') {
      await db.run(
        `INSERT INTO order_tracking_events (order_id, status, note) VALUES ($1, $2, $3)`,
        [orderId, status, `Order transitioned to ${status} in ${config.appEnv}`]
      );
    }
  }

  // 6. Seed 34 Intentional Bugs
  for (const bug of BUG_CATALOG) {
    await db.run(
      `INSERT INTO bugs (bug_id, title, category, module, severity, description, expected_behavior, actual_behavior, environments_json, enabled, fixed)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 1, 0)`,
      [
        bug.bugId,
        bug.title,
        bug.category,
        bug.module,
        bug.severity,
        bug.description,
        bug.expectedBehavior,
        bug.actualBehavior,
        JSON.stringify(bug.defaultEnvironments),
      ]
    );
  }

  // 7. Seed starter Defect Report (student-facing bug tracker workflow demo)
  await db.run(
    `INSERT INTO defect_reports (
      defect_key, title, environment, module, preconditions, steps_to_reproduce,
      expected_result, actual_result, severity, priority, status, reporter_id, reporter_name, assignee_name, developer_notes
    ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)`,
    [
      'DEF-1001',
      'Sample Defect: Verify footer copyright alignment on mobile',
      config.appEnv,
      'Navigation',
      'Open TestSphere on mobile viewport (375x812)',
      '1. Navigate to Home page\n2. Scroll to footer\n3. Observe spacing',
      'Footer links align cleanly in 2 columns',
      'Links stack neatly; sample closed report for reference',
      'Low',
      'P3',
      'Closed',
      testerId,
      'Priya Nair (QA)',
      'Rohan Deshmukh (Dev)',
      'Verified responsive grid classes.',
    ]
  );

  await ensurePlaygroundSeeded(true);

  return { seeded: true, env: config.appEnv };
}
