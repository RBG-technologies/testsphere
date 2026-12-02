import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { DollarSign, Package, ShoppingBag, Users } from 'lucide-react';
import { apiRequest, formatINR } from '../api/client';
import { useApp } from '../context/AppContext';

interface DashboardSummary {
  kpis: {
    totalProducts: number;
    totalOrders: number;
    totalCustomers: number;
    totalRevenue: number;
  };
  recentOrders: Array<{
    id: number;
    orderNumber: string;
    customerName: string;
    status: string;
    totalAmount: number;
    createdAt: string;
  }>;
  orderStatusBreakdown: Array<{ status: string; count: number }>;
  salesSummary: Array<{ category: string; revenue: number; units: number }>;
}

export const DashboardPage: React.FC = () => {
  const { envMeta } = useApp();
  const [data, setData] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    apiRequest<DashboardSummary>('/dashboard/summary')
      .then(setData)
      .catch((err) => setError(err.message || 'Failed to load dashboard.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center" data-testid="dashboard-loading">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-red-800" data-testid="dashboard-error">
        {error || 'Dashboard unavailable'}
      </div>
    );
  }

  const maxCategoryRevenue = Math.max(1, ...data.salesSummary.map((s) => s.revenue));

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Store Operations Dashboard</h1>
          <p className="text-sm text-slate-600 mt-1">
            Real-time metrics for the <strong>{envMeta.env}</strong> environment.
          </p>
        </div>
        <Link
          to="/products"
          data-testid="dashboard-browse-products"
          className="inline-flex items-center justify-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          Shop Catalog
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm" data-testid="kpi-total-products">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">Total Products</span>
            <Package className="h-5 w-5 text-indigo-600" />
          </div>
          <p className="mt-3 text-3xl font-bold text-slate-900" data-testid="kpi-products-value">
            {data.kpis.totalProducts}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm" data-testid="kpi-total-orders">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">Total Orders</span>
            <ShoppingBag className="h-5 w-5 text-blue-600" />
          </div>
          <p className="mt-3 text-3xl font-bold text-slate-900" data-testid="kpi-orders-value">
            {data.kpis.totalOrders}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm" data-testid="kpi-total-customers">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">Total Customers</span>
            <Users className="h-5 w-5 text-emerald-600" />
          </div>
          <p className="mt-3 text-3xl font-bold text-slate-900" data-testid="kpi-customers-value">
            {data.kpis.totalCustomers}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm" data-testid="kpi-total-revenue">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">Total Revenue</span>
            <DollarSign className="h-5 w-5 text-amber-600" />
          </div>
          <p className="mt-3 text-3xl font-bold text-slate-900" data-testid="kpi-revenue-value">
            {formatINR(data.kpis.totalRevenue)}
          </p>
        </div>
      </div>

      {/* Sales Summary + Order Status Breakdown */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm" data-testid="sales-summary-widget">
          <h2 className="text-lg font-bold text-slate-900">Sales Summary by Category</h2>
          <div className="mt-5 space-y-4">
            {data.salesSummary.map((item) => {
              const pct = Math.max(4, Math.round((item.revenue / maxCategoryRevenue) * 100));
              return (
                <div key={item.category}>
                  <div className="flex justify-between text-sm font-medium text-slate-700 mb-1">
                    <span>{item.category}</span>
                    <span>
                      {formatINR(item.revenue)} ({item.units} units)
                    </span>
                  </div>
                  <div className="h-3 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div className="h-full rounded-full bg-indigo-600" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm" data-testid="order-status-widget">
          <h2 className="text-lg font-bold text-slate-900">Order Status</h2>
          <div className="mt-4 space-y-3">
            {data.orderStatusBreakdown.map((s) => (
              <div key={s.status} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-sm">
                <span className="font-medium text-slate-700">{s.status}</span>
                <span className="rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-bold text-slate-800">
                  {s.count}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm" data-testid="recent-orders-widget">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-slate-900">Recent Orders</h2>
          <Link to="/orders" className="text-sm font-semibold text-indigo-600 hover:text-indigo-700">
            My Orders &rarr;
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2.5 pr-4 font-semibold">Order #</th>
                <th className="py-2.5 pr-4 font-semibold">Customer</th>
                <th className="py-2.5 pr-4 font-semibold">Status</th>
                <th className="py-2.5 pr-4 font-semibold text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.recentOrders.map((o) => (
                <tr key={o.id} data-testid={`recent-order-${o.id}`}>
                  <td className="py-3 pr-4 font-mono font-medium text-slate-900">{o.orderNumber}</td>
                  <td className="py-3 pr-4 text-slate-700">{o.customerName}</td>
                  <td className="py-3 pr-4">
                    <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                      {o.status}
                    </span>
                  </td>
                  <td className="py-3 pr-4 text-right font-semibold text-slate-900">{formatINR(o.totalAmount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
