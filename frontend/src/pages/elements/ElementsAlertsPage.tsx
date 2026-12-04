import React, { useState } from 'react';
import { ElementPracticeShell } from '../../components/ElementPracticeShell';
import { useApp } from '../../context/AppContext';

export const ElementsAlertsPage: React.FC = () => {
  const { showToast, targetEnv } = useApp();
  const [nativeLog, setNativeLog] = useState('No native dialog triggered yet');
  const [promptInput, setPromptInput] = useState('');
  const [customModalOpen, setCustomModalOpen] = useState(false);
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [confirmChoice, setConfirmChoice] = useState('Pending');
  const [statusPopup, setStatusPopup] = useState<'none' | 'success' | 'error'>('none');
  const [delayedModalOpen, setDelayedModalOpen] = useState(false);

  const handleReset = () => {
    setNativeLog('No native dialog triggered yet');
    setPromptInput('');
    setCustomModalOpen(false);
    setConfirmModalOpen(false);
    setConfirmChoice('Pending');
    setStatusPopup('none');
    setDelayedModalOpen(false);
  };

  const triggerAlert = () => {
    window.alert(`[${targetEnv}] Playwright native alert triggered!`);
    setNativeLog('Alert accepted');
  };

  const triggerConfirm = () => {
    const accepted = window.confirm(`[${targetEnv}] Do you want to confirm this QA action?`);
    setNativeLog(accepted ? 'Confirm: Accepted (OK)' : 'Confirm: Dismissed (Cancel)');
  };

  const triggerPrompt = () => {
    const val = window.prompt(`[${targetEnv}] Enter QA tester name or batch ID:`, 'RBG-QA-01');
    if (val === null) {
      setPromptInput('');
      setNativeLog('Prompt: Cancelled');
    } else {
      setPromptInput(val);
      setNativeLog(`Prompt accepted with value: ${val}`);
    }
  };

  const triggerDelayedModal = () => {
    setTimeout(() => {
      setDelayedModalOpen(true);
    }, 900);
  };

  return (
    <ElementPracticeShell
      slug="elements-alerts"
      title="Alerts, Dialogs & Modals"
      description="Practice Playwright page.on('dialog') listeners for native browser alert/confirm/prompt as well as custom DOM modals, confirmation dialogs, and toast notifications."
      instructions={[
        'Register page.once("dialog", dialog => dialog.accept()) BEFORE clicking native Alert/Confirm/Prompt triggers.',
        'Test dismissing Confirm dialogs with dialog.dismiss() and supplying text to dialog.accept("value") for Prompt.',
        'Interact with custom DOM modals using role="dialog" locators and test delayed modal auto-wait.'
      ]}
      expectedBehavior="Native dialogs update the dialog result indicator; custom modals trap focus visually and update confirmation state cleanly."
      onReset={handleReset}
    >
      <div className="space-y-6">
        {/* Native Browser Dialogs */}
        <section className="rounded-xl border border-slate-200 p-4">
          <h3 className="text-sm font-bold text-slate-900">1. Native Browser Dialogs (window.alert / confirm / prompt)</h3>
          <div className="mt-3 flex flex-wrap gap-3">
            <button
              type="button"
              data-testid="btn-native-alert"
              onClick={triggerAlert}
              className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
            >
              Trigger JS Alert
            </button>
            <button
              type="button"
              data-testid="btn-native-confirm"
              onClick={triggerConfirm}
              className="rounded-lg bg-amber-600 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-700"
            >
              Trigger JS Confirm
            </button>
            <button
              type="button"
              data-testid="btn-native-prompt"
              onClick={triggerPrompt}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Trigger JS Prompt
            </button>
          </div>
          <div className="mt-3 rounded-lg bg-slate-50 p-3 text-sm text-slate-700">
            <p data-testid="native-dialog-result" className="font-semibold">
              {nativeLog}
            </p>
            {promptInput && (
              <p data-testid="prompt-value" className="mt-1 text-xs text-slate-600">
                Captured Prompt Value: <span className="font-mono font-bold">{promptInput}</span>
              </p>
            )}
          </div>
        </section>

        {/* Custom DOM Modals & Popups */}
        <section className="rounded-xl border border-slate-200 p-4">
          <h3 className="text-sm font-bold text-slate-900">2. Custom Modals, Popups & Toasts</h3>
          <div className="mt-3 flex flex-wrap gap-3">
            <button
              type="button"
              data-testid="btn-open-custom-modal"
              onClick={() => setCustomModalOpen(true)}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50"
            >
              Open Info Modal
            </button>
            <button
              type="button"
              data-testid="btn-open-confirm-modal"
              onClick={() => setConfirmModalOpen(true)}
              className="rounded-lg border border-rose-300 bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-800 hover:bg-rose-100"
            >
              Open Delete Confirm Modal
            </button>
            <button
              type="button"
              data-testid="btn-delayed-modal"
              onClick={triggerDelayedModal}
              className="rounded-lg border border-purple-300 bg-purple-50 px-4 py-2 text-sm font-semibold text-purple-800 hover:bg-purple-100"
            >
              Open Delayed Modal (900ms)
            </button>
            <button
              type="button"
              data-testid="btn-popup-success"
              onClick={() => setStatusPopup('success')}
              className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
            >
              Show Success Popup
            </button>
            <button
              type="button"
              data-testid="btn-popup-error"
              onClick={() => setStatusPopup('error')}
              className="rounded-lg bg-rose-600 px-3 py-2 text-xs font-semibold text-white hover:bg-rose-700"
            >
              Show Error Popup
            </button>
            <button
              type="button"
              data-testid="btn-trigger-toast"
              onClick={() => showToast(`[${targetEnv}] Sample toast notification triggered`, 'info')}
              className="rounded-lg bg-slate-800 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-900"
            >
              Trigger Global Toast
            </button>
          </div>
          <p className="mt-3 text-xs text-slate-600">
            Confirm Modal Status:{' '}
            <span data-testid="confirm-modal-status" className="font-bold text-slate-900">
              {confirmChoice}
            </span>
          </p>
        </section>

        {statusPopup !== 'none' && (
          <div
            role="alert"
            data-testid={`status-popup-${statusPopup}`}
            className={`flex items-center justify-between rounded-xl border p-4 ${
              statusPopup === 'success'
                ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                : 'border-rose-300 bg-rose-50 text-rose-900'
            }`}
          >
            <div>
              <p className="text-sm font-bold">
                {statusPopup === 'success' ? 'Operation Successful!' : 'Validation Error Detected!'}
              </p>
              <p className="text-xs">
                {statusPopup === 'success'
                  ? 'All assertions passed inside the custom popup banner.'
                  : 'Simulated payment or form failure alert banner.'}
              </p>
            </div>
            <button
              type="button"
              data-testid="btn-close-status-popup"
              onClick={() => setStatusPopup('none')}
              className="rounded bg-white px-2.5 py-1 text-xs font-semibold shadow-sm"
            >
              Dismiss
            </button>
          </div>
        )}
      </div>

      {/* Info Modal */}
      {customModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          data-testid="custom-info-modal"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <h4 className="text-lg font-bold text-slate-900">Custom Info Dialog ({targetEnv})</h4>
            <p className="mt-2 text-sm text-slate-600">
              This is an HTML modal dialog (`role="dialog"`). Playwright interacts with it directly using standard locators.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                data-testid="btn-close-custom-modal"
                onClick={() => setCustomModalOpen(false)}
                className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
              >
                Close Dialog
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      {confirmModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          data-testid="custom-confirm-modal"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <h4 className="text-lg font-bold text-rose-700">Confirm Record Removal</h4>
            <p className="mt-2 text-sm text-slate-600">
              Are you sure you want to delete the simulated test record in {targetEnv}?
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                data-testid="btn-modal-cancel"
                onClick={() => {
                  setConfirmChoice('Cancelled');
                  setConfirmModalOpen(false);
                }}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700"
              >
                Cancel
              </button>
              <button
                type="button"
                data-testid="btn-modal-confirm"
                onClick={() => {
                  setConfirmChoice('Confirmed');
                  setConfirmModalOpen(false);
                }}
                className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700"
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delayed Modal */}
      {delayedModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          data-testid="delayed-modal"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <h4 className="text-lg font-bold text-purple-800">Delayed Modal Appeared!</h4>
            <p className="mt-2 text-sm text-slate-600">
              This dialog rendered 900ms after clicking the trigger button.
            </p>
            <div className="mt-5 flex justify-end">
              <button
                type="button"
                data-testid="btn-close-delayed-modal"
                onClick={() => setDelayedModalOpen(false)}
                className="rounded-lg bg-purple-600 px-4 py-2 text-sm font-semibold text-white"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </ElementPracticeShell>
  );
};

