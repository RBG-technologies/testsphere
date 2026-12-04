import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, HelpCircle, RotateCcw, Send } from 'lucide-react';
import { ApiError, apiRequest } from '../api/client';
import { useApp } from '../context/AppContext';

interface ExerciseItem {
  id: number;
  exerciseKey: string;
  moduleSlug: string;
  title: string;
  difficulty: string;
  environment: string;
  applicationName: string;
  description: string;
  learningObjective: string;
  preconditions: string;
  testData: Record<string, any>;
  expectedResult: string;
  instructions: string;
  hints: string;
  points: number;
  completed: boolean;
  bestScore: number;
  attempts: number;
}

export const ExercisesPage: React.FC<{ mode?: 'assignments' | 'challenges' }> = ({ mode = 'assignments' }) => {
  const { targetEnv, user, showToast } = useApp();
  const [exercises, setExercises] = useState<ExerciseItem[]>([]);
  const [assignedKeys, setAssignedKeys] = useState<string[]>([]);
  const [difficulty, setDifficulty] = useState('ALL');
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [feedbackMap, setFeedbackMap] = useState<Record<string, { passed: boolean; feedback: string }>>({});
  const [openHints, setOpenHints] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest<{ exercises: ExerciseItem[] }>('/playground/exercises', {
        skipAuthRedirect: true,
      });
      setExercises(res.exercises || []);
      if (user) {
        const prog = await apiRequest<{ assignments: Array<{ exerciseKey: string }> }>('/playground/progress', {
          skipAuthRedirect: true,
        });
        setAssignedKeys((prog.assignments || []).map((a) => a.exerciseKey));
      }
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Failed to load exercises.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast, user]);

  useEffect(() => {
    void loadData();
  }, [loadData, targetEnv]);

  const filtered = exercises.filter((ex) => {
    const matchDiff = difficulty === 'ALL' || ex.difficulty === difficulty;
    const matchMode =
      mode === 'assignments'
        ? true
        : ex.difficulty === 'Intermediate' || ex.difficulty === 'Advanced';
    return matchDiff && matchMode;
  });

  const handleSubmit = async (key: string) => {
    if (!user) {
      showToast('Sign in as a student or QA tester to record exercise attempts.', 'warning');
      return;
    }
    const answer = (answers[key] || '').trim();
    if (!answer) {
      showToast('Enter your observed answer or assertion output first.', 'error');
      return;
    }
    try {
      const res = await apiRequest<{ passed: boolean; score: number; feedback: string }>(
        `/playground/exercises/${key}/attempt`,
        {
          method: 'POST',
          body: JSON.stringify({ answer }),
        }
      );
      setFeedbackMap((prev) => ({ ...prev, [key]: { passed: res.passed, feedback: res.feedback } }));
      showToast(res.feedback, res.passed ? 'success' : 'warning');
      await loadData();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Submission failed.', 'error');
    }
  };

  const handleReset = async (key: string) => {
    if (!user) return;
    try {
      await apiRequest(`/playground/exercises/${key}/attempt`, { method: 'DELETE' });
      setAnswers((prev) => ({ ...prev, [key]: '' }));
      setFeedbackMap((prev) => {
        const copy = { ...prev };
        delete copy[key];
        return copy;
      });
      showToast(`Attempts reset for ${key}.`, 'info');
      await loadData();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Reset failed.', 'error');
    }
  };

  const moduleLink = (slug: string) => {
    if (slug.startsWith('elements-')) return `/elements/${slug.replace('elements-', '')}`;
    if (slug === 'api-playground') return '/api-playground';
    if (slug.startsWith('app-')) return `/apps/${slug.replace('app-', '')}`;
    return '/elements';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div>
          <span className="rounded-full bg-brand-100 px-2.5 py-0.5 text-xs font-bold text-brand-800">
            {mode === 'assignments' ? 'Practice Assignments' : 'Automation Challenges'} • {targetEnv}
          </span>
          <h1 className="mt-2 text-2xl font-bold text-slate-900">
            {mode === 'assignments' ? 'Playwright Assignments' : 'Real-World QA Challenges'}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Execute the scenario manually or with Playwright TypeScript, submit your verified result, and earn points per environment.
          </p>
        </div>
        <select
          value={difficulty}
          onChange={(e) => setDifficulty(e.target.value)}
          data-testid="exercises-difficulty-filter"
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold"
        >
          <option value="ALL">All Levels</option>
          <option value="Beginner">Beginner</option>
          <option value="Intermediate">Intermediate</option>
          <option value="Advanced">Advanced</option>
        </select>
      </div>

      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Loading {mode}...
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((ex) => {
            const fb = feedbackMap[ex.exerciseKey];
            const isAssigned = assignedKeys.includes(ex.exerciseKey);
            return (
              <article
                key={ex.exerciseKey}
                data-testid={`exercise-card-${ex.exerciseKey}`}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-mono font-bold text-slate-500">{ex.exerciseKey}</span>
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 font-semibold text-slate-700">
                        {ex.difficulty}
                      </span>
                      <span className="rounded-full bg-indigo-50 px-2 py-0.5 font-semibold text-indigo-700">
                        {ex.applicationName}
                      </span>
                      <span className="rounded-full bg-amber-50 px-2 py-0.5 font-semibold text-amber-800">
                        {ex.points} pts
                      </span>
                      {isAssigned && (
                        <span className="rounded-full bg-purple-100 px-2 py-0.5 font-bold text-purple-800">
                          Assigned by Instructor
                        </span>
                      )}
                      {ex.completed && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 font-bold text-emerald-800">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Completed
                        </span>
                      )}
                    </div>
                    <h2 className="mt-2 text-lg font-bold text-slate-900">{ex.title}</h2>
                    <p className="mt-1 text-xs text-slate-600">{ex.description}</p>
                  </div>
                  <Link
                    to={moduleLink(ex.moduleSlug)}
                    className="rounded-lg border border-brand-200 bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-700 hover:bg-brand-100"
                  >
                    Open Practice Module &rarr;
                  </Link>
                </div>

                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  <div className="rounded-xl bg-slate-50 p-3.5 text-xs text-slate-700 space-y-1.5">
                    <p><strong>Objective:</strong> {ex.learningObjective}</p>
                    <p><strong>Preconditions:</strong> {ex.preconditions}</p>
                    <p className="whitespace-pre-line"><strong>Steps:</strong>{'\n'}{ex.instructions}</p>
                  </div>
                  <div className="space-y-3">
                    <div className="rounded-xl bg-slate-900 p-3 font-mono text-[11px] text-emerald-300">
                      Test Data: {JSON.stringify(ex.testData)}
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={answers[ex.exerciseKey] || ''}
                        onChange={(e) => setAnswers((p) => ({ ...p, [ex.exerciseKey]: e.target.value }))}
                        placeholder={`Observed outcome (${ex.expectedResult})`}
                        data-testid={`exercise-input-${ex.exerciseKey}`}
                        className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-xs"
                      />
                      <button
                        type="button"
                        data-testid={`exercise-submit-${ex.exerciseKey}`}
                        onClick={() => handleSubmit(ex.exerciseKey)}
                        className="inline-flex items-center gap-1 rounded-lg bg-brand-600 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-700"
                      >
                        <Send className="h-3.5 w-3.5" /> Validate
                      </button>
                      <button
                        type="button"
                        data-testid={`exercise-reset-${ex.exerciseKey}`}
                        onClick={() => handleReset(ex.exerciseKey)}
                        className="rounded-lg border border-slate-300 px-2.5 py-2 text-slate-600 hover:bg-slate-50"
                        title="Reset Attempts"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <button
                        type="button"
                        onClick={() => setOpenHints((p) => ({ ...p, [ex.exerciseKey]: !p[ex.exerciseKey] }))}
                        className="inline-flex items-center gap-1 text-slate-500 hover:text-slate-800"
                      >
                        <HelpCircle className="h-3.5 w-3.5" /> {openHints[ex.exerciseKey] ? 'Hide Hint' : 'Show Hint'}
                      </button>
                      <span className="text-slate-500">Attempts: {ex.attempts}</span>
                    </div>
                    {openHints[ex.exerciseKey] && (
                      <p className="rounded-lg bg-amber-50 p-2.5 text-xs text-amber-900">Hint: {ex.hints}</p>
                    )}
                    {fb && (
                      <p
                        data-testid={`exercise-feedback-${ex.exerciseKey}`}
                        className={`rounded-lg p-2.5 text-xs font-semibold ${
                          fb.passed ? 'bg-emerald-50 text-emerald-800' : 'bg-rose-50 text-rose-800'
                        }`}
                      >
                        {fb.feedback}
                      </p>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};

