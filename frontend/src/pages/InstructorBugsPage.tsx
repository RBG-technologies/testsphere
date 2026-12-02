import React, { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, RotateCcw, ShieldAlert, Wrench } from 'lucide-react';
import { ApiError, apiRequest } from '../api/client';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { useApp } from '../context/AppContext';
import { AppEnvironment, InstructorBug } from '../types';

export const InstructorBugsPage: React.FC = () => {
  const { envMeta, refreshConfig, showToast } = useApp();
  const [bugs, setBugs] = useState<InstructorBug[]>([]);
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [confirmResetData, setConfirmResetData] = useState(false);

  const loadBugs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest<{ bugs: InstructorBug[] }>('/instructor/bugs');
      setBugs(res.bugs);
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Instructor access denied.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    void loadBugs();
  }, [loadBugs]);

  const updateBug = async (
    bugId: string,
    updates: { enabled?: boolean; fixed?: boolean; environments?: AppEnvironment[] }
  ) => {
    try {
      await apiRequest(`/instructor/bugs/${bugId}`, {
        method: 'PATCH',
        body: JSON.stringify(updates),
      });
      await Promise.all([loadBugs(), refreshConfig()]);
      showToast(`Updated ${bugId}`, 'success');
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Update failed.', 'error');
    }
  };

  const toggleEnv = (bug: InstructorBug, targetEnv: AppEnvironment) => {
    const nextEnvs = bug.environments.includes(targetEnv)
      ? bug.environments.filter((e) => e !== targetEnv)
      : [...bug.environments, targetEnv];
    void updateBug(bug.bugId, { environments: nextEnvs });
  };

  const handleResetBugs = async () => {
    await apiRequest('/instructor/bugs/reset', { method: 'POST' });
    await Promise.all([loadBugs(), refreshConfig()]);
    showToast('All 34 intentional bugs restored to default environment assignments.', 'success');
  };

  const handleResetAllData = async () => {
    setConfirmResetData(false);
    const res = await apiRequest<{ message: string }>('/instructor/reset-data', { method: 'POST' });
    await Promise.all([loadBugs(), refreshConfig()]);
    showToast(res.message, 'success');
  };

  const filtered = categoryFilter === 'all' ? bugs : bugs.filter((b) => b.category === categoryFilter);
  const activeCount = bugs.filter((b) => b.activeInCurrentEnv).length;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-purple-200 bg-purple-50 p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-purple-950 flex items-center gap-2">
              <ShieldAlert className="h-6 w-6 text-purple-700" />
              Instructor Bug Injection Control Center ({envMeta.env})
            </h1>
            <p className="text-sm text-purple-800 mt-1">
              Hidden instructor-only panel. Active defects in {envMeta.env}:{' '}
              <strong data-testid="active-bug-count">{activeCount}</strong> of {bugs.length}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleResetBugs}
              data-testid="reset-bugs-button"
              className="inline-flex items-center gap-1.5 rounded-lg border border-purple-300 bg-white px-4 py-2 text-sm font-semibold text-purple-900 hover:bg-purple-100"
            >
              <RotateCcw className="h-4 w-4" />
              Restore Default Bugs
            </button>
            <button
              type="button"
              onClick={() => setConfirmResetData(true)}
              data-testid="reset-env-data-button"
              className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
            >
              <Wrench className="h-4 w-4" />
              Reset Environment Data
            </button>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {['all', 'UI', 'Functional', 'Authentication', 'API', 'Data Validation'].map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategoryFilter(cat)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
              categoryFilter === cat
                ? 'bg-purple-700 text-white'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            {cat === 'all' ? `All (${bugs.length})` : cat}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex min-h-[30vh] items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-purple-600 border-t-transparent" />
        </div>
      ) : (
        <div className="space-y-3" data-testid="instructor-bugs-list">
          {filtered.map((b) => (
            <div
              key={b.bugId}
              data-testid={`instructor-bug-${b.bugId}`}
              className={`rounded-2xl border p-5 shadow-sm transition ${
                b.activeInCurrentEnv ? 'border-purple-200 bg-white' : 'border-slate-200 bg-slate-50 opacity-85'
              }`}
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold rounded bg-purple-100 px-2 py-0.5 text-purple-900">
                    {b.bugId}
                  </span>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                    {b.category}
                  </span>
                  <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                    {b.module}
                  </span>
                  <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                    {b.severity}
                  </span>
                  {b.fixed && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Fixed
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {(['DEV', 'QA', 'UAT'] as AppEnvironment[]).map((envName) => {
                    const assigned = b.environments.includes(envName);
                    return (
                      <button
                        key={envName}
                        type="button"
                        onClick={() => toggleEnv(b, envName)}
                        data-testid={`bug-${b.bugId}-env-${envName}`}
                        className={`rounded px-2 py-1 text-xs font-bold border ${
                          assigned
                            ? 'border-indigo-600 bg-indigo-600 text-white'
                            : 'border-slate-300 bg-white text-slate-500'
                        }`}
                      >
                        {envName}
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    onClick={() => void updateBug(b.bugId, { enabled: !b.enabled, fixed: false })}
                    data-testid={`bug-${b.bugId}-toggle`}
                    className={`rounded-lg px-3 py-1 text-xs font-bold ${
                      b.enabled
                        ? 'bg-orange-100 text-orange-800 hover:bg-orange-200'
                        : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                    }`}
                  >
                    {b.enabled ? 'Enabled' : 'Disabled'}
                  </button>

                  <button
                    type="button"
                    onClick={() => void updateBug(b.bugId, { fixed: !b.fixed, enabled: b.fixed })}
                    data-testid={`bug-${b.bugId}-mark-fixed`}
                    className="rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
                  >
                    {b.fixed ? 'Reopen Bug' : 'Mark Fixed'}
                  </button>
                </div>
              </div>

              <h2 className="mt-2 font-bold text-slate-900">{b.title}</h2>
              <p className="mt-1 text-xs text-slate-600">{b.description}</p>
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 text-xs bg-slate-50 rounded-xl p-3 border border-slate-200">
                <div>
                  <span className="font-bold text-emerald-800">Expected: </span>
                  <span className="text-slate-700">{b.expectedBehavior}</span>
                </div>
                <div>
                  <span className="font-bold text-red-800">Actual (when active): </span>
                  <span className="text-slate-700">{b.actualBehavior}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={confirmResetData}
        title={`Reset ${envMeta.env} Environment Database?`}
        message="This will wipe runtime orders, custom products, and defect reports, and re-seed the clean baseline dataset + default 34 bugs."
        confirmLabel="Yes, Reset Everything"
        danger
        onConfirm={handleResetAllData}
        onCancel={() => setConfirmResetData(false)}
      />
    </div>
  );
};
