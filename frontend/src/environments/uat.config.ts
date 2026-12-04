import { FrontendEnvConfig } from './dev.config';

export const uatConfig: FrontendEnvConfig = {
  env: 'UAT',
  name: 'User Acceptance Testing',
  badgeColor: 'green',
  baseURL: (import.meta.env.VITE_UAT_URL as string) || 'https://rbg-uat.vercel.app',
  description:
    'Production-like acceptance candidate with strict business rules, approval workflows, and locked admin deletions.',
  apiDelayMs: 50,
  experimentalElementsEnabled: false,
  strictBoundaryValidation: true,
  businessRuleEnforcement: true,
  bankingMaxTransferINR: 25000,
  hrAutoApproveLeave: false,
  scenarioNotice: 'UAT Active: Production-like rules (₹25,000 banking cap, manager approval required, restricted deletes).',
  testUsers: [
    { role: 'Business Reviewer', email: 'customer@testsphere.com', note: 'End-to-end acceptance flows' },
    { role: 'QA Sign-off', email: 'tester@testsphere.com', note: 'UAT verification' },
    { role: 'Restricted Admin', email: 'admin@testsphere.com', note: 'Status updates (deletes restricted)' },
  ],
};

