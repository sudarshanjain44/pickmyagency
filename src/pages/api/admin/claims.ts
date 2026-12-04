import type { APIRoute } from 'astro';
import { eq } from 'drizzle-orm';
import { db } from '../../../db';
import { agencies, agencyClaims } from '../../../db/schema';

export const POST: APIRoute = async ({ request }) => {
  const body = await request.json().catch(() => null);
  const claimId = Number(body?.claimId);
  const action = typeof body?.action === 'string' ? body.action : '';
  const adminNotes = typeof body?.adminNotes === 'string' ? body.adminNotes.trim() : '';

  if (!claimId || !['approve', 'reject'].includes(action)) {
    return new Response(JSON.stringify({ error: 'Invalid claimId or action' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const [claim] = await db.select().from(agencyClaims).where(eq(agencyClaims.id, claimId)).limit(1);
  if (!claim) {
    return new Response(JSON.stringify({ error: 'Claim not found' }), {
      status: 404,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const now = new Date().toISOString();
  const nextStatus = action === 'approve' ? 'approved' : 'rejected';

  await db.update(agencyClaims)
    .set({
      status: nextStatus,
      adminNotes,
      reviewedAt: now,
    })
    .where(eq(agencyClaims.id, claimId));

  if (action === 'approve') {
    if (claim.agencyId) {
      const [existing] = await db.select().from(agencies).where(eq(agencies.id, claim.agencyId)).limit(1);
      if (existing) {
        const currentFeatured = JSON.parse(existing.featuredInJson || '[]') as string[];
        if (claim.requestType === 'sponsor' && !currentFeatured.includes(claim.verticalSlug)) {
          currentFeatured.push(claim.verticalSlug);
        }
        await db.update(agencies)
          .set({
            claimed: true,
            verified: true,
            status: 'published',
            featuredInJson: JSON.stringify(currentFeatured),
            updatedAt: now,
          })
          .where(eq(agencies.id, existing.id));
      }
    } else if (claim.requestType === 'new' || claim.requestType === 'sponsor') {
      const baseSlug = claim.agencyName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
      const slug = `${baseSlug}-${claim.id}`;
      const featured = claim.requestType === 'sponsor' ? [claim.verticalSlug] : [];

      const [created] = await db
        .insert(agencies)
        .values({
          slug,
          name: claim.agencyName,
          tagline: `${claim.agencyName} — specialist ${claim.verticalSlug} agency.`,
          website: claim.website,
          logoUrl: '',
          headquarters: 'United States',
          region: 'North America + Global',
          teamSize: '10–50',
          minBudget: claim.minBudget || '$25k+',
          hourlyBand: '$100–$149/hr',
          verticalsJson: JSON.stringify([claim.verticalSlug]),
          specialtiesJson: JSON.stringify([]),
          claimed: true,
          verified: true,
          featuredInJson: JSON.stringify(featured),
          summary: claim.details,
          highlightsJson: JSON.stringify(['Approved and verified via FindMyAgency admin review']),
          status: 'published',
          createdAt: now,
          updatedAt: now,
        });

      await db.update(agencyClaims)
        .set({ agencyId: Number(created.insertId) })
        .where(eq(agencyClaims.id, claimId));
    }
  }

  return new Response(JSON.stringify({ ok: true, status: nextStatus }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
};
