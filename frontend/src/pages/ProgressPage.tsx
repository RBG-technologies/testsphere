import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, BarChart3, CheckCircle2, Trophy } from 'lucide-react';
import { apiRequest } from '../api/client';
import { useApp } from '../context/AppContext';

interface ProgressPayload {
  environment: string;
  summary: {
    totalExercises: number;
    completedExercises: number;
    completionPercentage: number;
    totalPointsEarned: number;
    completedElements: number;
    totalElements: number;
    assessmentsPassed: number;
  };
  recentAttempts: Array<{
    id: number;
    exerciseKey: string;
    passed: boolean;
    score: number;
    attemptNumber: number;
    createdAt: string;
  }>;
  assessmentResults: Array<{
    id: number;
    assessmentKey: string;
    score: number;
    totalPoints: number;
    percentage: number;
    passed: boolean;
    createdAt: string;
  }>;
  assignments: Array<{
    id: number;
    exerciseKey: string;
    dueDate: string;
    status: string;
  }>;
}

export const ProgressPage: React.FC = () => {
  const { user, targetEnv } = useApp();
  const [data, setData] = useState<ProgressPayload | null>(null);

  useEffect(() => {
    if (!user) return;
    apiRequest<ProgressPayload>('/playground/progress', { skipAuthRedirect: true })
      .then(setData)
      .catch(() => undefined);
  }, [user, targetEnv]);

  if (!user) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <h1 className="text-xl font-bold text-slate-900">Student Progress Dashboard</h1>
        <p className="mt-2 text-sm text-slate-600">Sign in to view your Playwright exercise scores, element progress, and assessment results.</p>
        <Link to="/login" className="mt-4 inline-flex rounded-lg bg-brand-600 px-5 py-2 text-sm font-semibold text-white">
          Sign In
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
          Student Analytics • {targetEnv}
        </span>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">{user.fullName}&rsquo;s Automation Progress</h1>
      </div>

      {data && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <BarChart3 className="h-5 w-5 text-brand-600" />
              <p className="mt-2 text-xs text-slate-500">Exercises Completion</p>
              <p data-testid="progress-completion-pct" className="text-2xl font-extrabold text-slate-900">
                {data.summary.completionPercentage}%
              </p>
              <p className="text-xs text-slate-500">
                {data.summary.completedExercises} / {data.summary.totalExercises} completed
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <Trophy className="h-5 w-5 text-amber-600" />
              <p className="mt-2 text-xs text-slate-500">Total Points Earned</p>
              <p data-testid="progress-points" className="text-2xl font-extrabold text-slate-900">
                {data.summary.totalPointsEarned}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <CheckCircle2 className="h-5 w-5 text-emerald-600" />
              <p className="mt-2 text-xs text-slate-500">Elements Practiced</p>
              <p data-testid="progress-elements" className="text-2xl font-extrabold text-slate-900">
                {data.summary.completedElements} / {data.summary.totalElements}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <Award className="h-5 w-5 text-indigo-600" />
              <p className="mt-2 text-xs text-slate-500">Assessments Passed</p>
              <p data-testid="progress-assessments" className="text-2xl font-extrabold text-slate-900">
                {data.summary.assessmentsPassed}
              </p>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="text-base font-bold text-slate-900">Assigned Tasks ({data.assignments.length})</h2>
              {data.assignments.length === 0 ? (
                <p className="mt-2 text-xs text-slate-500">No instructor-assigned tasks yet.</p>
              ) : (
                <ul className="mt-3 divide-y divide-slate-100 text-xs">
                  {data.assignments.map((a) => (
                    <li key={a.id} className="flex justify-between py-2">
                      <span className="font-mono font-bold">{a.exerciseKey}</span>
                      <span>
                        Due {a.dueDate} • <strong>{a.status}</strong>
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="text-base font-bold text-slate-900">Recent Exercise Attempts</h2>
              {data.recentAttempts.length === 0 ? (
                <p className="mt-2 text-xs text-slate-500">No attempts submitted yet in {targetEnv}.</p>
              ) : (
                <ul className="mt-3 divide-y divide-slate-100 text-xs">
                  {data.recentAttempts.slice(0, 8).map((att) => (
                    <li key={att.id} className="flex justify-between py-2">
                      <span>
                        <strong>{att.exerciseKey}</strong> (Attempt #{att.attemptNumber})
                      </span>
                      <span className={att.passed ? 'font-bold text-emerald-700' : 'font-semibold text-rose-700'}>
                        {att.passed ? `Passed (+${att.score})` : 'Try Again'}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-base font-bold text-slate-900">Assessment Results ({data.assessmentResults.length})</h2>
            {data.assessmentResults.length === 0 ? (
              <p className="mt-2 text-xs text-slate-500">No graded assessments yet.</p>
            ) : (
              <ul className="mt-3 divide-y divide-slate-100 text-xs">
                {data.assessmentResults.map((res) => (
                  <li key={res.id} className="flex justify-between py-2">
                    <span className="font-bold text-slate-900">{res.assessmentKey}</span>
                    <span>
                      {res.score}/{res.totalPoints} ({res.percentage}%) —{' '}
                      <strong className={res.passed ? 'text-emerald-700' : 'text-rose-700'}>
                        {res.passed ? 'PASS' : 'FAIL'}
                      </strong>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}
    </div>
  );
};

