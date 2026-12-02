import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CreditCard, ShieldCheck, Truck } from 'lucide-react';
import { ApiError, apiRequest, formatINR } from '../api/client';
import { useApp } from '../context/AppContext';
import { Address, CartResponse } from '../types';

export const CheckoutPage: React.FC = () => {
  const { user, flags, showToast, refreshCartCount } = useApp();
  const navigate = useNavigate();

  const [cart, setCart] = useState<CartResponse | null>(null);
  const [savedAddresses, setSavedAddresses] = useState<Address[]>([]);
  const [couponCode] = useState(() => sessionStorage.getItem('ts_coupon') || '');
  const [deliveryOption, setDeliveryOption] = useState<'standard' | 'express' | 'overnight'>('standard');

  const [customerName, setCustomerName] = useState(user?.fullName || '');
  const [customerEmail, setCustomerEmail] = useState(user?.email || '');
  const [customerPhone, setCustomerPhone] = useState(user?.phone || '+91 98450 11001');

  const [shipping, setShipping] = useState<Address>({
    fullName: user?.fullName || '',
    phone: user?.phone || '+91 98450 11001',
    line1: '',
    line2: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'India',
  });
  const [sameAsShipping, setSameAsShipping] = useState(true);
  const [billing, setBilling] = useState<Address>({
    fullName: '',
    phone: '',
    line1: '',
    line2: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'India',
  });

  const [paymentMethod, setPaymentMethod] = useState<'credit_card' | 'debit_card' | 'upi' | 'cod'>('credit_card');
  const [cardNumber, setCardNumber] = useState('4242424242424242');
  const [cardHolder, setCardHolder] = useState(user?.fullName || 'Aarav Sharma');
  const [expiryMonth, setExpiryMonth] = useState('12');
  const [expiryYear, setExpiryYear] = useState('2029');
  const [cvv, setCvv] = useState('123');
  const [upiId, setUpiId] = useState('qa@okaxis');

  const [idempotencyKey] = useState(() => `ORD-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const q = new URLSearchParams({ delivery: deliveryOption });
    if (couponCode) q.set('coupon', couponCode);
    apiRequest<CartResponse>(`/cart?${q.toString()}`)
      .then((c) => {
        if (c.items.length === 0) {
          navigate('/cart', { replace: true });
          return;
        }
        setCart(c);
      })
      .catch(() => navigate('/cart', { replace: true }));
  }, [couponCode, deliveryOption, navigate]);

  useEffect(() => {
    apiRequest<{ profile: { fullName: string; email: string; phone: string }; addresses: Address[] }>('/profile')
      .then((res) => {
        setCustomerName(res.profile.fullName);
        setCustomerEmail(res.profile.email);
        if (res.profile.phone) setCustomerPhone(res.profile.phone);
        setSavedAddresses(res.addresses);
        const def = res.addresses.find((a) => a.isDefault) || res.addresses[0];
        if (def) {
          setShipping(def);
        }
      })
      .catch(() => undefined);
  }, []);

  const submitOrder = async (simulateAction?: 'fail' | 'cancel') => {
    setError('');
    const duplicateBug = Boolean(flags.func_duplicate_order_submit);
    if (!duplicateBug) {
      setSubmitting(true);
    }

    try {
      const payload = {
        customerName,
        customerEmail,
        customerPhone,
        shippingAddress: shipping,
        sameAsShipping,
        billingAddress: sameAsShipping ? shipping : billing,
        deliveryOption,
        couponCode,
        paymentMethod,
        idempotencyKey: duplicateBug ? undefined : idempotencyKey,
        paymentDetails: {
          cardNumber,
          cardHolder,
          expiryMonth,
          expiryYear,
          cvv,
          upiId,
          simulateAction,
        },
      };

      const res = await apiRequest<{ order: { id: number; orderNumber: string } }>('/orders', {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      sessionStorage.removeItem('ts_coupon');
      await refreshCartCount();
      showToast(`Order ${res.order.orderNumber} placed successfully!`, 'success');
      navigate(`/orders/${res.order.id}`);
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Checkout failed.';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void submitOrder();
  };

  if (!cart) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Checkout &amp; Simulated Payment</h1>

      {error && (
        <div role="alert" data-testid="checkout-error" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-8 lg:grid-cols-3" noValidate>
        <div className="lg:col-span-2 space-y-6">
          {/* Customer Info */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-slate-900">1. Customer Information</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="chk-name" className="block text-xs font-semibold text-slate-600 mb-1">
                  Full Name *
                </label>
                <input
                  id="chk-name"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  data-testid="checkout-name"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label htmlFor="chk-email" className="block text-xs font-semibold text-slate-600 mb-1">
                  Email *
                </label>
                <input
                  id="chk-email"
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  data-testid="checkout-email"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label htmlFor="chk-phone" className="block text-xs font-semibold text-slate-600 mb-1">
                  Phone Number *
                </label>
                <input
                  id="chk-phone"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  data-testid="checkout-phone"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>
          </section>

          {/* Shipping & Billing Address */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">2. Shipping &amp; Billing Address</h2>
              {savedAddresses.length > 0 && (
                <select
                  aria-label="Select saved address"
                  data-testid="saved-address-select"
                  onChange={(e) => {
                    const found = savedAddresses.find((a) => String(a.id) === e.target.value);
                    if (found) setShipping(found);
                  }}
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                >
                  <option value="">Use Saved Address...</option>
                  {savedAddresses.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.label}: {a.line1}, {a.city}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="ship-line1" className="block text-xs font-semibold text-slate-600 mb-1">
                  Street Address *
                </label>
                <input
                  id="ship-line1"
                  value={shipping.line1}
                  onChange={(e) => setShipping({ ...shipping, line1: e.target.value })}
                  data-testid="shipping-line1"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label htmlFor="ship-city" className="block text-xs font-semibold text-slate-600 mb-1">
                  City *
                </label>
                <input
                  id="ship-city"
                  value={shipping.city}
                  onChange={(e) => setShipping({ ...shipping, city: e.target.value })}
                  data-testid="shipping-city"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label htmlFor="ship-state" className="block text-xs font-semibold text-slate-600 mb-1">
                  State / Province *
                </label>
                <input
                  id="ship-state"
                  value={shipping.state}
                  onChange={(e) => setShipping({ ...shipping, state: e.target.value })}
                  data-testid="shipping-state"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label htmlFor="ship-postal" className="block text-xs font-semibold text-slate-600 mb-1">
                  PIN Code *
                </label>
                <input
                  id="ship-postal"
                  value={shipping.postalCode}
                  onChange={(e) => setShipping({ ...shipping, postalCode: e.target.value })}
                  data-testid="shipping-postal"
                  placeholder="560038"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label htmlFor="ship-country" className="block text-xs font-semibold text-slate-600 mb-1">
                  Country
                </label>
                <input
                  id="ship-country"
                  value={shipping.country}
                  onChange={(e) => setShipping({ ...shipping, country: e.target.value })}
                  data-testid="shipping-country"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <label className="inline-flex items-center gap-2 text-sm text-slate-700 pt-2">
              <input
                type="checkbox"
                checked={sameAsShipping}
                onChange={(e) => setSameAsShipping(e.target.checked)}
                data-testid="same-as-shipping-checkbox"
                className="h-4 w-4 rounded border-slate-300 text-indigo-600"
              />
              Billing address same as shipping address
            </label>

            {!sameAsShipping && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 border-t border-slate-200 pt-4" data-testid="billing-address-section">
                <div className="sm:col-span-2">
                  <label htmlFor="bill-line1" className="block text-xs font-semibold text-slate-600 mb-1">
                    Billing Street Address *
                  </label>
                  <input
                    id="bill-line1"
                    value={billing.line1}
                    onChange={(e) => setBilling({ ...billing, line1: e.target.value })}
                    data-testid="billing-line1"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="bill-city" className="block text-xs font-semibold text-slate-600 mb-1">
                    Billing City *
                  </label>
                  <input
                    id="bill-city"
                    value={billing.city}
                    onChange={(e) => setBilling({ ...billing, city: e.target.value })}
                    data-testid="billing-city"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="bill-postal" className="block text-xs font-semibold text-slate-600 mb-1">
                    Billing PIN Code *
                  </label>
                  <input
                    id="bill-postal"
                    value={billing.postalCode}
                    onChange={(e) => setBilling({ ...billing, postalCode: e.target.value })}
                    data-testid="billing-postal"
                    placeholder="560038"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>
            )}
          </section>

          {/* Delivery Option */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-3">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Truck className="h-5 w-5 text-indigo-600" />
              3. Delivery Options
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {[
                { id: 'standard', label: 'Standard (3-5 days)', price: cart.subtotal >= 1999 ? 'FREE' : '₹99.00' },
                { id: 'express', label: 'Express (2 days)', price: '₹199.00' },
                { id: 'overnight', label: 'Next-Day Air', price: '₹349.00' },
              ].map((opt) => (
                <label
                  key={opt.id}
                  className={`cursor-pointer rounded-xl border p-3 text-sm ${
                    deliveryOption === opt.id ? 'border-indigo-600 bg-indigo-50' : 'border-slate-200'
                  }`}
                >
                  <input
                    type="radio"
                    name="deliveryOption"
                    value={opt.id}
                    checked={deliveryOption === opt.id}
                    onChange={() => setDeliveryOption(opt.id as 'standard' | 'express' | 'overnight')}
                    data-testid={`delivery-${opt.id}`}
                    className="sr-only"
                  />
                  <p className="font-semibold text-slate-900">{opt.label}</p>
                  <p className="text-xs text-slate-600 mt-1">{opt.price}</p>
                </label>
              ))}
            </div>
          </section>

          {/* Simulated Payment Gateway */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-indigo-600" />
              4. Simulated Payment Gateway
            </h2>
            <p className="text-xs text-slate-500">
              Sandbox mode only — no real money is charged. Card ending in <code>0000</code> simulates a bank decline.
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { id: 'credit_card', label: 'Credit Card' },
                { id: 'debit_card', label: 'Debit Card' },
                { id: 'upi', label: 'UPI' },
                { id: 'cod', label: 'Cash on Delivery' },
              ].map((pm) => (
                <button
                  key={pm.id}
                  type="button"
                  onClick={() => setPaymentMethod(pm.id as typeof paymentMethod)}
                  data-testid={`payment-method-${pm.id}`}
                  className={`rounded-lg border px-3 py-2 text-xs font-semibold ${
                    paymentMethod === pm.id
                      ? 'border-indigo-600 bg-indigo-600 text-white'
                      : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {pm.label}
                </button>
              ))}
            </div>

            {(paymentMethod === 'credit_card' || paymentMethod === 'debit_card') && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-4 pt-2">
                <div className="sm:col-span-2">
                  <label htmlFor="card-number" className="block text-xs font-semibold text-slate-600 mb-1">
                    Card Number
                  </label>
                  <input
                    id="card-number"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    data-testid="payment-card-number"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="card-holder" className="block text-xs font-semibold text-slate-600 mb-1">
                    Cardholder Name
                  </label>
                  <input
                    id="card-holder"
                    value={cardHolder}
                    onChange={(e) => setCardHolder(e.target.value)}
                    data-testid="payment-card-holder"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="card-exp-month" className="block text-xs font-semibold text-slate-600 mb-1">
                    Exp Month
                  </label>
                  <input
                    id="card-exp-month"
                    value={expiryMonth}
                    onChange={(e) => setExpiryMonth(e.target.value)}
                    data-testid="payment-exp-month"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="card-exp-year" className="block text-xs font-semibold text-slate-600 mb-1">
                    Exp Year
                  </label>
                  <input
                    id="card-exp-year"
                    value={expiryYear}
                    onChange={(e) => setExpiryYear(e.target.value)}
                    data-testid="payment-exp-year"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="card-cvv" className="block text-xs font-semibold text-slate-600 mb-1">
                    CVV
                  </label>
                  <input
                    id="card-cvv"
                    value={cvv}
                    onChange={(e) => setCvv(e.target.value)}
                    data-testid="payment-cvv"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
                  />
                </div>
              </div>
            )}

            {paymentMethod === 'upi' && (
              <div>
                <label htmlFor="upi-id" className="block text-xs font-semibold text-slate-600 mb-1">
                  UPI ID (use <code>fail@upi</code> to simulate failure)
                </label>
                <input
                  id="upi-id"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  data-testid="payment-upi-id"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            )}

            <div className="flex flex-wrap gap-2 pt-2">
              <button
                type="button"
                onClick={() => void submitOrder('fail')}
                data-testid="simulate-payment-fail"
                className="rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
              >
                Simulate Payment Failure
              </button>
              <button
                type="button"
                onClick={() => void submitOrder('cancel')}
                data-testid="simulate-payment-cancel"
                className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-100"
              >
                Cancel Payment
              </button>
            </div>
          </section>
        </div>

        {/* Summary */}
        <aside className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm h-fit space-y-4">
          <h2 className="text-lg font-bold text-slate-900">Order Summary</h2>
          <ul className="divide-y divide-slate-100 text-sm">
            {cart.items.map((item) => (
              <li key={item.id} className="flex justify-between py-2">
                <span className="text-slate-700">
                  {item.name} &times; {item.quantity}
                </span>
                <span className="font-semibold text-slate-900">{formatINR(item.price * item.quantity)}</span>
              </li>
            ))}
          </ul>

          <div className="space-y-2 border-t border-slate-200 pt-4 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span>{formatINR(cart.subtotal)}</span>
            </div>
            <div className="flex justify-between text-emerald-700">
              <span>Discount</span>
              <span>-{formatINR(cart.discountAmount)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Tax</span>
              <span>{formatINR(cart.taxAmount)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Shipping</span>
              <span>{formatINR(cart.shippingAmount)}</span>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-3 text-base font-bold text-slate-900">
              <span>Total</span>
              <span data-testid="checkout-total">{formatINR(cart.totalAmount)}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            data-testid="place-order-button"
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            <ShieldCheck className="h-4 w-4" />
            {submitting
              ? 'Processing...'
              : flags.ui_place_order_typo
                ? 'Place Orderr'
                : 'Place Order'}
          </button>
        </aside>
      </form>
    </div>
  );
};
