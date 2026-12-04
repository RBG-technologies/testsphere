import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, ShoppingBag, UtensilsCrossed } from 'lucide-react';
import { ApiError, apiRequest, formatINR } from '../../api/client';
import { useApp } from '../../context/AppContext';

interface FoodRecord {
  id: number;
  recordType: string;
  title: string;
  status: string;
  data: Record<string, any>;
}

interface MenuItem {
  id: string;
  name: string;
  category: string;
  priceINR: number;
}

const STAGES = ['Placed', 'Preparing', 'Out for Delivery', 'Delivered'];

export const FoodAppPage: React.FC = () => {
  const { targetEnv, showToast } = useApp();
  const [records, setRecords] = useState<FoodRecord[]>([]);
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState<Array<{ item: MenuItem; qty: number }>>([]);
  const [address, setAddress] = useState('42, 100 Feet Road, Indiranagar, Bengaluru - 560038');

  const loadData = useCallback(async () => {
    try {
      const res = await apiRequest<{ records: FoodRecord[] }>('/playground/apps/food');
      setRecords(res.records || []);
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Failed to load restaurants.', 'error');
    }
  }, [showToast]);

  useEffect(() => {
    void loadData();
  }, [loadData, targetEnv]);

  const restaurants = records.filter((r) => r.recordType === 'restaurant');
  const orders = records.filter((r) => r.recordType === 'order');

  const addDish = (item: MenuItem) => {
    setCart((prev) => {
      const found = prev.find((c) => c.item.id === item.id);
      if (found) return prev.map((c) => (c.item.id === item.id ? { ...c, qty: c.qty + 1 } : c));
      return [...prev, { item, qty: 1 }];
    });
  };

  const updateQty = (id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((c) => (c.item.id === id ? { ...c, qty: c.qty + delta } : c))
        .filter((c) => c.qty > 0)
    );
  };

  const cartTotal = cart.reduce((sum, c) => sum + c.item.priceINR * c.qty, 0);

  const placeOrder = async () => {
    if (cart.length === 0) {
      showToast('Add dishes to your food cart first.', 'error');
      return;
    }
    try {
      await apiRequest('/playground/apps/food', {
        method: 'POST',
        body: JSON.stringify({
          recordType: 'order',
          title: cart.map((c) => `${c.qty}x ${c.item.name}`).join(', '),
          status: 'Placed',
          data: {
            orderCode: `FOOD-${targetEnv}-${Math.floor(100 + Math.random() * 899)}`,
            items: cart.map((c) => ({ name: c.item.name, qty: c.qty, priceINR: c.item.priceINR })),
            address,
            totalINR: cartTotal,
          },
        }),
      });
      setCart([]);
      showToast('Food order placed!', 'success');
      await loadData();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Order failed.', 'error');
    }
  };

  const advanceOrder = async (ord: FoodRecord) => {
    const idx = STAGES.indexOf(ord.status);
    if (idx === -1 || idx >= STAGES.length - 1) return;
    const next = STAGES[idx + 1];
    try {
      await apiRequest(`/playground/apps/food/${ord.id}`, {
        method: 'PUT',
        body: JSON.stringify({ status: next }),
      });
      await loadData();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Failed to advance stage.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div>
          <span className="rounded-full bg-orange-100 px-2.5 py-0.5 text-xs font-bold text-orange-800">
            Delivery Sandbox • {targetEnv}
          </span>
          <h1 className="mt-2 text-2xl font-bold text-slate-900">Food Ordering Application</h1>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="text"
            placeholder="Search dishes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            data-testid="food-search"
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
          />
          <Link to="/apps" className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700">
            All Apps
          </Link>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Restaurants & Menus */}
        <div className="space-y-4 lg:col-span-2">
          {restaurants.map((rest) => {
            const menu = ((rest.data.menu || []) as MenuItem[]).filter(
              (m) => !search.trim() || m.name.toLowerCase().includes(search.toLowerCase())
            );
            return (
              <div key={rest.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
                      <UtensilsCrossed className="h-4 w-4 text-orange-600" />
                      {rest.data.name}
                    </h2>
                    <p className="text-xs text-slate-500">
                      {rest.data.cuisine} • ⭐ {rest.data.rating} • ETA {rest.data.etaMins} mins
                    </p>
                  </div>
                </div>
                <div className="mt-4 divide-y divide-slate-100">
                  {menu.map((dish) => (
                    <div key={dish.id} className="flex items-center justify-between py-2.5 text-xs">
                      <div>
                        <p className="font-semibold text-slate-900">{dish.name}</p>
                        <p className="text-slate-500">
                          {dish.category} • {formatINR(dish.priceINR)}
                        </p>
                      </div>
                      <button
                        type="button"
                        data-testid={`food-add-${dish.id}`}
                        onClick={() => addDish(dish)}
                        className="inline-flex items-center gap-1 rounded-lg bg-orange-600 px-3 py-1.5 font-semibold text-white hover:bg-orange-700"
                      >
                        <Plus className="h-3.5 w-3.5" /> Add
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* Cart & Live Orders */}
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <ShoppingBag className="h-4 w-4 text-orange-600" /> Food Cart ({cart.length})
            </h2>
            {cart.length === 0 ? (
              <p className="text-xs text-slate-500">No items added yet.</p>
            ) : (
              <ul data-testid="food-cart-list" className="divide-y divide-slate-100 text-xs">
                {cart.map((c) => (
                  <li key={c.item.id} className="flex items-center justify-between py-2">
                    <div>
                      <p className="font-semibold text-slate-900">{c.item.name}</p>
                      <p className="text-slate-500">{formatINR(c.item.priceINR * c.qty)}</p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        data-testid={`food-dec-${c.item.id}`}
                        onClick={() => updateQty(c.item.id, -1)}
                        className="rounded border px-2 py-0.5 font-bold"
                      >
                        -
                      </button>
                      <span>{c.qty}</span>
                      <button
                        type="button"
                        data-testid={`food-inc-${c.item.id}`}
                        onClick={() => updateQty(c.item.id, 1)}
                        className="rounded border px-2 py-0.5 font-bold"
                      >
                        +
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
            <textarea
              rows={2}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              data-testid="food-address"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
            />
            <div className="flex items-center justify-between text-sm font-bold">
              <span>Payable Total</span>
              <span data-testid="food-cart-total">{formatINR(cartTotal)}</span>
            </div>
            <button
              type="button"
              data-testid="food-place-order"
              onClick={placeOrder}
              className="w-full rounded-lg bg-orange-600 px-4 py-2 text-xs font-semibold text-white hover:bg-orange-700"
            >
              Place Food Order
            </button>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-sm font-bold text-slate-900">Live Order Tracking ({orders.length})</h2>
            <ul data-testid="food-order-list" className="mt-3 divide-y divide-slate-100 text-xs">
              {orders.map((ord) => (
                <li key={ord.id} className="space-y-1.5 py-2.5">
                  <p className="font-bold text-slate-900">
                    {ord.data.orderCode} — {ord.title}
                  </p>
                  <div className="flex items-center justify-between">
                    <span data-testid={`food-order-status-${ord.id}`} className="font-semibold text-emerald-700">
                      Stage: {ord.status}
                    </span>
                    {ord.status !== 'Delivered' && (
                      <button
                        type="button"
                        data-testid={`food-advance-${ord.id}`}
                        onClick={() => advanceOrder(ord)}
                        className="rounded bg-slate-900 px-2.5 py-1 font-semibold text-white"
                      >
                        Advance Stage &rarr;
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

