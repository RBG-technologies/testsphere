import { Router } from 'express';
import { isBugActive } from '../bugs/bugService.js';
import { db } from '../db/database.js';
import { authenticate } from '../middleware/auth.js';
import { calculateCartTotals, CartItemWithProduct, evaluateCoupon } from '../utils/totals.js';

export const cartRouter = Router();
export const couponRouter = Router();

async function fetchUserCartItems(userId: number): Promise<CartItemWithProduct[]> {
  return db.query<CartItemWithProduct>(
    `SELECT ci.id, ci.product_id, ci.quantity, p.sku, p.name, p.price, p.stock, p.image_url, p.brand
     FROM cart_items ci
     JOIN products p ON p.id = ci.product_id
     WHERE ci.user_id = $1
     ORDER BY ci.id ASC`,
    [userId]
  );
}

cartRouter.get('/', authenticate, async (req, res) => {
  try {
    const coupon = req.query.coupon ? String(req.query.coupon) : undefined;
    const delivery = (String(req.query.delivery || 'standard') as 'standard' | 'express' | 'overnight');
    const items = await fetchUserCartItems(req.user!.id);
    const totals = await calculateCartTotals(items, coupon, delivery);

    res.json({
      items: items.map((i) => ({
        id: i.id,
        productId: i.product_id,
        sku: i.sku,
        name: i.name,
        brand: i.brand,
        price: Number(i.price),
        stock: Number(i.stock),
        quantity: Number(i.quantity),
        imageUrl: i.image_url,
        lineTotal: Number((Number(i.price) * Number(i.quantity)).toFixed(2)),
      })),
      ...totals,
    });
  } catch (err) {
    console.error('[Get Cart]', err);
    res.status(500).json({ error: 'Failed to load shopping cart' });
  }
});

cartRouter.post('/', authenticate, async (req, res) => {
  try {
    const { productId, quantity = 1 } = req.body || {};
    const prodId = Number(productId);
    const qty = Number(quantity);

    if (!prodId || Number.isNaN(prodId)) {
      res.status(400).json({ error: 'Valid productId is required' });
      return;
    }

    const allowNegativeQty = await isBugActive('api_cart_negative_quantity');
    if (!allowNegativeQty && (Number.isNaN(qty) || qty < 1 || !Number.isInteger(qty))) {
      res.status(400).json({ error: 'Quantity must be a positive integer (>= 1)' });
      return;
    }

    const product = await db.get<{ id: number; name: string; stock: number }>(
      'SELECT id, name, stock FROM products WHERE id = $1 AND is_active = 1',
      [prodId]
    );
    if (!product) {
      res.status(404).json({ error: 'Product not found' });
      return;
    }

    const allowZeroStock = await isBugActive('func_order_zero_stock');
    const existing = await db.get<{ id: number; quantity: number }>(
      'SELECT id, quantity FROM cart_items WHERE user_id = $1 AND product_id = $2',
      [req.user!.id, prodId]
    );
    const desiredQty = existing ? Number(existing.quantity) + qty : qty;

    if (!allowZeroStock && (Number(product.stock) <= 0 || desiredQty > Number(product.stock))) {
      res.status(400).json({
        error:
          Number(product.stock) <= 0
            ? `${product.name} is out of stock`
            : `Only ${product.stock} unit(s) of ${product.name} available`,
      });
      return;
    }

    if (existing) {
      await db.run('UPDATE cart_items SET quantity = $1 WHERE id = $2', [desiredQty, existing.id]);
    } else {
      await db.run('INSERT INTO cart_items (user_id, product_id, quantity) VALUES ($1, $2, $3)', [
        req.user!.id,
        prodId,
        desiredQty,
      ]);
    }

    const items = await fetchUserCartItems(req.user!.id);
    const totals = await calculateCartTotals(items);
    res.json({
      items: items.map((i) => ({
        id: i.id,
        productId: i.product_id,
        sku: i.sku,
        name: i.name,
        brand: i.brand,
        price: Number(i.price),
        stock: Number(i.stock),
        quantity: Number(i.quantity),
        imageUrl: i.image_url,
        lineTotal: Number((Number(i.price) * Number(i.quantity)).toFixed(2)),
      })),
      ...totals,
    });
  } catch (err) {
    console.error('[Add to Cart]', err);
    res.status(500).json({ error: 'Failed to add product to cart' });
  }
});

cartRouter.put('/:id', authenticate, async (req, res) => {
  try {
    const cartItemId = Number(req.params.id);
    const qty = Number(req.body?.quantity);

    const allowNegativeQty = await isBugActive('api_cart_negative_quantity');
    if (!allowNegativeQty && (Number.isNaN(qty) || qty < 1 || !Number.isInteger(qty))) {
      res.status(400).json({ error: 'Quantity must be a positive integer (>= 1)' });
      return;
    }

    const item = await db.get<{ id: number; product_id: number }>(
      'SELECT id, product_id FROM cart_items WHERE id = $1 AND user_id = $2',
      [cartItemId, req.user!.id]
    );
    if (!item) {
      res.status(404).json({ error: 'Cart item not found' });
      return;
    }

    const product = await db.get<{ name: string; stock: number }>('SELECT name, stock FROM products WHERE id = $1', [
      item.product_id,
    ]);
    const allowZeroStock = await isBugActive('func_order_zero_stock');
    if (!allowZeroStock && product && qty > Number(product.stock)) {
      res.status(400).json({ error: `Only ${product.stock} unit(s) available for ${product.name}` });
      return;
    }

    await db.run('UPDATE cart_items SET quantity = $1 WHERE id = $2', [qty, cartItemId]);
    const items = await fetchUserCartItems(req.user!.id);
    const totals = await calculateCartTotals(items, req.body?.coupon);
    res.json({
      items: items.map((i) => ({
        id: i.id,
        productId: i.product_id,
        sku: i.sku,
        name: i.name,
        brand: i.brand,
        price: Number(i.price),
        stock: Number(i.stock),
        quantity: Number(i.quantity),
        imageUrl: i.image_url,
        lineTotal: Number((Number(i.price) * Number(i.quantity)).toFixed(2)),
      })),
      ...totals,
    });
  } catch (err) {
    console.error('[Update Cart]', err);
    res.status(500).json({ error: 'Failed to update cart item' });
  }
});

cartRouter.delete('/:id', authenticate, async (req, res) => {
  try {
    const cartItemId = Number(req.params.id);
    const existing = await db.get<{ id: number }>('SELECT id FROM cart_items WHERE id = $1 AND user_id = $2', [
      cartItemId,
      req.user!.id,
    ]);
    if (!existing) {
      res.status(404).json({ error: 'Cart item not found' });
      return;
    }

    await db.run('DELETE FROM cart_items WHERE id = $1 AND user_id = $2', [cartItemId, req.user!.id]);
    const items = await fetchUserCartItems(req.user!.id);
    const totals = await calculateCartTotals(items, req.query.coupon ? String(req.query.coupon) : undefined);

    res.json({
      items: items.map((i) => ({
        id: i.id,
        productId: i.product_id,
        sku: i.sku,
        name: i.name,
        brand: i.brand,
        price: Number(i.price),
        stock: Number(i.stock),
        quantity: Number(i.quantity),
        imageUrl: i.image_url,
        lineTotal: Number((Number(i.price) * Number(i.quantity)).toFixed(2)),
      })),
      ...totals,
    });
  } catch (err) {
    console.error('[Delete Cart Item]', err);
    res.status(500).json({ error: 'Failed to remove item from cart' });
  }
});

couponRouter.post('/validate', authenticate, async (req, res) => {
  try {
    const { code, subtotal } = req.body || {};
    let currentSubtotal = Number(subtotal);
    if (Number.isNaN(currentSubtotal) || currentSubtotal <= 0) {
      const items = await fetchUserCartItems(req.user!.id);
      const totals = await calculateCartTotals(items);
      currentSubtotal = totals.subtotal;
    }

    const result = await evaluateCoupon(String(code || ''), currentSubtotal);
    if (!result.valid) {
      res.status(400).json({ valid: false, error: result.error });
      return;
    }
    res.json({
      valid: true,
      couponCode: result.couponCode,
      discountAmount: result.discountAmount,
    });
  } catch (err) {
    console.error('[Validate Coupon]', err);
    res.status(500).json({ error: 'Failed to validate coupon' });
  }
});
