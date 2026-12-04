import { EnvironmentConfig } from './dev.config.js';

export const qaEnvironmentConfig: EnvironmentConfig = {
  env: 'QA',
  name: 'Quality Assurance Environment',
  shortLabel: 'QA',
  badgeColor: 'blue',
  description:
    'Stable functional & regression testing environment enforcing boundary value checks, negative validations, and API contracts.',
  apiDelayMs: 0,
  experimentalElementsEnabled: false,
  strictBoundaryValidation: true,
  businessRuleEnforcement: true,
  bankingMaxTransferINR: 100000,
  bankingApprovalThresholdINR: 75000,
  hrAutoApproveLeave: false,
  dynamicIdPrefix: 'qa-stable',
  scenarioNotice:
    'QA Mode: Deterministic responses (0ms artificial delay), strict form/API boundary validation, and regression assertions.',
  testUsers: [
    { role: 'QA Tester', email: 'tester@testsphere.com', note: 'Primary QA regression account' },
    { role: 'Customer / Student', email: 'customer@testsphere.com', note: 'Positive & negative E2E cases' },
    { role: 'Admin', email: 'admin@testsphere.com', note: 'Full QA administrative access' },
  ],
};

