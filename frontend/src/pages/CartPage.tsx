import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, Tag, Trash2 } from 'lucide-react';
import { ApiError, apiRequest, formatINR, resolveAssetUrl } from '../api/client';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { useApp } from '../context/AppContext';
import { CartResponse } from '../types';

export const CartPage: React.FC = () => {
  const { flags, showToast, refreshCartCount } = useApp();
  const navigate = useNavigate();

  const [cart, setCart] = useState<CartResponse | null>(null);
  const [couponInput, setCouponInput] = useState(() => sessionStorage.getItem('ts_coupon') || '');
  const [appliedCoupon, setAppliedCoupon] = useState(() => sessionStorage.getItem('ts_coupon') || '');
  const [couponError, setCouponError] = useState('');
  const [loading, setLoading] = useState(true);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  const loadCart = useCallback(async (couponCode = appliedCoupon) => {
    setLoading(true);
    try {
      const q = couponCode ? `?coupon=${encodeURIComponent(couponCode)}` : '';
      const data = await apiRequest<CartResponse>(`/cart${q}`);
      setCart(data);
      if (data.couponError) {
        setCouponError(data.couponError);
      } else {
        setCouponError('');
      }
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Failed to load cart.', 'error');
    } finally {
      setLoading(false);
    }
  }, [appliedCoupon, showToast]);

  useEffect(() => {
    void loadCart();
  }, [loadCart]);

  const handleUpdateQty = async (itemId: number, currentQty: number, delta: number) => {
    // BUG-009: Clicking + increases quantity by 2 instead of 1
    const actualDelta = delta > 0 && flags.func_cart_increment_by_two ? 2 : delta;
    const nextQty = currentQty + actualDelta;
    if (nextQty < 1) {
      await handleRemoveItem(itemId);
      return;
    }

    try {
      const updated = await apiRequest<CartResponse>(`/cart/${itemId}`, {
        method: 'PUT',
        body: JSON.stringify({ quantity: nextQty, coupon: appliedCoupon }),
      });
      setCart(updated);
      await refreshCartCount();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Could not update quantity.', 'error');
    }
  };

  const handleSetQty = async (itemId: number, quantity: number) => {
    if (Number.isNaN(quantity) || quantity < 1) return;
    try {
      const updated = await apiRequest<CartResponse>(`/cart/${itemId}`, {
        method: 'PUT',
        body: JSON.stringify({ quantity, coupon: appliedCoupon }),
      });
      setCart(updated);
      await refreshCartCount();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Invalid quantity.', 'error');
    }
  };

  const handleRemoveItem = async (itemId: number) => {
    try {
      const updated = await apiRequest<CartResponse>(
        `/cart/${itemId}${appliedCoupon ? `?coupon=${encodeURIComponent(appliedCoupon)}` : ''}`,
        { method: 'DELETE' }
      );

      // BUG-014: Removing item leaves subtotal/total stale in UI until page reload
      if (flags.func_remove_cart_stale_total && cart) {
        setCart({
          ...cart,
          items: updated.items,
        });
      } else {
        setCart(updated);
      }
      await refreshCartCount();
      showToast('Item removed from cart.', 'info');
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Failed to remove item.', 'error');
    }
  };

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError('');
    const code = couponInput.trim().toUpperCase();
    if (!code) {
      sessionStorage.removeItem('ts_coupon');
      setAppliedCoupon('');
      await loadCart('');
      return;
    }
    try {
      await apiRequest('/coupons/validate', {
        method: 'POST',
        body: JSON.stringify({ code, subtotal: cart?.subtotal || 0 }),
      });
      sessionStorage.setItem('ts_coupon', code);
      setAppliedCoupon(code);
      await loadCart(code);
      showToast(`Coupon ${code} applied!`, 'success');
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Invalid coupon code.';
      setCouponError(msg);
      showToast(msg, 'error');
    }
  };

  const handleClearCart = async () => {
    setConfirmClearOpen(false);
    await apiRequest('/cart', { method: 'DELETE' });
    sessionStorage.removeItem('ts_coupon');
    setAppliedCoupon('');
    setCouponInput('');
    await loadCart('');
    await refreshCartCount();
    showToast('Cart cleared.', 'info');
  };

  if (loading && !cart) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
      </div>
    );
  }

  const isEmpty = !cart || cart.items.length === 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">Shopping Cart</h1>
        {!isEmpty && (
          <button
            type="button"
            onClick={() => setConfirmClearOpen(true)}
            data-testid="clear-cart-button"
            className="text-sm font-medium text-red-600 hover:text-red-700"
          >
            Clear Cart
          </button>
        )}
      </div>

      {isEmpty ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center" data-testid="empty-cart-state">
          <ShoppingBag className="mx-auto h-12 w-12 text-slate-300" />
          <h2 className="mt-4 text-lg font-semibold text-slate-900">Your cart is empty</h2>
          <p className="mt-1 text-sm text-slate-500">Add products from the catalog before checking out.</p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              to="/products"
              className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Browse Products
            </Link>
            <button
              type="button"
              disabled
              data-testid="checkout-button"
              className="rounded-lg bg-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-500 cursor-not-allowed"
            >
              Proceed to Checkout
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-4" data-testid="cart-items-list">
            {cart.items.map((item) => (
              <div
                key={item.id}
                data-testid={`cart-item-${item.productId}`}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
              >
                <div className="flex items-center gap-4">
                  <img
                    src={resolveAssetUrl(item.imageUrl)}
                    alt={item.name}
                    className="h-20 w-20 rounded-xl object-cover bg-slate-100 shrink-0"
                  />
                  <div>
                    <Link to={`/products/${item.productId}`} className="font-semibold text-slate-900 hover:text-indigo-600">
                      {item.name}
                    </Link>
                    <p className="text-xs text-slate-500 font-mono">SKU: {item.sku}</p>
                    <p className="mt-1 text-sm font-bold text-slate-800">{formatINR(item.price)} each</p>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-4">
                  <div className="inline-flex items-center rounded-lg border border-slate-300">
                    <button
                      type="button"
                      onClick={() => handleUpdateQty(item.id, item.quantity, -1)}
                      aria-label="Decrease quantity"
                      data-testid={`cart-decrease-${item.productId}`}
                      className="p-2 text-slate-600 hover:bg-slate-100"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <input
                      type="number"
                      min={1}
                      value={item.quantity}
                      onChange={(e) => handleSetQty(item.id, Number(e.target.value))}
                      aria-label="Quantity"
                      data-testid="cart-quantity"
                      className="w-14 border-x border-slate-300 py-1.5 text-center text-sm font-semibold"
                    />
                    <button
                      type="button"
                      onClick={() => handleUpdateQty(item.id, item.quantity, 1)}
                      aria-label="Increase quantity"
                      data-testid={`cart-increase-${item.productId}`}
                      className="p-2 text-slate-600 hover:bg-slate-100"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>

                  <p className="w-24 text-right font-bold text-slate-900" data-testid={`cart-line-total-${item.productId}`}>
                    {formatINR(item.price * item.quantity)}
                  </p>

                  <button
                    type="button"
                    onClick={() => handleRemoveItem(item.id)}
                    aria-label={`Remove ${item.name}`}
                    data-testid={`cart-remove-${item.productId}`}
                    className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <aside className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm h-fit space-y-5">
            <h2 className="text-lg font-bold text-slate-900">Order Summary</h2>

            <form onSubmit={handleApplyCoupon} className="space-y-2">
              <label htmlFor="coupon-code" className="block text-xs font-semibold text-slate-600">
                Discount Coupon (Try: WELCOME10, SAVE20, FLAT500)
              </label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    id="coupon-code"
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    data-testid="coupon-input"
                    placeholder="Enter coupon code"
                    className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm uppercase"
                  />
                </div>
                <button
                  type="submit"
                  data-testid="apply-coupon-button"
                  className="rounded-lg border border-indigo-600 px-3.5 py-2 text-sm font-semibold text-indigo-600 hover:bg-indigo-50"
                >
                  Apply
                </button>
              </div>
              {couponError && (
                <p className="text-xs font-medium text-red-600" data-testid="coupon-error">
                  {couponError}
                </p>
              )}
              {cart.couponCode && (
                <p className="text-xs font-medium text-emerald-700" data-testid="coupon-applied-badge">
                  Applied: {cart.couponCode} (-{formatINR(cart.discountAmount)})
                </p>
              )}
            </form>

            <div className="space-y-2.5 border-t border-slate-200 pt-4 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span data-testid="cart-subtotal">{formatINR(cart.subtotal)}</span>
              </div>
              <div className="flex justify-between text-emerald-700">
                <span>Discount</span>
                <span data-testid="cart-discount">-{formatINR(cart.discountAmount)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Estimated Tax (8%)</span>
                <span data-testid="cart-tax">{formatINR(cart.taxAmount)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Shipping (Free over ₹1,999)</span>
                <span data-testid="cart-shipping">
                  {cart.shippingAmount === 0 ? 'FREE' : formatINR(cart.shippingAmount)}
                </span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-3 text-base font-bold text-slate-900">
                <span>Total</span>
                <span data-testid="cart-total">{formatINR(cart.totalAmount)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate('/checkout')}
              data-testid="checkout-button"
              className="w-full rounded-xl bg-indigo-600 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Proceed to Checkout
            </button>
          </aside>
        </div>
      )}

      <ConfirmDialog
        open={confirmClearOpen}
        title="Clear Shopping Cart?"
        message="This will remove all items currently in your cart."
        confirmLabel="Yes, Clear Cart"
        danger
        onConfirm={handleClearCart}
        onCancel={() => setConfirmClearOpen(false)}
      />
    </div>
  );
};
