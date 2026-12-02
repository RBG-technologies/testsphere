import { AppEnvironment, config } from '../config/env.js';
import { db } from '../db/database.js';
import { BUG_CATALOG, BugDefinition } from './bugCatalog.js';

export interface BugRecord {
  bug_id: string;
  title: string;
  category: string;
  module: string;
  severity: string;
  description: string;
  expected_behavior: string;
  actual_behavior: string;
  environments_json: string;
  enabled: number;
  fixed: number;
  updated_at: string;
}

export interface BugView extends BugRecord {
  environments: AppEnvironment[];
  activeInCurrentEnv: boolean;
  flagKey: string;
}

const FLAG_TO_BUG_ID = new Map(BUG_CATALOG.map((b) => [b.flagKey, b.bugId]));
const BUG_ID_TO_DEF = new Map(BUG_CATALOG.map((b) => [b.bugId, b]));

export async function isBugActive(bugIdOrFlag: string): Promise<boolean> {
  const bugId = FLAG_TO_BUG_ID.get(bugIdOrFlag) || bugIdOrFlag;
  const row = await db.get<BugRecord>('SELECT bug_id, environments_json, enabled, fixed FROM bugs WHERE bug_id = $1', [bugId]);
  if (!row) return false;
  if (Number(row.enabled) !== 1 || Number(row.fixed) === 1) return false;
  try {
    const envs = JSON.parse(row.environments_json) as AppEnvironment[];
    return envs.includes(config.appEnv);
  } catch {
    return false;
  }
}

export async function getActiveRuntimeFlags(): Promise<Record<string, boolean>> {
  const rows = await db.query<BugRecord>('SELECT bug_id, environments_json, enabled, fixed FROM bugs');
  const activeSet = new Set<string>();
  for (const row of rows) {
    if (Number(row.enabled) !== 1 || Number(row.fixed) === 1) continue;
    try {
      const envs = JSON.parse(row.environments_json) as AppEnvironment[];
      if (envs.includes(config.appEnv)) {
        activeSet.add(row.bug_id);
      }
    } catch {
      // ignore malformed JSON
    }
  }
  const flags: Record<string, boolean> = {};
  for (const def of BUG_CATALOG) {
    // Opaque key for frontend behavior (no bug IDs or descriptions leaked)
    flags[def.flagKey] = activeSet.has(def.bugId);
  }
  return flags;
}

export async function listAllBugs(): Promise<BugView[]> {
  const rows = await db.query<BugRecord>('SELECT * FROM bugs ORDER BY bug_id ASC');
  return rows.map((row) => {
    let envs: AppEnvironment[] = [];
    try {
      envs = JSON.parse(row.environments_json) as AppEnvironment[];
    } catch {
      envs = [];
    }
    const def: BugDefinition | undefined = BUG_ID_TO_DEF.get(row.bug_id);
    return {
      ...row,
      environments: envs,
      activeInCurrentEnv: Number(row.enabled) === 1 && Number(row.fixed) !== 1 && envs.includes(config.appEnv),
      flagKey: def?.flagKey || row.bug_id,
    };
  });
}

export async function updateBugConfig(
  bugId: string,
  updates: { enabled?: boolean; fixed?: boolean; environments?: AppEnvironment[] }
): Promise<BugView | null> {
  const existing = await db.get<BugRecord>('SELECT * FROM bugs WHERE bug_id = $1', [bugId]);
  if (!existing) return null;

  const enabled = updates.enabled !== undefined ? (updates.enabled ? 1 : 0) : Number(existing.enabled);
  const fixed = updates.fixed !== undefined ? (updates.fixed ? 1 : 0) : Number(existing.fixed);
  const environmentsJson =
    updates.environments !== undefined ? JSON.stringify(updates.environments) : existing.environments_json;

  await db.run(
    `UPDATE bugs SET enabled = $1, fixed = $2, environments_json = $3, updated_at = CURRENT_TIMESTAMP WHERE bug_id = $4`,
    [enabled, fixed, environmentsJson, bugId]
  );

  const all = await listAllBugs();
  return all.find((b) => b.bug_id === bugId) || null;
}

export async function resetBugsToDefaults(): Promise<void> {
  for (const bug of BUG_CATALOG) {
    await db.run(
      `UPDATE bugs SET enabled = 1, fixed = 0, environments_json = $1, updated_at = CURRENT_TIMESTAMP WHERE bug_id = $2`,
      [JSON.stringify(bug.defaultEnvironments), bug.bugId]
    );
  }
}

