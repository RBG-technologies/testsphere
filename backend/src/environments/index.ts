import { AppEnvironment, config } from '../config/env.js';
import { devEnvironmentConfig, EnvironmentConfig } from './dev.config.js';
import { qaEnvironmentConfig } from './qa.config.js';
import { uatEnvironmentConfig } from './uat.config.js';

export type { EnvironmentConfig };

export const ENVIRONMENT_CONFIGS: Record<AppEnvironment, EnvironmentConfig> = {
  DEV: devEnvironmentConfig,
  QA: qaEnvironmentConfig,
  UAT: uatEnvironmentConfig,
};

export function normalizeEnv(raw?: unknown): AppEnvironment {
  const upper = String(raw || config.appEnv).trim().toUpperCase();
  if (upper === 'QA') return 'QA';
  if (upper === 'UAT') return 'UAT';
  if (upper === 'DEV') return 'DEV';
  return config.appEnv;
}

export function getEnvironmentConfig(env?: unknown): EnvironmentConfig {
  return ENVIRONMENT_CONFIGS[normalizeEnv(env)];
}

