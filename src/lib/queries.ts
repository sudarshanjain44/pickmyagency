import { desc, eq, sql } from 'drizzle-orm';
import { db, ensureDbReady } from '../db';
import {
  agencies,
  agencyClaims,
  analyticsEvents,
  leadAssignments,
  matchRequests,
  sourcingCandidates,
  sourcingKeywords,
  verticals,
  type AiAgentsMeta,
  type FaqItem,
  type HealthcareMeta,
  type MarketingMeta,
  type PublicReviewItem,
  type SpecialtyItem,
} from '../db/schema';

export interface HydratedVertical {
  id: number;
  slug: string;
  name: string;
  shortName: string;
  wave: 'wave-1' | 'wave-2' | 'wave-3';
  status: 'active' | 'coming-soon';
  headline: string;
  description: string;
  seoTitle: string;
  seoDescription: string;
  typicalBudgetRange: string;
  differentiatorNote: string;
  imageUrl: string;
  specialties: SpecialtyItem[];
  faqs: FaqItem[];
}

export interface HydratedAgency {
  id: number;
  slug: string;
  name: string;
  tagline: string;
  website: string;
  logoUrl: string;
  headquarters: string;
  city: string;
  country: string;
  region: string;
  teamSize: string;
  foundedYear?: number;
  minBudget: string;
  hourlyBand: string;
  verticals: string[];
  specialties: string[];
  claimed: boolean;
  verified: boolean;
  featuredIn: string[];
  summary: string;
  highlights: string[];
  reviews: PublicReviewItem[];
  healthcare?: HealthcareMeta;
  aiAgents?: AiAgentsMeta;
  marketing?: MarketingMeta;
  status: 'published' | 'pending' | 'archived';
}

function safeParse<T>(json: string | null | undefined, fallback: T): T {
  if (!json) return fallback;
  try {
    return JSON.parse(json) as T;
  } catch {
    return fallback;
  }
}

export function hydrateVertical(row: typeof verticals.$inferSelect): HydratedVertical {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    shortName: row.shortName,
    wave: row.wave as HydratedVertical['wave'],
    status: row.status as HydratedVertical['status'],
    headline: row.headline,
    description: row.description,
    seoTitle: row.seoTitle,
    seoDescription: row.seoDescription,
    typicalBudgetRange: row.typicalBudgetRange,
    differentiatorNote: row.differentiatorNote,
    imageUrl: row.imageUrl || '/images/hero-discovery.jpg',
    specialties: safeParse<SpecialtyItem[]>(row.specialtiesJson, []),
    faqs: safeParse<FaqItem[]>(row.faqsJson, []),
  };
}

export function hydrateAgency(row: typeof agencies.$inferSelect): HydratedAgency {
  const marketing = row.marketingJson ? safeParse<MarketingMeta | undefined>(row.marketingJson, undefined) : undefined;
  const reviews = row.reviewsJson
    ? safeParse<PublicReviewItem[]>(row.reviewsJson, [])
    : marketing?.publicReviews ?? [];

  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    tagline: row.tagline,
    website: row.website,
    logoUrl: row.logoUrl || '',
    headquarters: row.headquarters,
    city: row.city || '',
    country: row.country || '',
    region: row.region,
    teamSize: row.teamSize,
    foundedYear: row.foundedYear ?? undefined,
    minBudget: row.minBudget,
    hourlyBand: row.hourlyBand,
    verticals: safeParse<string[]>(row.verticalsJson, []),
    specialties: safeParse<string[]>(row.specialtiesJson, []),
    claimed: row.claimed,
    verified: row.verified,
    featuredIn: safeParse<string[]>(row.featuredInJson, []),
    summary: row.summary,
    highlights: safeParse<string[]>(row.highlightsJson, []),
    reviews,
    healthcare: row.healthcareJson ? safeParse<HealthcareMeta | undefined>(row.healthcareJson, undefined) : undefined,
    aiAgents: row.aiAgentsJson ? safeParse<AiAgentsMeta | undefined>(row.aiAgentsJson, undefined) : undefined,
    marketing,
    status: row.status as HydratedAgency['status'],
  };
}

export async function getAllVerticals(): Promise<HydratedVertical[]> {
  await ensureDbReady();
  const rows = await db.select().from(verticals);
  return rows.map(hydrateVertical);
}

export async function getVerticalBySlug(slug: string): Promise<HydratedVertical | null> {
  await ensureDbReady();
  const [row] = await db.select().from(verticals).where(eq(verticals.slug, slug)).limit(1);
  return row ? hydrateVertical(row) : null;
}

export async function getPublishedAgencies(): Promise<HydratedAgency[]> {
  await ensureDbReady();
  const rows = await db
    .select()
    .from(agencies)
    .where(eq(agencies.status, 'published'));
  return rows.map(hydrateAgency);
}

export async function getAllAgenciesAdmin(): Promise<HydratedAgency[]> {
  await ensureDbReady();
  const rows = await db.select().from(agencies).orderBy(desc(agencies.id));
  return rows.map(hydrateAgency);
}

export async function getAgencyBySlug(slug: string): Promise<HydratedAgency | null> {
  await ensureDbReady();
  const [row] = await db.select().from(agencies).where(eq(agencies.slug, slug)).limit(1);
  return row ? hydrateAgency(row) : null;
}

export async function getAgencyById(id: number): Promise<HydratedAgency | null> {
  await ensureDbReady();
  const [row] = await db.select().from(agencies).where(eq(agencies.id, id)).limit(1);
  return row ? hydrateAgency(row) : null;
}

export function sortHydratedAgenciesForContext(
  list: HydratedAgency[],
  contextSlug: string
): HydratedAgency[] {
  return [...list].sort((a, b) => {
    const aFeat = a.featuredIn.includes(contextSlug) ? 1 : 0;
    const bFeat = b.featuredIn.includes(contextSlug) ? 1 : 0;
    if (aFeat !== bFeat) return bFeat - aFeat;

    if (a.verified !== b.verified) return a.verified ? -1 : 1;
    if (a.claimed !== b.claimed) return a.claimed ? -1 : 1;

    return a.name.localeCompare(b.name);
  });
}

export function getAgencyVerticalSnapshot(agency: HydratedAgency, verticalSlug: string) {
  if (verticalSlug === 'healthcare' && agency.healthcare) {
    return {
      primaryBadge: `BAA: ${agency.healthcare.signsBAA}`,
      secondaryTags: [
        ...agency.healthcare.ehrs.slice(0, 3),
        ...agency.healthcare.standards.slice(0, 2),
      ],
      filterTokens: [
        ...agency.healthcare.ehrs,
        ...agency.healthcare.standards,
        ...agency.healthcare.compliance,
        `BAA:${agency.healthcare.signsBAA}`,
      ],
    };
  }

  if (verticalSlug === 'ai-agents' && agency.aiAgents) {
    return {
      primaryBadge: agency.aiAgents.hipaaReady ? 'HIPAA-Ready AI' : 'B2B / Commercial AI',
      secondaryTags: [
        ...agency.aiAgents.stack.slice(0, 3),
        ...agency.aiAgents.agentTypes.slice(0, 2),
      ],
      filterTokens: [
        ...agency.aiAgents.stack,
        ...agency.aiAgents.agentTypes,
        ...agency.aiAgents.industries,
        agency.aiAgents.hipaaReady ? 'HIPAA-Ready' : 'Standard',
      ],
    };
  }

  if (verticalSlug === 'marketing' && agency.marketing) {
    const reviews = agency.marketing.publicReviews || [];
    const topReview = reviews[0];
    const primaryBadge = topReview
      ? topReview.rating !== undefined
        ? `★ ${topReview.rating.toFixed(1)}/5 ${topReview.source}${topReview.reviewCount ? ` (${topReview.reviewCount})` : ''}`
        : `${topReview.source} Profile`
      : 'Marketing Studio';
    const hasHighRating = reviews.some((r) => (r.rating ?? 0) >= 4.8);
    return {
      primaryBadge,
      secondaryTags: [
        ...agency.marketing.channels.slice(0, 3),
        ...agency.marketing.tools.slice(0, 1),
      ],
      filterTokens: [
        ...agency.marketing.channels,
        ...agency.marketing.tools,
        ...agency.marketing.industries,
        ...reviews.map((r) => r.source),
        ...(hasHighRating ? ['High Rated'] : []),
      ],
    };
  }

  return {
    primaryBadge: agency.minBudget,
    secondaryTags: agency.specialties.slice(0, 3),
    filterTokens: agency.specialties,
  };
}

export async function logAnalyticsEvent(params: {
  agencyId: number;
  eventType: 'profile_view' | 'outbound_click';
  sourcePath?: string;
  referrer?: string;
  userAgent?: string;
}) {
  await ensureDbReady();
  await db.insert(analyticsEvents).values({
    agencyId: params.agencyId,
    eventType: params.eventType,
    sourcePath: params.sourcePath ?? '/',
    referrer: params.referrer ?? '',
    userAgent: params.userAgent ?? '',
    createdAt: new Date().toISOString(),
  });
}

export async function getAgencyAnalyticsSummary(agencyId: number) {
  await ensureDbReady();
  const rows = await db
    .select({
      eventType: analyticsEvents.eventType,
      total: sql<number>`count(*)`,
    })
    .from(analyticsEvents)
    .where(eq(analyticsEvents.agencyId, agencyId))
    .groupBy(analyticsEvents.eventType);

  const recentEvents = await db
    .select()
    .from(analyticsEvents)
    .where(eq(analyticsEvents.agencyId, agencyId))
    .orderBy(desc(analyticsEvents.id))
    .limit(15);

  const profileViews = Number(rows.find((r) => r.eventType === 'profile_view')?.total ?? 0);
  const outboundClicks = Number(rows.find((r) => r.eventType === 'outbound_click')?.total ?? 0);

  return { profileViews, outboundClicks, recentEvents };
}

export async function getAdminOverviewStats() {
  await ensureDbReady();
  const allAgencies = await getAllAgenciesAdmin();
  const pendingClaims = await db
    .select()
    .from(agencyClaims)
    .orderBy(desc(agencyClaims.id));
  const allMatches = await db
    .select()
    .from(matchRequests)
    .orderBy(desc(matchRequests.id));
  const allAssignments = await db.select().from(leadAssignments);
  const keywords = await db.select().from(sourcingKeywords).orderBy(desc(sourcingKeywords.id));
  const candidates = await db.select().from(sourcingCandidates).orderBy(desc(sourcingCandidates.id));

  const clickStats = await db
    .select({
      agencyId: analyticsEvents.agencyId,
      eventType: analyticsEvents.eventType,
      total: sql<number>`count(*)`,
    })
    .from(analyticsEvents)
    .groupBy(analyticsEvents.agencyId, analyticsEvents.eventType);

  const totalViews = clickStats
    .filter((c) => c.eventType === 'profile_view')
    .reduce((acc, c) => acc + Number(c.total), 0);
  const totalClicks = clickStats
    .filter((c) => c.eventType === 'outbound_click')
    .reduce((acc, c) => acc + Number(c.total), 0);

  const recentEvents = await db
    .select()
    .from(analyticsEvents)
    .orderBy(desc(analyticsEvents.id))
    .limit(20);

  return {
    allAgencies,
    pendingClaims,
    allMatches,
    allAssignments,
    keywords,
    candidates,
    clickStats,
    recentEvents,
    totalViews,
    totalClicks,
  };
}
