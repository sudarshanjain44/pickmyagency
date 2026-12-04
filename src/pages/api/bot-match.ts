import type { APIRoute } from 'astro';
import { db } from '../../db';
import { leadAssignments, matchRequests } from '../../db/schema';
import { runRuleBasedMatcher } from '../../lib/matcher';

export const POST: APIRoute = async ({ request }) => {
  const body = await request.json().catch(() => null);
  const mode = typeof body?.mode === 'string' ? body.mode : 'match';

  if (mode === 'match') {
    const vertical = typeof body?.vertical === 'string' ? body.vertical.trim() : undefined;
    const country = typeof body?.country === 'string' ? body.country.trim() : undefined;
    const budget = typeof body?.budget === 'string' ? body.budget.trim() : undefined;
    const freeText = typeof body?.freeText === 'string' ? body.freeText.trim() : undefined;
    const capabilities = Array.isArray(body?.capabilities)
      ? body.capabilities.map((c: unknown) => String(c).trim()).filter(Boolean)
      : [];

    const result = runRuleBasedMatcher(
      { vertical, capabilities, country, budget, freeText },
      3
    );

    return new Response(JSON.stringify({ ok: true, ...result }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  if (mode === 'save_lead') {
    const buyerName = typeof body?.buyerName === 'string' ? body.buyerName.trim() : '';
    const buyerEmail = typeof body?.buyerEmail === 'string' ? body.buyerEmail.trim() : '';
    const brief = typeof body?.brief === 'string' ? body.brief.trim() : '';
    const verticalSlug = typeof body?.vertical === 'string' && body.vertical ? body.vertical : 'healthcare';
    const budgetTier = typeof body?.budget === 'string' && body.budget ? body.budget : '$25k-$50k';
    const preferredCountry = typeof body?.country === 'string' ? body.country : 'Any Location';
    const matchedIds = Array.isArray(body?.matchedIds)
      ? body.matchedIds.map((n: unknown) => Number(n)).filter((n: number) => n > 0)
      : [];

    if (!buyerName || !buyerEmail) {
      return new Response(JSON.stringify({ error: 'Name and work email are required.' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const now = new Date().toISOString();
    const res = db
      .insert(matchRequests)
      .values({
        verticalSlug,
        preferredAgencySlug: null,
        budgetTier,
        buyerName,
        buyerEmail,
        brief: brief || 'Submitted via Match Agent Bot.',
        specsJson: JSON.stringify({
          source: 'match_bot',
          preferredCountry,
          capabilities: Array.isArray(body?.capabilities) ? body.capabilities : [],
        }),
        status: matchedIds.length > 0 ? 'matched' : 'new',
        createdAt: now,
      })
      .run();

    const matchId = Number(res.lastInsertRowid);
    for (const agencyId of matchedIds.slice(0, 3)) {
      db.insert(leadAssignments)
        .values({
          matchRequestId: matchId,
          agencyId,
          status: 'sent',
          notes: 'Auto-matched by rule-based Match Bot.',
          createdAt: now,
        })
        .run();
    }

    return new Response(JSON.stringify({ ok: true, matchId }), {
      status: 201,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  return new Response(JSON.stringify({ error: 'Invalid mode' }), {
    status: 400,
    headers: { 'Content-Type': 'application/json' },
  });
};
