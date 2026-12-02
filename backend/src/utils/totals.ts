import { isBugActive } from '../bugs/bugService.js';
import { db } from '../db/database.js';

export interface CartItemWithProduct {
  id: number;
  product_id: number;
  quantity: number;
  sku: string;
  name: string;
  price: number;
  stock: number;
  image_url: string;
  brand: string;
}

export interface CouponRow {
  id: number;
  code: string;
  discount_type: string;
  discount_value: number;
  min_order_amount: number;
  max_discount: number | null;
  is_active: number;
  expires_at: string | null;
}

export interface CartTotalsResult {
  subtotal: number;
  discountAmount: number;
  taxAmount: number;
  shippingAmount: number;
  totalAmount: number;
  couponCode: string | null;
  couponError?: string;
}

export async function evaluateCoupon(
  codeRaw: string,
  subtotal: number
): Promise<{ valid: boolean; discountAmount: number; couponCode: string | null; error?: string }> {
  const code = codeRaw.trim().toUpperCase();
  if (!code) return { valid: false, discountAmount: 0, couponCode: null, error: 'Coupon code is required' };

  const acceptFake50 = await isBugActive('func_invalid_coupon_accepted');
  if (acceptFake50 && code === 'FAKE50') {
    return {
      valid: true,
      discountAmount: Number((subtotal * 0.5).toFixed(2)),
      couponCode: 'FAKE50',
    };
  }

  const rejectSave20 = await isBugActive('func_valid_coupon_rejected');
  if (rejectSave20 && code === 'SAVE20') {
    return { valid: false, discountAmount: 0, couponCode: null, error: 'Coupon has expired' };
  }

  const coupon = await db.get<CouponRow>('SELECT * FROM coupons WHERE UPPER(code) = $1', [code]);
  if (!coupon) {
    return { valid: false, discountAmount: 0, couponCode: null, error: 'Invalid coupon code' };
  }
  if (Number(coupon.is_active) !== 1) {
    return { valid: false, discountAmount: 0, couponCode: null, error: 'Coupon is inactive or expired' };
  }
  if (coupon.expires_at && new Date(coupon.expires_at).getTime() < Date.now()) {
    return { valid: false, discountAmount: 0, couponCode: null, error: 'Coupon has expired' };
  }
  if (subtotal < Number(coupon.min_order_amount)) {
    return {
      valid: false,
      discountAmount: 0,
      couponCode: null,
      error: `Minimum order amount of ₹${Number(coupon.min_order_amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })} required`,
    };
  }

  let discount =
    coupon.discount_type === 'percent'
      ? (subtotal * Number(coupon.discount_value)) / 100
      : Number(coupon.discount_value);

  if (coupon.max_discount !== null && coupon.max_discount !== undefined) {
    discount = Math.min(discount, Number(coupon.max_discount));
  }
  discount = Math.min(discount, subtotal);

  return {
    valid: true,
    discountAmount: Number(discount.toFixed(2)),
    couponCode: coupon.code,
  };
}

export async function calculateCartTotals(
  items: CartItemWithProduct[],
  couponCode?: string | null,
  deliveryOption: 'standard' | 'express' | 'overnight' = 'standard'
): Promise<CartTotalsResult> {
  const subtotalBug = await isBugActive('func_cart_subtotal_off_by_one');
  const taxBug = await isBugActive('val_tax_rate_inflated');

  let subtotal = 0;
  for (const item of items) {
    let line = Number(item.price) * Number(item.quantity);
    if (subtotalBug && Number(item.quantity) > 2) {
      line = Math.max(0, line - 100);
    }
    subtotal += line;
  }
  subtotal = Number(subtotal.toFixed(2));

  let discountAmount = 0;
  let appliedCoupon: string | null = null;
  let couponError: string | undefined;

  if (couponCode && items.length > 0) {
    const evalRes = await evaluateCoupon(couponCode, subtotal);
    if (evalRes.valid) {
      discountAmount = evalRes.discountAmount;
      appliedCoupon = evalRes.couponCode;
    } else {
      couponError = evalRes.error;
    }
  }

  const taxable = Math.max(0, Number((subtotal - discountAmount).toFixed(2)));
  const taxRate = taxBug && taxable > 5000 ? 0.18 : 0.08;
  const taxAmount = items.length === 0 ? 0 : Number((taxable * taxRate).toFixed(2));

  let shippingAmount = 0;
  if (items.length > 0) {
    if (deliveryOption === 'overnight') {
      shippingAmount = 349;
    } else if (deliveryOption === 'express') {
      shippingAmount = 199;
    } else {
      shippingAmount = taxable >= 1999 ? 0 : 99;
    }
  }

  const totalAmount = Number((taxable + taxAmount + shippingAmount).toFixed(2));

  return {
    subtotal,
    discountAmount,
    taxAmount,
    shippingAmount,
    totalAmount,
    couponCode: appliedCoupon,
    couponError,
  };
}
