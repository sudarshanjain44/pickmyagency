import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import initSqlJs, { type Database as SqlJsDatabase } from 'sql.js';
import { drizzle } from 'drizzle-orm/sql-js';
import * as schema from './schema';
import { seedDatabaseIfEmpty } from './seed';

const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));

function resolveDataDir(): string {
  const cwdData = path.resolve(process.cwd(), 'data');
  if (fs.existsSync(path.join(cwdData, 'findmyagency.db'))) return cwdData;

  const candidates = [
    path.resolve(process.cwd(), 'dist', 'data'),
    path.resolve(__dirname, '../data'),
    path.resolve(__dirname, '../../data'),
    path.resolve(__dirname, '../../../data'),
  ];
  for (const dir of candidates) {
    const candidateDb = path.join(dir, 'findmyagency.db');
    if (fs.existsSync(candidateDb)) {
      // Copy bundled DB into writable cwdData if possible, else serve from dir
      try {
        fs.mkdirSync(cwdData, { recursive: true });
        fs.copyFileSync(candidateDb, path.join(cwdData, 'findmyagency.db'));
        return cwdData;
      } catch {
        return dir;
      }
    }
  }
  return cwdData;
}

const DATA_DIR = resolveDataDir();
const DB_PATH = path.join(DATA_DIR, 'findmyagency.db');

fs.mkdirSync(DATA_DIR, { recursive: true });

const wasmPath = require.resolve('sql.js/dist/sql-wasm.wasm');
const SQL = await initSqlJs({
  locateFile: () => wasmPath,
});

const initialBuffer = fs.existsSync(DB_PATH) ? fs.readFileSync(DB_PATH) : undefined;
const rawSqlite: SqlJsDatabase = new SQL.Database(initialBuffer);

function persistToDisk() {
  const exported = rawSqlite.export();
  fs.writeFileSync(DB_PATH, Buffer.from(exported));
}

// Wrap prepare() so Drizzle write queries persist to disk and return lastInsertRowid
const origPrepare = rawSqlite.prepare.bind(rawSqlite);
(rawSqlite as any).prepare = (sqlText: string, params?: any) => {
  const stmt = origPrepare(sqlText, params);
  const origRun = stmt.run.bind(stmt);
  const isWrite = /^\s*(insert|update|delete|replace|create|alter|drop)\b/i.test(sqlText);
  stmt.run = (boundParams?: any) => {
    origRun(boundParams);
    let lastInsertRowid = 0;
    if (/^\s*(insert|replace)\b/i.test(sqlText)) {
      const res = rawSqlite.exec('SELECT last_insert_rowid()');
      lastInsertRowid = Number(res[0]?.values?.[0]?.[0] ?? 0);
    }
    const changes = rawSqlite.getRowsModified();
    if (isWrite) persistToDisk();
    return { lastInsertRowid, changes };
  };
  return stmt;
};

rawSqlite.exec(`
  CREATE TABLE IF NOT EXISTS verticals (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    short_name TEXT NOT NULL,
    wave TEXT NOT NULL DEFAULT 'wave-1',
    status TEXT NOT NULL DEFAULT 'active',
    headline TEXT NOT NULL,
    description TEXT NOT NULL,
    seo_title TEXT NOT NULL,
    seo_description TEXT NOT NULL,
    typical_budget_range TEXT NOT NULL,
    differentiator_note TEXT NOT NULL,
    specialties_json TEXT NOT NULL DEFAULT '[]',
    faqs_json TEXT NOT NULL DEFAULT '[]',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS agencies (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    tagline TEXT NOT NULL,
    website TEXT NOT NULL,
    logo_url TEXT NOT NULL DEFAULT '',
    headquarters TEXT NOT NULL,
    city TEXT NOT NULL DEFAULT '',
    country TEXT NOT NULL DEFAULT '',
    region TEXT NOT NULL,
    team_size TEXT NOT NULL,
    min_budget TEXT NOT NULL,
    hourly_band TEXT NOT NULL,
    verticals_json TEXT NOT NULL DEFAULT '[]',
    specialties_json TEXT NOT NULL DEFAULT '[]',
    claimed INTEGER NOT NULL DEFAULT 0,
    verified INTEGER NOT NULL DEFAULT 0,
    featured_in_json TEXT NOT NULL DEFAULT '[]',
    summary TEXT NOT NULL,
    highlights_json TEXT NOT NULL DEFAULT '[]',
    healthcare_json TEXT,
    ai_agents_json TEXT,
    marketing_json TEXT,
    status TEXT NOT NULL DEFAULT 'published',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    name TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'agency',
    agency_id INTEGER REFERENCES agencies(id) ON DELETE SET NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS sessions (
    id TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS agency_claims (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    agency_id INTEGER REFERENCES agencies(id) ON DELETE SET NULL,
    request_type TEXT NOT NULL,
    vertical_slug TEXT NOT NULL,
    agency_name TEXT NOT NULL,
    website TEXT NOT NULL,
    contact_email TEXT NOT NULL,
    min_budget TEXT NOT NULL,
    details TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending',
    admin_notes TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL,
    reviewed_at TEXT
  );

  CREATE TABLE IF NOT EXISTS match_requests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    vertical_slug TEXT NOT NULL,
    preferred_agency_slug TEXT,
    budget_tier TEXT NOT NULL,
    buyer_name TEXT NOT NULL,
    buyer_email TEXT NOT NULL,
    brief TEXT NOT NULL,
    specs_json TEXT NOT NULL DEFAULT '{}',
    status TEXT NOT NULL DEFAULT 'new',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS lead_assignments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    match_request_id INTEGER NOT NULL REFERENCES match_requests(id) ON DELETE CASCADE,
    agency_id INTEGER NOT NULL REFERENCES agencies(id) ON DELETE CASCADE,
    status TEXT NOT NULL DEFAULT 'sent',
    notes TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS analytics_events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    agency_id INTEGER NOT NULL REFERENCES agencies(id) ON DELETE CASCADE,
    event_type TEXT NOT NULL,
    source_path TEXT NOT NULL DEFAULT '/',
    referrer TEXT NOT NULL DEFAULT '',
    user_agent TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS sourcing_keywords (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    keyword TEXT NOT NULL UNIQUE,
    vertical_slug TEXT NOT NULL,
    specialty_slug TEXT NOT NULL DEFAULT '',
    last_run_at TEXT,
    results_count INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS sourcing_candidates (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    keyword_id INTEGER REFERENCES sourcing_keywords(id) ON DELETE SET NULL,
    domain TEXT NOT NULL UNIQUE,
    source_url TEXT NOT NULL,
    serp_title TEXT NOT NULL,
    serp_snippet TEXT NOT NULL DEFAULT '',
    serp_position INTEGER NOT NULL DEFAULT 0,
    vertical_slug TEXT NOT NULL,
    specialty_slug TEXT NOT NULL DEFAULT '',
    extracted_name TEXT NOT NULL,
    extracted_tagline TEXT NOT NULL DEFAULT '',
    logo_url TEXT NOT NULL DEFAULT '',
    headquarters TEXT NOT NULL DEFAULT '',
    city TEXT NOT NULL DEFAULT '',
    country TEXT NOT NULL DEFAULT '',
    detected_signals_json TEXT NOT NULL DEFAULT '[]',
    contact_email TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'new',
    created_at TEXT NOT NULL
  );
`);

function ensureColumn(table: string, col: string, ddl: string) {
  const res = rawSqlite.exec(`PRAGMA table_info(${table})`);
  const cols = (res[0]?.values || []).map((row) => String(row[1]));
  if (!cols.includes(col)) {
    rawSqlite.exec(`ALTER TABLE ${table} ADD COLUMN ${ddl}`);
  }
}

ensureColumn('agencies', 'logo_url', "logo_url TEXT NOT NULL DEFAULT ''");
ensureColumn('agencies', 'city', "city TEXT NOT NULL DEFAULT ''");
ensureColumn('agencies', 'country', "country TEXT NOT NULL DEFAULT ''");
ensureColumn('agencies', 'marketing_json', 'marketing_json TEXT');
ensureColumn('sourcing_candidates', 'logo_url', "logo_url TEXT NOT NULL DEFAULT ''");
ensureColumn('sourcing_candidates', 'headquarters', "headquarters TEXT NOT NULL DEFAULT ''");
ensureColumn('sourcing_candidates', 'city', "city TEXT NOT NULL DEFAULT ''");
ensureColumn('sourcing_candidates', 'country', "country TEXT NOT NULL DEFAULT ''");

export const db = drizzle(rawSqlite, { schema });

let seeded = false;
export function ensureDbSeeded() {
  if (seeded) return;
  seedDatabaseIfEmpty(db);
  persistToDisk();
  seeded = true;
}

ensureDbSeeded();
