import type { APIRoute } from 'astro';
import { eq } from 'drizzle-orm';
import { db } from '../../../db';
import { agencies } from '../../../db/schema';

export const POST: APIRoute = async ({ request, locals }) => {
  const user = locals.user;
  if (!user || !user.agencyId) {
    return new Response(JSON.stringify({ error: 'No agency linked to this account.' }), {
      status: 403,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const [existing] = await db.select().from(agencies).where(eq(agencies.id, user.agencyId)).limit(1);
  if (!existing) {
    return new Response(JSON.stringify({ error: 'Agency record not found.' }), { status: 404 });
  }

  const body = await request.json().catch(() => null);
  const tagline = typeof body?.tagline === 'string' ? body.tagline.trim() : existing.tagline;
  const summary = typeof body?.summary === 'string' ? body.summary.trim() : existing.summary;
  const website = typeof body?.website === 'string' ? body.website.trim() : existing.website;
  const logoUrl = typeof body?.logoUrl === 'string' ? body.logoUrl.trim() : existing.logoUrl;
  const headquarters =
    typeof body?.headquarters === 'string' ? body.headquarters.trim() : existing.headquarters;
  const city = typeof body?.city === 'string' ? body.city.trim() : existing.city;
  const country = typeof body?.country === 'string' ? body.country.trim() : existing.country;
  const region = typeof body?.region === 'string' ? body.region.trim() : existing.region;
  const teamSize = typeof body?.teamSize === 'string' ? body.teamSize.trim() : existing.teamSize;
  const minBudget = typeof body?.minBudget === 'string' ? body.minBudget.trim() : existing.minBudget;
  const hourlyBand =
    typeof body?.hourlyBand === 'string' ? body.hourlyBand.trim() : existing.hourlyBand;

  const highlights =
    typeof body?.highlightsText === 'string'
      ? body.highlightsText
          .split('\n')
          .map((line: string) => line.trim())
          .filter(Boolean)
      : JSON.parse(existing.highlightsJson || '[]');

  let healthcareJson = existing.healthcareJson;
  if (body?.healthcare && typeof body.healthcare === 'object') {
    const hc = body.healthcare;
    healthcareJson = JSON.stringify({
      signsBAA: ['Yes', 'Case-by-case', 'Unverified'].includes(hc.signsBAA) ? hc.signsBAA : 'Case-by-case',
      ehrs: String(hc.ehrsText || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      standards: String(hc.standardsText || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      compliance: String(hc.complianceText || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      useCases: String(hc.useCasesText || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    });
  }

  let aiAgentsJson = existing.aiAgentsJson;
  if (body?.aiAgents && typeof body.aiAgents === 'object') {
    const ai = body.aiAgents;
    aiAgentsJson = JSON.stringify({
      agentTypes: String(ai.agentTypesText || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      stack: String(ai.stackText || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      industries: String(ai.industriesText || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      hipaaReady: Boolean(ai.hipaaReady),
    });
  }

  await db.update(agencies)
    .set({
      tagline,
      summary,
      website,
      logoUrl,
      headquarters: headquarters || [city, country].filter(Boolean).join(', ') || existing.headquarters,
      city,
      country,
      region,
      teamSize,
      minBudget,
      hourlyBand,
      highlightsJson: JSON.stringify(highlights),
      healthcareJson,
      aiAgentsJson,
      updatedAt: new Date().toISOString(),
    })
    .where(eq(agencies.id, existing.id));

  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
};
