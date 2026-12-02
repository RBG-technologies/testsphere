import { Router } from 'express';
import { isBugActive } from '../bugs/bugService.js';
import { config } from '../config/env.js';
import { db } from '../db/database.js';
import { authenticate, requireRole } from '../middleware/auth.js';

export const adminRouter = Router();

// Admin Customers endpoint (respects BUG-021 when enabled in DEV)
adminRouter.get('/customers', authenticate, async (req, res) => {
  try {
    const unprotectedBug = await isBugActive('auth_admin_endpoint_unprotected');
    if (!unprotectedBug && !['admin', 'instructor'].includes(req.user!.role)) {
      res.status(403).json({ error: 'Forbidden: Admin role required' });
      return;
    }

    const customers = await db.query<{
      id: number;
      email: string;
      full_name: string;
      phone: string;
      role: string;
      created_at: string;
      order_count: number;
      total_spent: number;
    }>(
      `SELECT u.id, u.email, u.full_name, u.phone, u.role, u.created_at,
              COUNT(o.id) as order_count,
              COALESCE(SUM(o.total_amount), 0) as total_spent
       FROM users u
       LEFT JOIN orders o ON o.user_id = u.id
       WHERE u.role = 'customer'
       GROUP BY u.id, u.email, u.full_name, u.phone, u.role, u.created_at
       ORDER BY u.id ASC`
    );

    res.json({
      customers: customers.map((c) => ({
        id: c.id,
        email: c.email,
        fullName: c.full_name,
        phone: c.phone,
        role: c.role,
        createdAt: c.created_at,
        orderCount: Number(c.order_count),
        totalSpent: Number(Number(c.total_spent).toFixed(2)),
      })),
    });
  } catch (err) {
    console.error('[Admin Customers]', err);
    res.status(500).json({ error: 'Failed to load customers' });
  }
});

// All remaining Admin routes require admin or instructor role
adminRouter.use(authenticate, requireRole('admin', 'instructor'));

adminRouter.post('/products', async (req, res) => {
  try {
    if (config.meta.restrictedAdmin && req.user!.role !== 'instructor') {
      res.status(403).json({ error: 'Restricted Admin Mode (UAT): Adding new products is disabled in UAT.' });
      return;
    }
    const { sku, name, description, categoryId, brand, price, stock = 10 } = req.body || {};
    if (!sku || !name || !description || !categoryId || !brand || price === undefined) {
      res.status(400).json({ error: 'sku, name, description, categoryId, brand, and price are required' });
      return;
    }

    const priceNum = Number(price);
    const allowNegativePrice = await isBugActive('val_negative_product_price');
    if (!allowNegativePrice && (Number.isNaN(priceNum) || priceNum <= 0)) {
      res.status(400).json({ error: 'Product price must be greater than 0' });
      return;
    }

    const stockNum = Number(stock);
    if (Number.isNaN(stockNum) || stockNum < 0) {
      res.status(400).json({ error: 'Stock cannot be negative' });
      return;
    }

    const slug = `${String(name).toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString().slice(-4)}`;
    const imageUrl = `/api/products/svg/${String(sku).trim().toUpperCase()}.svg`;

    const ins = await db.run(
      `INSERT INTO products (sku, name, slug, description, category_id, brand, price, stock, image_url, is_active)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 1)`,
      [
        String(sku).trim().toUpperCase(),
        String(name).trim(),
        slug,
        String(description).trim(),
        Number(categoryId),
        String(brand).trim(),
        priceNum,
        stockNum,
        imageUrl,
      ]
    );

    res.status(201).json({
      product: {
        id: ins.lastInsertRowid,
        sku: String(sku).trim().toUpperCase(),
        name: String(name).trim(),
        price: priceNum,
        stock: stockNum,
      },
    });
  } catch (err) {
    console.error('[Admin Create Product]', err);
    res.status(500).json({ error: 'Failed to create product (SKU may already exist)' });
  }
});

adminRouter.put('/products/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    const existing = await db.get<Record<string, unknown>>('SELECT * FROM products WHERE id = $1', [id]);
    if (!existing) {
      res.status(404).json({ error: 'Product not found' });
      return;
    }

    const name = req.body?.name !== undefined ? String(req.body.name).trim() : String(existing.name);
    const description =
      req.body?.description !== undefined ? String(req.body.description).trim() : String(existing.description);
    const price = req.body?.price !== undefined ? Number(req.body.price) : Number(existing.price);
    const stock = req.body?.stock !== undefined ? Number(req.body.stock) : Number(existing.stock);
    const brand = req.body?.brand !== undefined ? String(req.body.brand).trim() : String(existing.brand);
    const categoryId = req.body?.categoryId !== undefined ? Number(req.body.categoryId) : Number(existing.category_id);

    const allowNegativePrice = await isBugActive('val_negative_product_price');
    if (!allowNegativePrice && price <= 0) {
      res.status(400).json({ error: 'Price must be greater than 0' });
      return;
    }
    if (stock < 0) {
      res.status(400).json({ error: 'Stock cannot be negative' });
      return;
    }

    await db.run(
      `UPDATE products SET name = $1, description = $2, price = $3, stock = $4, brand = $5, category_id = $6 WHERE id = $7`,
      [name, description, price, stock, brand, categoryId, id]
    );

    res.json({ message: 'Product updated successfully', id, name, price, stock });
  } catch (err) {
    console.error('[Admin Update Product]', err);
    res.status(500).json({ error: 'Failed to update product' });
  }
});

adminRouter.delete('/products/:id', async (req, res) => {
  try {
    if (config.meta.restrictedAdmin && req.user!.role !== 'instructor') {
      res.status(403).json({ error: 'Restricted Admin Mode (UAT): Deleting products is blocked in UAT.' });
      return;
    }
    const id = Number(req.params.id);
    await db.run('UPDATE products SET is_active = 0 WHERE id = $1', [id]);
    res.json({ message: 'Product archived successfully' });
  } catch (err) {
    console.error('[Admin Delete Product]', err);
    res.status(500).json({ error: 'Failed to delete product' });
  }
});

adminRouter.post('/categories', async (req, res) => {
  try {
    const { name, description = '' } = req.body || {};
    if (!name || !String(name).trim()) {
      res.status(400).json({ error: 'Category name is required' });
      return;
    }
    const slug = String(name).trim().toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const ins = await db.run('INSERT INTO categories (name, slug, description) VALUES ($1, $2, $3)', [
      String(name).trim(),
      slug,
      String(description).trim(),
    ]);
    res.status(201).json({ category: { id: ins.lastInsertRowid, name: String(name).trim(), slug, description } });
  } catch (err) {
    console.error('[Admin Create Category]', err);
    res.status(500).json({ error: 'Failed to create category' });
  }
});

adminRouter.get('/orders', async (_req, res) => {
  try {
    const orders = await db.query(
      `SELECT id, order_number, customer_name, customer_email, status, total_amount, payment_method, payment_status, created_at
       FROM orders ORDER BY id DESC`
    );
    res.json({
      orders: orders.map((o) => ({
        id: Number(o.id),
        orderNumber: o.order_number,
        customerName: o.customer_name,
        customerEmail: o.customer_email,
        status: o.status,
        totalAmount: Number(o.total_amount),
        paymentMethod: o.payment_method,
        paymentStatus: o.payment_status,
        createdAt: o.created_at,
      })),
    });
  } catch (err) {
    console.error('[Admin List Orders]', err);
    res.status(500).json({ error: 'Failed to load orders' });
  }
});

const ALLOWED_ORDER_STATUSES = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled', 'Returned'];

adminRouter.put('/orders/:id/status', async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { status, note } = req.body || {};
    if (!ALLOWED_ORDER_STATUSES.includes(String(status))) {
      res.status(400).json({ error: `Status must be one of: ${ALLOWED_ORDER_STATUSES.join(', ')}` });
      return;
    }

    const order = await db.get<{ id: number }>('SELECT id FROM orders WHERE id = $1', [id]);
    if (!order) {
      res.status(404).json({ error: 'Order not found' });
      return;
    }

    await db.run('UPDATE orders SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2', [status, id]);
    await db.run('INSERT INTO order_tracking_events (order_id, status, note) VALUES ($1, $2, $3)', [
      id,
      status,
      String(note || `Order status updated to ${status} by ${req.user!.fullName}`),
    ]);

    res.json({ message: `Order updated to ${status}`, status });
  } catch (err) {
    console.error('[Admin Update Order Status]', err);
    res.status(500).json({ error: 'Failed to update order status' });
  }
});

adminRouter.get('/coupons', async (_req, res) => {
  try {
    const rows = await db.query('SELECT * FROM coupons ORDER BY id DESC');
    res.json({
      coupons: rows.map((c) => ({
        id: Number(c.id),
        code: c.code,
        discountType: c.discount_type,
        discountValue: Number(c.discount_value),
        minOrderAmount: Number(c.min_order_amount),
        maxDiscount: c.max_discount !== null ? Number(c.max_discount) : null,
        isActive: Number(c.is_active) === 1,
        expiresAt: c.expires_at,
      })),
    });
  } catch (err) {
    console.error('[Admin List Coupons]', err);
    res.status(500).json({ error: 'Failed to load coupons' });
  }
});

adminRouter.post('/coupons', async (req, res) => {
  try {
    const { code, discountType = 'percent', discountValue, minOrderAmount = 0, maxDiscount = null } = req.body || {};
    if (!code || !discountValue || Number(discountValue) <= 0) {
      res.status(400).json({ error: 'Coupon code and positive discountValue are required' });
      return;
    }
    const ins = await db.run(
      `INSERT INTO coupons (code, discount_type, discount_value, min_order_amount, max_discount, is_active, expires_at)
       VALUES ($1, $2, $3, $4, $5, 1, '2028-12-31T23:59:59Z')`,
      [String(code).trim().toUpperCase(), discountType, Number(discountValue), Number(minOrderAmount), maxDiscount]
    );
    res.status(201).json({ id: ins.lastInsertRowid, code: String(code).trim().toUpperCase() });
  } catch (err) {
    console.error('[Admin Create Coupon]', err);
    res.status(500).json({ error: 'Failed to create coupon' });
  }
});

adminRouter.patch('/coupons/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    const isActive = req.body?.isActive ? 1 : 0;
    await db.run('UPDATE coupons SET is_active = $1 WHERE id = $2', [isActive, id]);
    res.json({ message: 'Coupon updated', isActive: Boolean(isActive) });
  } catch (err) {
    console.error('[Admin Toggle Coupon]', err);
    res.status(500).json({ error: 'Failed to update coupon' });
  }
});
