import { AppEnvironment } from '../types';
import { devConfig, FrontendEnvConfig } from './dev.config';
import { qaConfig } from './qa.config';
import { uatConfig } from './uat.config';

export type { FrontendEnvConfig };

export const ENVIRONMENTS: Record<AppEnvironment, FrontendEnvConfig> = {
  DEV: devConfig,
  QA: qaConfig,
  UAT: uatConfig,
};

export function getStoredTargetEnv(fallback: AppEnvironment = 'DEV'): AppEnvironment {
  const saved = (localStorage.getItem('rbg_target_env') || '').toUpperCase();
  if (saved === 'DEV' || saved === 'QA' || saved === 'UAT') return saved;
  return fallback;
}

export function setStoredTargetEnv(env: AppEnvironment): void {
  localStorage.setItem('rbg_target_env', env);
}

