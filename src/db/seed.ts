import { count, sql } from 'drizzle-orm';
import type { MySql2Database } from 'drizzle-orm/mysql2';
import { hashPassword } from '../lib/password';
import initialData from './initial-data.json';
import * as schema from './schema';

export async function seedDatabaseIfEmpty(db: MySql2Database<typeof schema>) {
  const now = new Date().toISOString();

  // 1. Sync verticals from snapshot (idempotent)
  for (const v of initialData.verticals) {
    await db
      .insert(schema.verticals)
      .values({
        slug: v.slug,
        name: v.name,
        shortName: v.short_name,
        wave: v.wave || 'wave-1',
        status: v.status || 'active',
        headline: v.headline,
        description: v.description,
        seoTitle: v.seo_title,
        seoDescription: v.seo_description,
        typicalBudgetRange: v.typical_budget_range,
        differentiatorNote: v.differentiator_note,
        imageUrl: (v as { image_url?: string }).image_url || '',
        specialtiesJson: v.specialties_json || '[]',
        faqsJson: v.faqs_json || '[]',
        createdAt: v.created_at || now,
        updatedAt: v.updated_at || now,
      })
      .onDuplicateKeyUpdate({
        set: {
          seoTitle: v.seo_title,
          seoDescription: v.seo_description,
          imageUrl: (v as { image_url?: string }).image_url || '',
          specialtiesJson: v.specialties_json || '[]',
          updatedAt: now,
        },
      });
  }

  // 2. Sync agencies from snapshot (idempotent)
  for (const a of initialData.agencies) {
    const foundedYear = (a as { founded_year?: number | null }).founded_year ?? null;
    const reviewsJson = (a as { reviews_json?: string | null }).reviews_json ?? null;
    await db
      .insert(schema.agencies)
      .values({
        slug: a.slug,
        name: a.name,
        tagline: a.tagline,
        website: a.website,
        logoUrl: a.logo_url || '',
        headquarters: a.headquarters,
        city: a.city || '',
        country: a.country || '',
        region: a.region,
        teamSize: a.team_size,
        foundedYear,
        minBudget: a.min_budget,
        hourlyBand: a.hourly_band,
        verticalsJson: a.verticals_json || '[]',
        specialtiesJson: a.specialties_json || '[]',
        claimed: Boolean(a.claimed),
        verified: Boolean(a.verified),
        featuredInJson: a.featured_in_json || '[]',
        summary: a.summary,
        highlightsJson: a.highlights_json || '[]',
        reviewsJson,
        healthcareJson: a.healthcare_json ?? null,
        aiAgentsJson: a.ai_agents_json ?? null,
        marketingJson: a.marketing_json ?? null,
        status: a.status || 'published',
        createdAt: a.created_at || now,
        updatedAt: a.updated_at || now,
      })
      .onDuplicateKeyUpdate({
        set: {
          teamSize: a.team_size,
          foundedYear,
          minBudget: a.min_budget,
          hourlyBand: a.hourly_band,
          reviewsJson,
          verified: Boolean(a.verified),
          updatedAt: now,
        },
      });
  }

  // 3. Seed sourcing keywords
  for (const kw of initialData.sourcing_keywords) {
    await db
      .insert(schema.sourcingKeywords)
      .values({
        keyword: kw.keyword,
        verticalSlug: kw.vertical_slug,
        specialtySlug: kw.specialty_slug || '',
        resultsCount: Number(kw.results_count || 0),
        createdAt: kw.created_at || now,
      })
      .onDuplicateKeyUpdate({ set: { id: sql`id` } });
  }

  // 4. Seed Admin user if empty
  const [{ value: userCount }] = await db.select({ value: count() }).from(schema.users);
  if (Number(userCount) === 0) {
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@findmyagency.local';
    const adminPassword = process.env.ADMIN_PASSWORD || 'Admin123!';
    const snapshotAdmin = initialData.users[0];

    await db
      .insert(schema.users)
      .values({
        email: snapshotAdmin?.email || adminEmail,
        passwordHash: snapshotAdmin?.password_hash || hashPassword(adminPassword),
        name: snapshotAdmin?.name || 'Platform Admin',
        role: 'admin',
        agencyId: null,
        createdAt: snapshotAdmin?.created_at || now,
      })
      .onDuplicateKeyUpdate({ set: { id: sql`id` } });
  }
}
