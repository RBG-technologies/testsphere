import crypto from 'node:crypto';
import { Router } from 'express';
import { isBugActive } from '../bugs/bugService.js';
import { config } from '../config/env.js';
import { db } from '../db/database.js';
import { authenticate } from '../middleware/auth.js';
import { calculateCartTotals, CartItemWithProduct } from '../utils/totals.js';
import { validateEmail, validatePhone, validatePostalCode } from '../utils/validators.js';

export const orderRouter = Router();

interface AddressInput {
  fullName?: string;
  phone?: string;
  line1?: string;
  line2?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
}

interface PaymentInput {
  cardNumber?: string;
  cardHolder?: string;
  expiryMonth?: string;
  expiryYear?: string;
  cvv?: string;
  upiId?: string;
  simulateCancel?: boolean;
  simulateAction?: 'success' | 'fail' | 'cancel';
}

async function validateAddressFields(addr: AddressInput, label: string, skipCityValidation: boolean): Promise<string | null> {
  if (!addr || !addr.line1?.trim()) return `${label} street address (line1) is required`;
  if (!skipCityValidation && !addr.city?.trim()) return `${label} city is required`;
  if (!addr.state?.trim()) return `${label} state is required`;

  const postalCheck = await validatePostalCode(addr.postalCode || '');
  if (!postalCheck.valid) return `${label}: ${postalCheck.error}`;

  return null;
}

async function processSimulatedPayment(
  method: string,
  payment: PaymentInput
): Promise<{ ok: boolean; status: number; paymentStatus: string; reference: string; error?: string }> {
  if (payment.simulateCancel || payment.simulateAction === 'cancel') {
    return { ok: false, status: 400, paymentStatus: 'Cancelled', reference: '', error: 'Payment was cancelled by user' };
  }
  if (payment.simulateAction === 'fail') {
    return { ok: false, status: 402, paymentStatus: 'Failed', reference: '', error: 'Simulated payment gateway declined the transaction' };
  }

  if (method === 'cod') {
    return {
      ok: true,
      status: 200,
      paymentStatus: 'Pending (COD)',
      reference: `COD-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
    };
  }

  if (method === 'upi') {
    const upi = (payment.upiId || '').trim();
    if (!/^[\w.-]+@[\w.-]+$/.test(upi)) {
      return { ok: false, status: 400, paymentStatus: 'Failed', reference: '', error: 'Invalid UPI ID format (e.g. name@upi)' };
    }
    if (upi.toLowerCase().startsWith('fail@')) {
      return { ok: false, status: 402, paymentStatus: 'Failed', reference: '', error: 'UPI transaction declined by bank' };
    }
    return {
      ok: true,
      status: 200,
      paymentStatus: 'Paid',
      reference: `UPI-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
    };
  }

  if (method === 'credit_card' || method === 'debit_card') {
    const digits = (payment.cardNumber || '').replace(/[\s-]/g, '');
    if (!/^\d{16}$/.test(digits)) {
      return { ok: false, status: 400, paymentStatus: 'Failed', reference: '', error: 'Card number must be 16 digits' };
    }
    if (digits.endsWith('0002') || digits.endsWith('0000')) {
      return { ok: false, status: 402, paymentStatus: 'Failed', reference: '', error: 'Payment declined by issuing bank (test decline card)' };
    }
    const cvv = (payment.cvv || '').trim();
    if (!/^\d{3,4}$/.test(cvv)) {
      return { ok: false, status: 400, paymentStatus: 'Failed', reference: '', error: 'Invalid CVV (must be 3 or 4 digits)' };
    }
    const expMonth = Number(payment.expiryMonth);
    const expYear = Number(payment.expiryYear);
    if (!expMonth || expMonth < 1 || expMonth > 12 || !expYear) {
      return { ok: false, status: 400, paymentStatus: 'Failed', reference: '', error: 'Invalid card expiry date' };
    }

    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth() + 1;
    const isExpired = expYear < currentYear || (expYear === currentYear && expMonth < currentMonth);

    const expiredCvv999Bug = await isBugActive('val_expired_card_cvv_999');
    if (isExpired && !(expiredCvv999Bug && cvv === '999')) {
      return { ok: false, status: 400, paymentStatus: 'Failed', reference: '', error: 'Card is expired' };
    }

    return {
      ok: true,
      status: 200,
      paymentStatus: 'Paid',
      reference: `CARD-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
    };
  }

  return { ok: false, status: 400, paymentStatus: 'Failed', reference: '', error: 'Unsupported payment method' };
}

orderRouter.post('/', authenticate, async (req, res) => {
  try {
    const body = req.body || {};
    const {
      customerName,
      customerEmail,
      customerPhone,
      shippingAddress,
      billingAddress,
      sameAsShipping = true,
      deliveryOption = 'standard',
      couponCode,
      payment,
      paymentDetails,
      idempotencyKey,
    } = body;
    const effectivePayment = payment || paymentDetails || {};

    let paymentMethod = body.paymentMethod;
    const missingPayMethodBug = await isBugActive('api_order_missing_payment_method');
    if (!paymentMethod) {
      if (missingPayMethodBug) {
        paymentMethod = 'cod';
      } else {
        res.status(400).json({ error: 'paymentMethod is required (credit_card, debit_card, upi, or cod)' });
        return;
      }
    }

    // Idempotency duplicate order prevention (unless BUG-016 active)
    const allowDuplicateOrders = await isBugActive('func_duplicate_order_submit');
    if (!allowDuplicateOrders && idempotencyKey) {
      const existingOrder = await db.get<{ id: number; order_number: string }>(
        'SELECT id, order_number FROM orders WHERE user_id = $1 AND idempotency_key = $2',
        [req.user!.id, String(idempotencyKey)]
      );
      if (existingOrder) {
        res.status(409).json({
          error: `Duplicate order prevented. Order ${existingOrder.order_number} already processed.`,
          existingOrderId: existingOrder.id,
          orderNumber: existingOrder.order_number,
        });
        return;
      }
    }

    const cartItems = await db.query<CartItemWithProduct>(
      `SELECT ci.id, ci.product_id, ci.quantity, p.sku, p.name, p.price, p.stock, p.image_url, p.brand
       FROM cart_items ci
       JOIN products p ON p.id = ci.product_id
       WHERE ci.user_id = $1`,
      [req.user!.id]
    );

    if (cartItems.length === 0) {
      res.status(400).json({ error: 'Cannot place order with an empty cart' });
      return;
    }

    if (!customerName || !String(customerName).trim()) {
      res.status(400).json({ error: 'Customer name is required' });
      return;
    }
    const emailCheck = await validateEmail(customerEmail || req.user!.email);
    if (!emailCheck.valid) {
      res.status(400).json({ error: emailCheck.error });
      return;
    }
    const phoneCheck = await validatePhone(customerPhone || '');
    if (!phoneCheck.valid) {
      res.status(400).json({ error: phoneCheck.error });
      return;
    }

    const skipCityBug = await isBugActive('func_checkout_skip_city');
    const shipErr = await validateAddressFields(shippingAddress, 'Shipping address', skipCityBug);
    if (shipErr) {
      res.status(400).json({ error: shipErr });
      return;
    }

    const effectiveBilling = sameAsShipping ? shippingAddress : billingAddress;
    if (!sameAsShipping) {
      const billErr = await validateAddressFields(effectiveBilling, 'Billing address', false);
      if (billErr) {
        res.status(400).json({ error: billErr });
        return;
      }
    }

    const allowZeroStock = await isBugActive('func_order_zero_stock');
    if (!allowZeroStock) {
      for (const item of cartItems) {
        if (Number(item.stock) < Number(item.quantity)) {
          res.status(400).json({
            error: `Insufficient stock for ${item.name} (available: ${item.stock}, requested: ${item.quantity})`,
          });
          return;
        }
      }
    }

    const paymentResult = await processSimulatedPayment(paymentMethod, effectivePayment);
    if (!paymentResult.ok) {
      res.status(paymentResult.status).json({ error: paymentResult.error, paymentStatus: paymentResult.paymentStatus });
      return;
    }

    const totals = await calculateCartTotals(cartItems, couponCode, deliveryOption);
    const orderNumber = `${config.appEnv}-ORD-${Math.floor(100000 + Math.random() * 900000)}`;
    const initialStatus = paymentMethod === 'cod' ? 'Pending' : 'Pending';

    const orderInsert = await db.run(
      `INSERT INTO orders (order_number, user_id, status, subtotal, discount_amount, tax_amount, shipping_amount, total_amount, coupon_code, delivery_option, payment_method, payment_status, payment_reference, idempotency_key, customer_name, customer_email, customer_phone, shipping_address_json, billing_address_json)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19)`,
      [
        orderNumber,
        req.user!.id,
        initialStatus,
        totals.subtotal,
        totals.discountAmount,
        totals.taxAmount,
        totals.shippingAmount,
        totals.totalAmount,
        totals.couponCode,
        deliveryOption,
        paymentMethod,
        paymentResult.paymentStatus,
        paymentResult.reference,
        idempotencyKey ? String(idempotencyKey) : null,
        String(customerName).trim(),
        String(customerEmail || req.user!.email).trim(),
        String(customerPhone).trim(),
        JSON.stringify(shippingAddress),
        JSON.stringify(effectiveBilling),
      ]
    );

    const orderId = orderInsert.lastInsertRowid;

    for (const item of cartItems) {
      const lineTotal = Number((Number(item.price) * Number(item.quantity)).toFixed(2));
      await db.run(
        `INSERT INTO order_items (order_id, product_id, product_name, unit_price, quantity, line_total)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [orderId, item.product_id, item.name, Number(item.price), Number(item.quantity), lineTotal]
      );
      await db.run(`UPDATE products SET stock = stock - $1 WHERE id = $2`, [Number(item.quantity), item.product_id]);
    }

    await db.run(
      `INSERT INTO order_tracking_events (order_id, status, note) VALUES ($1, $2, $3)`,
      [orderId, initialStatus, `Order placed via ${paymentMethod.toUpperCase()} (${paymentResult.reference}).`]
    );

    await db.run('DELETE FROM cart_items WHERE user_id = $1', [req.user!.id]);

    res.status(201).json({
      order: {
        id: orderId,
        orderNumber,
        status: initialStatus,
        paymentStatus: paymentResult.paymentStatus,
        paymentReference: paymentResult.reference,
        ...totals,
      },
    });
  } catch (err) {
    console.error('[Create Order]', err);
    res.status(500).json({ error: 'Failed to place order' });
  }
});

orderRouter.get('/', authenticate, async (req, res) => {
  try {
    const orders = await db.query<{
      id: number;
      order_number: string;
      status: string;
      subtotal: number;
      discount_amount: number;
      tax_amount: number;
      shipping_amount: number;
      total_amount: number;
      coupon_code: string | null;
      delivery_option: string;
      payment_method: string;
      payment_status: string;
      created_at: string;
    }>(
      `SELECT id, order_number, status, subtotal, discount_amount, tax_amount, shipping_amount, total_amount,
              coupon_code, delivery_option, payment_method, payment_status, created_at
       FROM orders WHERE user_id = $1 ORDER BY id DESC`,
      [req.user!.id]
    );

    res.json({
      orders: orders.map((o) => ({
        id: o.id,
        orderNumber: o.order_number,
        status: o.status,
        subtotal: Number(o.subtotal),
        discountAmount: Number(o.discount_amount),
        taxAmount: Number(o.tax_amount),
        shippingAmount: Number(o.shipping_amount),
        totalAmount: Number(o.total_amount),
        couponCode: o.coupon_code,
        deliveryOption: o.delivery_option,
        paymentMethod: o.payment_method,
        paymentStatus: o.payment_status,
        createdAt: o.created_at,
      })),
    });
  } catch (err) {
    console.error('[List Orders]', err);
    res.status(500).json({ error: 'Failed to load orders' });
  }
});

orderRouter.get('/:id', authenticate, async (req, res) => {
  try {
    const orderId = Number(req.params.id);
    if (Number.isNaN(orderId)) {
      res.status(400).json({ error: 'Invalid order ID' });
      return;
    }

    const isPrivileged = ['admin', 'qa_tester', 'developer', 'instructor'].includes(req.user!.role);
    const order = await db.get<Record<string, unknown>>(
      isPrivileged ? 'SELECT * FROM orders WHERE id = $1' : 'SELECT * FROM orders WHERE id = $1 AND user_id = $2',
      isPrivileged ? [orderId] : [orderId, req.user!.id]
    );

    if (!order) {
      res.status(404).json({ error: 'Order not found' });
      return;
    }

    const items = await db.query('SELECT * FROM order_items WHERE order_id = $1', [orderId]);
    const tracking = await db.query(
      'SELECT id, status, note, created_at FROM order_tracking_events WHERE order_id = $1 ORDER BY id ASC',
      [orderId]
    );

    const wrongStatusBug = await isBugActive('api_order_wrong_status');
    const returnedStatus =
      wrongStatusBug && order.status === 'Pending' ? 'Confirmed' : String(order.status);

    res.json({
      order: {
        id: Number(order.id),
        orderNumber: order.order_number,
        status: returnedStatus,
        subtotal: Number(order.subtotal),
        discountAmount: Number(order.discount_amount),
        taxAmount: Number(order.tax_amount),
        shippingAmount: Number(order.shipping_amount),
        totalAmount: Number(order.total_amount),
        couponCode: order.coupon_code,
        deliveryOption: order.delivery_option,
        paymentMethod: order.payment_method,
        paymentStatus: order.payment_status,
        paymentReference: order.payment_reference,
        customerName: order.customer_name,
        customerEmail: order.customer_email,
        customerPhone: order.customer_phone,
        shippingAddress: JSON.parse(String(order.shipping_address_json)),
        billingAddress: JSON.parse(String(order.billing_address_json)),
        createdAt: order.created_at,
        items: items.map((it) => ({
          id: Number(it.id),
          productId: Number(it.product_id),
          productName: it.product_name,
          unitPrice: Number(it.unit_price),
          quantity: Number(it.quantity),
          lineTotal: Number(it.line_total),
        })),
        trackingEvents: tracking.map((t) => ({
          id: Number(t.id),
          status: t.status,
          note: t.note,
          createdAt: t.created_at,
        })),
      },
    });
  } catch (err) {
    console.error('[Get Order Detail]', err);
    res.status(500).json({ error: 'Failed to load order details' });
  }
});

orderRouter.post('/:id/cancel', authenticate, async (req, res) => {
  try {
    const orderId = Number(req.params.id);
    const order = await db.get<{ id: number; user_id: number; status: string }>(
      'SELECT id, user_id, status FROM orders WHERE id = $1 AND user_id = $2',
      [orderId, req.user!.id]
    );
    if (!order) {
      res.status(404).json({ error: 'Order not found' });
      return;
    }
    if (!['Pending', 'Confirmed', 'Processing'].includes(order.status)) {
      res.status(400).json({ error: `Cannot cancel order in "${order.status}" status` });
      return;
    }

    await db.run(
      `UPDATE orders SET status = 'Cancelled', payment_status = 'Refunded', updated_at = CURRENT_TIMESTAMP WHERE id = $1`,
      [orderId]
    );

    const skipRestock = await isBugActive('func_cancel_no_restock');
    if (!skipRestock) {
      const items = await db.query<{ product_id: number; quantity: number }>(
        'SELECT product_id, quantity FROM order_items WHERE order_id = $1',
        [orderId]
      );
      for (const item of items) {
        await db.run('UPDATE products SET stock = stock + $1 WHERE id = $2', [item.quantity, item.product_id]);
      }
    }

    await db.run(
      `INSERT INTO order_tracking_events (order_id, status, note) VALUES ($1, 'Cancelled', $2)`,
      [orderId, 'Order cancelled by customer.']
    );

    res.json({ message: 'Order cancelled successfully', status: 'Cancelled' });
  } catch (err) {
    console.error('[Cancel Order]', err);
    res.status(500).json({ error: 'Failed to cancel order' });
  }
});

orderRouter.post('/:id/return', authenticate, async (req, res) => {
  try {
    const orderId = Number(req.params.id);
    const reason = String(req.body?.reason || 'Customer requested return').trim();
    const order = await db.get<{ id: number; user_id: number; status: string }>(
      'SELECT id, user_id, status FROM orders WHERE id = $1 AND user_id = $2',
      [orderId, req.user!.id]
    );
    if (!order) {
      res.status(404).json({ error: 'Order not found' });
      return;
    }
    if (order.status !== 'Delivered') {
      res.status(400).json({ error: 'Only Delivered orders can be returned' });
      return;
    }

    await db.run(
      `UPDATE orders SET status = 'Returned', payment_status = 'Refund Initiated', updated_at = CURRENT_TIMESTAMP WHERE id = $1`,
      [orderId]
    );
    await db.run(
      `INSERT INTO order_tracking_events (order_id, status, note) VALUES ($1, 'Returned', $2)`,
      [orderId, `Return requested: ${reason}`]
    );

    res.json({ message: 'Return initiated successfully', status: 'Returned' });
  } catch (err) {
    console.error('[Return Order]', err);
    res.status(500).json({ error: 'Failed to initiate return' });
  }
});
