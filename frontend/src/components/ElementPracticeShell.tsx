import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, RotateCcw } from 'lucide-react';
import { apiRequest } from '../api/client';
import { useApp } from '../context/AppContext';

interface ElementPracticeShellProps {
  slug: string;
  title: string;
  description: string;
  instructions: string[];
  expectedBehavior: string;
  onReset: () => void;
  children: React.ReactNode;
}

export const ElementPracticeShell: React.FC<ElementPracticeShellProps> = ({
  slug,
  title,
  description,
  instructions,
  expectedBehavior,
  onReset,
  children,
}) => {
  const { user, targetEnv, showToast } = useApp();
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    if (!user) {
      setCompleted(false);
      return;
    }
    apiRequest<{ completedElementSlugs: string[] }>('/playground/progress', { skipAuthRedirect: true })
      .then((res) => setCompleted(res.completedElementSlugs.includes(slug)))
      .catch(() => undefined);
  }, [slug, targetEnv, user]);

  const toggleCompleted = async () => {
    if (!user) {
      showToast('Sign in to save your practice status.', 'info');
      return;
    }
    try {
      const next = !completed;
      await apiRequest(`/playground/elements/${slug}/complete`, {
        method: 'POST',
        body: JSON.stringify({ completed: next }),
      });
      setCompleted(next);
      showToast(next ? `Marked "${title}" practiced in ${targetEnv}.` : 'Practice status cleared.', 'success');
    } catch {
      showToast('Could not update practice status.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link to="/elements" className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600">
          <ArrowLeft className="h-4 w-4" /> Back to Elements Playground
        </Link>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onReset}
            data-testid="element-reset-button"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset Practice
          </button>
          <button
            type="button"
            onClick={() => void toggleCompleted()}
            data-testid="element-complete-button"
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${
              completed
                ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                : 'border border-indigo-600 text-indigo-700 hover:bg-indigo-50'
            }`}
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            {completed ? 'Practiced' : 'Mark as Practiced'}
          </button>
        </div>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-2xl font-bold text-slate-900" data-testid="element-page-title">
            {title}
          </h1>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">
            Env: {targetEnv} • Status: {completed ? 'Completed' : 'In Progress'}
          </span>
        </div>
        <p className="text-sm text-slate-600">{description}</p>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 rounded-xl bg-slate-50 p-4 border border-slate-200/80 text-xs">
          <div>
            <h2 className="font-bold text-slate-800 uppercase tracking-wider mb-1.5">Practice Instructions</h2>
            <ul className="list-disc pl-4 space-y-1 text-slate-600">
              {instructions.map((inst, i) => (
                <li key={i}>{inst}</li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="font-bold text-emerald-800 uppercase tracking-wider mb-1.5">Expected Behavior</h2>
            <p className="text-slate-700 leading-relaxed">{expectedBehavior}</p>
          </div>
        </div>
      </section>

      <div className="space-y-6">{children}</div>
    </div>
  );
};

