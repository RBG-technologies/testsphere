import { FrontendEnvConfig } from './dev.config';

export const qaConfig: FrontendEnvConfig = {
  env: 'QA',
  name: 'Quality Assurance Environment',
  badgeColor: 'blue',
  baseURL: (import.meta.env.VITE_QA_URL as string) || 'https://rbg-qa.vercel.app',
  description:
    'Dedicated QA build for functional testing, boundary value checks, negative validation, and API assertions.',
  apiDelayMs: 0,
  experimentalElementsEnabled: false,
  strictBoundaryValidation: true,
  businessRuleEnforcement: true,
  bankingMaxTransferINR: 100000,
  hrAutoApproveLeave: false,
  scenarioNotice: 'QA Active: Deterministic responses, strict boundary & negative validations, and regression scenarios.',
  testUsers: [
    { role: 'QA Tester', email: 'tester@testsphere.com', note: 'Regression & API verification' },
    { role: 'Student / Customer', email: 'customer@testsphere.com', note: 'Positive & negative test scenarios' },
    { role: 'Admin', email: 'admin@testsphere.com', note: 'Full QA admin capabilities' },
  ],
};

