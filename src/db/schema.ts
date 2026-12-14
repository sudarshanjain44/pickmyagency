import { boolean, int, mediumtext, mysqlTable, text, varchar } from 'drizzle-orm/mysql-core';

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

export const verticals = mysqlTable('verticals', {
  id: int('id').autoincrement().primaryKey(),
  slug: varchar('slug', { length: 191 }).notNull().unique(),
  name: text('name').notNull(),
  shortName: text('short_name').notNull(),
  wave: varchar('wave', { length: 64 }).notNull().default('wave-1'),
  status: varchar('status', { length: 64 }).notNull().default('active'),
  headline: text('headline').notNull(),
  description: text('description').notNull(),
  seoTitle: text('seo_title').notNull(),
  seoDescription: text('seo_description').notNull(),
  typicalBudgetRange: varchar('typical_budget_range', { length: 128 }).notNull(),
  differentiatorNote: text('differentiator_note').notNull(),
  imageUrl: varchar('image_url', { length: 512 }).notNull().default(''),
  specialtiesJson: mediumtext('specialties_json').notNull(),
  faqsJson: mediumtext('faqs_json').notNull(),
  createdAt: varchar('created_at', { length: 64 }).notNull(),
  updatedAt: varchar('updated_at', { length: 64 }).notNull(),
});

export const agencies = mysqlTable('agencies', {
  id: int('id').autoincrement().primaryKey(),
  slug: varchar('slug', { length: 191 }).notNull().unique(),
  name: text('name').notNull(),
  tagline: text('tagline').notNull(),
  website: text('website').notNull(),
  logoUrl: text('logo_url').notNull(),
  headquarters: text('headquarters').notNull(),
  city: varchar('city', { length: 191 }).notNull().default(''),
  country: varchar('country', { length: 191 }).notNull().default(''),
  region: varchar('region', { length: 191 }).notNull(),
  teamSize: varchar('team_size', { length: 64 }).notNull(),
  foundedYear: int('founded_year'),
  minBudget: varchar('min_budget', { length: 64 }).notNull(),
  hourlyBand: varchar('hourly_band', { length: 64 }).notNull(),
  verticalsJson: text('verticals_json').notNull(),
  specialtiesJson: text('specialties_json').notNull(),
  claimed: boolean('claimed').notNull().default(false),
  verified: boolean('verified').notNull().default(false),
  featuredInJson: text('featured_in_json').notNull(),
  summary: mediumtext('summary').notNull(),
  highlightsJson: mediumtext('highlights_json').notNull(),
  reviewsJson: mediumtext('reviews_json'),
  healthcareJson: mediumtext('healthcare_json'),
  aiAgentsJson: mediumtext('ai_agents_json'),
  marketingJson: mediumtext('marketing_json'),
  status: varchar('status', { length: 64 }).notNull().default('published'),
  createdAt: varchar('created_at', { length: 64 }).notNull(),
  updatedAt: varchar('updated_at', { length: 64 }).notNull(),
});

export const users = mysqlTable('users', {
  id: int('id').autoincrement().primaryKey(),
  email: varchar('email', { length: 191 }).notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  name: text('name').notNull(),
  role: varchar('role', { length: 64 }).notNull().default('agency'),
  agencyId: int('agency_id').references(() => agencies.id, { onDelete: 'set null' }),
  createdAt: varchar('created_at', { length: 64 }).notNull(),
});

export const sessions = mysqlTable('sessions', {
  id: varchar('id', { length: 191 }).primaryKey(),
  userId: int('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  expiresAt: varchar('expires_at', { length: 64 }).notNull(),
  createdAt: varchar('created_at', { length: 64 }).notNull(),
});

export const agencyClaims = mysqlTable('agency_claims', {
  id: int('id').autoincrement().primaryKey(),
  agencyId: int('agency_id').references(() => agencies.id, { onDelete: 'set null' }),
  requestType: varchar('request_type', { length: 64 }).notNull(),
  verticalSlug: varchar('vertical_slug', { length: 128 }).notNull(),
  agencyName: text('agency_name').notNull(),
  website: text('website').notNull(),
  contactEmail: varchar('contact_email', { length: 191 }).notNull(),
  minBudget: varchar('min_budget', { length: 64 }).notNull(),
  details: mediumtext('details').notNull(),
  status: varchar('status', { length: 64 }).notNull().default('pending'),
  adminNotes: text('admin_notes').notNull(),
  createdAt: varchar('created_at', { length: 64 }).notNull(),
  reviewedAt: varchar('reviewed_at', { length: 64 }),
});

export const matchRequests = mysqlTable('match_requests', {
  id: int('id').autoincrement().primaryKey(),
  verticalSlug: varchar('vertical_slug', { length: 128 }).notNull(),
  preferredAgencySlug: varchar('preferred_agency_slug', { length: 191 }),
  budgetTier: varchar('budget_tier', { length: 64 }).notNull(),
  buyerName: text('buyer_name').notNull(),
  buyerEmail: varchar('buyer_email', { length: 191 }).notNull(),
  brief: mediumtext('brief').notNull(),
  specsJson: mediumtext('specs_json').notNull(),
  status: varchar('status', { length: 64 }).notNull().default('new'),
  createdAt: varchar('created_at', { length: 64 }).notNull(),
});

export const leadAssignments = mysqlTable('lead_assignments', {
  id: int('id').autoincrement().primaryKey(),
  matchRequestId: int('match_request_id')
    .notNull()
    .references(() => matchRequests.id, { onDelete: 'cascade' }),
  agencyId: int('agency_id')
    .notNull()
    .references(() => agencies.id, { onDelete: 'cascade' }),
  status: varchar('status', { length: 64 }).notNull().default('sent'),
  notes: text('notes').notNull(),
  createdAt: varchar('created_at', { length: 64 }).notNull(),
});

export const analyticsEvents = mysqlTable('analytics_events', {
  id: int('id').autoincrement().primaryKey(),
  agencyId: int('agency_id')
    .notNull()
    .references(() => agencies.id, { onDelete: 'cascade' }),
  eventType: varchar('event_type', { length: 64 }).notNull(),
  sourcePath: varchar('source_path', { length: 255 }).notNull().default('/'),
  referrer: text('referrer').notNull(),
  userAgent: text('user_agent').notNull(),
  createdAt: varchar('created_at', { length: 64 }).notNull(),
});

export const sourcingKeywords = mysqlTable('sourcing_keywords', {
  id: int('id').autoincrement().primaryKey(),
  keyword: varchar('keyword', { length: 191 }).notNull().unique(),
  verticalSlug: varchar('vertical_slug', { length: 128 }).notNull(),
  specialtySlug: varchar('specialty_slug', { length: 191 }).notNull().default(''),
  lastRunAt: varchar('last_run_at', { length: 64 }),
  resultsCount: int('results_count').notNull().default(0),
  createdAt: varchar('created_at', { length: 64 }).notNull(),
});

export const sourcingCandidates = mysqlTable('sourcing_candidates', {
  id: int('id').autoincrement().primaryKey(),
  keywordId: int('keyword_id').references(() => sourcingKeywords.id, { onDelete: 'set null' }),
  domain: varchar('domain', { length: 191 }).notNull().unique(),
  sourceUrl: text('source_url').notNull(),
  serpTitle: text('serp_title').notNull(),
  serpSnippet: text('serp_snippet').notNull(),
  serpPosition: int('serp_position').notNull().default(0),
  verticalSlug: varchar('vertical_slug', { length: 128 }).notNull(),
  specialtySlug: varchar('specialty_slug', { length: 191 }).notNull().default(''),
  extractedName: text('extracted_name').notNull(),
  extractedTagline: text('extracted_tagline').notNull(),
  logoUrl: text('logo_url').notNull(),
  headquarters: text('headquarters').notNull(),
  city: varchar('city', { length: 191 }).notNull().default(''),
  country: varchar('country', { length: 191 }).notNull().default(''),
  detectedSignalsJson: text('detected_signals_json').notNull(),
  contactEmail: varchar('contact_email', { length: 191 }).notNull().default(''),
  status: varchar('status', { length: 64 }).notNull().default('new'),
  createdAt: varchar('created_at', { length: 64 }).notNull(),
});
