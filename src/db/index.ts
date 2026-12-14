import mysql from 'mysql2/promise';
import { drizzle, type MySql2Database } from 'drizzle-orm/mysql2';
import * as schema from './schema';
import { seedDatabaseIfEmpty } from './seed';

function createPool(): mysql.Pool {
  if (process.env.DATABASE_URL) {
    return mysql.createPool({
      uri: process.env.DATABASE_URL,
      waitForConnections: true,
      connectionLimit: 10,
    });
  }

  return mysql.createPool({
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD ?? 'root',
    database: process.env.DB_NAME || 'pickmyagency',
    waitForConnections: true,
    connectionLimit: 10,
  });
}

const pool = createPool();
export const db: MySql2Database<typeof schema> = drizzle(pool, { schema, mode: 'default' });

let initPromise: Promise<void> | null = null;

async function initializeTablesAndSeed() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS verticals (
      id INT AUTO_INCREMENT PRIMARY KEY,
      slug VARCHAR(191) NOT NULL UNIQUE,
      name TEXT NOT NULL,
      short_name TEXT NOT NULL,
      wave VARCHAR(64) NOT NULL DEFAULT 'wave-1',
      status VARCHAR(64) NOT NULL DEFAULT 'active',
      headline TEXT NOT NULL,
      description TEXT NOT NULL,
      seo_title TEXT NOT NULL,
      seo_description TEXT NOT NULL,
      typical_budget_range VARCHAR(128) NOT NULL,
      differentiator_note TEXT NOT NULL,
      image_url VARCHAR(512) NOT NULL DEFAULT '',
      specialties_json MEDIUMTEXT NOT NULL,
      faqs_json MEDIUMTEXT NOT NULL,
      created_at VARCHAR(64) NOT NULL,
      updated_at VARCHAR(64) NOT NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS agencies (
      id INT AUTO_INCREMENT PRIMARY KEY,
      slug VARCHAR(191) NOT NULL UNIQUE,
      name TEXT NOT NULL,
      tagline TEXT NOT NULL,
      website TEXT NOT NULL,
      logo_url TEXT NOT NULL,
      headquarters TEXT NOT NULL,
      city VARCHAR(191) NOT NULL DEFAULT '',
      country VARCHAR(191) NOT NULL DEFAULT '',
      region VARCHAR(191) NOT NULL,
      team_size VARCHAR(64) NOT NULL,
      founded_year INT NULL,
      min_budget VARCHAR(64) NOT NULL,
      hourly_band VARCHAR(64) NOT NULL,
      verticals_json TEXT NOT NULL,
      specialties_json TEXT NOT NULL,
      claimed BOOLEAN NOT NULL DEFAULT FALSE,
      verified BOOLEAN NOT NULL DEFAULT FALSE,
      featured_in_json TEXT NOT NULL,
      summary MEDIUMTEXT NOT NULL,
      highlights_json MEDIUMTEXT NOT NULL,
      reviews_json MEDIUMTEXT NULL,
      healthcare_json MEDIUMTEXT NULL,
      ai_agents_json MEDIUMTEXT NULL,
      marketing_json MEDIUMTEXT NULL,
      status VARCHAR(64) NOT NULL DEFAULT 'published',
      created_at VARCHAR(64) NOT NULL,
      updated_at VARCHAR(64) NOT NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      email VARCHAR(191) NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      name TEXT NOT NULL,
      role VARCHAR(64) NOT NULL DEFAULT 'agency',
      agency_id INT NULL,
      created_at VARCHAR(64) NOT NULL,
      CONSTRAINT fk_users_agency FOREIGN KEY (agency_id) REFERENCES agencies(id) ON DELETE SET NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS sessions (
      id VARCHAR(191) PRIMARY KEY,
      user_id INT NOT NULL,
      expires_at VARCHAR(64) NOT NULL,
      created_at VARCHAR(64) NOT NULL,
      CONSTRAINT fk_sessions_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS agency_claims (
      id INT AUTO_INCREMENT PRIMARY KEY,
      agency_id INT NULL,
      request_type VARCHAR(64) NOT NULL,
      vertical_slug VARCHAR(128) NOT NULL,
      agency_name TEXT NOT NULL,
      website TEXT NOT NULL,
      contact_email VARCHAR(191) NOT NULL,
      min_budget VARCHAR(64) NOT NULL,
      details MEDIUMTEXT NOT NULL,
      status VARCHAR(64) NOT NULL DEFAULT 'pending',
      admin_notes TEXT NOT NULL,
      created_at VARCHAR(64) NOT NULL,
      reviewed_at VARCHAR(64) NULL,
      CONSTRAINT fk_claims_agency FOREIGN KEY (agency_id) REFERENCES agencies(id) ON DELETE SET NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS match_requests (
      id INT AUTO_INCREMENT PRIMARY KEY,
      vertical_slug VARCHAR(128) NOT NULL,
      preferred_agency_slug VARCHAR(191) NULL,
      budget_tier VARCHAR(64) NOT NULL,
      buyer_name TEXT NOT NULL,
      buyer_email VARCHAR(191) NOT NULL,
      brief MEDIUMTEXT NOT NULL,
      specs_json MEDIUMTEXT NOT NULL,
      status VARCHAR(64) NOT NULL DEFAULT 'new',
      created_at VARCHAR(64) NOT NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS lead_assignments (
      id INT AUTO_INCREMENT PRIMARY KEY,
      match_request_id INT NOT NULL,
      agency_id INT NOT NULL,
      status VARCHAR(64) NOT NULL DEFAULT 'sent',
      notes TEXT NOT NULL,
      created_at VARCHAR(64) NOT NULL,
      CONSTRAINT fk_leads_match FOREIGN KEY (match_request_id) REFERENCES match_requests(id) ON DELETE CASCADE,
      CONSTRAINT fk_leads_agency FOREIGN KEY (agency_id) REFERENCES agencies(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS analytics_events (
      id INT AUTO_INCREMENT PRIMARY KEY,
      agency_id INT NOT NULL,
      event_type VARCHAR(64) NOT NULL,
      source_path VARCHAR(255) NOT NULL DEFAULT '/',
      referrer TEXT NOT NULL,
      user_agent TEXT NOT NULL,
      created_at VARCHAR(64) NOT NULL,
      CONSTRAINT fk_analytics_agency FOREIGN KEY (agency_id) REFERENCES agencies(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS sourcing_keywords (
      id INT AUTO_INCREMENT PRIMARY KEY,
      keyword VARCHAR(191) NOT NULL UNIQUE,
      vertical_slug VARCHAR(128) NOT NULL,
      specialty_slug VARCHAR(191) NOT NULL DEFAULT '',
      last_run_at VARCHAR(64) NULL,
      results_count INT NOT NULL DEFAULT 0,
      created_at VARCHAR(64) NOT NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS sourcing_candidates (
      id INT AUTO_INCREMENT PRIMARY KEY,
      keyword_id INT NULL,
      domain VARCHAR(191) NOT NULL UNIQUE,
      source_url TEXT NOT NULL,
      serp_title TEXT NOT NULL,
      serp_snippet TEXT NOT NULL,
      serp_position INT NOT NULL DEFAULT 0,
      vertical_slug VARCHAR(128) NOT NULL,
      specialty_slug VARCHAR(191) NOT NULL DEFAULT '',
      extracted_name TEXT NOT NULL,
      extracted_tagline TEXT NOT NULL,
      logo_url TEXT NOT NULL,
      headquarters TEXT NOT NULL,
      city VARCHAR(191) NOT NULL DEFAULT '',
      country VARCHAR(191) NOT NULL DEFAULT '',
      detected_signals_json TEXT NOT NULL,
      contact_email VARCHAR(191) NOT NULL DEFAULT '',
      status VARCHAR(64) NOT NULL DEFAULT 'new',
      created_at VARCHAR(64) NOT NULL,
      CONSTRAINT fk_candidates_kw FOREIGN KEY (keyword_id) REFERENCES sourcing_keywords(id) ON DELETE SET NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  for (const ddl of [
    `ALTER TABLE verticals ADD COLUMN image_url VARCHAR(512) NOT NULL DEFAULT ''`,
    `ALTER TABLE agencies ADD COLUMN founded_year INT NULL`,
    `ALTER TABLE agencies ADD COLUMN reviews_json MEDIUMTEXT NULL`,
  ]) {
    try {
      await pool.query(ddl);
    } catch (err: unknown) {
      const code = (err as { errno?: number })?.errno;
      if (code !== 1060) throw err;
    }
  }

  await seedDatabaseIfEmpty(db);
}

export async function ensureDbReady(): Promise<void> {
  if (!initPromise) {
    initPromise = initializeTablesAndSeed().catch((err) => {
      initPromise = null;
      throw err;
    });
  }
  return initPromise;
}
