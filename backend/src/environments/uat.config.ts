import { EnvironmentConfig } from './dev.config.js';

export const uatEnvironmentConfig: EnvironmentConfig = {
  env: 'UAT',
  name: 'User Acceptance Testing',
  shortLabel: 'UAT',
  badgeColor: 'green',
  description:
    'Production-like acceptance environment with realistic business rules, strict approval workflows, and restricted admin deletions.',
  apiDelayMs: 50,
  experimentalElementsEnabled: false,
  strictBoundaryValidation: true,
  businessRuleEnforcement: true,
  bankingMaxTransferINR: 25000,
  bankingApprovalThresholdINR: 10000,
  hrAutoApproveLeave: false,
  dynamicIdPrefix: 'uat-prod',
  scenarioNotice:
    'UAT Mode: Strict business rule enforcement (e.g. ₹25,000 transfer cap, mandatory manager approval, locked deletions).',
  testUsers: [
    { role: 'Business Reviewer', email: 'customer@testsphere.com', note: 'End-to-end acceptance workflows' },
    { role: 'QA Sign-Off', email: 'tester@testsphere.com', note: 'Acceptance verification' },
    { role: 'Restricted Admin', email: 'admin@testsphere.com', note: 'View & status updates (deletes locked)' },
  ],
};

