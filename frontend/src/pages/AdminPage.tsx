import React, { useCallback, useEffect, useState } from 'react';
import { ShieldAlert, Trash2 } from 'lucide-react';
import { ApiError, apiRequest, formatINR } from '../api/client';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { AdminPlaygroundPanel } from '../components/AdminPlaygroundPanel';
import { useApp } from '../context/AppContext';
import { Category, Product } from '../types';

type AdminTab = 'products' | 'categories' | 'orders' | 'customers' | 'coupons' | 'playground';

export const AdminPage: React.FC = () => {
  const { envMeta, showToast } = useApp();
  const [tab, setTab] = useState<AdminTab>('products');

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [orders, setOrders] = useState<Array<{ id: number; orderNumber: string; customerName: string; status: string; totalAmount: number }>>([]);
  const [customers, setCustomers] = useState<Array<{ id: number; email: string; fullName: string; role: string; orderCount: number; totalSpent: number }>>([]);
  const [coupons, setCoupons] = useState<Array<{ id: number; code: string; discountType: string; discountValue: number; minOrderAmount: number; isActive: boolean }>>([]);

  const [newProd, setNewProd] = useState({
    sku: '',
    name: '',
    brand: '',
    categoryId: 1,
    price: '',
    stock: '20',
    description: '',
  });
  const [newCatName, setNewCatName] = useState('');
  const [newCoupon, setNewCoupon] = useState({ code: '', discountType: 'percent', discountValue: '15', minOrderAmount: '50' });
  const [deleteTargetId, setDeleteTargetId] = useState<number | null>(null);

  const loadData = useCallback(async () => {
    try {
      const [pRes, cRes] = await Promise.all([
        apiRequest<{ items: Product[] }>('/products?limit=50'),
        apiRequest<{ categories: Category[] }>('/categories'),
      ]);
      setProducts(pRes.items);
      setCategories(cRes.categories);
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Failed to load products.', 'error');
    }

    apiRequest<{ orders: typeof orders }>('/admin/orders')
      .then((r) => setOrders(r.orders))
      .catch(() => undefined);

    apiRequest<{ customers: typeof customers }>('/admin/customers')
      .then((r) => setCustomers(r.customers))
      .catch(() => undefined);

    apiRequest<{ coupons: typeof coupons }>('/admin/coupons')
      .then((r) => setCoupons(r.coupons))
      .catch(() => undefined);
  }, [showToast]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/admin/products', {
        method: 'POST',
        body: JSON.stringify({
          ...newProd,
          categoryId: Number(newProd.categoryId),
          price: Number(newProd.price),
          stock: Number(newProd.stock),
        }),
      });
      showToast('Product created.', 'success');
      setNewProd({ sku: '', name: '', brand: '', categoryId: 1, price: '', stock: '20', description: '' });
      await loadData();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Failed to create product.', 'error');
    }
  };

  const handleUpdateStock = async (id: number, stock: number) => {
    try {
      await apiRequest(`/admin/products/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ stock }),
      });
      showToast('Inventory updated.', 'success');
      await loadData();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Update failed.', 'error');
    }
  };

  const handleDeleteProduct = async () => {
    if (deleteTargetId === null) return;
    try {
      await apiRequest(`/admin/products/${deleteTargetId}`, { method: 'DELETE' });
      showToast('Product deleted.', 'info');
      setDeleteTargetId(null);
      await loadData();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Delete failed.', 'error');
      setDeleteTargetId(null);
    }
  };

  const handleOrderStatus = async (orderId: number, status: string) => {
    try {
      await apiRequest(`/admin/orders/${orderId}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status }),
      });
      showToast(`Order #${orderId} updated to ${status}.`, 'success');
      await loadData();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Failed to update order status.', 'error');
    }
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/admin/categories', {
        method: 'POST',
        body: JSON.stringify({ name: newCatName }),
      });
      setNewCatName('');
      showToast('Category added.', 'success');
      await loadData();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Failed to add category.', 'error');
    }
  };

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/admin/coupons', {
        method: 'POST',
        body: JSON.stringify({
          code: newCoupon.code,
          discountType: newCoupon.discountType,
          discountValue: Number(newCoupon.discountValue),
          minOrderAmount: Number(newCoupon.minOrderAmount),
        }),
      });
      setNewCoupon({ code: '', discountType: 'percent', discountValue: '15', minOrderAmount: '50' });
      showToast('Coupon created.', 'success');
      await loadData();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Failed to create coupon.', 'error');
    }
  };

  const handleToggleCoupon = async (id: number, isActive: boolean) => {
    try {
      await apiRequest(`/admin/coupons/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ isActive: !isActive }),
      });
      await loadData();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Failed to toggle coupon.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Admin Panel</h1>
          <p className="text-sm text-slate-600">Manage catalog, inventory, orders, customers, and coupons.</p>
        </div>
        {envMeta.restrictedAdmin && (
          <div className="inline-flex items-center gap-2 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800" data-testid="uat-restricted-banner">
            <ShieldAlert className="h-4 w-4" /> UAT Restricted Mode: Product deletion is locked
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {(['products', 'categories', 'orders', 'customers', 'coupons', 'playground'] as AdminTab[]).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            data-testid={`admin-tab-${t}`}
            className={`rounded-lg px-4 py-2 text-sm font-semibold capitalize ${
              tab === t ? 'bg-indigo-600 text-white' : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'products' && (
        <div className="space-y-6">
          <form onSubmit={handleCreateProduct} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-slate-900">Add New Product</h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <input
                type="text"
                placeholder="SKU (e.g. TS-NEW-001)"
                value={newProd.sku}
                onChange={(e) => setNewProd({ ...newProd, sku: e.target.value })}
                data-testid="admin-product-sku"
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="Product Name"
                value={newProd.name}
                onChange={(e) => setNewProd({ ...newProd, name: e.target.value })}
                data-testid="admin-product-name"
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="Brand"
                value={newProd.brand}
                onChange={(e) => setNewProd({ ...newProd, brand: e.target.value })}
                data-testid="admin-product-brand"
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <select
                value={newProd.categoryId}
                onChange={(e) => setNewProd({ ...newProd, categoryId: Number(e.target.value) })}
                data-testid="admin-product-category"
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <input
                type="number"
                step="0.01"
                placeholder="Price"
                value={newProd.price}
                onChange={(e) => setNewProd({ ...newProd, price: e.target.value })}
                data-testid="admin-product-price"
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="number"
                placeholder="Stock"
                value={newProd.stock}
                onChange={(e) => setNewProd({ ...newProd, stock: e.target.value })}
                data-testid="admin-product-stock"
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="Description"
                value={newProd.description}
                onChange={(e) => setNewProd({ ...newProd, description: e.target.value })}
                data-testid="admin-product-desc"
                className="sm:col-span-3 rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              data-testid="admin-add-product-button"
              className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Add Product
            </button>
          </form>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2 pr-4">SKU</th>
                  <th className="py-2 pr-4">Name</th>
                  <th className="py-2 pr-4">Price</th>
                  <th className="py-2 pr-4">Stock</th>
                  <th className="py-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {products.map((p) => (
                  <tr key={p.id}>
                    <td className="py-2.5 pr-4 font-mono text-xs">{p.sku}</td>
                    <td className="py-2.5 pr-4 font-medium text-slate-900">{p.name}</td>
                    <td className="py-2.5 pr-4">{formatINR(p.price)}</td>
                    <td className="py-2.5 pr-4">
                      <input
                        type="number"
                        defaultValue={p.stock}
                        onBlur={(e) => {
                          const v = Number(e.target.value);
                          if (v !== p.stock) void handleUpdateStock(p.id, v);
                        }}
                        className="w-20 rounded border border-slate-300 px-2 py-1 text-xs"
                      />
                    </td>
                    <td className="py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => setDeleteTargetId(p.id)}
                        data-testid={`admin-delete-product-${p.id}`}
                        className="text-slate-400 hover:text-red-600 p-1"
                        aria-label={`Delete ${p.name}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'categories' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
          <form onSubmit={handleCreateCategory} className="flex gap-3 max-w-md">
            <input
              type="text"
              placeholder="New Category Name"
              value={newCatName}
              onChange={(e) => setNewCatName(e.target.value)}
              data-testid="admin-category-name"
              className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <button
              type="submit"
              data-testid="admin-add-category-button"
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white"
            >
              Add
            </button>
          </form>
          <ul className="divide-y divide-slate-100 text-sm">
            {categories.map((c) => (
              <li key={c.id} className="flex justify-between py-2.5">
                <span className="font-semibold text-slate-900">{c.name}</span>
                <span className="text-slate-500">{c.productCount} products</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {tab === 'orders' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2 pr-4">Order #</th>
                <th className="py-2 pr-4">Customer</th>
                <th className="py-2 pr-4">Total</th>
                <th className="py-2 pr-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orders.map((o) => (
                <tr key={o.id}>
                  <td className="py-2.5 pr-4 font-mono font-medium">{o.orderNumber}</td>
                  <td className="py-2.5 pr-4">{o.customerName}</td>
                  <td className="py-2.5 pr-4 font-semibold">{formatINR(o.totalAmount)}</td>
                  <td className="py-2.5 pr-4">
                    <select
                      value={o.status}
                      onChange={(e) => void handleOrderStatus(o.id, e.target.value)}
                      data-testid={`admin-order-status-${o.id}`}
                      className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-medium"
                    >
                      {['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled', 'Returned'].map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'customers' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2 pr-4">Name</th>
                <th className="py-2 pr-4">Email</th>
                <th className="py-2 pr-4">Role</th>
                <th className="py-2 pr-4">Orders</th>
                <th className="py-2 text-right">Total Spent</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {customers.map((c) => (
                <tr key={c.id}>
                  <td className="py-2.5 pr-4 font-medium">{c.fullName}</td>
                  <td className="py-2.5 pr-4 font-mono text-xs">{c.email}</td>
                  <td className="py-2.5 pr-4">{c.role}</td>
                  <td className="py-2.5 pr-4">{c.orderCount}</td>
                  <td className="py-2.5 text-right font-semibold">{formatINR(c.totalSpent)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'coupons' && (
        <div className="space-y-6">
          <form onSubmit={handleCreateCoupon} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm flex flex-wrap gap-3 items-end">
            <input
              type="text"
              placeholder="CODE"
              value={newCoupon.code}
              onChange={(e) => setNewCoupon({ ...newCoupon, code: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm uppercase"
            />
            <select
              value={newCoupon.discountType}
              onChange={(e) => setNewCoupon({ ...newCoupon, discountType: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="percent">Percent (%)</option>
              <option value="fixed">Fixed (₹)</option>
            </select>
            <input
              type="number"
              placeholder="Value"
              value={newCoupon.discountValue}
              onChange={(e) => setNewCoupon({ ...newCoupon, discountValue: e.target.value })}
              className="w-28 rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              type="number"
              placeholder="Min Order"
              value={newCoupon.minOrderAmount}
              onChange={(e) => setNewCoupon({ ...newCoupon, minOrderAmount: e.target.value })}
              className="w-28 rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <button type="submit" className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white">
              Create Coupon
            </button>
          </form>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2 pr-4">Code</th>
                  <th className="py-2 pr-4">Discount</th>
                  <th className="py-2 pr-4">Min Order</th>
                  <th className="py-2 pr-4">Active</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {coupons.map((c) => (
                  <tr key={c.id}>
                    <td className="py-2.5 pr-4 font-mono font-bold">{c.code}</td>
                    <td className="py-2.5 pr-4">
                      {c.discountType === 'percent' ? `${c.discountValue}%` : formatINR(c.discountValue)}
                    </td>
                    <td className="py-2.5 pr-4">{formatINR(c.minOrderAmount)}</td>
                    <td className="py-2.5 pr-4">
                      <button
                        type="button"
                        onClick={() => void handleToggleCoupon(c.id, c.isActive)}
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          c.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'
                        }`}
                      >
                        {c.isActive ? 'Active' : 'Inactive'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'playground' && <AdminPlaygroundPanel />}

      <ConfirmDialog
        open={deleteTargetId !== null}
        title="Delete Product?"
        message="This will deactivate the selected product from the catalog."
        confirmLabel="Delete"
        danger
        onConfirm={handleDeleteProduct}
        onCancel={() => setDeleteTargetId(null)}
      />
    </div>
  );
};
