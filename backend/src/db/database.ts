import fs from 'node:fs';
import path from 'node:path';
import type { DatabaseSync } from 'node:sqlite';
import { Pool } from 'pg';
import { config } from '../config/env.js';
import { SCHEMA_SQLITE, getSchemaPostgres } from './schema.js';

export interface DbRow {
  [key: string]: unknown;
}

export interface RunResult {
  lastInsertRowid: number;
  changes: number;
}

function translateToSqlite(sql: string, params: unknown[]): { sql: string; params: unknown[] } {
  const orderedParams: unknown[] = [];
  const translated = sql.replace(/\$(\d+)/g, (_, idxStr: string) => {
    const idx = Number(idxStr) - 1;
    orderedParams.push(params[idx]);
    return '?';
  });
  return { sql: translated, params: orderedParams };
}

class DatabaseAdapter {
  private sqlite: DatabaseSync | null = null;
  private pgPool: Pool | null = null;
  private initialized = false;
  private initPromise: Promise<void> | null = null;
  public readonly engine: 'postgres' | 'sqlite';

  constructor() {
    this.engine = config.databaseUrl ? 'postgres' : 'sqlite';
  }

  private async connectPgWithRetry() {
    let lastErr: unknown;
    for (let attempt = 0; attempt < 5; attempt++) {
      try {
        return await this.pgPool!.connect();
      } catch (err) {
        lastErr = err;
        const msg = err instanceof Error ? err.message : String(err);
        if (
          attempt < 4 &&
          (msg.includes('EMAXCONNSESSION') || msg.includes('max clients reached') || msg.includes('timeout'))
        ) {
          await new Promise((r) => setTimeout(r, 120 * Math.pow(2, attempt)));
          continue;
        }
        throw err;
      }
    }
    throw lastErr;
  }

  async init(): Promise<void> {
    if (this.initialized) return;
    if (this.initPromise) return this.initPromise;

    this.initPromise = this.performInit().catch((err) => {
      this.initPromise = null;
      throw err;
    });
    return this.initPromise;
  }

  private async withPgTx<T>(fn: (client: { query: (q: string, p?: unknown[]) => Promise<{ rows: any[]; rowCount: number | null }> }) => Promise<T>): Promise<T> {
    const client = await this.connectPgWithRetry();
    try {
      await client.query('BEGIN');
      await client.query(`SET LOCAL search_path TO "${config.dbSchema}", public`);
      const out = await fn(client);
      await client.query('COMMIT');
      return out;
    } catch (err) {
      await client.query('ROLLBACK').catch(() => undefined);
      throw err;
    } finally {
      client.release();
    }
  }

  private async performInit(): Promise<void> {
    if (this.initialized) return;

    if (this.engine === 'postgres') {
      if (!this.pgPool) {
        // Use Supabase Supavisor Transaction Pooler (:6543) in serverless environments so frozen Lambdas never exhaust the 15-connection session pool.
        const effectiveUrl =
          Boolean(process.env.VERCEL) && config.databaseUrl.includes('.pooler.supabase.com:5432')
            ? config.databaseUrl.replace(':5432/', ':6543/')
            : config.databaseUrl;

        this.pgPool = new Pool({
          connectionString: effectiveUrl,
          max: 1,
          idleTimeoutMillis: 1000,
          connectionTimeoutMillis: 10000,
          allowExitOnIdle: true,
          ssl: effectiveUrl.includes('localhost') || effectiveUrl.includes('127.0.0.1')
            ? false
            : { rejectUnauthorized: false },
        });
      }
      await this.withPgTx(async (client) => {
        const schemaExists = await client.query(
          'SELECT 1 FROM information_schema.schemata WHERE schema_name = $1',
          [config.dbSchema]
        );
        if (schemaExists.rowCount === 0) {
          await client.query(`CREATE SCHEMA IF NOT EXISTS "${config.dbSchema}"`);
        }
        const pgReady = await client.query(
          `SELECT 1 FROM information_schema.tables WHERE table_schema = $1 AND table_name = 'pg_app_records'`,
          [config.dbSchema]
        );
        if (pgReady.rowCount === 0) {
          await client.query(getSchemaPostgres(config.dbSchema).replace(/CREATE SCHEMA IF NOT EXISTS "[^"]+";\s*/i, ''));
        }
      });
    } else {
      const { DatabaseSync: SqliteDatabaseSync } = await import('node:sqlite');
      const dbPath = path.resolve(process.cwd(), config.sqlitePath);
      fs.mkdirSync(path.dirname(dbPath), { recursive: true });
      this.sqlite = new SqliteDatabaseSync(dbPath);
      this.sqlite.exec('PRAGMA foreign_keys = ON;');
      this.sqlite.exec(SCHEMA_SQLITE);
    }

    this.initialized = true;
  }

  async query<T = DbRow>(sql: string, params: unknown[] = []): Promise<T[]> {
    await this.init();
    if (this.pgPool) {
      return this.withPgTx(async (client) => {
        const res = await client.query(sql, params);
        return res.rows as T[];
      });
    }

    const { sql: sqliteSql, params: sqliteParams } = translateToSqlite(sql, params);
    const stmt = this.sqlite!.prepare(sqliteSql);
    return stmt.all(...(sqliteParams as never[])) as unknown as T[];
  }

  async get<T = DbRow>(sql: string, params: unknown[] = []): Promise<T | undefined> {
    const rows = await this.query<T>(sql, params);
    return rows[0];
  }

  async run(sql: string, params: unknown[] = []): Promise<RunResult> {
    await this.init();
    if (this.pgPool) {
      return this.withPgTx(async (client) => {
        const isInsert = /^\s*INSERT\s+/i.test(sql) && !/\bRETURNING\b/i.test(sql);
        const pgSql = isInsert ? `${sql.trim().replace(/;$/, '')} RETURNING id` : sql;
        await client.query('SAVEPOINT sp_ins');
        try {
          const res = await client.query(pgSql, params);
          await client.query('RELEASE SAVEPOINT sp_ins');
          return {
            lastInsertRowid: res.rows?.[0]?.id ? Number(res.rows[0].id) : 0,
            changes: res.rowCount ?? 0,
          };
        } catch (err) {
          await client.query('ROLLBACK TO SAVEPOINT sp_ins');
          // Tables with non-id primary keys (e.g. bugs) fail RETURNING id; retry raw SQL
          if (isInsert) {
            const res = await client.query(sql, params);
            return { lastInsertRowid: 0, changes: res.rowCount ?? 0 };
          }
          throw err;
        }
      });
    }

    const { sql: sqliteSql, params: sqliteParams } = translateToSqlite(sql, params);
    const stmt = this.sqlite!.prepare(sqliteSql);
    const info = stmt.run(...(sqliteParams as never[]));
    return {
      lastInsertRowid: Number(info.lastInsertRowid || 0),
      changes: Number(info.changes || 0),
    };
  }

  async execRaw(sql: string): Promise<void> {
    await this.init();
    if (this.pgPool) {
      await this.withPgTx(async (client) => {
        await client.query(sql);
      });
    } else {
      this.sqlite!.exec(sql);
    }
  }

  async resetAllData(): Promise<void> {
    await this.init();
    const tables = [
      'pg_app_records',
      'pg_element_progress',
      'pg_wishlist',
      'pg_assignments',
      'pg_assessment_results',
      'pg_assessments',
      'pg_exercise_attempts',
      'pg_exercises',
      'pg_modules',
      'pg_env_configs',
      'defect_reports',
      'bugs',
      'order_tracking_events',
      'order_items',
      'orders',
      'cart_items',
      'coupons',
      'reviews',
      'products',
      'categories',
      'addresses',
      'password_resets',
      'sessions',
      'users',
    ];
    if (this.pgPool) {
      const statements = tables.map((t) => `DELETE FROM "${config.dbSchema}"."${t}";`).join('\n');
      const seqReset = `
        DO $$
        DECLARE s TEXT;
        BEGIN
          FOR s IN SELECT sequence_name FROM information_schema.sequences WHERE sequence_schema = '${config.dbSchema}' LOOP
            EXECUTE format('SELECT setval(''%I.%I'', 1, false)', '${config.dbSchema}', s);
          END LOOP;
        END $$;
      `;
      await this.execRaw(`${statements}\n${seqReset}`);
    } else {
      this.sqlite!.exec('PRAGMA foreign_keys = OFF;');
      for (const t of tables) {
        this.sqlite!.exec(`DELETE FROM ${t};`);
      }
      this.sqlite!.exec("DELETE FROM sqlite_sequence;");
      this.sqlite!.exec('PRAGMA foreign_keys = ON;');
    }
  }
}

export const db = new DatabaseAdapter();
