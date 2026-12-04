import { AppEnvironment } from '../config/env.js';
import { ENVIRONMENT_CONFIGS } from '../environments/index.js';
import { db } from './database.js';

export const SEED_PG_MODULES = [
  // Elements Playground
  { slug: 'elements-inputs', title: 'Input Elements', category: 'Elements Playground', description: 'Practice 18 HTML input types, validation, readonly, disabled, dynamic values, and hidden inputs.', route: '/elements/inputs', difficulty: 'Beginner', sort_order: 1 },
  { slug: 'elements-buttons', title: 'Buttons & Click Behaviors', category: 'Elements Playground', description: 'Normal, disabled, double-click, right-click, delayed response, loading state, and confirmation buttons.', route: '/elements/buttons', difficulty: 'Beginner', sort_order: 2 },
  { slug: 'elements-dropdowns', title: 'Dropdowns & Selects', category: 'Elements Playground', description: 'Single, multi-select, dependent cascading, searchable, auto-suggestion, custom ARIA, and async dropdowns.', route: '/elements/dropdowns', difficulty: 'Beginner', sort_order: 3 },
  { slug: 'elements-checkbox-radio', title: 'Checkboxes & Radio Buttons', category: 'Elements Playground', description: 'Single/multiple checkboxes, select all/deselect all, radio groups, defaults, disabled, and conditional fields.', route: '/elements/checkbox-radio', difficulty: 'Beginner', sort_order: 4 },
  { slug: 'elements-links', title: 'Links & Navigation', category: 'Elements Playground', description: 'Internal routes, external links, new tab, popup window, download link, redirect, and 404 broken link.', route: '/elements/links', difficulty: 'Beginner', sort_order: 5 },
  { slug: 'elements-tables', title: 'Tables & Data Grids', category: 'Elements Playground', description: 'Static, dynamic, searchable, sortable, paginated, inline-editable, checkbox, nested, and async tables.', route: '/elements/tables', difficulty: 'Intermediate', sort_order: 6 },
  { slug: 'elements-files', title: 'File Operations', category: 'Elements Playground', description: 'Single/multi upload, image/PDF preview, drag-and-drop dropzone, type/size validation, and file downloads.', route: '/elements/files', difficulty: 'Intermediate', sort_order: 7 },
  { slug: 'elements-alerts', title: 'Alerts & Dialogs', category: 'Elements Playground', description: 'Native JS alert, confirm, prompt dialogs, custom modals, confirmation popups, and toast notifications.', route: '/elements/alerts', difficulty: 'Intermediate', sort_order: 8 },
  { slug: 'elements-windows', title: 'Browser Windows & Tabs', category: 'Elements Playground', description: 'New tab handling, popup windows, multi-tab workflows, browser history navigation, and focus switching.', route: '/elements/windows', difficulty: 'Intermediate', sort_order: 9 },
  { slug: 'elements-frames', title: 'Frames & Nested Iframes', category: 'Elements Playground', description: 'Single iframe, nested iframe-in-iframe, multiple frames with forms, buttons, and tables.', route: '/elements/frames', difficulty: 'Intermediate', sort_order: 10 },
  { slug: 'elements-mouse', title: 'Mouse Actions', category: 'Elements Playground', description: 'Hover menus, double-click, right-click context menu, drag & drop containers, coordinates, and sliders.', route: '/elements/mouse', difficulty: 'Intermediate', sort_order: 11 },
  { slug: 'elements-keyboard', title: 'Keyboard Actions', category: 'Elements Playground', description: 'Enter submit, Tab navigation, Escape close, Ctrl+A/C/V shortcuts, arrow keys, and keyboard-only forms.', route: '/elements/keyboard', difficulty: 'Intermediate', sort_order: 12 },
  { slug: 'elements-advanced', title: 'Advanced HTML Elements', category: 'Elements Playground', description: 'Shadow DOM, Web Components, contenteditable, tooltips, infinite scroll, lazy load, canvas, and SVG.', route: '/elements/advanced', difficulty: 'Advanced', sort_order: 13 },

  // Advanced Automation
  { slug: 'advanced-scenarios', title: 'Dynamic & Complex Scenarios', category: 'Advanced Automation', description: '20 deterministic dynamic locator, timing, stale DOM, network delay, infinite scroll, and retry labs.', route: '/advanced', difficulty: 'Advanced', sort_order: 14 },
  { slug: 'api-playground', title: 'API Testing Playground', category: 'Advanced Automation', description: 'Interactive REST client for GET/POST/PUT/PATCH/DELETE, headers, auth, mock delays, and negative testing.', route: '/api-playground', difficulty: 'Intermediate', sort_order: 15 },

  // Practice Applications (8)
  { slug: 'app-ecommerce', title: 'E-commerce Application', category: 'Practice Applications', description: 'Full online store with catalog, filters, wishlist, cart, coupons, checkout, payment, orders, and admin.', route: '/products', difficulty: 'Beginner', sort_order: 16 },
  { slug: 'app-banking', title: 'Banking Application', category: 'Practice Applications', description: 'Simulated customer banking dashboard, account balance, beneficiaries, fund transfers, and mini statements.', route: '/apps/banking', difficulty: 'Intermediate', sort_order: 17 },
  { slug: 'app-hr', title: 'HR Management System', category: 'Practice Applications', description: 'Employee directory, onboarding CRUD, departments, attendance marking, and leave approval workflow.', route: '/apps/hr', difficulty: 'Intermediate', sort_order: 18 },
  { slug: 'app-students', title: 'Student Management System', category: 'Practice Applications', description: 'Student admissions, courses, batch allocation, attendance, marks entry, results, and document upload.', route: '/apps/students', difficulty: 'Intermediate', sort_order: 19 },
  { slug: 'app-travel', title: 'Travel Booking Application', category: 'Practice Applications', description: 'Route search, travel dates, passenger counts, interactive seat map selection, and booking history.', route: '/apps/travel', difficulty: 'Intermediate', sort_order: 20 },
  { slug: 'app-healthcare', title: 'Healthcare Application', category: 'Practice Applications', description: 'Fictional patient registration, doctor directory, slot booking, visit history, and appointment cancellation.', route: '/apps/healthcare', difficulty: 'Intermediate', sort_order: 21 },
  { slug: 'app-food', title: 'Food Ordering Application', category: 'Practice Applications', description: 'Restaurant listing, category search, menu cart, delivery address, and live order status tracking.', route: '/apps/food', difficulty: 'Beginner', sort_order: 22 },
  { slug: 'app-crm', title: 'CRM Application', category: 'Practice Applications', description: 'Customer registry, lead status pipeline, contact details, follow-up scheduling, and activity history.', route: '/apps/crm', difficulty: 'Advanced', sort_order: 23 },
];

export const SEED_PG_EXERCISES = [
  {
    exercise_key: 'EX-EL-001',
    module_slug: 'elements-inputs',
    title: 'Locate & Fill Validation-Gated Email and Required Inputs',
    difficulty: 'Beginner',
    environment: 'ALL',
    application_name: 'Elements Playground',
    description: 'Practice Playwright getByLabel and getByTestId locators on required, readonly, and validation inputs.',
    learning_objective: 'Master fill(), toHaveAttribute("readonly"), and toBeDisabled() assertions.',
    preconditions: 'Navigate to /elements/inputs',
    test_data_json: JSON.stringify({ email: 'student@rbg.in', phone: '+91 98450 11223' }),
    expected_result: 'Validation passes and outputs token INPUT-PASS-2026',
    instructions: '1. Open Input Elements\n2. Fill the Email & Required inputs\n3. Click Validate Inputs\n4. Copy the generated verification code and submit it below.',
    hints: 'Use page.getByTestId("input-validation-email").fill(...) and read [data-testid="input-result-code"].',
    validation_type: 'exact',
    expected_answer: 'INPUT-PASS-2026',
    points: 10,
  },
  {
    exercise_key: 'EX-EL-002',
    module_slug: 'elements-buttons',
    title: 'Handle Double-Click, Right-Click & Delayed Response Buttons',
    difficulty: 'Beginner',
    environment: 'ALL',
    application_name: 'Elements Playground',
    description: 'Automate dblclick(), click({ button: "right" }), and auto-waiting for async delayed button state.',
    learning_objective: 'Use Playwright dblclick(), context-menu clicks, and expect(locator).toContainText().',
    preconditions: 'Navigate to /elements/buttons',
    test_data_json: JSON.stringify({ delayWait: '1500ms' }),
    expected_result: 'Delayed button reveals verification code BTN-ASYNC-OK',
    instructions: '1. Open Buttons Playground\n2. Trigger the Delayed Response button\n3. Wait for completion text\n4. Submit the revealed code.',
    hints: 'Avoid waitForTimeout(); use await expect(page.getByTestId("btn-delayed-output")).toContainText("BTN-ASYNC-OK").',
    validation_type: 'exact',
    expected_answer: 'BTN-ASYNC-OK',
    points: 10,
  },
  {
    exercise_key: 'EX-EL-003',
    module_slug: 'elements-dropdowns',
    title: 'Select Cascading Dependent Dropdown & Multi-Select Values',
    difficulty: 'Intermediate',
    environment: 'ALL',
    application_name: 'Elements Playground',
    description: 'Select India -> Karnataka -> Bengaluru across cascading selects and choose multiple Playwright browsers.',
    learning_objective: 'Use selectOption() on native selects and custom ARIA listbox locators.',
    preconditions: 'Navigate to /elements/dropdowns',
    test_data_json: JSON.stringify({ country: 'India', state: 'Karnataka', city: 'Bengaluru' }),
    expected_result: 'Cascading summary shows "India / Karnataka / Bengaluru"',
    instructions: '1. Open Dropdowns Playground\n2. In Dependent Dropdown, select India, then Karnataka, then Bengaluru\n3. Submit the formatted summary string.',
    hints: 'Wait for city options to populate after selecting Karnataka.',
    validation_type: 'exact',
    expected_answer: 'India / Karnataka / Bengaluru',
    points: 15,
  },
  {
    exercise_key: 'EX-EL-004',
    module_slug: 'elements-frames',
    title: 'Interact Inside Single & Nested Iframes',
    difficulty: 'Intermediate',
    environment: 'ALL',
    application_name: 'Elements Playground',
    description: 'Use page.frameLocator() and chained frameLocator() to submit a form inside a nested iframe.',
    learning_objective: 'Master Playwright frameLocator chaining without manual frame switching.',
    preconditions: 'Navigate to /elements/frames',
    test_data_json: JSON.stringify({ secretWord: 'playwright-frame' }),
    expected_result: 'Nested iframe returns confirmation token FRAME-NESTED-99',
    instructions: '1. Open Frames Playground\n2. Locate the Nested Iframe card\n3. Enter "playwright-frame" and submit inside the inner frame\n4. Submit the returned token.',
    hints: 'Use page.frameLocator("#outer-frame").frameLocator("#inner-frame").getByTestId("nested-frame-btn").',
    validation_type: 'exact',
    expected_answer: 'FRAME-NESTED-99',
    points: 20,
  },
  {
    exercise_key: 'EX-ADV-001',
    module_slug: 'elements-advanced',
    title: 'Pierce Open Shadow DOM & Edit Contenteditable Element',
    difficulty: 'Advanced',
    environment: 'DEV',
    application_name: 'Advanced HTML',
    description: 'Playwright CSS and role locators automatically pierce open Shadow DOM trees.',
    learning_objective: 'Locate Shadow DOM inputs and verify live DOM state updates.',
    preconditions: 'Switch environment to DEV and open /elements/advanced',
    test_data_json: JSON.stringify({ shadowInput: 'RBG-SHADOW' }),
    expected_result: 'Shadow host outputs code SHADOW-PIERCE-OK',
    instructions: '1. Open Advanced Elements\n2. Type "RBG-SHADOW" inside the Shadow DOM input\n3. Click Verify Shadow Action\n4. Submit the output code.',
    hints: 'Playwright page.getByTestId("shadow-verify-btn") pierces open shadow roots natively.',
    validation_type: 'exact',
    expected_answer: 'SHADOW-PIERCE-OK',
    points: 25,
  },
  {
    exercise_key: 'EX-APP-001',
    module_slug: 'app-banking',
    title: 'Complete Simulated Fund Transfer & Verify Balance in QA',
    difficulty: 'Intermediate',
    environment: 'QA',
    application_name: 'Banking',
    description: 'Verify initial account balance, add a beneficiary, transfer ₹2,500, and verify transaction history.',
    learning_objective: 'Combine form automation, confirmation dialog handling, and table row assertions.',
    preconditions: 'Switch environment to QA and open /apps/banking',
    test_data_json: JSON.stringify({ amount: 2500, remarks: 'QA-FEE' }),
    expected_result: 'Transaction status shows Completed and balance decreases by ₹2,500',
    instructions: '1. Open Banking App in QA\n2. Register a beneficiary or pick an existing one\n3. Transfer ₹2,500 and confirm the modal\n4. Enter the new transaction status word below.',
    hints: 'Check the status badge in the first row of Transaction History.',
    validation_type: 'contains',
    expected_answer: 'Completed',
    points: 20,
  },
  {
    exercise_key: 'EX-APP-002',
    module_slug: 'app-travel',
    title: 'Search Flights & Book Seat 12A in UAT',
    difficulty: 'Intermediate',
    environment: 'UAT',
    application_name: 'Travel Booking',
    description: 'Search Bengaluru (BLR) -> Mumbai (BOM), pick a flight, select seat 12A, and confirm booking.',
    learning_objective: 'Automate date inputs, dynamic search results, interactive seat grids, and confirmation IDs.',
    preconditions: 'Switch environment to UAT and open /apps/travel',
    test_data_json: JSON.stringify({ from: 'Bengaluru', to: 'Mumbai', seat: '12A' }),
    expected_result: 'Booking status is Confirmed',
    instructions: '1. Open Travel Booking in UAT\n2. Search Bengaluru to Mumbai\n3. Select a flight and choose seat 12A\n4. Confirm booking and submit "Confirmed".',
    hints: 'Seats are clickable buttons with data-testid="seat-12A".',
    validation_type: 'exact',
    expected_answer: 'Confirmed',
    points: 20,
  },
  {
    exercise_key: 'EX-API-001',
    module_slug: 'api-playground',
    title: 'Execute Negative POST Validation Test in API Playground',
    difficulty: 'Intermediate',
    environment: 'ALL',
    application_name: 'API Playground',
    description: 'Send a malformed payload to POST /api/playground/echo-validate and inspect HTTP 400 error schema.',
    learning_objective: 'Use Playwright APIRequestContext to assert status codes and JSON error properties.',
    preconditions: 'Open /api-playground',
    test_data_json: JSON.stringify({ endpoint: '/api/playground/items', method: 'POST', badPayload: { name: '' } }),
    expected_result: 'API returns status code 400',
    instructions: '1. Open API Testing Playground\n2. Select POST /api/playground/items\n3. Send an empty name payload\n4. Submit the returned HTTP status code.',
    hints: 'Missing mandatory fields should return 400.',
    validation_type: 'exact',
    expected_answer: '400',
    points: 15,
  },
];

export const SEED_PG_ASSESSMENTS = [
  {
    assessment_key: 'ASM-ELEM-01',
    title: 'Individual Element Assessment: Locators & Inputs',
    assessment_type: 'Individual Element',
    environment: 'ALL',
    module_slug: 'elements-inputs',
    time_limit_minutes: 10,
    passing_score: 70,
    questions_json: JSON.stringify([
      {
        id: 'q1',
        prompt: 'Which Playwright method automatically waits for actionability before clicking a button?',
        options: ['page.click()', 'locator.click()', 'document.querySelector().click()', 'page.evaluate()'],
        correctIndex: 1,
        points: 25,
      },
      {
        id: 'q2',
        prompt: 'Which assertion verifies an input has the readonly attribute in Playwright?',
        options: ['toBeDisabled()', 'toHaveAttribute("readonly", "")', 'toBeEmpty()', 'toBeHidden()'],
        correctIndex: 1,
        points: 25,
      },
      {
        id: 'q3',
        prompt: 'How do you select an option by visible text on a native <select> element?',
        options: ['locator.type("India")', 'locator.selectOption({ label: "India" })', 'locator.check("India")', 'locator.press("India")'],
        correctIndex: 1,
        points: 25,
      },
      {
        id: 'q4',
        prompt: 'Which locator strategy is recommended first by Playwright for accessible form fields?',
        options: ['XPath index //input[3]', 'getByLabel() / getByRole()', 'CSS nth-child', 'Dynamic class names'],
        correctIndex: 1,
        points: 25,
      },
    ]),
  },
  {
    assessment_key: 'ASM-MOD-01',
    title: 'Module Assessment: Frames, Dialogs & Browser Windows',
    assessment_type: 'Module-Based',
    environment: 'ALL',
    module_slug: 'elements-frames',
    time_limit_minutes: 15,
    passing_score: 70,
    questions_json: JSON.stringify([
      {
        id: 'q1',
        prompt: 'How does Playwright handle a native window.confirm() dialog?',
        options: [
          'It throws an unhandled error automatically',
          'Register page.on("dialog", d => d.accept()) before triggering it',
          'Use frameLocator("dialog")',
          'Wait 5 seconds with waitForTimeout()',
        ],
        correctIndex: 1,
        points: 34,
      },
      {
        id: 'q2',
        prompt: 'How do you capture a new tab opened by clicking a target="_blank" link?',
        options: [
          'const [newPage] = await Promise.all([context.waitForEvent("page"), link.click()])',
          'await page.reload()',
          'await page.frameLocator("tab")',
          'await browser.close()',
        ],
        correctIndex: 0,
        points: 33,
      },
      {
        id: 'q3',
        prompt: 'How do you interact with a button inside a nested iframe?',
        options: [
          'page.locator("iframe iframe button")',
          'page.frameLocator("#outer").frameLocator("#inner").getByRole("button")',
          'page.window("inner")',
          'Playwright cannot access nested iframes',
        ],
        correctIndex: 1,
        points: 33,
      },
    ]),
  },
  {
    assessment_key: 'ASM-ENV-01',
    title: 'Environment Assessment: DEV vs QA vs UAT Strategy',
    assessment_type: 'Environment-Based',
    environment: 'QA',
    module_slug: 'environments',
    time_limit_minutes: 10,
    passing_score: 70,
    questions_json: JSON.stringify([
      {
        id: 'q1',
        prompt: 'How should a single Playwright TypeScript test suite target DEV, QA, and UAT?',
        options: [
          'Duplicate the entire test folder 3 times',
          'Use centralized baseURL and environment config driven by environment variables',
          'Hardcode localhost URLs inside every spec file',
          'Disable assertions in QA',
        ],
        correctIndex: 1,
        points: 50,
      },
      {
        id: 'q2',
        prompt: 'Which environment in this playground enforces strict business limits like the ₹25,000 UAT transfer cap?',
        options: ['DEV', 'QA', 'UAT', 'None'],
        correctIndex: 2,
        points: 50,
      },
    ]),
  },
  {
    assessment_key: 'ASM-TIMED-01',
    title: 'Timed Assessment: Dynamic Waits, Network & Shadow DOM',
    assessment_type: 'Timed',
    environment: 'DEV',
    module_slug: 'advanced-scenarios',
    time_limit_minutes: 5,
    passing_score: 70,
    questions_json: JSON.stringify([
      {
        id: 'q1',
        prompt: 'Which Playwright API intercepts and mocks a REST response in a browser test?',
        options: ['page.route("**/api/**", route => route.fulfill(...))', 'page.fetchMock()', 'request.intercept()', 'window.mockApi()'],
        correctIndex: 0,
        points: 50,
      },
      {
        id: 'q2',
        prompt: 'What happens when locating elements inside an open Shadow DOM in Playwright?',
        options: [
          'You must call element.shadowRoot manually in evaluate()',
          'Playwright CSS and getBy* locators pierce open Shadow DOM automatically',
          'Shadow DOM is unsupported',
          'Only XPath can pierce Shadow DOM',
        ],
        correctIndex: 1,
        points: 50,
      },
    ]),
  },
  {
    assessment_key: 'ASM-REAL-01',
    title: 'Real-World Scenario Assessment: E2E Practice Applications',
    assessment_type: 'Real-World Scenario',
    environment: 'UAT',
    module_slug: 'app-banking',
    time_limit_minutes: 20,
    passing_score: 70,
    questions_json: JSON.stringify([
      {
        id: 'q1',
        prompt: 'When automating an E2E checkout or fund transfer, what is the best way to prevent flaky tests?',
        options: [
          'Add waitForTimeout(5000) after every click',
          'Use web-first assertions like await expect(locator).toBeVisible() and API response checks',
          'Run tests only once without retries',
          'Ignore HTTP 4xx errors',
        ],
        correctIndex: 1,
        points: 50,
      },
      {
        id: 'q2',
        prompt: 'How do you reuse an authenticated session across Playwright tests efficiently?',
        options: [
          'Re-type credentials in every single test without storageState',
          'Save browser cookies/localStorage using storageState in a setup project',
          'Store plaintext passwords in git',
          'Disable authentication in production',
        ],
        correctIndex: 1,
        points: 50,
      },
    ]),
  },
  {
    assessment_key: 'ASM-FINAL-01',
    title: 'Final Playwright TypeScript Certification Assessment',
    assessment_type: 'Final Playwright',
    environment: 'ALL',
    module_slug: 'learning-center',
    time_limit_minutes: 25,
    passing_score: 75,
    questions_json: JSON.stringify([
      {
        id: 'q1',
        prompt: 'Which pattern encapsulates page selectors and user actions cleanly for large suites?',
        options: ['Global variables', 'Page Object Model (POM)', 'Inline sleeps', 'Single 2000-line test'],
        correctIndex: 1,
        points: 25,
      },
      {
        id: 'q2',
        prompt: 'Which Playwright feature records DOM snapshots, network calls, and console logs on failure?',
        options: ['Trace Viewer (trace: "on-first-retry")', 'console.log', 'alert()', 'CSS outline'],
        correctIndex: 0,
        points: 25,
      },
      {
        id: 'q3',
        prompt: 'How do you run direct REST API tests in Playwright without launching a browser page?',
        options: ['Using the request fixture (APIRequestContext)', 'Using page.goto("/api")', 'Using iframe', 'Using localStorage'],
        correctIndex: 0,
        points: 25,
      },
      {
        id: 'q4',
        prompt: 'Why should tests be isolated with independent data or reset hooks?',
        options: [
          'So parallel workers do not cause race conditions or flaky state',
          'Because Playwright only allows 1 test per file',
          'To make tests slower',
          'To avoid using assertions',
        ],
        correctIndex: 0,
        points: 25,
      },
    ]),
  },
];

function getStarterAppRecordsForEnv(env: AppEnvironment) {
  const balanceBonus = env === 'DEV' ? 25000 : env === 'QA' ? 50000 : 120000;
  return [
    // Banking
    {
      app_name: 'banking',
      environment: env,
      record_type: 'account',
      title: `Savings Account — ${env}`,
      status: 'Active',
      data_json: JSON.stringify({
        accountNumber: env === 'DEV' ? 'RBG-DEV-4401' : env === 'QA' ? 'RBG-QA-8802' : 'RBG-UAT-9903',
        holderName: 'Aarav Sharma',
        accountType: 'Savings Prime',
        branch: 'Indiranagar, Bengaluru',
        ifsc: 'RBGB0001042',
        balance: balanceBonus,
      }),
    },
    {
      app_name: 'banking',
      environment: env,
      record_type: 'beneficiary',
      title: 'Priya Nair (HDFC)',
      status: 'Verified',
      data_json: JSON.stringify({ name: 'Priya Nair', accountNumber: '501002394811', bank: 'HDFC Bank', ifsc: 'HDFC0000240' }),
    },
    {
      app_name: 'banking',
      environment: env,
      record_type: 'transaction',
      title: 'Initial Opening Credit',
      status: 'Completed',
      data_json: JSON.stringify({ ref: `TXN-${env}-1001`, type: 'Credit', amount: balanceBonus, counterparty: 'RBG Treasury', remarks: `Seeded ${env} Balance` }),
    },

    // HR Management
    {
      app_name: 'hr',
      environment: env,
      record_type: 'department',
      title: 'Quality Engineering',
      status: 'Active',
      data_json: JSON.stringify({ name: 'Quality Engineering', head: 'Priya Nair', budgetINR: 4500000 }),
    },
    {
      app_name: 'hr',
      environment: env,
      record_type: 'department',
      title: 'Platform Engineering',
      status: 'Active',
      data_json: JSON.stringify({ name: 'Platform Engineering', head: 'Rohan Deshmukh', budgetINR: 7200000 }),
    },
    {
      app_name: 'hr',
      environment: env,
      record_type: 'employee',
      title: `Ananya Iyer (${env})`,
      status: 'Active',
      data_json: JSON.stringify({ empCode: `EMP-${env}-101`, fullName: 'Ananya Iyer', email: 'ananya.iyer@rbg.example', department: 'Quality Engineering', role: 'SDET II', salaryINR: 1450000, attendance: 'Present' }),
    },
    {
      app_name: 'hr',
      environment: env,
      record_type: 'employee',
      title: `Karthik Subramanian (${env})`,
      status: 'Active',
      data_json: JSON.stringify({ empCode: `EMP-${env}-102`, fullName: 'Karthik Subramanian', email: 'karthik.s@rbg.example', department: 'Platform Engineering', role: 'Senior Backend Engineer', salaryINR: 1850000, attendance: 'Present' }),
    },
    {
      app_name: 'hr',
      environment: env,
      record_type: 'leave',
      title: 'Annual Leave — Ananya Iyer',
      status: 'Pending',
      data_json: JSON.stringify({ empCode: `EMP-${env}-101`, employeeName: 'Ananya Iyer', leaveType: 'Earned Leave', fromDate: '2026-12-15', toDate: '2026-12-17', reason: 'Family function' }),
    },

    // Student Management
    {
      app_name: 'students',
      environment: env,
      record_type: 'course',
      title: 'Playwright TypeScript Mastery',
      status: 'Active',
      data_json: JSON.stringify({ code: 'PW-TS-101', name: 'Playwright TypeScript Mastery', batch: `${env}-Batch-A`, instructor: 'Dr. Kavita Menon', feeINR: 18999 }),
    },
    {
      app_name: 'students',
      environment: env,
      record_type: 'student',
      title: `Siddharth Verma (${env})`,
      status: 'Enrolled',
      data_json: JSON.stringify({ rollNo: `STU-${env}-001`, fullName: 'Siddharth Verma', email: 'siddharth.v@rbg.example', course: 'Playwright TypeScript Mastery', batch: `${env}-Batch-A`, attendancePct: 92, marks: 88, grade: 'A', documentName: 'id_card.pdf' }),
    },
    {
      app_name: 'students',
      environment: env,
      record_type: 'student',
      title: `Meera Krishnan (${env})`,
      status: 'Enrolled',
      data_json: JSON.stringify({ rollNo: `STU-${env}-002`, fullName: 'Meera Krishnan', email: 'meera.k@rbg.example', course: 'Playwright TypeScript Mastery', batch: `${env}-Batch-A`, attendancePct: 96, marks: 94, grade: 'A+', documentName: 'transcript.pdf' }),
    },

    // Travel Booking
    {
      app_name: 'travel',
      environment: env,
      record_type: 'route',
      title: 'RBG Air 6E-204 (Bengaluru -> Mumbai)',
      status: 'Available',
      data_json: JSON.stringify({ flightNo: '6E-204', carrier: 'IndiGo Express', from: 'Bengaluru', to: 'Mumbai', departure: '08:30 IST', arrival: '10:15 IST', fareINR: env === 'UAT' ? 5499 : 4899, bookedSeats: ['1A', '4C'] }),
    },
    {
      app_name: 'travel',
      environment: env,
      record_type: 'route',
      title: 'RBG Air AI-512 (Bengaluru -> New Delhi)',
      status: 'Available',
      data_json: JSON.stringify({ flightNo: 'AI-512', carrier: 'Air India Vista', from: 'Bengaluru', to: 'New Delhi', departure: '14:15 IST', arrival: '17:00 IST', fareINR: env === 'UAT' ? 6899 : 6199, bookedSeats: ['2B', '7D'] }),
    },
    {
      app_name: 'travel',
      environment: env,
      record_type: 'route',
      title: 'RBG Express VB-101 (Hyderabad -> Chennai)',
      status: 'Available',
      data_json: JSON.stringify({ flightNo: 'VB-101', carrier: 'Vande Bharat', from: 'Hyderabad', to: 'Chennai', departure: '06:00 IST', arrival: '12:30 IST', fareINR: 2150, bookedSeats: ['3A'] }),
    },

    // Healthcare
    {
      app_name: 'healthcare',
      environment: env,
      record_type: 'doctor',
      title: 'Dr. Aditi Rao — General Medicine',
      status: 'Available',
      data_json: JSON.stringify({ name: 'Dr. Aditi Rao', specialty: 'General Medicine', hospital: 'RBG Care Clinic, Bengaluru', feeINR: 700, slots: ['10:00 AM', '11:30 AM', '04:00 PM'] }),
    },
    {
      app_name: 'healthcare',
      environment: env,
      record_type: 'doctor',
      title: 'Dr. Vikram Sethi — Orthopedics',
      status: 'Available',
      data_json: JSON.stringify({ name: 'Dr. Vikram Sethi', specialty: 'Orthopedics', hospital: 'RBG Care Clinic, Hyderabad', feeINR: 950, slots: ['09:30 AM', '02:00 PM', '05:30 PM'] }),
    },
    {
      app_name: 'healthcare',
      environment: env,
      record_type: 'patient',
      title: `Fictional Patient: Arjun Kulkarni (${env})`,
      status: 'Active',
      data_json: JSON.stringify({ patientId: `PAT-${env}-01`, name: 'Arjun Kulkarni', age: 31, phone: '+91 98450 22001', bloodGroup: 'O+', notes: 'Fictional demo patient record for QA practice' }),
    },

    // Food Ordering
    {
      app_name: 'food',
      environment: env,
      record_type: 'restaurant',
      title: 'Spice Garden Kitchen',
      status: 'Open',
      data_json: JSON.stringify({
        name: 'Spice Garden Kitchen',
        cuisine: 'South Indian & Biryani',
        rating: 4.7,
        etaMins: 28,
        menu: [
          { id: 'f1', name: 'Masala Dosa Combo', category: 'Tiffin', priceINR: 180 },
          { id: 'f2', name: 'Hyderabadi Paneer Biryani', category: 'Mains', priceINR: 320 },
          { id: 'f3', name: 'Filter Coffee', category: 'Beverages', priceINR: 75 },
        ],
      }),
    },
    {
      app_name: 'food',
      environment: env,
      record_type: 'restaurant',
      title: 'Bombay Bowl Co.',
      status: 'Open',
      data_json: JSON.stringify({
        name: 'Bombay Bowl Co.',
        cuisine: 'Healthy Bowls & Wraps',
        rating: 4.5,
        etaMins: 22,
        menu: [
          { id: 'f4', name: 'Tandoori Chicken Bowl', category: 'Bowls', priceINR: 360 },
          { id: 'f5', name: 'Crispy Paneer Tikka Wrap', category: 'Wraps', priceINR: 240 },
          { id: 'f6', name: 'Fresh Lime Soda', category: 'Beverages', priceINR: 90 },
        ],
      }),
    },

    // CRM
    {
      app_name: 'crm',
      environment: env,
      record_type: 'customer',
      title: 'Apex Retail Pvt Ltd',
      status: 'Active',
      data_json: JSON.stringify({ company: 'Apex Retail Pvt Ltd', contactName: 'Neha Joshi', email: 'neha@apexretail.example', phone: '+91 98450 33001', city: 'Pune', tier: 'Enterprise' }),
    },
    {
      app_name: 'crm',
      environment: env,
      record_type: 'lead',
      title: 'QA Automation Suite Deal — Apex Retail',
      status: 'Qualified',
      data_json: JSON.stringify({ title: 'QA Automation Suite Deal', company: 'Apex Retail Pvt Ltd', owner: 'Rohan Deshmukh', valueINR: 450000, stage: 'Qualified', nextFollowUp: '2026-12-10', notes: 'Requested Playwright TypeScript demo' }),
    },
  ];
}

export async function resetPlaygroundEnvironment(env: AppEnvironment): Promise<void> {
  await db.init();
  await db.run('DELETE FROM pg_app_records WHERE environment = $1', [env]);
  for (const rec of getStarterAppRecordsForEnv(env)) {
    await db.run(
      `INSERT INTO pg_app_records (app_name, environment, record_type, title, status, data_json)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [rec.app_name, rec.environment, rec.record_type, rec.title, rec.status, rec.data_json]
    );
  }
}

export async function ensurePlaygroundSeeded(force = false): Promise<void> {
  await db.init();

  // Env configs
  const envCnt = await db.get<{ cnt: number }>('SELECT COUNT(*) as cnt FROM pg_env_configs');
  if (force || !envCnt || Number(envCnt.cnt) === 0) {
    for (const env of ['DEV', 'QA', 'UAT'] as AppEnvironment[]) {
      await db.run(
        `INSERT INTO pg_env_configs (env, config_json) VALUES ($1, $2)
         ON CONFLICT (env) DO UPDATE SET config_json = EXCLUDED.config_json, updated_at = CURRENT_TIMESTAMP`,
        [env, JSON.stringify(ENVIRONMENT_CONFIGS[env])]
      );
    }
  }

  // Modules
  const modCnt = await db.get<{ cnt: number }>('SELECT COUNT(*) as cnt FROM pg_modules');
  if (force || !modCnt || Number(modCnt.cnt) === 0) {
    for (const m of SEED_PG_MODULES) {
      await db.run(
        `INSERT INTO pg_modules (slug, title, category, description, route, difficulty, enabled, sort_order)
         VALUES ($1, $2, $3, $4, $5, $6, 1, $7)
         ON CONFLICT (slug) DO NOTHING`,
        [m.slug, m.title, m.category, m.description, m.route, m.difficulty, m.sort_order]
      );
    }
  }

  // Exercises
  const exCnt = await db.get<{ cnt: number }>('SELECT COUNT(*) as cnt FROM pg_exercises');
  if (force || !exCnt || Number(exCnt.cnt) === 0) {
    for (const ex of SEED_PG_EXERCISES) {
      await db.run(
        `INSERT INTO pg_exercises (
          exercise_key, module_slug, title, difficulty, environment, application_name, description,
          learning_objective, preconditions, test_data_json, expected_result, instructions, hints,
          validation_type, expected_answer, points
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16)
        ON CONFLICT (exercise_key) DO NOTHING`,
        [
          ex.exercise_key, ex.module_slug, ex.title, ex.difficulty, ex.environment, ex.application_name,
          ex.description, ex.learning_objective, ex.preconditions, ex.test_data_json, ex.expected_result,
          ex.instructions, ex.hints, ex.validation_type, ex.expected_answer, ex.points,
        ]
      );
    }
  }

  // Assessments
  const asmCnt = await db.get<{ cnt: number }>('SELECT COUNT(*) as cnt FROM pg_assessments');
  if (force || !asmCnt || Number(asmCnt.cnt) === 0) {
    for (const asm of SEED_PG_ASSESSMENTS) {
      await db.run(
        `INSERT INTO pg_assessments (assessment_key, title, assessment_type, environment, module_slug, time_limit_minutes, passing_score, questions_json)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
         ON CONFLICT (assessment_key) DO NOTHING`,
        [
          asm.assessment_key, asm.title, asm.assessment_type, asm.environment,
          asm.module_slug, asm.time_limit_minutes, asm.passing_score, asm.questions_json,
        ]
      );
    }
  }

  // Practice App Records per environment
  for (const env of ['DEV', 'QA', 'UAT'] as AppEnvironment[]) {
    const recCnt = await db.get<{ cnt: number }>(
      'SELECT COUNT(*) as cnt FROM pg_app_records WHERE environment = $1',
      [env]
    );
    if (force || !recCnt || Number(recCnt.cnt) === 0) {
      await resetPlaygroundEnvironment(env);
    }
  }
}

