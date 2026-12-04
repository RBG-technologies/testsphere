import React, { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { ElementPracticeShell } from '../../components/ElementPracticeShell';
import { ConfirmDialog } from '../../components/ConfirmDialog';

export const ElementsButtonsPage: React.FC = () => {
  const [log, setLog] = useState<string[]>([]);
  const [delayedLoading, setDelayedLoading] = useState(false);
  const [delayedOutput, setDelayedOutput] = useState('');
  const [validationText, setValidationText] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmResult, setConfirmResult] = useState('');

  const addLog = (msg: string) => setLog((prev) => [msg, ...prev].slice(0, 8));

  const handleReset = () => {
    setLog([]);
    setDelayedLoading(false);
    setDelayedOutput('');
    setValidationText('');
    setConfirmOpen(false);
    setConfirmResult('');
  };

  const handleDelayedClick = () => {
    setDelayedLoading(true);
    setDelayedOutput('');
    setTimeout(() => {
      setDelayedLoading(false);
      setDelayedOutput('BTN-ASYNC-OK');
      addLog('Delayed response completed -> BTN-ASYNC-OK');
    }, 1200);
  };

  return (
    <ElementPracticeShell
      slug="elements-buttons"
      title="Buttons & Click Behaviors Playground"
      description="Test single click, disabled assertions, submit/reset, dblclick(), right-click context menu, async loading indicators, validation-gated buttons, and confirmation dialogs."
      instructions={[
        'Trigger Double-Click and Right-Click buttons and verify the action log.',
        'Click Delayed Response Button and wait with expect(locator).toContainText("BTN-ASYNC-OK").',
        'Type "READY" in the validation input to enable the gated button.',
      ]}
      expectedBehavior="Each button executes its exact DOM/async state; Delayed Response reveals BTN-ASYNC-OK after loading completes."
      onReset={handleReset}
    >
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
          <h2 className="font-bold text-slate-900">Standard &amp; Mouse Click Buttons</h2>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => addLog('Normal button clicked')}
              data-testid="btn-normal"
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Normal Click
            </button>
            <button
              type="button"
              disabled
              data-testid="btn-disabled"
              className="rounded-lg bg-slate-200 px-4 py-2 text-sm font-semibold text-slate-500 cursor-not-allowed"
            >
              Disabled Button
            </button>
            <button
              type="button"
              onDoubleClick={() => addLog('Double-click event fired!')}
              data-testid="btn-double-click"
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Double-Click Me
            </button>
            <button
              type="button"
              onContextMenu={(e) => {
                e.preventDefault();
                addLog('Right-click context menu event captured!');
              }}
              data-testid="btn-right-click"
              className="rounded-lg bg-purple-600 px-4 py-2 text-sm font-semibold text-white hover:bg-purple-700"
            >
              Right-Click Me
            </button>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              addLog('Form submitted via Submit button');
            }}
            onReset={() => addLog('Form reset via Reset button')}
            className="flex flex-wrap gap-3 border-t border-slate-100 pt-4"
          >
            <button type="submit" data-testid="btn-submit" className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white">
              Submit Form
            </button>
            <button type="reset" data-testid="btn-reset" className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700">
              Reset Form
            </button>
          </form>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
          <h2 className="font-bold text-slate-900">Async, Validation &amp; Confirmation</h2>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleDelayedClick}
              disabled={delayedLoading}
              data-testid="btn-delayed"
              className="inline-flex items-center gap-2 rounded-lg bg-amber-600 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-700 disabled:opacity-60"
            >
              {delayedLoading && <Loader2 className="h-4 w-4 animate-spin" />}
              {delayedLoading ? 'Loading...' : 'Delayed Response (1.2s)'}
            </button>
            {delayedOutput && (
              <span data-testid="btn-delayed-output" className="rounded bg-emerald-100 px-3 py-1 font-mono text-xs font-bold text-emerald-900">
                {delayedOutput}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
            <input
              type="text"
              value={validationText}
              onChange={(e) => setValidationText(e.target.value)}
              placeholder='Type "READY" to enable'
              data-testid="btn-enable-input"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <button
              type="button"
              disabled={validationText.trim().toUpperCase() !== 'READY'}
              onClick={() => addLog('Validation-gated button clicked!')}
              data-testid="btn-gated"
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white disabled:bg-slate-200 disabled:text-slate-500"
            >
              Proceed (Gated)
            </button>
          </div>

          <div className="flex items-center gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => setConfirmOpen(true)}
              data-testid="btn-open-confirm"
              className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
            >
              Confirmation Action
            </button>
            {confirmResult && (
              <span data-testid="btn-confirm-result" className="text-xs font-semibold text-slate-700">
                {confirmResult}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-slate-900 p-4 text-xs text-slate-100 font-mono" data-testid="btn-action-log">
        <p className="font-bold text-slate-400 mb-2">Event Log:</p>
        {log.length === 0 ? <p className="text-slate-500">No button events yet.</p> : log.map((l, i) => <div key={i}>&gt; {l}</div>)}
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Confirm Button Action"
        message="Verify Playwright confirmation modal interaction."
        confirmLabel="Yes, Execute"
        onConfirm={() => {
          setConfirmOpen(false);
          setConfirmResult('Confirmed!');
          addLog('Confirmation popup accepted');
        }}
        onCancel={() => {
          setConfirmOpen(false);
          setConfirmResult('Cancelled');
          addLog('Confirmation popup cancelled');
        }}
      />
    </ElementPracticeShell>
  );
};

