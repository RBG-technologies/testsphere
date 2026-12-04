import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Code2, Compass, Layers } from 'lucide-react';
import { useApp } from '../context/AppContext';

type Level = 'Beginner' | 'Intermediate' | 'Advanced' | 'Real-time Projects';

interface Lesson {
  id: string;
  level: Level;
  title: string;
  summary: string;
  practiceLink: string;
  practiceLabel: string;
  code: string;
}

const LESSONS: Lesson[] = [
  {
    id: 'beg-1',
    level: 'Beginner',
    title: 'Playwright Locator Strategy: Role, Label & TestId',
    summary:
      'Prefer resilient user-facing locators (getByRole, getByLabel) or stable data-testid attributes instead of brittle auto-generated CSS classes or positional XPath.',
    practiceLink: '/elements/inputs',
    practiceLabel: 'Practice Inputs',
    code: `import { test, expect } from '@playwright/test';

test('fill accessible form inputs', async ({ page }) => {
  await page.goto('/elements/inputs');
  await page.getByTestId('input-email').fill('tester@testsphere.com');
  await expect(page.getByTestId('input-readonly')).toHaveAttribute('readonly', '');
});`,
  },
  {
    id: 'beg-2',
    level: 'Beginner',
    title: 'Dropdowns, Checkboxes & Conditional Form Fields',
    summary:
      'Use selectOption() for native <select>, check()/uncheck() for checkboxes/radios, and assert conditional sections appear dynamically.',
    practiceLink: '/elements/dropdowns',
    practiceLabel: 'Practice Dropdowns',
    code: `await page.getByTestId('country-select').selectOption('India');
await expect(page.getByTestId('city-select')).toBeEnabled();
await page.getByTestId('city-select').selectOption('Bengaluru');`,
  },
  {
    id: 'int-1',
    level: 'Intermediate',
    title: 'Native Dialogs (Alert / Confirm / Prompt) & Frames',
    summary:
      'Always register page.once("dialog") BEFORE clicking triggers. Use frameLocator() chains for single and nested iframes.',
    practiceLink: '/elements/alerts',
    practiceLabel: 'Practice Dialogs',
    code: `page.once('dialog', async (dialog) => {
  await dialog.accept('RBG-QA-01');
});
await page.getByTestId('btn-native-prompt').click();

const innerBtn = page
  .frameLocator('[data-testid="iframe-nested-outer"]')
  .frameLocator('[data-testid="inner-child-iframe"]')
  .getByTestId('nested-frame-btn');
await innerBtn.click();`,
  },
  {
    id: 'int-2',
    level: 'Intermediate',
    title: 'File Uploads, Downloads & Multi-Tab Windows',
    summary:
      'Handle new browser tabs via context.waitForEvent("page") and downloads via page.waitForEvent("download").',
    practiceLink: '/elements/files',
    practiceLabel: 'Practice File Ops',
    code: `const [download] = await Promise.all([
  page.waitForEvent('download'),
  page.getByTestId('download-csv').click(),
]);
expect(download.suggestedFilename()).toContain('.csv');`,
  },
  {
    id: 'adv-1',
    level: 'Advanced',
    title: 'Shadow DOM, Network Interception & Dynamic Timing',
    summary:
      'Playwright automatically pierces open Shadow Roots. Use page.route() to mock slow or failing network responses cleanly.',
    practiceLink: '/advanced',
    practiceLabel: 'Open 20 Scenarios',
    code: `await page.route('**/api/playground/mock/items*', async (route) => {
  await route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({ items: [{ id: 99, name: 'Mocked', status: 'Active' }] }),
  });
});
await page.getByTestId('sc-10-fetch').click();
await expect(page.getByTestId('sc-12-list')).toContainText('Mocked');`,
  },
  {
    id: 'adv-2',
    level: 'Advanced',
    title: 'APIRequestContext + UI Hybrid E2E Verification',
    summary:
      'Seed records or authenticate through Playwright request fixture, pass X-Target-Env header for DEV/QA/UAT, and validate UI updates.',
    practiceLink: '/api-playground',
    practiceLabel: 'Open API Playground',
    code: `const res = await request.post('/api/playground/mock/items', {
  headers: { 'X-Target-Env': 'QA' },
  data: { name: 'Seeded by API' },
});
expect(res.status()).toBe(201);`,
  },
  {
    id: 'proj-1',
    level: 'Real-time Projects',
    title: 'Project 1: Environment-Aware Banking Transfer Validation',
    summary:
      'Verify business rules across environments: test that ₹30,000 succeeds in DEV (₹50,000 cap) and QA (₹1,00,000 cap) yet returns a clear limit validation error in UAT (₹25,000 cap).',
    practiceLink: '/apps/banking',
    practiceLabel: 'Open Banking App',
    code: `await page.getByTestId('switch-env-UAT').click();
await page.goto('/apps/banking');
await page.getByTestId('bank-transfer-amount').fill('30000');
await page.getByTestId('bank-transfer-submit').click();
await page.getByTestId('bank-confirm-proceed').click();`,
  },
  {
    id: 'proj-2',
    level: 'Real-time Projects',
    title: 'Project 2: Full E-commerce Checkout + Travel Seat Booking',
    summary:
      'Combine catalog search, INR cart calculation, coupon discounts, Indian PIN/phone validation, and interactive flight seat booking into Page Object Model suites.',
    practiceLink: '/apps/travel',
    practiceLabel: 'Open Travel App',
    code: `await page.getByTestId('seat-1B').click();
await page.getByTestId('travel-passenger-name').fill('Aarav Sharma');
await page.getByTestId('travel-confirm-booking').click();
await expect(page.getByTestId('travel-booking-list')).toContainText('Confirmed');`,
  },
];

export const LearningCenterPage: React.FC = () => {
  const { targetEnv } = useApp();
  const [activeLevel, setActiveLevel] = useState<Level>('Beginner');

  const levels: Level[] = ['Beginner', 'Intermediate', 'Advanced', 'Real-time Projects'];
  const visibleLessons = LESSONS.filter((l) => l.level === activeLevel);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <span className="rounded-full bg-brand-100 px-2.5 py-0.5 text-xs font-bold text-brand-800">
          Playwright + TypeScript Curriculum • {targetEnv}
        </span>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">Playwright Learning Center</h1>
        <p className="mt-1 text-sm text-slate-600">
          Structured tracks from foundational locators to Page Object Model projects across DEV, QA, and UAT environments.
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          {levels.map((lvl) => (
            <button
              key={lvl}
              type="button"
              data-testid={`learn-tab-${lvl.toLowerCase().replace(/\s+/g, '-')}`}
              onClick={() => setActiveLevel(lvl)}
              className={`rounded-lg px-4 py-2 text-xs font-bold transition ${
                activeLevel === lvl
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>
      </div>

      {/* Lessons */}
      <div className="grid gap-6 lg:grid-cols-2">
        {visibleLessons.map((lesson) => (
          <article key={lesson.id} className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-700">
                <BookOpen className="h-3.5 w-3.5" /> {lesson.level}
              </span>
              <Link
                to={lesson.practiceLink}
                className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline"
              >
                {lesson.practiceLabel} &rarr;
              </Link>
            </div>
            <h2 className="mt-2 text-base font-bold text-slate-900">{lesson.title}</h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">{lesson.summary}</p>
            <div className="mt-4 rounded-xl bg-slate-900 p-3.5">
              <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-slate-400">
                <Code2 className="h-3.5 w-3.5" /> TypeScript Example
              </div>
              <pre className="overflow-x-auto font-mono text-xs text-sky-300">{lesson.code}</pre>
            </div>
          </article>
        ))}
      </div>

      {/* Locator & Env Cheatsheet */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <Compass className="h-4 w-4 text-brand-600" /> Recommended Locator Priority
          </h3>
          <ol className="mt-2 list-decimal space-y-1 pl-5 text-xs text-slate-600">
            <li>`page.getByRole()` — accessibility-first buttons, headings, inputs, dialogs</li>
            <li>`page.getByLabel()` / `page.getByPlaceholder()` — interactive form fields</li>
            <li>`page.getByTestId()` — resilient `data-testid` contracts across DEV/QA/UAT</li>
            <li>Scoped container locators (`card.getByRole(...)`) for repeated items</li>
          </ol>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <Layers className="h-4 w-4 text-indigo-600" /> Environment Matrix Quick Reference
          </h3>
          <ul className="mt-2 space-y-1 text-xs text-slate-600">
            <li><strong>DEV</strong>: Experimental elements, dynamic forms, auto-approve leaves, ₹50,000 bank limit</li>
            <li><strong>QA</strong>: Strict boundary validation, functional regression, ₹1,00,000 bank limit checks</li>
            <li><strong>UAT</strong>: Real-world approval & acceptance workflows with ₹25,000 bank transfer cap</li>
          </ul>
        </div>
      </div>
    </div>
  );
};
