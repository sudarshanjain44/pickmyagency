import type { APIRoute } from 'astro';
import { db } from '../../db';
import { matchRequests } from '../../db/schema';

export const POST: APIRoute = async ({ request }) => {
  const body = await request.json().catch(() => null);
  const verticalSlug = typeof body?.vertical === 'string' ? body.vertical.trim() : '';
  const budgetTier = typeof body?.budget === 'string' ? body.budget.trim() : '';
  const buyerName = typeof body?.name === 'string' ? body.name.trim() : '';
  const buyerEmail = typeof body?.email === 'string' ? body.email.trim() : '';
  const brief = typeof body?.brief === 'string' ? body.brief.trim() : '';
  const preferredAgencySlug =
    typeof body?.preferredAgencySlug === 'string' && body.preferredAgencySlug.trim()
      ? body.preferredAgencySlug.trim()
      : null;

  if (!verticalSlug || !budgetTier || !buyerName || !buyerEmail || !brief) {
    return new Response(JSON.stringify({ error: 'Please complete all required fields.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const specs = {
    preferredCountry: typeof body?.preferredCountry === 'string' ? body.preferredCountry.trim() : undefined,
    ehr: typeof body?.ehr === 'string' ? body.ehr.trim() : undefined,
    baa: typeof body?.baa === 'string' ? body.baa.trim() : undefined,
    aiUseCase: typeof body?.aiUseCase === 'string' ? body.aiUseCase.trim() : undefined,
    aiCompliance: typeof body?.aiCompliance === 'string' ? body.aiCompliance.trim() : undefined,
  };

  const res = db
    .insert(matchRequests)
    .values({
      verticalSlug,
      preferredAgencySlug,
      budgetTier,
      buyerName,
      buyerEmail,
      brief,
      specsJson: JSON.stringify(specs),
      status: 'new',
      createdAt: new Date().toISOString(),
    })
    .run();

  return new Response(
    JSON.stringify({ ok: true, matchId: Number(res.lastInsertRowid) }),
    { status: 201, headers: { 'Content-Type': 'application/json' } }
  );
};
