import dotenv from 'dotenv';
import path from 'node:path';

export type AppEnvironment = 'DEV' | 'QA' | 'UAT';

// Load env file based on APP_ENV if not already loaded via --env-file
const initialEnv = (process.env.APP_ENV || 'DEV').toUpperCase();
const envFileName = `.env.${initialEnv.toLowerCase()}`;
dotenv.config({ path: path.resolve(process.cwd(), envFileName) });
dotenv.config();

const rawEnv = (process.env.APP_ENV || 'DEV').toUpperCase();
export const APP_ENV: AppEnvironment =
  rawEnv === 'QA' ? 'QA' : rawEnv === 'UAT' ? 'UAT' : 'DEV';

export interface EnvMetadata {
  env: AppEnvironment;
  displayName: string;
  badgeColor: 'orange' | 'blue' | 'green';
  description: string;
  debugLogging: boolean;
  restrictedAdmin: boolean;
  sessionTimeoutMinutes: number;
  allowExperimentalFeatures: boolean;
}

const ENV_META_MAP: Record<AppEnvironment, Omit<EnvMetadata, 'sessionTimeoutMinutes' | 'debugLogging'>> = {
  DEV: {
    env: 'DEV',
    displayName: 'Development Environment',
    badgeColor: 'orange',
    description: 'Latest application changes, frequent data resets, and active development defects.',
    restrictedAdmin: false,
    allowExperimentalFeatures: true,
  },
  QA: {
    env: 'QA',
    displayName: 'Quality Assurance Environment',
    badgeColor: 'blue',
    description: 'Dedicated QA build with controlled defects for regression and API verification.',
    restrictedAdmin: false,
    allowExperimentalFeatures: false,
  },
  UAT: {
    env: 'UAT',
    displayName: 'User Acceptance Testing',
    badgeColor: 'green',
    description: 'Production-like release candidate with realistic business data and restricted admin controls.',
    restrictedAdmin: true,
    allowExperimentalFeatures: false,
  },
};

export const config = {
  port: Number(process.env.PORT || (APP_ENV === 'QA' ? 4002 : APP_ENV === 'UAT' ? 4003 : 4001)),
  appEnv: APP_ENV,
  jwtSecret: process.env.JWT_SECRET || `testsphere-${APP_ENV.toLowerCase()}-secret`,
  sessionTimeoutMinutes: Number(process.env.SESSION_TIMEOUT_MINUTES || (APP_ENV === 'UAT' ? 20 : APP_ENV === 'QA' ? 30 : 60)),
  debugLogging: process.env.DEBUG_LOGGING ? process.env.DEBUG_LOGGING === 'true' : APP_ENV === 'DEV',
  corsOrigin: process.env.CORS_ORIGIN || '*',
  databaseUrl: process.env.DATABASE_URL || '',
  dbSchema: (process.env.DB_SCHEMA || APP_ENV.toLowerCase()).replace(/[^a-z0-9_]/gi, ''),
  sqlitePath: process.env.SQLITE_PATH || `./data/testsphere-${APP_ENV.toLowerCase()}.db`,
  meta: {
    ...ENV_META_MAP[APP_ENV],
    debugLogging: process.env.DEBUG_LOGGING ? process.env.DEBUG_LOGGING === 'true' : APP_ENV === 'DEV',
    sessionTimeoutMinutes: Number(process.env.SESSION_TIMEOUT_MINUTES || (APP_ENV === 'UAT' ? 20 : APP_ENV === 'QA' ? 30 : 60)),
  } satisfies EnvMetadata,
};

