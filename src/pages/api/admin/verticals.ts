import type { APIRoute } from 'astro';
import { eq } from 'drizzle-orm';
import { db } from '../../../db';
import { verticals } from '../../../db/schema';

export const POST: APIRoute = async ({ request }) => {
  const body = await request.json().catch(() => null);
  const id = Number(body?.id);
  const status = typeof body?.status === 'string' ? body.status : '';
  const imageUrl = typeof body?.imageUrl === 'string' ? body.imageUrl.trim() : undefined;

  if (!id || (status && !['active', 'coming-soon'].includes(status)) || (!status && imageUrl === undefined)) {
    return new Response(JSON.stringify({ error: 'Invalid vertical payload' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const updates: { status?: string; imageUrl?: string; updatedAt: string } = {
    updatedAt: new Date().toISOString(),
  };
  if (status) updates.status = status;
  if (imageUrl !== undefined) updates.imageUrl = imageUrl;

  await db.update(verticals)
    .set(updates)
    .where(eq(verticals.id, id));

  return new Response(JSON.stringify({ ok: true, status: status || undefined, imageUrl }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
};
