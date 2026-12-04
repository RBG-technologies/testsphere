import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { ElementPracticeShell } from '../../components/ElementPracticeShell';

const COUNTRY_TREE: Record<string, Record<string, string[]>> = {
  India: {
    Karnataka: ['Bengaluru', 'Mysuru', 'Mangaluru'],
    Maharashtra: ['Mumbai', 'Pune', 'Nagpur'],
    Telangana: ['Hyderabad', 'Warangal'],
  },
  USA: {
    California: ['San Francisco', 'San Jose'],
    Texas: ['Austin', 'Dallas'],
  },
};

const SUGGESTIONS = ['Playwright TypeScript', 'Playwright Python', 'Playwright Java', 'APIRequestContext', 'Trace Viewer', 'Page Object Model'];

export const ElementsDropdownsPage: React.FC = () => {
  const [singleVal, setSingleVal] = useState('chromium');
  const [multiVal, setMultiVal] = useState<string[]>(['chromium']);
  const [country, setCountry] = useState('');
  const [stateVal, setStateVal] = useState('');
  const [city, setCity] = useState('');
  const [searchFilter, setSearchFilter] = useState('');
  const [selectedSearchOpt, setSelectedSearchOpt] = useState('');
  const [autoQuery, setAutoQuery] = useState('');
  const [customOpen, setCustomOpen] = useState(false);
  const [customSelected, setCustomSelected] = useState('Select Custom Framework');
  const [asyncOptions, setAsyncOptions] = useState<string[]>([]);
  const [asyncSelected, setAsyncSelected] = useState('');
  const [asyncLoading, setAsyncLoading] = useState(false);

  const handleReset = () => {
    setSingleVal('chromium');
    setMultiVal(['chromium']);
    setCountry('');
    setStateVal('');
    setCity('');
    setSearchFilter('');
    setSelectedSearchOpt('');
    setAutoQuery('');
    setCustomOpen(false);
    setCustomSelected('Select Custom Framework');
    setAsyncOptions([]);
    setAsyncSelected('');
  };

  const loadAsyncOptions = () => {
    setAsyncLoading(true);
    setTimeout(() => {
      setAsyncOptions(['DEV-Build-101', 'QA-Regression-204', 'UAT-Candidate-309']);
      setAsyncLoading(false);
    }, 600);
  };

  const states = country ? Object.keys(COUNTRY_TREE[country] || {}) : [];
  const cities = country && stateVal ? COUNTRY_TREE[country]?.[stateVal] || [] : [];
  const filteredSearchOpts = ['Bengaluru', 'Mumbai', 'Hyderabad', 'Chennai', 'Pune', 'New Delhi'].filter((c) =>
    c.toLowerCase().includes(searchFilter.toLowerCase())
  );
  const autoMatches = autoQuery.trim()
    ? SUGGESTIONS.filter((s) => s.toLowerCase().includes(autoQuery.toLowerCase()))
    : [];

  return (
    <ElementPracticeShell
      slug="elements-dropdowns"
      title="Dropdowns & Select Elements Playground"
      description="Practice single select, multi-select, cascading dependent dropdowns, disabled options, searchable lists, auto-suggestions, custom ARIA dropdowns, and async loaded options."
      instructions={[
        'Use locator.selectOption() for native <select> and multiple options.',
        'Select India -> Karnataka -> Bengaluru in the Dependent Dropdown to view the summary.',
        'Click Load Async Options and wait for options to populate.',
      ]}
      expectedBehavior="Dependent selects cascade cleanly; custom ARIA dropdown updates accessible text; async select loads after delay."
      onReset={handleReset}
    >
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* Single & Disabled & Multi */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
          <div>
            <label htmlFor="dd-single" className="block text-xs font-semibold text-slate-700 mb-1">
              1. Single Select (with Disabled Option)
            </label>
            <select
              id="dd-single"
              value={singleVal}
              onChange={(e) => setSingleVal(e.target.value)}
              data-testid="dd-single"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="chromium">Chromium</option>
              <option value="firefox">Firefox</option>
              <option value="webkit">WebKit</option>
              <option value="ie11" disabled>Internet Explorer (Disabled)</option>
            </select>
            <p className="mt-1 text-xs text-slate-500">Selected: <span data-testid="dd-single-value" className="font-semibold">{singleVal}</span></p>
          </div>

          <div>
            <label htmlFor="dd-multi" className="block text-xs font-semibold text-slate-700 mb-1">
              2. Multi-Select (Ctrl/Cmd + Click or selectOption([...]))
            </label>
            <select
              id="dd-multi"
              multiple
              value={multiVal}
              onChange={(e) => setMultiVal(Array.from(e.target.selectedOptions, (o) => o.value))}
              data-testid="dd-multi"
              className="w-full rounded-lg border border-slate-300 p-2 text-sm h-28"
            >
              <option value="chromium">Chromium</option>
              <option value="firefox">Firefox</option>
              <option value="webkit">WebKit</option>
              <option value="mobile-chrome">Mobile Chrome</option>
            </select>
            <p className="mt-1 text-xs text-slate-500">Selected: <span data-testid="dd-multi-value" className="font-semibold">{multiVal.join(', ')}</span></p>
          </div>
        </div>

        {/* Cascading Dependent Dropdown */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-3">
          <h2 className="font-bold text-slate-900">3. Cascading Dependent Dropdown</h2>
          <select
            aria-label="Country"
            value={country}
            onChange={(e) => {
              setCountry(e.target.value);
              setStateVal('');
              setCity('');
            }}
            data-testid="dd-country"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="">Select Country</option>
            {Object.keys(COUNTRY_TREE).map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <select
            aria-label="State"
            value={stateVal}
            disabled={!country}
            onChange={(e) => {
              setStateVal(e.target.value);
              setCity('');
            }}
            data-testid="dd-state"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm disabled:bg-slate-100"
          >
            <option value="">Select State</option>
            {states.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <select
            aria-label="City"
            value={city}
            disabled={!stateVal}
            onChange={(e) => setCity(e.target.value)}
            data-testid="dd-city"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm disabled:bg-slate-100"
          >
            <option value="">Select City</option>
            {cities.map((ct) => <option key={ct} value={ct}>{ct}</option>)}
          </select>
          {city && (
            <p className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800" data-testid="dd-cascade-summary">
              {country} / {stateVal} / {city}
            </p>
          )}
        </div>

        {/* Searchable + Auto-suggestion */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
          <div>
            <label htmlFor="dd-search" className="block text-xs font-semibold text-slate-700 mb-1">4. Searchable Dropdown</label>
            <input
              id="dd-search"
              type="text"
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              placeholder="Filter Indian cities..."
              data-testid="dd-search-input"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm mb-2"
            />
            <div className="max-h-28 overflow-y-auto rounded-lg border border-slate-200 divide-y divide-slate-100">
              {filteredSearchOpts.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setSelectedSearchOpt(opt)}
                  data-testid={`dd-search-opt-${opt}`}
                  className={`block w-full px-3 py-1.5 text-left text-xs ${selectedSearchOpt === opt ? 'bg-indigo-50 font-bold text-indigo-700' : 'hover:bg-slate-50'}`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          <div className="relative">
            <label htmlFor="dd-auto" className="block text-xs font-semibold text-slate-700 mb-1">5. Auto-Suggestion Input</label>
            <input
              id="dd-auto"
              type="text"
              value={autoQuery}
              onChange={(e) => setAutoQuery(e.target.value)}
              placeholder='Type "Playwright" or "Trace"...'
              data-testid="dd-autosuggest-input"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            {autoMatches.length > 0 && (
              <ul className="mt-1 rounded-lg border border-slate-200 bg-white shadow-md divide-y divide-slate-100" data-testid="dd-autosuggest-list">
                {autoMatches.map((m) => (
                  <li key={m}>
                    <button type="button" onClick={() => setAutoQuery(m)} className="w-full px-3 py-1.5 text-left text-xs hover:bg-indigo-50">
                      {m}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Custom ARIA Dropdown & Async Dropdown */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
          <div className="relative">
            <p className="block text-xs font-semibold text-slate-700 mb-1">6. Custom Non-Select ARIA Dropdown</p>
            <button
              type="button"
              aria-haspopup="listbox"
              aria-expanded={customOpen}
              onClick={() => setCustomOpen((o) => !o)}
              data-testid="dd-custom-trigger"
              className="flex w-full items-center justify-between rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <span>{customSelected}</span>
              <ChevronDown className="h-4 w-4 text-slate-500" />
            </button>
            {customOpen && (
              <ul role="listbox" data-testid="dd-custom-menu" className="mt-1 rounded-lg border border-slate-200 bg-white shadow-lg">
                {['Playwright + TS', 'Cypress', 'Selenium WebDriver', 'Playwright API'].map((item) => (
                  <li
                    key={item}
                    role="option"
                    aria-selected={customSelected === item}
                    onClick={() => {
                      setCustomSelected(item);
                      setCustomOpen(false);
                    }}
                    className="cursor-pointer px-3 py-2 text-sm hover:bg-indigo-50"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="border-t border-slate-100 pt-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-700">7. Dynamically Loaded Async Dropdown</span>
              <button
                type="button"
                onClick={loadAsyncOptions}
                data-testid="dd-load-async"
                className="rounded-lg bg-indigo-600 px-3 py-1 text-xs font-semibold text-white"
              >
                {asyncLoading ? 'Loading...' : 'Load Options'}
              </button>
            </div>
            <select
              aria-label="Async Build Select"
              value={asyncSelected}
              onChange={(e) => setAsyncSelected(e.target.value)}
              data-testid="dd-async-select"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="">{asyncOptions.length ? 'Choose loaded build...' : 'No options loaded yet'}</option>
              {asyncOptions.map((o) => <option key={o} value={o}>{o}</option>)}
            </select>
          </div>
        </div>
      </div>
    </ElementPracticeShell>
  );
};

