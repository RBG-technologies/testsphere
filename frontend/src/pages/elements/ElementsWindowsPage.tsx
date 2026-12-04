import React, { useRef, useState } from 'react';
import { ElementPracticeShell } from '../../components/ElementPracticeShell';
import { useApp } from '../../context/AppContext';

export const ElementsWindowsPage: React.FC = () => {
  const { targetEnv } = useApp();
  const [openedCount, setOpenedCount] = useState(0);
  const [lastWindowAction, setLastWindowAction] = useState('No child window opened yet');
  const [historyStep, setHistoryStep] = useState(0);
  const openedRefs = useRef<Window[]>([]);

  const handleReset = () => {
    openedRefs.current.forEach((win) => {
      try {
        if (!win.closed) win.close();
      } catch {
        // ignore cross-window errors
      }
    });
    openedRefs.current = [];
    setOpenedCount(0);
    setLastWindowAction('No child window opened yet');
    setHistoryStep(0);
  };

  const openPopupWindow = (name: string, path: string, features?: string) => {
    const win = window.open(path, name, features);
    if (win) {
      openedRefs.current.push(win);
      setOpenedCount((c) => c + 1);
      setLastWindowAction(`Opened ${name} -> ${path}`);
    } else {
      setLastWindowAction(`Popup blocked for ${name}. Allow popups or use Playwright waitForEvent('popup').`);
    }
  };

  const openMultipleTabs = () => {
    openPopupWindow(`rbg-tab-1-${Date.now()}`, '/elements/inputs');
    openPopupWindow(`rbg-tab-2-${Date.now()}`, '/elements/tables');
    setLastWindowAction('Triggered 2 simultaneous child tabs (/elements/inputs and /elements/tables)');
  };

  const pushSimulatedHistory = (step: number) => {
    window.history.pushState({ step }, '', `${window.location.pathname}?histStep=${step}`);
    setHistoryStep(step);
    setLastWindowAction(`Pushed browser history state step=${step}`);
  };

  return (
    <ElementPracticeShell
      slug="elements-windows"
      title="Browser Windows, Tabs & History"
      description="Practice Playwright context.waitForEvent('page') and page.waitForEvent('popup'), switching between tabs, reading child page titles, and navigating browser history."
      instructions={[
        'Click "Open New Tab" with await Promise.all([context.waitForEvent("page"), page.getByTestId("link-new-tab").click()]).',
        'Use await popup.waitForLoadState() and assert headings or elements in the child Page object.',
        'Practice page.goBack() / page.goForward() using the History Step buttons below.'
      ]}
      expectedBehavior="Links and window.open triggers create new browser tabs/popups; history buttons update URL query state cleanly."
      onReset={handleReset}
    >
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-2">
          {/* Standard New Tab Link */}
          <div className="rounded-xl border border-slate-200 p-4">
            <h3 className="text-sm font-bold text-slate-900">1. Standard New Tab (`target="_blank"`)</h3>
            <p className="mt-1 text-xs text-slate-600">
              Opens the Environments Overview page in a fresh tab inside the same BrowserContext.
            </p>
            <a
              href="/environments"
              target="_blank"
              rel="noopener noreferrer"
              data-testid="link-new-tab"
              onClick={() => {
                setOpenedCount((c) => c + 1);
                setLastWindowAction('Opened /environments via target="_blank" link');
              }}
              className="mt-3 inline-flex rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
            >
              Open Environments in New Tab ↗
            </a>
          </div>

          {/* Programmatic Popup Window */}
          <div className="rounded-xl border border-slate-200 p-4">
            <h3 className="text-sm font-bold text-slate-900">2. Sized Popup Window (`window.open`)</h3>
            <p className="mt-1 text-xs text-slate-600">
              Opens an isolated 720x540 popup window pointing to the Products catalog ({targetEnv}).
            </p>
            <button
              type="button"
              data-testid="btn-open-popup"
              onClick={() =>
                openPopupWindow(
                  'RBGProductPopup',
                  '/products',
                  'width=720,height=540,menubar=no,toolbar=no'
                )
              }
              className="mt-3 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Open Popup Window
            </button>
          </div>
        </div>

        {/* Multiple Tabs */}
        <div className="rounded-xl border border-slate-200 p-4">
          <h3 className="text-sm font-bold text-slate-900">3. Multiple Tabs & Context Switching</h3>
          <p className="mt-1 text-xs text-slate-600">
            Launches multiple pages at once so you can inspect `context.pages()` and bring tabs to front.
          </p>
          <div className="mt-3 flex flex-wrap gap-3">
            <button
              type="button"
              data-testid="btn-open-multi-tabs"
              onClick={openMultipleTabs}
              className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              Launch 2 Tabs Simultaneously
            </button>
            <button
              type="button"
              data-testid="btn-close-opened-tabs"
              onClick={handleReset}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Close Spawned Windows
            </button>
          </div>
        </div>

        {/* History API Navigation */}
        <div className="rounded-xl border border-slate-200 p-4">
          <h3 className="text-sm font-bold text-slate-900">4. Browser History Navigation (`goBack` / `goForward`)</h3>
          <p className="mt-1 text-xs text-slate-600">
            Click step buttons to push URL states, then test Playwright `await page.goBack()` and `await page.goForward()`.
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {[1, 2, 3].map((step) => (
              <button
                key={step}
                type="button"
                data-testid={`btn-history-step-${step}`}
                onClick={() => pushSimulatedHistory(step)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                  historyStep === step
                    ? 'bg-slate-900 text-white'
                    : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                Push History Step {step}
              </button>
            ))}
            <button
              type="button"
              data-testid="btn-history-back"
              onClick={() => window.history.back()}
              className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800"
            >
              window.history.back()
            </button>
          </div>
        </div>

        <div className="rounded-xl bg-slate-50 p-4 text-sm text-slate-700">
          <p>
            Spawned Windows/Tabs Count:{' '}
            <span data-testid="spawned-windows-count" className="font-bold text-slate-900">
              {openedCount}
            </span>
          </p>
          <p data-testid="window-action-log" className="mt-1 text-xs text-slate-600">
            {lastWindowAction}
          </p>
        </div>
      </div>
    </ElementPracticeShell>
  );
};

