import type { APIRoute } from 'astro';
import { eq } from 'drizzle-orm';
import { db } from '../../db';
import { agencies, agencyClaims } from '../../db/schema';

export const POST: APIRoute = async ({ request }) => {
  const body = await request.json().catch(() => null);
  const requestType = typeof body?.requestType === 'string' ? body.requestType.trim() : '';
  const verticalSlug = typeof body?.vertical === 'string' ? body.vertical.trim() : '';
  const agencyName = typeof body?.agencyName === 'string' ? body.agencyName.trim() : '';
  const website = typeof body?.website === 'string' ? body.website.trim() : '';
  const contactEmail = typeof body?.email === 'string' ? body.email.trim() : '';
  const minBudget = typeof body?.minBudget === 'string' ? body.minBudget.trim() : '$25k+';
  const details = typeof body?.details === 'string' ? body.details.trim() : '';
  const claimSlug = typeof body?.claimSlug === 'string' ? body.claimSlug.trim() : '';

  if (!requestType || !verticalSlug || !agencyName || !website || !contactEmail || !details) {
    return new Response(JSON.stringify({ error: 'Please complete all required fields.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  let matchedAgencyId: number | null = null;
  if (claimSlug) {
    const [existing] = await db.select().from(agencies).where(eq(agencies.slug, claimSlug)).limit(1);
    if (existing) matchedAgencyId = existing.id;
  }

  const [res] = await db
    .insert(agencyClaims)
    .values({
      agencyId: matchedAgencyId,
      requestType,
      verticalSlug,
      agencyName,
      website,
      contactEmail,
      minBudget,
      details,
      status: 'pending',
      adminNotes: '',
      createdAt: new Date().toISOString(),
    });

  return new Response(
    JSON.stringify({ ok: true, claimId: Number(res.insertId) }),
    { status: 201, headers: { 'Content-Type': 'application/json' } }
  );
};
