import React, { useState } from 'react';
import { ElementPracticeShell } from '../../components/ElementPracticeShell';
import { useApp } from '../../context/AppContext';

export const ElementsInputsPage: React.FC = () => {
  const { targetEnv, activeEnvConfig } = useApp();
  const [textVal, setTextVal] = useState('');
  const [passwordVal, setPasswordVal] = useState('');
  const [emailVal, setEmailVal] = useState('');
  const [numberVal, setNumberVal] = useState('10');
  const [searchVal, setSearchVal] = useState('');
  const [telVal, setTelVal] = useState('');
  const [urlVal, setUrlVal] = useState('');
  const [dateVal, setDateVal] = useState('2026-12-10');
  const [timeVal, setTimeVal] = useState('10:30');
  const [dateTimeVal, setDateTimeVal] = useState('2026-12-10T10:30');
  const [textareaVal, setTextareaVal] = useState('');
  const [requiredVal, setRequiredVal] = useState('');
  const [placeholderVal, setPlaceholderVal] = useState('');
  const [dynamicVal, setDynamicVal] = useState(() => `${targetEnv}-DYN-${Math.floor(100 + Math.random() * 900)}`);
  const [validationMsg, setValidationMsg] = useState('');
  const [resultCode, setResultCode] = useState('');

  const handleReset = () => {
    setTextVal('');
    setPasswordVal('');
    setEmailVal('');
    setNumberVal('10');
    setSearchVal('');
    setTelVal('');
    setUrlVal('');
    setDateVal('2026-12-10');
    setTimeVal('10:30');
    setDateTimeVal('2026-12-10T10:30');
    setTextareaVal('');
    setRequiredVal('');
    setPlaceholderVal('');
    setDynamicVal(`${targetEnv}-DYN-101`);
    setValidationMsg('');
    setResultCode('');
  };

  const handleValidate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailVal.includes('@') || !requiredVal.trim()) {
      setValidationMsg('Validation failed: Provide a valid email and non-empty required input.');
      setResultCode('');
      return;
    }
    if (activeEnvConfig.strictBoundaryValidation && telVal && !/^[+\d\s-]{7,18}$/.test(telVal)) {
      setValidationMsg(`${targetEnv} strict check: Telephone must be 7-18 phone digits.`);
      setResultCode('');
      return;
    }
    setValidationMsg('All input validations passed!');
    setResultCode('INPUT-PASS-2026');
  };

  return (
    <ElementPracticeShell
      slug="elements-inputs"
      title="Input Elements Playground (18 Types & States)"
      description="Practice Playwright fill(), pressSequentially(), clear(), inputValue(), toBeDisabled(), toHaveAttribute('readonly'), and hidden input assertions."
      instructions={[
        'Use getByLabel() or getByTestId() to interact with each HTML5 input type.',
        'Verify the readonly input cannot be edited and disabled input fails isEnabled().',
        'Fill Validation Email + Required Input and submit to generate code INPUT-PASS-2026.',
      ]}
      expectedBehavior="All standard and HTML5 inputs update deterministically; readonly/disabled attributes remain enforced; valid submission reveals INPUT-PASS-2026."
      onReset={handleReset}
    >
      <form onSubmit={handleValidate} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5" noValidate>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label htmlFor="in-text" className="block text-xs font-semibold text-slate-700 mb-1">1. Textbox</label>
            <input id="in-text" type="text" value={textVal} onChange={(e) => setTextVal(e.target.value)} data-testid="input-textbox" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <div>
            <label htmlFor="in-pass" className="block text-xs font-semibold text-slate-700 mb-1">2. Password</label>
            <input id="in-pass" type="password" value={passwordVal} onChange={(e) => setPasswordVal(e.target.value)} data-testid="input-password" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <div>
            <label htmlFor="in-email" className="block text-xs font-semibold text-slate-700 mb-1">3. Email (Validated) *</label>
            <input id="in-email" type="email" value={emailVal} onChange={(e) => setEmailVal(e.target.value)} data-testid="input-validation-email" placeholder="student@rbg.in" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <div>
            <label htmlFor="in-num" className="block text-xs font-semibold text-slate-700 mb-1">4. Number</label>
            <input id="in-num" type="number" min={0} max={1000} value={numberVal} onChange={(e) => setNumberVal(e.target.value)} data-testid="input-number" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <div>
            <label htmlFor="in-search" className="block text-xs font-semibold text-slate-700 mb-1">5. Search</label>
            <input id="in-search" type="search" value={searchVal} onChange={(e) => setSearchVal(e.target.value)} data-testid="input-search" placeholder="Search keyword..." className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <div>
            <label htmlFor="in-tel" className="block text-xs font-semibold text-slate-700 mb-1">6. Telephone</label>
            <input id="in-tel" type="tel" value={telVal} onChange={(e) => setTelVal(e.target.value)} data-testid="input-tel" placeholder="+91 98450 11223" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <div>
            <label htmlFor="in-url" className="block text-xs font-semibold text-slate-700 mb-1">7. URL</label>
            <input id="in-url" type="url" value={urlVal} onChange={(e) => setUrlVal(e.target.value)} data-testid="input-url" placeholder="https://rbg-qa.vercel.app" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <div>
            <label htmlFor="in-date" className="block text-xs font-semibold text-slate-700 mb-1">8. Date</label>
            <input id="in-date" type="date" value={dateVal} onChange={(e) => setDateVal(e.target.value)} data-testid="input-date" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <div>
            <label htmlFor="in-time" className="block text-xs font-semibold text-slate-700 mb-1">9. Time</label>
            <input id="in-time" type="time" value={timeVal} onChange={(e) => setTimeVal(e.target.value)} data-testid="input-time" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <div>
            <label htmlFor="in-dt" className="block text-xs font-semibold text-slate-700 mb-1">10. DateTime Local</label>
            <input id="in-dt" type="datetime-local" value={dateTimeVal} onChange={(e) => setDateTimeVal(e.target.value)} data-testid="input-datetime" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <div>
            <label htmlFor="in-ro" className="block text-xs font-semibold text-slate-700 mb-1">11. Readonly Input</label>
            <input id="in-ro" type="text" readOnly value="READONLY-RBG-VALUE" data-testid="input-readonly" className="w-full rounded-lg border border-slate-200 bg-slate-100 px-3 py-2 text-sm text-slate-600" />
          </div>
          <div>
            <label htmlFor="in-dis" className="block text-xs font-semibold text-slate-700 mb-1">12. Disabled Input</label>
            <input id="in-dis" type="text" disabled value="DISABLED-FIELD" data-testid="input-disabled" className="w-full rounded-lg border border-slate-200 bg-slate-100 px-3 py-2 text-sm text-slate-400 cursor-not-allowed" />
          </div>
          <div>
            <label htmlFor="in-req" className="block text-xs font-semibold text-slate-700 mb-1">13. Required Input *</label>
            <input id="in-req" type="text" required value={requiredVal} onChange={(e) => setRequiredVal(e.target.value)} data-testid="input-required" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <div>
            <label htmlFor="in-ph" className="block text-xs font-semibold text-slate-700 mb-1">14. Placeholder Input</label>
            <input id="in-ph" type="text" value={placeholderVal} onChange={(e) => setPlaceholderVal(e.target.value)} placeholder="Type Playwright locator note..." data-testid="input-placeholder" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <div>
            <label htmlFor="in-dyn" className="block text-xs font-semibold text-slate-700 mb-1">15. Dynamic Value Input</label>
            <div className="flex gap-2">
              <input id="in-dyn" type="text" value={dynamicVal} onChange={(e) => setDynamicVal(e.target.value)} data-testid="input-dynamic" className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono" />
              <button
                type="button"
                onClick={() => setDynamicVal(`${targetEnv}-DYN-${Math.floor(100 + Math.random() * 900)}`)}
                data-testid="regenerate-dynamic-input"
                className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-semibold hover:bg-slate-50"
              >
                New
              </button>
            </div>
          </div>
          <div className="sm:col-span-2 lg:col-span-3">
            <label htmlFor="in-ta" className="block text-xs font-semibold text-slate-700 mb-1">16. Textarea</label>
            <textarea id="in-ta" rows={2} value={textareaVal} onChange={(e) => setTextareaVal(e.target.value)} data-testid="input-textarea" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <input type="hidden" name="csrf_demo" value={`RBG-HIDDEN-${targetEnv}`} data-testid="input-hidden" />
        </div>

        <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-slate-100">
          <button type="submit" data-testid="validate-inputs-button" className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700">
            Validate Inputs
          </button>
          {validationMsg && (
            <span data-testid="input-validation-message" className={`text-sm font-medium ${resultCode ? 'text-emerald-700' : 'text-red-600'}`}>
              {validationMsg}
            </span>
          )}
          {resultCode && (
            <span data-testid="input-result-code" className="rounded-lg bg-emerald-100 px-3 py-1 font-mono text-xs font-bold text-emerald-900">
              {resultCode}
            </span>
          )}
        </div>
      </form>
    </ElementPracticeShell>
  );
};

