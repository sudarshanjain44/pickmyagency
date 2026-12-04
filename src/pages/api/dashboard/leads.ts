import type { APIRoute } from 'astro';
import { and, eq } from 'drizzle-orm';
import { db } from '../../../db';
import { leadAssignments } from '../../../db/schema';

export const POST: APIRoute = async ({ request, locals }) => {
  const user = locals.user;
  if (!user || !user.agencyId) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 403 });
  }

  const body = await request.json().catch(() => null);
  const assignmentId = Number(body?.assignmentId);
  const status = typeof body?.status === 'string' ? body.status : '';

  if (!assignmentId || !['sent', 'viewed', 'accepted', 'declined'].includes(status)) {
    return new Response(JSON.stringify({ error: 'Invalid lead assignment update' }), {
      status: 400,
    });
  }

  db.update(leadAssignments)
    .set({ status })
    .where(
      and(
        eq(leadAssignments.id, assignmentId),
        eq(leadAssignments.agencyId, user.agencyId)
      )
    )
    .run();

  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
};
