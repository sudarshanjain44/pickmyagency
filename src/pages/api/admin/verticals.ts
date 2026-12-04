import type { APIRoute } from 'astro';
import { eq } from 'drizzle-orm';
import { db } from '../../../db';
import { verticals } from '../../../db/schema';

export const POST: APIRoute = async ({ request }) => {
  const body = await request.json().catch(() => null);
  const id = Number(body?.id);
  const status = typeof body?.status === 'string' ? body.status : '';

  if (!id || !['active', 'coming-soon'].includes(status)) {
    return new Response(JSON.stringify({ error: 'Invalid vertical id or status' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  db.update(verticals)
    .set({
      status,
      updatedAt: new Date().toISOString(),
    })
    .where(eq(verticals.id, id))
    .run();

  return new Response(JSON.stringify({ ok: true, status }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
};
