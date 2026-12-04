import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../api/client';
import { useApp } from '../context/AppContext';

interface MockItem {
  id: string;
  name: string;
  status: string;
}

export const AdvancedScenariosPage: React.FC = () => {
  const { targetEnv, activeEnvConfig } = useApp();

  // 1-2: Delayed appear & auto-disappear
  const [delayedVisible, setDelayedVisible] = useState(false);
  const [flashBanner, setFlashBanner] = useState(false);

  // 3-5: Dynamic ID, dynamic class, unstable prefix
  const [dynSeed, setDynSeed] = useState(101);
  const [dynClicked, setDynClicked] = useState(false);

  // 6-8: Duplicate text, nested locators, hidden options
  const [dupChoice, setDupChoice] = useState('None');
  const [showHiddenSelect, setShowHiddenSelect] = useState(false);
  const [hiddenRole, setHiddenRole] = useState('qa');

  // 9: Stale-like DOM swap
  const [swapVersion, setSwapVersion] = useState(1);
  const [swappedClicks, setSwappedClicks] = useState(0);

  // 10-12: Network delay, loading spinner, API-dependent content
  const [apiLoading, setApiLoading] = useState(false);
  const [apiItems, setApiItems] = useState<MockItem[]>([]);

  // 13-14: Infinite scroll & lazy image/card
  const [scrollRows, setScrollRows] = useState(4);
  const [lazyReady, setLazyReady] = useState(false);

  // 15: Retry simulation
  const [retryAttempts, setRetryAttempts] = useState(0);
  const [retryStatus, setRetryStatus] = useState('Click until attempt #3 succeeds');

  // 16-17: Conditional fields & dependent controls
  const [accountType, setAccountType] = useState<'individual' | 'enterprise'>('individual');
  const [gstNumber, setGstNumber] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);

  // 18-19: Dynamic table rows + pagination
  const [rows, setRows] = useState([
    { id: 1, title: 'Payment Smoke', env: targetEnv },
    { id: 2, title: 'Checkout Regression', env: targetEnv },
    { id: 3, title: 'Auth Session', env: targetEnv },
    { id: 4, title: 'Cart Coupon', env: targetEnv }
  ]);
  const [pageIdx, setPageIdx] = useState(1);

  // 20: Action-triggered modal
  const [actionModalOpen, setActionModalOpen] = useState(false);

  const resetAll = () => {
    setDelayedVisible(false);
    setFlashBanner(false);
    setDynSeed(101);
    setDynClicked(false);
    setDupChoice('None');
    setShowHiddenSelect(false);
    setHiddenRole('qa');
    setSwapVersion(1);
    setSwappedClicks(0);
    setApiLoading(false);
    setApiItems([]);
    setScrollRows(4);
    setLazyReady(false);
    setRetryAttempts(0);
    setRetryStatus('Click until attempt #3 succeeds');
    setAccountType('individual');
    setGstNumber('');
    setTermsAccepted(false);
    setRows([
      { id: 1, title: 'Payment Smoke', env: targetEnv },
      { id: 2, title: 'Checkout Regression', env: targetEnv },
      { id: 3, title: 'Auth Session', env: targetEnv },
      { id: 4, title: 'Cart Coupon', env: targetEnv }
    ]);
    setPageIdx(1);
    setActionModalOpen(false);
  };

  useEffect(() => {
    setRows((prev) => prev.map((r) => ({ ...r, env: targetEnv })));
  }, [targetEnv]);

  const loadApiContent = async () => {
    setApiLoading(true);
    try {
      const delay = Math.max(400, activeEnvConfig.apiDelayMs || 500);
      await new Promise((r) => setTimeout(r, delay));
      const res = await apiRequest<{ items: MockItem[] }>('/playground/mock/items');
      setApiItems(res.items || []);
    } finally {
      setApiLoading(false);
    }
  };

  const handleRetryClick = () => {
    const next = retryAttempts + 1;
    setRetryAttempts(next);
    if (next < 3) {
      setRetryStatus(`Attempt #${next} simulated 503 failure — retry again!`);
    } else {
      setRetryStatus(`Attempt #${next} succeeded (200 OK)!`);
    }
  };

  const pageSize = 2;
  const pagedRows = rows.slice((pageIdx - 1) * pageSize, pageIdx * pageSize);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div>
          <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-bold text-indigo-800">
            20 Interactive Scenarios • {targetEnv}
          </span>
          <h1 className="mt-2 text-2xl font-bold text-slate-900">Advanced Automation Scenarios</h1>
          <p className="mt-1 text-sm text-slate-600">
            Master flaky DOM timing, dynamic attributes, retry loops, API waits, nested locators, and DOM re-renders.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            data-testid="adv-reset-all"
            onClick={resetAll}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Reset All 20 Scenarios
          </button>
          <Link
            to="/elements"
            className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
          >
            Elements Hub
          </Link>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {/* 1 & 2 */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-sm font-bold text-slate-900">1–2. Delayed Appear & Auto-Disappear Banner</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              data-testid="sc-1-trigger"
              onClick={() => setTimeout(() => setDelayedVisible(true), 800)}
              className="rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white"
            >
              Show After 800ms
            </button>
            <button
              type="button"
              data-testid="sc-2-trigger"
              onClick={() => {
                setFlashBanner(true);
                setTimeout(() => setFlashBanner(false), 1800);
              }}
              className="rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white"
            >
              Auto-Disappear (1.8s)
            </button>
          </div>
          {delayedVisible && (
            <p data-testid="sc-1-badge" className="mt-2 text-xs font-bold text-emerald-700">
              Delayed Element Mounted!
            </p>
          )}
          {flashBanner && (
            <p data-testid="sc-2-banner" className="mt-2 rounded bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-900">
              Transient Flash Notice — Assert before timeout!
            </p>
          )}
        </section>

        {/* 3, 4, 5 */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-sm font-bold text-slate-900">3–5. Dynamic IDs, Classes & Unstable Prefixes</h2>
          <p className="mt-1 text-xs text-slate-500">
            Avoid brittle `#btn-{dynSeed}` selectors; target by role, text, or stable attribute suffix.
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              id={`dyn-btn-${dynSeed}`}
              type="button"
              data-dynamic-prefix={`env-${dynSeed}-action`}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold text-white dyn-class-${dynSeed} ${
                dynSeed % 2 === 0 ? 'bg-indigo-600' : 'bg-purple-600'
              }`}
              onClick={() => setDynClicked(true)}
            >
              Dynamic Target Button
            </button>
            <button
              type="button"
              data-testid="sc-3-mutate"
              onClick={() => setDynSeed((s) => s + 17)}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700"
            >
              Regenerate ID & Class ({dynSeed})
            </button>
          </div>
          {dynClicked && (
            <p data-testid="sc-3-result" className="mt-2 text-xs font-semibold text-emerald-700">
              Matched dynamic button cleanly!
            </p>
          )}
        </section>

        {/* 6 & 7 */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-sm font-bold text-slate-900">6–7. Duplicate Text & Nested Container Locators</h2>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <div data-testid="card-north" className="rounded-lg border border-slate-200 p-3">
              <p className="text-xs font-bold text-slate-800">North Region</p>
              <button
                type="button"
                onClick={() => setDupChoice('North Select')}
                className="mt-2 rounded bg-slate-800 px-2.5 py-1 text-xs font-semibold text-white"
              >
                Select Plan
              </button>
            </div>
            <div data-testid="card-south" className="rounded-lg border border-slate-200 p-3">
              <p className="text-xs font-bold text-slate-800">South Region</p>
              <button
                type="button"
                onClick={() => setDupChoice('South Select')}
                className="mt-2 rounded bg-slate-800 px-2.5 py-1 text-xs font-semibold text-white"
              >
                Select Plan
              </button>
            </div>
          </div>
          <p className="mt-2 text-xs text-slate-600">
            Selected via container: <strong data-testid="sc-6-result">{dupChoice}</strong>
          </p>
        </section>

        {/* 8 & 9 */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-sm font-bold text-slate-900">8–9. Hidden Controls & Stale DOM Replacement</h2>
          <div className="mt-2 flex flex-wrap gap-2">
            <button
              type="button"
              data-testid="sc-8-toggle"
              onClick={() => setShowHiddenSelect((v) => !v)}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700"
            >
              Toggle Hidden Select
            </button>
            <button
              type="button"
              data-testid="sc-9-remount"
              onClick={() => setSwapVersion((v) => v + 1)}
              className="rounded-lg border border-rose-300 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-800"
            >
              Swap DOM Node (v{swapVersion})
            </button>
          </div>
          {showHiddenSelect && (
            <select
              value={hiddenRole}
              data-testid="sc-8-select"
              onChange={(e) => setHiddenRole(e.target.value)}
              className="mt-2 block w-full rounded border border-slate-300 px-2.5 py-1.5 text-xs"
            >
              <option value="qa">QA Analyst</option>
              <option value="lead">QA Lead</option>
            </select>
          )}
          <button
            key={swapVersion}
            type="button"
            data-testid="sc-9-button"
            onClick={() => setSwappedClicks((c) => c + 1)}
            className="mt-2 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white"
          >
            Click Swapped Button (Clicks: {swappedClicks})
          </button>
        </section>

        {/* 10, 11, 12 */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-sm font-bold text-slate-900">10–12. Network Delay, Spinner & Live API Data</h2>
          <button
            type="button"
            data-testid="sc-10-fetch"
            onClick={loadApiContent}
            disabled={apiLoading}
            className="mt-3 rounded-lg bg-brand-600 px-4 py-2 text-xs font-semibold text-white disabled:opacity-60"
          >
            {apiLoading ? 'Loading Spinner Active...' : 'Fetch API Items'}
          </button>
          {apiLoading && (
            <p data-testid="sc-11-spinner" className="mt-2 text-xs font-semibold text-brand-600">
              ⏳ Spinner waiting on /api/playground/mock/items...
            </p>
          )}
          {apiItems.length > 0 && (
            <ul data-testid="sc-12-list" className="mt-2 space-y-1 text-xs text-slate-700">
              {apiItems.map((it) => (
                <li key={it.id}>
                  {it.id}: {it.name} ({it.status})
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* 13, 14, 15 */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-sm font-bold text-slate-900">13–15. Scroll, Lazy Reveal & Retry Loop</h2>
          <div className="mt-2 flex flex-wrap gap-2">
            <button
              type="button"
              data-testid="sc-13-more"
              onClick={() => setScrollRows((r) => r + 3)}
              className="rounded border border-slate-300 px-2.5 py-1 text-xs font-semibold"
            >
              Load Scroll Batch ({scrollRows})
            </button>
            <button
              type="button"
              data-testid="sc-14-lazy"
              onClick={() => setTimeout(() => setLazyReady(true), 400)}
              className="rounded border border-slate-300 px-2.5 py-1 text-xs font-semibold"
            >
              Trigger Lazy Reveal
            </button>
            <button
              type="button"
              data-testid="sc-15-retry"
              onClick={handleRetryClick}
              className="rounded bg-slate-900 px-3 py-1 text-xs font-semibold text-white"
            >
              Run Flaky Action ({retryAttempts}/3)
            </button>
          </div>
          {lazyReady && (
            <p data-testid="sc-14-result" className="mt-2 text-xs font-semibold text-emerald-700">
              Lazy module hydrated!
            </p>
          )}
          <p data-testid="sc-15-status" className="mt-2 text-xs font-semibold text-indigo-700">
            {retryStatus}
          </p>
        </section>

        {/* 16 & 17 */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-sm font-bold text-slate-900">16–17. Conditional Fields & Dependent Controls</h2>
          <div className="mt-2 space-y-2 text-xs">
            <select
              value={accountType}
              data-testid="sc-16-account-type"
              onChange={(e) => setAccountType(e.target.value as 'individual' | 'enterprise')}
              className="w-full rounded border border-slate-300 px-2.5 py-1.5"
            >
              <option value="individual">Individual Tester</option>
              <option value="enterprise">Enterprise GST Account</option>
            </select>
            {accountType === 'enterprise' && (
              <input
                type="text"
                value={gstNumber}
                onChange={(e) => setGstNumber(e.target.value)}
                placeholder="Enter 15-char GSTIN"
                data-testid="sc-16-gst"
                className="w-full rounded border border-slate-300 px-2.5 py-1.5"
              />
            )}
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={termsAccepted}
                data-testid="sc-17-terms"
                onChange={(e) => setTermsAccepted(e.target.checked)}
              />
              Accept Terms to enable action button
            </label>
            <button
              type="button"
              disabled={!termsAccepted}
              data-testid="sc-17-submit"
              onClick={() => setActionModalOpen(true)}
              className="rounded-lg bg-brand-600 px-3 py-1.5 font-semibold text-white disabled:opacity-40"
            >
              Confirm & Open Action Modal (#20)
            </button>
          </div>
        </section>

        {/* 18, 19, 20 */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-sm font-bold text-slate-900">18–20. Dynamic Table Rows, Pagination & Modal</h2>
          <div className="mt-2 flex gap-2">
            <button
              type="button"
              data-testid="sc-18-add-row"
              onClick={() =>
                setRows((prev) => [...prev, { id: prev.length + 1, title: `Dynamic Suite #${prev.length + 1}`, env: targetEnv }])
              }
              className="rounded bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white"
            >
              + Add Row
            </button>
            <button
              type="button"
              data-testid="sc-20-open-modal"
              onClick={() => setActionModalOpen(true)}
              className="rounded border border-slate-300 px-2.5 py-1 text-xs font-semibold"
            >
              Open Action Modal
            </button>
          </div>
          <ul data-testid="sc-18-table" className="mt-2 divide-y divide-slate-200 rounded border border-slate-200 text-xs">
            {pagedRows.map((r) => (
              <li key={r.id} className="flex justify-between px-3 py-1.5">
                <span>{r.title}</span>
                <span className="font-mono text-slate-500">{r.env}</span>
              </li>
            ))}
          </ul>
          <div className="mt-2 flex items-center justify-between text-xs">
            <span>Page {pageIdx}</span>
            <div className="flex gap-2">
              <button
                type="button"
                data-testid="sc-19-prev"
                disabled={pageIdx === 1}
                onClick={() => setPageIdx((p) => Math.max(1, p - 1))}
                className="rounded border px-2 py-0.5 disabled:opacity-40"
              >
                Prev
              </button>
              <button
                type="button"
                data-testid="sc-19-next"
                disabled={pageIdx * pageSize >= rows.length}
                onClick={() => setPageIdx((p) => p + 1)}
                className="rounded border px-2 py-0.5 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        </section>
      </div>

      {actionModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          data-testid="sc-20-modal"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
        >
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
            <h3 className="text-base font-bold text-slate-900">Action-Triggered Modal (#20)</h3>
            <p className="mt-2 text-xs text-slate-600">
              Account type: <strong>{accountType}</strong> {gstNumber ? `(${gstNumber})` : ''} in {targetEnv}.
            </p>
            <div className="mt-4 flex justify-end">
              <button
                type="button"
                data-testid="sc-20-close"
                onClick={() => setActionModalOpen(false)}
                className="rounded-lg bg-slate-900 px-4 py-1.5 text-xs font-semibold text-white"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
