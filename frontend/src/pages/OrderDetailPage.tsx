import React, { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Clock } from 'lucide-react';
import { ApiError, apiRequest, formatINR } from '../api/client';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { useApp } from '../context/AppContext';
import { OrderDetail } from '../types';

export const OrderDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { showToast } = useApp();

  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [confirmAction, setConfirmAction] = useState<'cancel' | 'return' | null>(null);

  const loadOrder = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest<{ order: OrderDetail }>(`/orders/${id}`);
      setOrder(res.order);
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Order not found.', 'error');
    } finally {
      setLoading(false);
    }
  }, [id, showToast]);

  useEffect(() => {
    void loadOrder();
  }, [loadOrder]);

  const executeOrderAction = async () => {
    if (!order || !confirmAction) return;
    const action = confirmAction;
    setConfirmAction(null);
    try {
      await apiRequest(`/orders/${order.id}/${action}`, {
        method: 'POST',
        body: JSON.stringify({ reason: `Customer requested ${action}` }),
      });
      showToast(action === 'cancel' ? 'Order cancelled.' : 'Return request submitted.', 'info');
      await loadOrder();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Action failed.', 'error');
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="text-center py-12">
        <p className="font-semibold text-slate-800">Order not found.</p>
        <Link to="/orders" className="mt-3 inline-block text-indigo-600 font-medium">
          &larr; Back to Orders
        </Link>
      </div>
    );
  }

  const canCancel = ['Pending', 'Confirmed', 'Processing'].includes(order.status);
  const canReturn = order.status === 'Delivered';

  return (
    <div className="space-y-6">
      <Link to="/orders" className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-indigo-600">
        <ArrowLeft className="h-4 w-4" /> Back to Orders
      </Link>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold font-mono text-slate-900" data-testid="order-detail-number">
            {order.orderNumber}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Placed {new Date(order.createdAt).toLocaleString()} &bull; Payment: {order.paymentMethod.toUpperCase()} (
            {order.paymentStatus})
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span
            data-testid="order-detail-status"
            className="rounded-full bg-indigo-100 px-3.5 py-1 text-sm font-bold text-indigo-800"
          >
            {order.status}
          </span>
          {canCancel && (
            <button
              type="button"
              onClick={() => setConfirmAction('cancel')}
              data-testid="cancel-order-button"
              className="rounded-lg border border-red-300 px-3.5 py-2 text-sm font-semibold text-red-700 hover:bg-red-50"
            >
              Cancel Order
            </button>
          )}
          {canReturn && (
            <button
              type="button"
              onClick={() => setConfirmAction('return')}
              data-testid="return-order-button"
              className="rounded-lg border border-amber-300 px-3.5 py-2 text-sm font-semibold text-amber-800 hover:bg-amber-50"
            >
              Return Order
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 mb-4">Order Items</h2>
            <div className="divide-y divide-slate-100">
              {order.items.map((item) => (
                <div key={item.id} className="flex items-center justify-between py-3 text-sm">
                  <div>
                    <p className="font-semibold text-slate-900">{item.productName}</p>
                    <p className="text-xs text-slate-500">
                      {formatINR(item.unitPrice)} &times; {item.quantity}
                    </p>
                  </div>
                  <p className="font-bold text-slate-900">{formatINR(item.lineTotal)}</p>
                </div>
              ))}
            </div>
            <div className="mt-4 border-t border-slate-200 pt-4 space-y-1.5 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span>{formatINR(order.subtotal)}</span>
              </div>
              {order.discountAmount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Discount ({order.couponCode})</span>
                  <span>-{formatINR(order.discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-600">
                <span>Tax</span>
                <span>{formatINR(order.taxAmount)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Shipping ({order.deliveryOption})</span>
                <span>{formatINR(order.shippingAmount)}</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-bold text-slate-900">
                <span>Total</span>
                <span data-testid="order-detail-total">{formatINR(order.totalAmount)}</span>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
            <div>
              <h3 className="font-bold text-slate-900 mb-2">Shipping Address</h3>
              <p className="text-slate-700">{order.customerName}</p>
              <p className="text-slate-600">{order.shippingAddress.line1}</p>
              <p className="text-slate-600">
                {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.postalCode}
              </p>
              <p className="text-slate-600">{order.shippingAddress.country}</p>
            </div>
            <div>
              <h3 className="font-bold text-slate-900 mb-2">Billing Address</h3>
              <p className="text-slate-600">{order.billingAddress.line1}</p>
              <p className="text-slate-600">
                {order.billingAddress.city}, {order.billingAddress.state} {order.billingAddress.postalCode}
              </p>
              <p className="text-slate-500 mt-1">Ref: {order.paymentReference}</p>
            </div>
          </section>
        </div>

        <aside className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm h-fit">
          <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
            <Clock className="h-5 w-5 text-indigo-600" />
            Order Tracking
          </h2>
          <ol className="space-y-4" data-testid="order-tracking-timeline">
            {order.trackingEvents.map((ev) => (
              <li key={ev.id} className="flex gap-3">
                <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-bold text-slate-900">{ev.status}</p>
                  <p className="text-xs text-slate-600">{ev.note}</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">{new Date(ev.createdAt).toLocaleString()}</p>
                </div>
              </li>
            ))}
          </ol>
        </aside>
      </div>

      <ConfirmDialog
        open={confirmAction !== null}
        title={confirmAction === 'cancel' ? 'Cancel This Order?' : 'Return This Order?'}
        message={
          confirmAction === 'cancel'
            ? 'Are you sure you want to cancel this order?'
            : 'Submit a return request for this delivered order?'
        }
        confirmLabel={confirmAction === 'cancel' ? 'Yes, Cancel Order' : 'Submit Return'}
        danger={confirmAction === 'cancel'}
        onConfirm={executeOrderAction}
        onCancel={() => setConfirmAction(null)}
      />
    </div>
  );
};
