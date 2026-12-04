import React, { useState } from 'react';
import { ElementPracticeShell } from '../../components/ElementPracticeShell';

const TOOLS = ['Chromium', 'Firefox', 'WebKit', 'Trace Viewer'];

export const ElementsCheckboxRadioPage: React.FC = () => {
  const [singleChecked, setSingleChecked] = useState(false);
  const [selectedTools, setSelectedTools] = useState<string[]>(['Chromium']);
  const [plan, setPlan] = useState('qa');
  const [deliveryType, setDeliveryType] = useState('email');
  const [conditionalDetail, setConditionalDetail] = useState('');

  const handleReset = () => {
    setSingleChecked(false);
    setSelectedTools(['Chromium']);
    setPlan('qa');
    setDeliveryType('email');
    setConditionalDetail('');
  };

  const toggleTool = (tool: string) => {
    setSelectedTools((prev) => (prev.includes(tool) ? prev.filter((t) => t !== tool) : [...prev, tool]));
  };

  return (
    <ElementPracticeShell
      slug="elements-checkbox-radio"
      title="Checkboxes & Radio Buttons Playground"
      description="Practice check(), uncheck(), setChecked(), toBeChecked(), select-all/deselect-all groups, disabled options, and conditional radio fields."
      instructions={[
        'Use locator.check() and locator.uncheck() on single and multi-checkboxes.',
        'Test Select All and Deselect All actions.',
        'Select "SMS Alert" radio option to reveal the conditional phone field.',
      ]}
      expectedBehavior="Checkboxes toggle accurately; Select All checks all 4 tools; conditional field appears only when SMS is chosen."
      onReset={handleReset}
    >
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
          <div>
            <h2 className="font-bold text-slate-900 mb-2">1. Single &amp; Disabled Checkboxes</h2>
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={singleChecked}
                onChange={(e) => setSingleChecked(e.target.checked)}
                data-testid="cb-single"
              />
              Accept RBG QA Lab Guidelines
            </label>
            <label className="mt-2 flex items-center gap-2 text-sm text-slate-400">
              <input type="checkbox" disabled checked readOnly data-testid="cb-disabled" />
              Mandatory Audit Logging (Disabled &amp; Checked)
            </label>
          </div>

          <div className="border-t border-slate-100 pt-4 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-slate-900">2. Multiple Checkboxes</h2>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedTools([...TOOLS])}
                  data-testid="cb-select-all"
                  className="rounded border border-indigo-600 px-2.5 py-1 text-xs font-semibold text-indigo-600 hover:bg-indigo-50"
                >
                  Select All
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedTools([])}
                  data-testid="cb-deselect-all"
                  className="rounded border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Deselect All
                </button>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {TOOLS.map((t) => (
                <label key={t} className="flex items-center gap-2 text-sm text-slate-700">
                  <input
                    type="checkbox"
                    checked={selectedTools.includes(t)}
                    onChange={() => toggleTool(t)}
                    data-testid={`cb-tool-${t.toLowerCase().replace(/\s+/g, '-')}`}
                  />
                  {t}
                </label>
              ))}
            </div>
            <p className="text-xs text-slate-500">
              Selected: <span data-testid="cb-selected-summary" className="font-semibold">{selectedTools.join(', ') || 'None'}</span>
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
          <div>
            <h2 className="font-bold text-slate-900 mb-2">3. Radio Group (Default + Disabled)</h2>
            <div className="space-y-2 text-sm">
              {[
                { id: 'dev', label: 'DEV Sandbox', disabled: false },
                { id: 'qa', label: 'QA Regression (Default)', disabled: false },
                { id: 'uat', label: 'UAT Acceptance', disabled: false },
                { id: 'prod', label: 'Production (Disabled)', disabled: true },
              ].map((opt) => (
                <label key={opt.id} className={`flex items-center gap-2 ${opt.disabled ? 'text-slate-400' : 'text-slate-700'}`}>
                  <input
                    type="radio"
                    name="envPlan"
                    value={opt.id}
                    disabled={opt.disabled}
                    checked={plan === opt.id}
                    onChange={(e) => setPlan(e.target.value)}
                    data-testid={`radio-plan-${opt.id}`}
                  />
                  {opt.label}
                </label>
              ))}
            </div>
          </div>

          <div className="border-t border-slate-100 pt-4 space-y-3">
            <h2 className="font-bold text-slate-900">4. Conditional Radio Option</h2>
            <div className="flex gap-4 text-sm">
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  name="notifyType"
                  value="email"
                  checked={deliveryType === 'email'}
                  onChange={() => setDeliveryType('email')}
                  data-testid="radio-notify-email"
                />
                Email
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  name="notifyType"
                  value="sms"
                  checked={deliveryType === 'sms'}
                  onChange={() => setDeliveryType('sms')}
                  data-testid="radio-notify-sms"
                />
                SMS Alert
              </label>
            </div>
            {deliveryType === 'sms' && (
              <input
                type="tel"
                value={conditionalDetail}
                onChange={(e) => setConditionalDetail(e.target.value)}
                placeholder="Enter +91 mobile number..."
                data-testid="conditional-sms-input"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            )}
          </div>
        </div>
      </div>
    </ElementPracticeShell>
  );
};

