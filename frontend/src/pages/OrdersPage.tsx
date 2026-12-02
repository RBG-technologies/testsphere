import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package } from 'lucide-react';
import { ApiError, apiRequest, formatINR } from '../api/client';
import { useApp } from '../context/AppContext';
import { OrderSummary } from '../types';

export const OrdersPage: React.FC = () => {
  const { showToast } = useApp();
  const [orders, setOrders] = useState<OrderSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<{ orders: OrderSummary[] }>('/orders')
      .then((res) => setOrders(res.orders))
      .catch((err) => showToast(err instanceof ApiError ? err.message : 'Failed to load orders.', 'error'))
      .finally(() => setLoading(false));
  }, [showToast]);

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Order History</h1>

      {orders.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center" data-testid="no-orders">
          <Package className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-3 font-semibold text-slate-800">You have not placed any orders yet.</p>
          <Link to="/products" className="mt-4 inline-block text-sm font-semibold text-indigo-600">
            Browse Products &rarr;
          </Link>
        </div>
      ) : (
        <div className="space-y-4" data-testid="orders-list">
          {orders.map((order) => (
            <Link
              key={order.id}
              to={`/orders/${order.id}`}
              data-testid={`order-card-${order.id}`}
              className="block rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-indigo-300 hover:shadow-md"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="font-mono text-sm font-bold text-slate-900" data-testid={`order-number-${order.id}`}>
                    {order.orderNumber}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Placed on {new Date(order.createdAt).toLocaleString()} &bull; {order.paymentMethod.toUpperCase()}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <span
                    data-testid={`order-status-${order.id}`}
                    className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700"
                  >
                    {order.status}
                  </span>
                  <span className="text-lg font-bold text-slate-900">{formatINR(order.totalAmount)}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};
