import fs from 'node:fs';
import path from 'node:path';
import { count } from 'drizzle-orm';
import type { SQLJsDatabase } from 'drizzle-orm/sql-js';
import { hashPassword } from '../lib/password';
import * as schema from './schema';

const INITIAL_SOURCING_KEYWORDS = [
  {
    keyword: 'hipaa compliant app development agency',
    verticalSlug: 'healthcare',
    specialtySlug: 'hipaa-compliant-app-development',
  },
  {
    keyword: 'epic ehr integration agency',
    verticalSlug: 'healthcare',
    specialtySlug: 'epic-ehr-integration-agencies',
  },
  {
    keyword: 'athenahealth integration partner agency',
    verticalSlug: 'healthcare',
    specialtySlug: 'athenahealth-integration-partners',
  },
  {
    keyword: 'hl7 fhir development agency',
    verticalSlug: 'healthcare',
    specialtySlug: 'hl7-fhir-development-agencies',
  },
  {
    keyword: 'telehealth app development company',
    verticalSlug: 'healthcare',
    specialtySlug: 'telehealth-app-development-agencies',
  },
  {
    keyword: 'hipaa voice ai agency',
    verticalSlug: 'ai-agents',
    specialtySlug: 'hipaa-voice-ai-agencies',
  },
  {
    keyword: 'vapi retell voice ai agency',
    verticalSlug: 'ai-agents',
    specialtySlug: 'voice-ai-development-agencies',
  },
  {
    keyword: 'n8n ai workflow automation agency',
    verticalSlug: 'ai-agents',
    specialtySlug: 'workflow-automation-agencies',
  },
  {
    keyword: 'clay gtm engineering agency',
    verticalSlug: 'ai-agents',
    specialtySlug: 'gtm-outbound-ai-agencies',
  },
  {
    keyword: 'abdm integration agency india',
    verticalSlug: 'healthcare',
    specialtySlug: 'abdm-integration-agencies-india',
  },
  {
    keyword: 'abdm sandbox certification partner india',
    verticalSlug: 'healthcare',
    specialtySlug: 'abdm-integration-agencies-india',
  },
  {
    keyword: 'voice ai agency india bolna sarvam',
    verticalSlug: 'ai-agents',
    specialtySlug: 'voice-ai-agencies-india',
  },
  {
    keyword: 'whatsapp business api automation agency india n8n zoho',
    verticalSlug: 'ai-agents',
    specialtySlug: 'whatsapp-automation-agencies-india',
  },
  {
    keyword: 'digital marketing agency in pune clutch goodfirms reviews',
    verticalSlug: 'marketing',
    specialtySlug: 'marketing-agencies-pune',
  },
  {
    keyword: 'seo and performance marketing agency pune',
    verticalSlug: 'marketing',
    specialtySlug: 'seo-and-organic-growth',
  },
];

export function seedDatabaseIfEmpty(db: SQLJsDatabase<typeof schema>) {
  const now = new Date().toISOString();

  // 1. Sync verticals from src/content/verticals/*.json (additive)
  const srcVerticalsDir = path.resolve(process.cwd(), 'src/content/verticals');
  const distVerticalsDir = path.resolve(process.cwd(), 'dist/content/verticals');
  const verticalsDir = fs.existsSync(srcVerticalsDir) ? srcVerticalsDir : distVerticalsDir;
  if (fs.existsSync(verticalsDir)) {
    const files = fs.readdirSync(verticalsDir).filter((f) => f.endsWith('.json'));
    for (const file of files) {
      const raw = JSON.parse(fs.readFileSync(path.join(verticalsDir, file), 'utf-8'));
      db.insert(schema.verticals)
        .values({
          slug: raw.slug,
          name: raw.name,
          shortName: raw.shortName,
          wave: raw.wave ?? 'wave-1',
          status: raw.status ?? 'active',
          headline: raw.headline,
          description: raw.description,
          seoTitle: raw.seoTitle,
          seoDescription: raw.seoDescription,
          typicalBudgetRange: raw.typicalBudgetRange,
          differentiatorNote: raw.differentiatorNote,
          specialtiesJson: JSON.stringify(raw.specialties ?? []),
          faqsJson: JSON.stringify(raw.faqs ?? []),
          createdAt: now,
          updatedAt: now,
        })
        .onConflictDoNothing()
        .run();
    }
  }

  // 2. Sync target sourcing keywords (additive)
  for (const kw of INITIAL_SOURCING_KEYWORDS) {
    db.insert(schema.sourcingKeywords)
      .values({
        keyword: kw.keyword,
        verticalSlug: kw.verticalSlug,
        specialtySlug: kw.specialtySlug,
        resultsCount: 0,
        createdAt: now,
      })
      .onConflictDoNothing()
      .run();
  }

  // 3. Seed Admin user only (no dummy agency users, fake leads, or fake analytics)
  const [{ value: userCount }] = db.select({ value: count() }).from(schema.users).all();
  if (userCount === 0) {
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@findmyagency.local';
    const adminPassword = process.env.ADMIN_PASSWORD || 'Admin123!';

    db.insert(schema.users)
      .values({
        email: adminEmail,
        passwordHash: hashPassword(adminPassword),
        name: 'Platform Admin',
        role: 'admin',
        agencyId: null,
        createdAt: now,
      })
      .run();
  }
}
