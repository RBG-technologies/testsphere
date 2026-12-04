import React, { useState } from 'react';
import { CheckCircle2, Globe, RefreshCw, Shield, Users } from 'lucide-react';
import { ApiError, apiRequest, formatINR } from '../api/client';
import { useApp } from '../context/AppContext';
import { AppEnvironment } from '../types';

export const EnvironmentsPage: React.FC = () => {
  const { targetEnv, setTargetEnv, allEnvConfigs, user, showToast, refreshEnvConfigs } = useApp();
  const [resetting, setResetting] = useState<AppEnvironment | null>(null);

  const handleResetEnv = async (env: AppEnvironment) => {
    if (!user) {
      showToast('Please sign in to reset environment practice data.', 'warning');
      return;
    }
    setResetting(env);
    try {
      const res = await apiRequest<{ message: string }>(`/playground/environments/${env}/reset`, {
        method: 'POST',
      });
      await refreshEnvConfigs();
      showToast(res.message, 'success');
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Failed to reset environment.', 'error');
    } finally {
      setResetting(null);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Globe className="h-6 w-6 text-indigo-600" />
            Environment Management (DEV / QA / UAT)
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Switch target environments seamlessly while keeping your playground session intact. Each environment maintains
            isolated test data, validation behavior, and business rules.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {(['DEV', 'QA', 'UAT'] as AppEnvironment[]).map((env) => {
          const cfg = allEnvConfigs[env];
          const isActive = targetEnv === env;
          const borderStyle =
            env === 'DEV'
              ? isActive
                ? 'border-orange-500 ring-2 ring-orange-200'
                : 'border-slate-200'
              : env === 'QA'
                ? isActive
                  ? 'border-blue-600 ring-2 ring-blue-200'
                  : 'border-slate-200'
                : isActive
                  ? 'border-emerald-600 ring-2 ring-emerald-200'
                  : 'border-slate-200';

          const badgeColor =
            env === 'DEV' ? 'bg-orange-500' : env === 'QA' ? 'bg-blue-600' : 'bg-emerald-600';

          return (
            <section
              key={env}
              data-testid={`env-card-${env}`}
              className={`rounded-2xl border bg-white p-6 shadow-sm flex flex-col justify-between space-y-5 ${borderStyle}`}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold text-white ${badgeColor}`}>
                    {env}
                  </span>
                  {isActive && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                      <CheckCircle2 className="h-4 w-4" /> Active Target
                    </span>
                  )}
                </div>

                <div>
                  <h2 className="text-lg font-bold text-slate-900">{cfg.name}</h2>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">{cfg.description}</p>
                </div>

                <div className="rounded-xl bg-slate-50 p-3 text-xs space-y-1.5 border border-slate-200/80">
                  <p className="flex justify-between">
                    <span className="text-slate-500">Live Base URL:</span>
                    <a href={cfg.baseURL} target="_blank" rel="noreferrer" className="font-mono text-indigo-600 hover:underline">
                      {cfg.baseURL.replace('https://', '')}
                    </a>
                  </p>
                  <p className="flex justify-between">
                    <span className="text-slate-500">API Delay Simulation:</span>
                    <span className="font-semibold text-slate-800">{cfg.apiDelayMs} ms</span>
                  </p>
                  <p className="flex justify-between">
                    <span className="text-slate-500">Experimental Controls:</span>
                    <span className="font-semibold text-slate-800">{cfg.experimentalElementsEnabled ? 'Enabled' : 'Disabled'}</span>
                  </p>
                  <p className="flex justify-between">
                    <span className="text-slate-500">Strict Boundary Checks:</span>
                    <span className="font-semibold text-slate-800">{cfg.strictBoundaryValidation ? 'Strict' : 'Relaxed'}</span>
                  </p>
                  <p className="flex justify-between">
                    <span className="text-slate-500">Banking Max Transfer:</span>
                    <span className="font-semibold text-slate-800">{formatINR(cfg.bankingMaxTransferINR)}</span>
                  </p>
                  <p className="flex justify-between">
                    <span className="text-slate-500">HR Leave Approval:</span>
                    <span className="font-semibold text-slate-800">{cfg.hrAutoApproveLeave ? 'Auto-Approve' : 'Manager Approval'}</span>
                  </p>
                </div>

                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5 mb-2">
                    <Users className="h-3.5 w-3.5" /> Environment Test Users
                  </h3>
                  <ul className="space-y-1.5 text-xs">
                    {cfg.testUsers.map((u) => (
                      <li key={u.email} className="rounded-lg bg-slate-50 px-2.5 py-1.5 border border-slate-100">
                        <span className="font-semibold text-slate-800">{u.role}:</span>{' '}
                        <span className="font-mono text-slate-600">{u.email}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="flex gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setTargetEnv(env)}
                  data-testid={`activate-env-${env}`}
                  disabled={isActive}
                  className="flex-1 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-500"
                >
                  {isActive ? 'Selected' : `Switch to ${env}`}
                </button>
                <button
                  type="button"
                  onClick={() => void handleResetEnv(env)}
                  disabled={resetting === env}
                  data-testid={`reset-env-${env}`}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${resetting === env ? 'animate-spin' : ''}`} />
                  Reset Data
                </button>
              </div>
            </section>
          );
        })}
      </div>

      <section className="rounded-2xl border border-indigo-200 bg-indigo-50/70 p-5 text-sm text-indigo-950 flex items-start gap-3">
        <Shield className="h-5 w-5 text-indigo-600 shrink-0 mt-0.5" />
        <div>
          <p className="font-bold">Playwright TypeScript Multi-Environment Tip</p>
          <p className="mt-1 text-xs text-indigo-900/80">
            Configure <code className="rounded bg-white px-1 py-0.5 font-mono">BASE_URL</code> or send{' '}
            <code className="rounded bg-white px-1 py-0.5 font-mono">X-Target-Env: DEV | QA | UAT</code> in your{' '}
            <code className="rounded bg-white px-1 py-0.5 font-mono">playwright.config.ts</code> to reuse one test suite
            across all three isolated environments.
          </p>
        </div>
      </section>
    </div>
  );
};

