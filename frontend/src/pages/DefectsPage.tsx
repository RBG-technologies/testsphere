import React, { useCallback, useEffect, useState } from 'react';
import { Bug, Plus } from 'lucide-react';
import { ApiError, apiRequest } from '../api/client';
import { useApp } from '../context/AppContext';
import { DefectReport } from '../types';

const DEFECT_STATUSES = [
  'New',
  'Open',
  'Assigned',
  'In Progress',
  'Fixed',
  'Ready for QA',
  'Retest Passed',
  'Retest Failed',
  'Closed',
];

const MODULES = ['Authentication', 'Dashboard', 'Products', 'Cart', 'Checkout', 'Payment', 'Orders', 'Profile', 'Admin', 'Navigation'];

export const DefectsPage: React.FC = () => {
  const { envMeta, showToast } = useApp();
  const [defects, setDefects] = useState<DefectReport[]>([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState({
    title: '',
    environment: envMeta.env,
    module: 'Cart',
    linkedBugId: '',
    preconditions: '',
    stepsToReproduce: '',
    expectedResult: '',
    actualResult: '',
    severity: 'High',
    priority: 'P1',
    screenshotUrl: '',
  });

  const loadDefects = useCallback(async () => {
    try {
      const q = statusFilter !== 'all' ? `?status=${encodeURIComponent(statusFilter)}` : '';
      const res = await apiRequest<{ defects: DefectReport[] }>(`/defects${q}`);
      setDefects(res.defects);
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Failed to load defect reports.', 'error');
    }
  }, [showToast, statusFilter]);

  useEffect(() => {
    void loadDefects();
  }, [loadDefects]);

  const handleScreenshotFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({ ...prev, screenshotUrl: String(reader.result || '') }));
    };
    reader.readAsDataURL(file);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await apiRequest<{ defectKey: string }>('/defects', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      showToast(`Defect ${res.defectKey} logged!`, 'success');
      setShowForm(false);
      setForm({
        title: '',
        environment: envMeta.env,
        module: 'Cart',
        linkedBugId: '',
        preconditions: '',
        stepsToReproduce: '',
        expectedResult: '',
        actualResult: '',
        severity: 'High',
        priority: 'P1',
        screenshotUrl: '',
      });
      await loadDefects();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Failed to log defect.', 'error');
    }
  };

  const handleTransition = async (d: DefectReport, nextStatus: string, notes?: string) => {
    try {
      await apiRequest(`/defects/${d.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          status: nextStatus,
          assigneeName: nextStatus === 'Assigned' || nextStatus === 'In Progress' ? 'Marcus Chen (Dev)' : d.assigneeName,
          developerNotes: notes ?? d.developerNotes,
        }),
      });
      showToast(`${d.defectKey} moved to "${nextStatus}"`, 'success');
      await loadDefects();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Failed to update defect.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Bug className="h-6 w-6 text-indigo-600" /> Defect Lifecycle Management
          </h1>
          <p className="text-sm text-slate-600">
            Log discovered defects and practice triage, developer fix, QA retest, and closure workflows.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <select
            aria-label="Filter defects by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            data-testid="defect-status-filter"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="all">All Statuses</option>
            {DEFECT_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setShowForm((v) => !v)}
            data-testid="new-defect-button"
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            Report Defect
          </button>
        </div>
      </div>

      {showForm && (
        <form
          onSubmit={handleCreate}
          data-testid="defect-create-form"
          className="rounded-2xl border border-indigo-200 bg-white p-6 shadow-sm space-y-4"
        >
          <h2 className="text-lg font-bold text-slate-900">Create New Bug Report</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label htmlFor="def-title" className="block text-xs font-semibold text-slate-600 mb-1">
                Bug Title *
              </label>
              <input
                id="def-title"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                data-testid="defect-title-input"
                placeholder="e.g. Cart quantity increments by 2 instead of 1"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="def-env" className="block text-xs font-semibold text-slate-600 mb-1">
                Environment
              </label>
              <select
                id="def-env"
                value={form.environment}
                onChange={(e) => setForm({ ...form, environment: e.target.value as typeof form.environment })}
                data-testid="defect-env-select"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="DEV">DEV</option>
                <option value="QA">QA</option>
                <option value="UAT">UAT</option>
              </select>
            </div>
            <div>
              <label htmlFor="def-module" className="block text-xs font-semibold text-slate-600 mb-1">
                Module *
              </label>
              <select
                id="def-module"
                value={form.module}
                onChange={(e) => setForm({ ...form, module: e.target.value })}
                data-testid="defect-module-select"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                {MODULES.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="def-severity" className="block text-xs font-semibold text-slate-600 mb-1">
                Severity
              </label>
              <select
                id="def-severity"
                value={form.severity}
                onChange={(e) => setForm({ ...form, severity: e.target.value })}
                data-testid="defect-severity-select"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                {['Critical', 'High', 'Medium', 'Low'].map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="def-priority" className="block text-xs font-semibold text-slate-600 mb-1">
                Priority
              </label>
              <select
                id="def-priority"
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
                data-testid="defect-priority-select"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                {['P1', 'P2', 'P3', 'P4'].map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="def-pre" className="block text-xs font-semibold text-slate-600 mb-1">
              Preconditions
            </label>
            <input
              id="def-pre"
              value={form.preconditions}
              onChange={(e) => setForm({ ...form, preconditions: e.target.value })}
              data-testid="defect-preconditions-input"
              placeholder="Logged in as customer@testsphere.com with 1 item in cart"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label htmlFor="def-steps" className="block text-xs font-semibold text-slate-600 mb-1">
              Steps to Reproduce *
            </label>
            <textarea
              id="def-steps"
              required
              rows={3}
              value={form.stepsToReproduce}
              onChange={(e) => setForm({ ...form, stepsToReproduce: e.target.value })}
              data-testid="defect-steps-input"
              placeholder="1. Open Cart&#10;2. Click + icon&#10;3. Observe quantity"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="def-exp" className="block text-xs font-semibold text-slate-600 mb-1">
                Expected Result *
              </label>
              <textarea
                id="def-exp"
                required
                rows={2}
                value={form.expectedResult}
                onChange={(e) => setForm({ ...form, expectedResult: e.target.value })}
                data-testid="defect-expected-input"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="def-act" className="block text-xs font-semibold text-slate-600 mb-1">
                Actual Result *
              </label>
              <textarea
                id="def-act"
                required
                rows={2}
                value={form.actualResult}
                onChange={(e) => setForm({ ...form, actualResult: e.target.value })}
                data-testid="defect-actual-input"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="def-ss-url" className="block text-xs font-semibold text-slate-600 mb-1">
                Screenshot URL or Upload Screenshot
              </label>
              <input
                id="def-ss-url"
                value={form.screenshotUrl}
                onChange={(e) => setForm({ ...form, screenshotUrl: e.target.value })}
                placeholder="https://... or upload file"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="def-ss-file" className="block text-xs font-semibold text-slate-600 mb-1">
                Attach Image File
              </label>
              <input
                id="def-ss-file"
                type="file"
                accept="image/*"
                onChange={handleScreenshotFile}
                className="w-full text-xs text-slate-600"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              data-testid="submit-defect-button"
              className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Submit Defect Report
            </button>
          </div>
        </form>
      )}

      {/* Defect List */}
      <div className="space-y-4" data-testid="defects-list">
        {defects.map((d) => (
          <article
            key={d.id}
            data-testid={`defect-card-${d.id}`}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-bold rounded bg-slate-100 px-2 py-0.5 text-slate-800">
                  {d.defectKey}
                </span>
                <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                  {d.environment}
                </span>
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                  {d.module}
                </span>
                <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                  {d.severity} / {d.priority}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <label htmlFor={`status-${d.id}`} className="text-xs font-semibold text-slate-500">
                  Status:
                </label>
                <select
                  id={`status-${d.id}`}
                  value={d.status}
                  onChange={(e) => void handleTransition(d, e.target.value)}
                  data-testid={`defect-status-select-${d.id}`}
                  className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-bold text-slate-800"
                >
                  {DEFECT_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <h3 className="text-base font-bold text-slate-900">{d.title}</h3>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-3 text-xs text-slate-600 bg-slate-50 rounded-xl p-3">
              <div>
                <p className="font-bold text-slate-800">Steps to Reproduce</p>
                <p className="whitespace-pre-line mt-1">{d.stepsToReproduce}</p>
              </div>
              <div>
                <p className="font-bold text-slate-800">Expected Result</p>
                <p className="mt-1">{d.expectedResult}</p>
              </div>
              <div>
                <p className="font-bold text-slate-800">Actual Result</p>
                <p className="mt-1">{d.actualResult}</p>
              </div>
            </div>

            {d.screenshotUrl && (
              <div>
                <img
                  src={d.screenshotUrl}
                  alt={`Screenshot for ${d.defectKey}`}
                  className="max-h-40 rounded-lg border border-slate-200"
                />
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 pt-1">
              <span>
                Reported by <strong>{d.reporterName}</strong> &bull; Assignee: <strong>{d.assigneeName}</strong>
              </span>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => void handleTransition(d, 'Open')}
                  className="rounded border border-slate-200 px-2 py-1 hover:bg-slate-50"
                >
                  Open
                </button>
                <button
                  type="button"
                  onClick={() => void handleTransition(d, 'In Progress')}
                  className="rounded border border-slate-200 px-2 py-1 hover:bg-slate-50"
                >
                  Dev Start
                </button>
                <button
                  type="button"
                  onClick={() => void handleTransition(d, 'Ready for QA', 'Fix deployed to test build')}
                  className="rounded border border-blue-200 text-blue-700 px-2 py-1 hover:bg-blue-50"
                >
                  Ready for QA
                </button>
                <button
                  type="button"
                  onClick={() => void handleTransition(d, 'Retest Passed')}
                  className="rounded border border-emerald-200 text-emerald-700 px-2 py-1 hover:bg-emerald-50"
                >
                  Retest Passed
                </button>
                <button
                  type="button"
                  onClick={() => void handleTransition(d, 'Closed')}
                  className="rounded border border-slate-300 bg-slate-100 text-slate-800 px-2 py-1 hover:bg-slate-200"
                >
                  Close
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};
