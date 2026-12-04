import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export interface SpecialtyItem {
  slug: string;
  title: string;
  shortLabel: string;
  description: string;
  targetKeywords: string[];
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface HealthcareMeta {
  signsBAA: 'Yes' | 'Case-by-case' | 'Unverified';
  ehrs: string[];
  standards: string[];
  compliance: string[];
  useCases: string[];
}

export interface AiAgentsMeta {
  agentTypes: string[];
  stack: string[];
  industries: string[];
  hipaaReady: boolean;
}

export interface PublicReviewItem {
  source: 'Clutch' | 'GoodFirms' | 'Google' | 'Justdial' | 'Sortlist';
  rating?: number;
  reviewCount?: number;
  note?: string;
}

export interface MarketingMeta {
  channels: string[];
  tools: string[];
  industries: string[];
  publicReviews: PublicReviewItem[];
}

export const verticals = sqliteTable('verticals', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  shortName: text('short_name').notNull(),
  wave: text('wave').notNull().default('wave-1'),
  status: text('status').notNull().default('active'),
  headline: text('headline').notNull(),
  description: text('description').notNull(),
  seoTitle: text('seo_title').notNull(),
  seoDescription: text('seo_description').notNull(),
  typicalBudgetRange: text('typical_budget_range').notNull(),
  differentiatorNote: text('differentiator_note').notNull(),
  specialtiesJson: text('specialties_json').notNull().default('[]'),
  faqsJson: text('faqs_json').notNull().default('[]'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

export const agencies = sqliteTable('agencies', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  tagline: text('tagline').notNull(),
  website: text('website').notNull(),
  logoUrl: text('logo_url').notNull().default(''),
  headquarters: text('headquarters').notNull(),
  city: text('city').notNull().default(''),
  country: text('country').notNull().default(''),
  region: text('region').notNull(),
  teamSize: text('team_size').notNull(),
  minBudget: text('min_budget').notNull(),
  hourlyBand: text('hourly_band').notNull(),
  verticalsJson: text('verticals_json').notNull().default('[]'),
  specialtiesJson: text('specialties_json').notNull().default('[]'),
  claimed: integer('claimed', { mode: 'boolean' }).notNull().default(false),
  verified: integer('verified', { mode: 'boolean' }).notNull().default(false),
  featuredInJson: text('featured_in_json').notNull().default('[]'),
  summary: text('summary').notNull(),
  highlightsJson: text('highlights_json').notNull().default('[]'),
  healthcareJson: text('healthcare_json'),
  aiAgentsJson: text('ai_agents_json'),
  marketingJson: text('marketing_json'),
  status: text('status').notNull().default('published'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

export const users = sqliteTable('users', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  name: text('name').notNull(),
  role: text('role').notNull().default('agency'),
  agencyId: integer('agency_id').references(() => agencies.id, { onDelete: 'set null' }),
  createdAt: text('created_at').notNull(),
});

export const sessions = sqliteTable('sessions', {
  id: text('id').primaryKey(),
  userId: integer('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  expiresAt: text('expires_at').notNull(),
  createdAt: text('created_at').notNull(),
});

export const agencyClaims = sqliteTable('agency_claims', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  agencyId: integer('agency_id').references(() => agencies.id, { onDelete: 'set null' }),
  requestType: text('request_type').notNull(),
  verticalSlug: text('vertical_slug').notNull(),
  agencyName: text('agency_name').notNull(),
  website: text('website').notNull(),
  contactEmail: text('contact_email').notNull(),
  minBudget: text('min_budget').notNull(),
  details: text('details').notNull(),
  status: text('status').notNull().default('pending'),
  adminNotes: text('admin_notes').notNull().default(''),
  createdAt: text('created_at').notNull(),
  reviewedAt: text('reviewed_at'),
});

export const matchRequests = sqliteTable('match_requests', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  verticalSlug: text('vertical_slug').notNull(),
  preferredAgencySlug: text('preferred_agency_slug'),
  budgetTier: text('budget_tier').notNull(),
  buyerName: text('buyer_name').notNull(),
  buyerEmail: text('buyer_email').notNull(),
  brief: text('brief').notNull(),
  specsJson: text('specs_json').notNull().default('{}'),
  status: text('status').notNull().default('new'),
  createdAt: text('created_at').notNull(),
});

export const leadAssignments = sqliteTable('lead_assignments', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  matchRequestId: integer('match_request_id')
    .notNull()
    .references(() => matchRequests.id, { onDelete: 'cascade' }),
  agencyId: integer('agency_id')
    .notNull()
    .references(() => agencies.id, { onDelete: 'cascade' }),
  status: text('status').notNull().default('sent'),
  notes: text('notes').notNull().default(''),
  createdAt: text('created_at').notNull(),
});

export const analyticsEvents = sqliteTable('analytics_events', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  agencyId: integer('agency_id')
    .notNull()
    .references(() => agencies.id, { onDelete: 'cascade' }),
  eventType: text('event_type').notNull(),
  sourcePath: text('source_path').notNull().default('/'),
  referrer: text('referrer').notNull().default(''),
  userAgent: text('user_agent').notNull().default(''),
  createdAt: text('created_at').notNull(),
});

export const sourcingKeywords = sqliteTable('sourcing_keywords', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  keyword: text('keyword').notNull().unique(),
  verticalSlug: text('vertical_slug').notNull(),
  specialtySlug: text('specialty_slug').notNull().default(''),
  lastRunAt: text('last_run_at'),
  resultsCount: integer('results_count').notNull().default(0),
  createdAt: text('created_at').notNull(),
});

export const sourcingCandidates = sqliteTable('sourcing_candidates', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  keywordId: integer('keyword_id').references(() => sourcingKeywords.id, { onDelete: 'set null' }),
  domain: text('domain').notNull().unique(),
  sourceUrl: text('source_url').notNull(),
  serpTitle: text('serp_title').notNull(),
  serpSnippet: text('serp_snippet').notNull().default(''),
  serpPosition: integer('serp_position').notNull().default(0),
  verticalSlug: text('vertical_slug').notNull(),
  specialtySlug: text('specialty_slug').notNull().default(''),
  extractedName: text('extracted_name').notNull(),
  extractedTagline: text('extracted_tagline').notNull().default(''),
  logoUrl: text('logo_url').notNull().default(''),
  headquarters: text('headquarters').notNull().default(''),
  city: text('city').notNull().default(''),
  country: text('country').notNull().default(''),
  detectedSignalsJson: text('detected_signals_json').notNull().default('[]'),
  contactEmail: text('contact_email').notNull().default(''),
  status: text('status').notNull().default('new'), // 'new' | 'imported' | 'ignored'
  createdAt: text('created_at').notNull(),
});
