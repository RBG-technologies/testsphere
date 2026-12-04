import React, { useState } from 'react';
import { ElementPracticeShell } from '../../components/ElementPracticeShell';

export const ElementsKeyboardPage: React.FC = () => {
  const [enterText, setEnterText] = useState('');
  const [enterLog, setEnterLog] = useState('Press Enter inside input to submit');
  const [lastKey, setLastKey] = useState('None');
  const [shortcutLog, setShortcutLog] = useState('None');
  const [escStatus, setEscStatus] = useState('Active');
  const [arrowIndex, setArrowIndex] = useState(0);
  const [copiedBuffer, setCopiedBuffer] = useState('');
  const [kbName, setKbName] = useState('');
  const [kbNote, setKbNote] = useState('');
  const [kbSubmitted, setKbSubmitted] = useState('');

  const arrowOptions = ['Chrome Desktop', 'Mobile Safari', 'Firefox Nightly', 'Edge Chromium'];

  const handleReset = () => {
    setEnterText('');
    setEnterLog('Press Enter inside input to submit');
    setLastKey('None');
    setShortcutLog('None');
    setEscStatus('Active');
    setArrowIndex(0);
    setCopiedBuffer('');
    setKbName('');
    setKbNote('');
    setKbSubmitted('');
  };

  const handleKeyTracker = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const mods = [
      e.ctrlKey || e.metaKey ? 'Ctrl/Meta' : '',
      e.shiftKey ? 'Shift' : '',
      e.altKey ? 'Alt' : ''
    ]
      .filter(Boolean)
      .join('+');
    setLastKey(mods ? `${mods}+${e.key}` : e.key);

    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'a') {
      setShortcutLog('Select All (Ctrl/Meta+A) detected');
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'c') {
      setShortcutLog('Copy (Ctrl/Meta+C) detected');
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'v') {
      setShortcutLog('Paste (Ctrl/Meta+V) detected');
    } else if (e.key === 'Escape') {
      setEscStatus('Dismissed via Escape key');
    } else if (e.key === 'Backspace' || e.key === 'Delete') {
      setShortcutLog(`${e.key} key pressed`);
    }
  };

  return (
    <ElementPracticeShell
      slug="elements-keyboard"
      title="Keyboard Actions & Shortcuts"
      description="Practice Playwright keyboard.press('Enter'), keyboard.press('Tab'), keyboard.press('Escape'), ControlOrMeta+A/C/V, ArrowUp/ArrowDown, Backspace, and keyboard-only submission."
      instructions={[
        'Type in the Enter Submit input and call await page.keyboard.press("Enter").',
        'Focus the Key & Shortcut Sandbox and test ControlOrMeta+A, Escape, Backspace, and Delete.',
        'Focus the Arrow Listbox and use ArrowDown/ArrowUp keys to change the highlighted item.'
      ]}
      expectedBehavior="All keyboard events update real-time status logs, focus transitions, and listbox selections without requiring mouse clicks."
      onReset={handleReset}
    >
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-2">
          {/* Enter Key Submit */}
          <div className="rounded-xl border border-slate-200 p-4">
            <label htmlFor="kb-enter-input" className="block text-sm font-bold text-slate-900">
              1. Enter Key Submission
            </label>
            <input
              id="kb-enter-input"
              type="text"
              value={enterText}
              data-testid="kb-enter-input"
              placeholder="Type command and press Enter"
              onChange={(e) => setEnterText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  setEnterLog(`Submitted via Enter: "${enterText || '(empty)'}"`);
                }
              }}
              className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <p data-testid="kb-enter-result" className="mt-2 text-xs font-semibold text-brand-700">
              {enterLog}
            </p>
          </div>

          {/* Shortcut & Escape Sandbox */}
          <div className="rounded-xl border border-slate-200 p-4">
            <label htmlFor="kb-shortcut-input" className="block text-sm font-bold text-slate-900">
              2. Key Tracker, Shortcuts & Escape (`Ctrl+A/C/V`, `Esc`, `Backspace`)
            </label>
            <input
              id="kb-shortcut-input"
              type="text"
              value={copiedBuffer}
              data-testid="kb-shortcut-input"
              placeholder="Focus here and press keys or shortcuts"
              onChange={(e) => setCopiedBuffer(e.target.value)}
              onKeyDown={handleKeyTracker}
              className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <div className="mt-2 space-y-1 text-xs text-slate-600">
              <p>
                Last Key: <strong data-testid="kb-last-key">{lastKey}</strong>
              </p>
              <p>
                Shortcut Log: <strong data-testid="kb-shortcut-log">{shortcutLog}</strong>
              </p>
              <p>
                Escape State: <strong data-testid="kb-escape-state">{escStatus}</strong>
              </p>
            </div>
          </div>
        </div>

        {/* Arrow Key Listbox */}
        <div className="rounded-xl border border-slate-200 p-4">
          <h3 className="text-sm font-bold text-slate-900">3. Arrow Key Navigation Listbox</h3>
          <p className="mt-1 text-xs text-slate-600">
            Focus the listbox below and press `ArrowDown` or `ArrowUp`.
          </p>
          <ul
            tabIndex={0}
            role="listbox"
            aria-label="Browser targets"
            data-testid="kb-arrow-listbox"
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setArrowIndex((i) => Math.min(arrowOptions.length - 1, i + 1));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setArrowIndex((i) => Math.max(0, i - 1));
              }
            }}
            className="mt-3 divide-y divide-slate-200 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500"
          >
            {arrowOptions.map((opt, idx) => (
              <li
                key={opt}
                role="option"
                aria-selected={arrowIndex === idx}
                data-testid={`kb-arrow-option-${idx}`}
                onClick={() => setArrowIndex(idx)}
                className={`cursor-pointer px-3 py-2 text-xs font-medium ${
                  arrowIndex === idx ? 'bg-brand-600 text-white' : 'bg-white text-slate-700'
                }`}
              >
                {opt}
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-slate-600">
            Selected Option:{' '}
            <strong data-testid="kb-arrow-selected">{arrowOptions[arrowIndex]}</strong>
          </p>
        </div>

        {/* Keyboard-only Tab Order Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setKbSubmitted(`Saved via keyboard form: ${kbName || 'N/A'} — ${kbNote || 'N/A'}`);
          }}
          className="rounded-xl border border-slate-200 p-4"
        >
          <h3 className="text-sm font-bold text-slate-900">4. Tab-Order Keyboard Form</h3>
          <div className="mt-3 grid gap-3 md:grid-cols-3">
            <input
              type="text"
              value={kbName}
              onChange={(e) => setKbName(e.target.value)}
              placeholder="Field 1: Tester Name"
              data-testid="kb-form-name"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              type="text"
              value={kbNote}
              onChange={(e) => setKbNote(e.target.value)}
              placeholder="Field 2: Keyboard Note"
              data-testid="kb-form-note"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <button
              type="submit"
              data-testid="kb-form-submit"
              className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
            >
              Submit (Enter/Space)
            </button>
          </div>
          {kbSubmitted && (
            <p data-testid="kb-form-result" className="mt-2 text-xs font-semibold text-emerald-700">
              {kbSubmitted}
            </p>
          )}
        </form>
      </div>
    </ElementPracticeShell>
  );
};

