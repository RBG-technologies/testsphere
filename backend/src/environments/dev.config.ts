export interface EnvironmentConfig {
  env: 'DEV' | 'QA' | 'UAT';
  name: string;
  shortLabel: string;
  badgeColor: 'orange' | 'blue' | 'green';
  description: string;
  apiDelayMs: number;
  experimentalElementsEnabled: boolean;
  strictBoundaryValidation: boolean;
  businessRuleEnforcement: boolean;
  bankingMaxTransferINR: number;
  bankingApprovalThresholdINR: number;
  hrAutoApproveLeave: boolean;
  dynamicIdPrefix: string;
  scenarioNotice: string;
  testUsers: Array<{ role: string; email: string; note: string }>;
}

export const devEnvironmentConfig: EnvironmentConfig = {
  env: 'DEV',
  name: 'Development Environment',
  shortLabel: 'DEV',
  badgeColor: 'orange',
  description:
    'Active development sandbox with experimental elements, dynamic form fields, simulated UI latency, and defect practice.',
  apiDelayMs: 250,
  experimentalElementsEnabled: true,
  strictBoundaryValidation: false,
  businessRuleEnforcement: false,
  bankingMaxTransferINR: 50000,
  bankingApprovalThresholdINR: 50000,
  hrAutoApproveLeave: true,
  dynamicIdPrefix: 'dev-exp',
  scenarioNotice:
    'DEV Mode: Experimental fields, delayed responses (250ms), and newly introduced validation behaviors are active.',
  testUsers: [
    { role: 'Customer / Student', email: 'customer@testsphere.com', note: 'Standard practice learner' },
    { role: 'QA Tester', email: 'tester@testsphere.com', note: 'Defect lifecycle & regression' },
    { role: 'Developer', email: 'developer@testsphere.com', note: 'DEV experimental validation' },
    { role: 'Admin', email: 'admin@testsphere.com', note: 'Full module & exercise control' },
  ],
};

