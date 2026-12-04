export interface FrontendEnvConfig {
  env: 'DEV' | 'QA' | 'UAT';
  name: string;
  badgeColor: 'orange' | 'blue' | 'green';
  baseURL: string;
  description: string;
  apiDelayMs: number;
  experimentalElementsEnabled: boolean;
  strictBoundaryValidation: boolean;
  businessRuleEnforcement: boolean;
  bankingMaxTransferINR: number;
  hrAutoApproveLeave: boolean;
  scenarioNotice: string;
  testUsers: Array<{ role: string; email: string; note: string }>;
}

export const devConfig: FrontendEnvConfig = {
  env: 'DEV',
  name: 'Development Environment',
  badgeColor: 'orange',
  baseURL: (import.meta.env.VITE_DEV_URL as string) || 'https://rbg-dev.vercel.app',
  description:
    'Development sandbox featuring experimental elements, dynamic IDs/forms, simulated latency, and bug practice.',
  apiDelayMs: 250,
  experimentalElementsEnabled: true,
  strictBoundaryValidation: false,
  businessRuleEnforcement: false,
  bankingMaxTransferINR: 50000,
  hrAutoApproveLeave: true,
  scenarioNotice: 'DEV Active: Experimental UI controls, simulated delays, and newly introduced validations enabled.',
  testUsers: [
    { role: 'Student / Customer', email: 'customer@testsphere.com', note: 'Practice UI & API flows' },
    { role: 'QA Tester', email: 'tester@testsphere.com', note: 'Defect lifecycle & regression' },
    { role: 'Developer', email: 'developer@testsphere.com', note: 'DEV validation debugging' },
    { role: 'Admin', email: 'admin@testsphere.com', note: 'Module & exercise management' },
  ],
};

