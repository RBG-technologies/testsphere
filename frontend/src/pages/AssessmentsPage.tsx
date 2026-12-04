import React, { useCallback, useEffect, useState } from 'react';
import { Award, CheckCircle2, Clock } from 'lucide-react';
import { ApiError, apiRequest } from '../api/client';
import { useApp } from '../context/AppContext';

interface AssessmentQuestion {
  id: string;
  prompt: string;
  options: string[];
  points: number;
}

interface AssessmentItem {
  id: number;
  assessmentKey: string;
  title: string;
  assessmentType: string;
  environment: string;
  moduleSlug: string;
  timeLimitMinutes: number;
  passingScore: number;
  questions: AssessmentQuestion[];
  bestPercentage: number;
  passed: boolean;
  attempts: number;
}

export const AssessmentsPage: React.FC = () => {
  const { targetEnv, user, showToast } = useApp();
  const [assessments, setAssessments] = useState<AssessmentItem[]>([]);
  const [active, setActive] = useState<AssessmentItem | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [startedAt, setStartedAt] = useState<number>(Date.now());
  const [result, setResult] = useState<{
    score: number;
    totalPoints: number;
    percentage: number;
    passed: boolean;
    passingScore: number;
  } | null>(null);

  const loadAssessments = useCallback(async () => {
    try {
      const res = await apiRequest<{ assessments: AssessmentItem[] }>('/playground/assessments', {
        skipAuthRedirect: true,
      });
      setAssessments(res.assessments || []);
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Failed to load assessments.', 'error');
    }
  }, [showToast]);

  useEffect(() => {
    void loadAssessments();
  }, [loadAssessments, targetEnv]);

  useEffect(() => {
    if (!active || result) return;
    const timer = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [active, result]);

  const startAssessment = (item: AssessmentItem) => {
    setActive(item);
    setAnswers({});
    setResult(null);
    setSecondsLeft(item.timeLimitMinutes * 60);
    setStartedAt(Date.now());
  };

  const submitAssessment = async () => {
    if (!active) return;
    if (!user) {
      showToast('Please sign in to submit and score assessments.', 'warning');
      return;
    }
    try {
      const durationSeconds = Math.max(1, Math.round((Date.now() - startedAt) / 1000));
      const res = await apiRequest<{
        score: number;
        totalPoints: number;
        percentage: number;
        passed: boolean;
        passingScore: number;
      }>(`/playground/assessments/${active.assessmentKey}/submit`, {
        method: 'POST',
        body: JSON.stringify({ answers, durationSeconds }),
      });
      setResult(res);
      showToast(
        res.passed ? `Passed with ${res.percentage}%!` : `Scored ${res.percentage}%. Passing is ${res.passingScore}%.`,
        res.passed ? 'success' : 'warning'
      );
      await loadAssessments();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Assessment submission failed.', 'error');
    }
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-bold text-indigo-800">
          6 Graded Assessment Types • {targetEnv}
        </span>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">Playwright QA Assessments</h1>
        <p className="mt-1 text-sm text-slate-600">
          Timed, server-graded assessments across Individual Elements, Modules, Environments, Real-World Apps, and Final Mastery.
        </p>
      </div>

      {active ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
            <div>
              <span className="text-xs font-bold uppercase text-indigo-700">{active.assessmentType}</span>
              <h2 className="text-xl font-bold text-slate-900">{active.title}</h2>
            </div>
            <div className="flex items-center gap-3">
              <span
                data-testid="assessment-timer"
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 font-mono text-xs font-bold text-white"
              >
                <Clock className="h-3.5 w-3.5" /> {formatTimer(secondsLeft)}
              </span>
              <button
                type="button"
                onClick={() => setActive(null)}
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold"
              >
                Back to List
              </button>
            </div>
          </div>

          {result ? (
            <div
              data-testid="assessment-result-card"
              className={`rounded-xl border p-5 ${
                result.passed ? 'border-emerald-300 bg-emerald-50' : 'border-rose-300 bg-rose-50'
              }`}
            >
              <h3 className="text-lg font-bold text-slate-900">
                {result.passed ? 'Congratulations — Assessment Passed!' : 'Keep Practicing — Review & Retry'}
              </h3>
              <p className="mt-1 text-sm text-slate-700">
                Score: <strong>{result.score}</strong> / {result.totalPoints} (<strong>{result.percentage}%</strong> • Passing:{' '}
                {result.passingScore}%)
              </p>
              <button
                type="button"
                onClick={() => startAssessment(active)}
                className="mt-4 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white"
              >
                Retake Assessment
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              {active.questions.map((q, idx) => (
                <div key={q.id} className="rounded-xl border border-slate-200 p-4">
                  <p className="text-sm font-bold text-slate-900">
                    Q{idx + 1}. {q.prompt} ({q.points} pts)
                  </p>
                  <div className="mt-3 space-y-2">
                    {q.options.map((opt, optIdx) => (
                      <label
                        key={optIdx}
                        className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs hover:bg-slate-50"
                      >
                        <input
                          type="radio"
                          name={`q-${q.id}`}
                          checked={answers[q.id] === optIdx}
                          data-testid={`asm-q-${q.id}-opt-${optIdx}`}
                          onChange={() => setAnswers((p) => ({ ...p, [q.id]: optIdx }))}
                        />
                        <span>{opt}</span>
                      </label>
                    ))}
                  </div>
                </div>
              ))}
              <button
                type="button"
                data-testid="assessment-submit-btn"
                onClick={submitAssessment}
                className="rounded-lg bg-brand-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
              >
                Submit Assessment
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {assessments.map((asm) => (
            <article
              key={asm.assessmentKey}
              data-testid={`assessment-card-${asm.assessmentKey}`}
              className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 font-bold text-indigo-700">
                  {asm.assessmentType}
                </span>
                {asm.passed && (
                  <span className="inline-flex items-center gap-1 font-bold text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Passed ({asm.bestPercentage}%)
                  </span>
                )}
              </div>
              <h2 className="mt-3 text-base font-bold text-slate-900">{asm.title}</h2>
              <p className="mt-1 flex-1 text-xs text-slate-500">
                {asm.questions.length} Questions • {asm.timeLimitMinutes} mins • Pass ≥ {asm.passingScore}%
              </p>
              <button
                type="button"
                data-testid={`start-assessment-${asm.assessmentKey}`}
                onClick={() => startAssessment(asm)}
                className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
              >
                <Award className="h-3.5 w-3.5" /> {asm.attempts > 0 ? 'Retake Assessment' : 'Start Assessment'}
              </button>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};

