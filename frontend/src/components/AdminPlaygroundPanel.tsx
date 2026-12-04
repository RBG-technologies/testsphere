import React, { useCallback, useEffect, useState } from 'react';
import { ApiError, apiRequest } from '../api/client';
import { useApp } from '../context/AppContext';
import { AppEnvironment } from '../types';

interface PgModule {
  id: number;
  slug: string;
  title: string;
  category: string;
  description: string;
  route: string;
  difficulty: string;
  enabled: boolean;
}

interface StudentReportRow {
  id: number;
  fullName: string;
  email: string;
  role: string;
  attemptsCount: number;
  passedExercises: number;
  assessmentsTaken: number;
}

interface AssessmentReportRow {
  id: number;
  studentName: string;
  assessmentKey: string;
  environment: string;
  percentage: number;
  passed: boolean;
}

export const AdminPlaygroundPanel: React.FC = () => {
  const { targetEnv, allEnvConfigs, refreshEnvConfigs, showToast } = useApp();
  const [modules, setModules] = useState<PgModule[]>([]);
  const [students, setStudents] = useState<StudentReportRow[]>([]);
  const [assessmentResults, setAssessmentResults] = useState<AssessmentReportRow[]>([]);
  const [exerciseKeys, setExerciseKeys] = useState<string[]>([]);

  // New module form
  const [modSlug, setModSlug] = useState('');
  const [modTitle, setModTitle] = useState('');
  const [modCategory, setModCategory] = useState('Elements Playground');
  const [modRoute, setModRoute] = useState('/elements');

  // New exercise form
  const [exTitle, setExTitle] = useState('');
  const [exModuleSlug, setExModuleSlug] = useState('elements-inputs');
  const [exInstructions, setExInstructions] = useState('');
  const [exAnswer, setExAnswer] = useState('');

  // Assign exercise form
  const [assignUserId, setAssignUserId] = useState('');
  const [assignExKey, setAssignExKey] = useState('EX-INP-001');
  const [assignDue, setAssignDue] = useState('2026-12-31');

  // Env limit edit
  const activeCfg = allEnvConfigs[targetEnv];
  const [bankCap, setBankCap] = useState(String(activeCfg.bankingMaxTransferINR));
  const [delayMs, setDelayMs] = useState(String(activeCfg.apiDelayMs));

  useEffect(() => {
    setBankCap(String(activeCfg.bankingMaxTransferINR));
    setDelayMs(String(activeCfg.apiDelayMs));
  }, [activeCfg]);

  const loadAll = useCallback(async () => {
    try {
      const [mRes, rRes, exRes] = await Promise.all([
        apiRequest<{ modules: PgModule[] }>('/playground/modules?all=true'),
        apiRequest<{ students: StudentReportRow[]; assessmentResults: AssessmentReportRow[] }>('/playground/admin/reports'),
        apiRequest<{ exercises: Array<{ exerciseKey: string }> }>('/playground/exercises'),
      ]);
      setModules(mRes.modules || []);
      setStudents(rRes.students || []);
      setAssessmentResults(rRes.assessmentResults || []);
      const keys = (exRes.exercises || []).map((e) => e.exerciseKey);
      setExerciseKeys(keys);
      if (keys.length > 0 && !keys.includes(assignExKey)) setAssignExKey(keys[0]);
      if ((rRes.students || []).length > 0 && !assignUserId) {
        const cust = rRes.students.find((s) => s.role === 'customer') || rRes.students[0];
        setAssignUserId(String(cust.id));
      }
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Failed to load playground admin data.', 'error');
    }
  }, [assignExKey, assignUserId, showToast]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const toggleModule = async (m: PgModule) => {
    try {
      await apiRequest(`/playground/modules/${m.slug}`, {
        method: 'PUT',
        body: JSON.stringify({ enabled: !m.enabled }),
      });
      showToast(`Module "${m.title}" ${m.enabled ? 'disabled' : 'enabled'}.`, 'info');
      await loadAll();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Failed to update module.', 'error');
    }
  };

  const createModule = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/playground/modules', {
        method: 'POST',
        body: JSON.stringify({
          slug: modSlug,
          title: modTitle,
          category: modCategory,
          route: modRoute,
          description: `Admin custom module (${targetEnv})`,
        }),
      });
      setModSlug('');
      setModTitle('');
      showToast('Module added.', 'success');
      await loadAll();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Failed to create module.', 'error');
    }
  };

  const createExercise = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/playground/exercises', {
        method: 'POST',
        body: JSON.stringify({
          title: exTitle,
          moduleSlug: exModuleSlug,
          instructions: exInstructions,
          expectedAnswer: exAnswer,
        }),
      });
      setExTitle('');
      setExInstructions('');
      setExAnswer('');
      showToast('Exercise created.', 'success');
      await loadAll();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Failed to create exercise.', 'error');
    }
  };

  const assignExercise = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/playground/assignments', {
        method: 'POST',
        body: JSON.stringify({ userId: Number(assignUserId), exerciseKey: assignExKey, dueDate: assignDue }),
      });
      showToast(`Assigned ${assignExKey} to student #${assignUserId}.`, 'success');
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Assignment failed.', 'error');
    }
  };

  const saveEnvConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest(`/playground/environments/${targetEnv}`, {
        method: 'PUT',
        body: JSON.stringify({
          bankingMaxTransferINR: Number(bankCap || 50000),
          apiDelayMs: Number(delayMs || 0),
        }),
      });
      await refreshEnvConfigs();
      showToast(`Updated ${targetEnv} rules cleanly.`, 'success');
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Failed to update environment rules.', 'error');
    }
  };

  const resetEnvData = async (env: AppEnvironment) => {
    try {
      await apiRequest(`/playground/environments/${env}/reset`, { method: 'POST' });
      showToast(`${env} practice data reset to seeded baseline.`, 'success');
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Reset failed.', 'error');
    }
  };

  return (
    <div className="space-y-6" data-testid="admin-playground-panel">
      {/* Env Config & Reset */}
      <div className="grid gap-6 lg:grid-cols-2">
        <form onSubmit={saveEnvConfig} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
          <h2 className="text-base font-bold text-slate-900">Environment Config ({targetEnv})</h2>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-700">Max Banking Transfer (INR)</label>
              <input
                type="number"
                value={bankCap}
                onChange={(e) => setBankCap(e.target.value)}
                data-testid="admin-pg-bank-cap"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700">API Simulated Delay (ms)</label>
              <input
                type="number"
                value={delayMs}
                onChange={(e) => setDelayMs(e.target.value)}
                data-testid="admin-pg-delay"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
              />
            </div>
          </div>
          <div className="flex flex-wrap gap-2 pt-1">
            <button type="submit" className="rounded-lg bg-brand-600 px-4 py-1.5 text-xs font-semibold text-white">
              Save {targetEnv} Rules
            </button>
            {(['DEV', 'QA', 'UAT'] as AppEnvironment[]).map((env) => (
              <button
                key={env}
                type="button"
                data-testid={`admin-reset-env-${env}`}
                onClick={() => void resetEnvData(env)}
                className="rounded-lg border border-rose-300 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700"
              >
                Reset {env} Apps
              </button>
            ))}
          </div>
        </form>

        {/* Assign Exercise */}
        <form onSubmit={assignExercise} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
          <h2 className="text-base font-bold text-slate-900">Assign Exercise to Student</h2>
          <div className="grid grid-cols-3 gap-2">
            <select
              value={assignUserId}
              onChange={(e) => setAssignUserId(e.target.value)}
              data-testid="admin-assign-user"
              className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
            >
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.fullName} ({s.role})
                </option>
              ))}
            </select>
            <select
              value={assignExKey}
              onChange={(e) => setAssignExKey(e.target.value)}
              data-testid="admin-assign-exercise"
              className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
            >
              {exerciseKeys.map((k) => (
                <option key={k} value={k}>
                  {k}
                </option>
              ))}
            </select>
            <input
              type="date"
              value={assignDue}
              onChange={(e) => setAssignDue(e.target.value)}
              className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
            />
          </div>
          <button
            type="submit"
            data-testid="admin-assign-submit"
            className="rounded-lg bg-slate-900 px-4 py-1.5 text-xs font-semibold text-white"
          >
            Assign Task
          </button>
        </form>
      </div>

      {/* Add Module & Add Exercise */}
      <div className="grid gap-6 lg:grid-cols-2">
        <form onSubmit={createModule} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-2.5">
          <h2 className="text-base font-bold text-slate-900">Add Practice Module</h2>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              placeholder="Slug (e.g. custom-widget)"
              value={modSlug}
              onChange={(e) => setModSlug(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
            />
            <input
              type="text"
              placeholder="Title"
              value={modTitle}
              onChange={(e) => setModTitle(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
            />
            <input
              type="text"
              placeholder="Category"
              value={modCategory}
              onChange={(e) => setModCategory(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
            />
            <input
              type="text"
              placeholder="Route (/elements)"
              value={modRoute}
              onChange={(e) => setModRoute(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
            />
          </div>
          <button type="submit" className="rounded-lg bg-indigo-600 px-4 py-1.5 text-xs font-semibold text-white">
            Create Module
          </button>
        </form>

        <form onSubmit={createExercise} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-2.5">
          <h2 className="text-base font-bold text-slate-900">Add Practice Exercise</h2>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              placeholder="Exercise Title"
              value={exTitle}
              onChange={(e) => setExTitle(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
            />
            <input
              type="text"
              placeholder="Module Slug"
              value={exModuleSlug}
              onChange={(e) => setExModuleSlug(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
            />
          </div>
          <input
            type="text"
            placeholder="Step-by-step instructions"
            value={exInstructions}
            onChange={(e) => setExInstructions(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
          />
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Expected exact answer"
              value={exAnswer}
              onChange={(e) => setExAnswer(e.target.value)}
              className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
            />
            <button type="submit" className="rounded-lg bg-indigo-600 px-4 py-1.5 text-xs font-semibold text-white">
              Add Exercise
            </button>
          </div>
        </form>
      </div>

      {/* Modules Toggle List */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-base font-bold text-slate-900">Practice Modules Visibility ({modules.length})</h2>
        <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {modules.map((m) => (
            <div key={m.slug} className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-xs">
              <span className="font-semibold text-slate-800">{m.title}</span>
              <button
                type="button"
                data-testid={`admin-toggle-mod-${m.slug}`}
                onClick={() => void toggleModule(m)}
                className={`rounded-full px-2.5 py-0.5 font-semibold ${
                  m.enabled ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'
                }`}
              >
                {m.enabled ? 'Enabled' : 'Disabled'}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Student Reports */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm overflow-x-auto">
        <h2 className="text-base font-bold text-slate-900">Student Progress & Assessment Reports</h2>
        <table className="mt-3 w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 text-slate-500">
              <th className="py-2">Student</th>
              <th className="py-2">Role</th>
              <th className="py-2">Attempts</th>
              <th className="py-2">Passed Exercises</th>
              <th className="py-2">Assessments Taken</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {students.map((s) => (
              <tr key={s.id}>
                <td className="py-2 font-semibold text-slate-900">
                  {s.fullName} <span className="font-normal text-slate-500">({s.email})</span>
                </td>
                <td className="py-2 capitalize">{s.role}</td>
                <td className="py-2">{s.attemptsCount}</td>
                <td className="py-2 font-bold text-emerald-700">{s.passedExercises}</td>
                <td className="py-2">{s.assessmentsTaken}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {assessmentResults.length > 0 && (
          <div className="mt-4 border-t border-slate-200 pt-3">
            <h3 className="text-xs font-bold text-slate-700">Recent Assessment Submissions</h3>
            <ul className="mt-2 space-y-1 text-xs text-slate-600">
              {assessmentResults.slice(0, 6).map((r) => (
                <li key={r.id}>
                  {r.studentName} — <strong>{r.assessmentKey}</strong> ({r.environment}): {r.percentage}% (
                  {r.passed ? 'PASS' : 'FAIL'})
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};

