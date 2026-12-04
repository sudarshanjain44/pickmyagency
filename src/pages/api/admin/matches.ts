import type { APIRoute } from 'astro';
import { and, eq } from 'drizzle-orm';
import { db } from '../../../db';
import { leadAssignments, matchRequests } from '../../../db/schema';

export const POST: APIRoute = async ({ request }) => {
  const body = await request.json().catch(() => null);
  const matchRequestId = Number(body?.matchRequestId);
  const action = typeof body?.action === 'string' ? body.action : '';

  if (!matchRequestId) {
    return new Response(JSON.stringify({ error: 'matchRequestId required' }), { status: 400 });
  }

  const now = new Date().toISOString();

  if (action === 'assign') {
    const agencyId = Number(body?.agencyId);
    const notes = typeof body?.notes === 'string' ? body.notes.trim() : '';
    if (!agencyId) {
      return new Response(JSON.stringify({ error: 'agencyId required' }), { status: 400 });
    }

    const existing = db
      .select()
      .from(leadAssignments)
      .where(
        and(
          eq(leadAssignments.matchRequestId, matchRequestId),
          eq(leadAssignments.agencyId, agencyId)
        )
      )
      .get();

    if (!existing) {
      db.insert(leadAssignments)
        .values({
          matchRequestId,
          agencyId,
          status: 'sent',
          notes,
          createdAt: now,
        })
        .run();
    }

    db.update(matchRequests)
      .set({ status: 'matched' })
      .where(eq(matchRequests.id, matchRequestId))
      .run();

    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  if (action === 'status') {
    const status = typeof body?.status === 'string' ? body.status : '';
    if (!['new', 'matched', 'closed'].includes(status)) {
      return new Response(JSON.stringify({ error: 'Invalid status' }), { status: 400 });
    }
    db.update(matchRequests).set({ status }).where(eq(matchRequests.id, matchRequestId)).run();
    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  return new Response(JSON.stringify({ error: 'Unsupported action' }), { status: 400 });
};
