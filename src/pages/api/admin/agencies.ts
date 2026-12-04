import type { APIRoute } from 'astro';
import { eq } from 'drizzle-orm';
import { db } from '../../../db';
import { agencies } from '../../../db/schema';

export const POST: APIRoute = async ({ request }) => {
  const body = await request.json().catch(() => null);
  const action = typeof body?.action === 'string' ? body.action : 'update';
  const now = new Date().toISOString();

  if (action === 'update') {
    const id = Number(body?.id);
    if (!id) {
      return new Response(JSON.stringify({ error: 'Agency ID required' }), { status: 400 });
    }

    const [existing] = await db.select().from(agencies).where(eq(agencies.id, id)).limit(1);
    if (!existing) {
      return new Response(JSON.stringify({ error: 'Agency not found' }), { status: 404 });
    }

    const featuredIn = Array.isArray(body?.featuredIn)
      ? body.featuredIn.map((s: unknown) => String(s).trim()).filter(Boolean)
      : JSON.parse(existing.featuredInJson || '[]');

    await db.update(agencies)
      .set({
        verified: typeof body?.verified === 'boolean' ? body.verified : existing.verified,
        claimed: typeof body?.claimed === 'boolean' ? body.claimed : existing.claimed,
        status: typeof body?.status === 'string' ? body.status : existing.status,
        featuredInJson: JSON.stringify(featuredIn),
        updatedAt: now,
      })
      .where(eq(agencies.id, id));

    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  if (action === 'create') {
    const name = typeof body?.name === 'string' ? body.name.trim() : '';
    const website = typeof body?.website === 'string' ? body.website.trim() : '';
    const tagline = typeof body?.tagline === 'string' ? body.tagline.trim() : '';
    const vertical = typeof body?.vertical === 'string' ? body.vertical.trim() : 'healthcare';
    const minBudget = typeof body?.minBudget === 'string' ? body.minBudget.trim() : '$25k+';
    const region = typeof body?.region === 'string' ? body.region.trim() : 'US-Onshore';

    if (!name || !website || !tagline) {
      return new Response(JSON.stringify({ error: 'Name, website, and tagline are required.' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const slugBase = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const slug = `${slugBase}-${Date.now().toString(36).slice(-3)}`;

    const country = typeof body?.country === 'string' ? body.country.trim() : '';
    const city = typeof body?.city === 'string' ? body.city.trim() : '';
    const headquarters =
      typeof body?.headquarters === 'string' && body.headquarters.trim()
        ? body.headquarters.trim()
        : [city, country].filter(Boolean).join(', ') || 'United States';

    const [res] = await db
      .insert(agencies)
      .values({
        slug,
        name,
        tagline,
        website,
        logoUrl: '',
        headquarters,
        city,
        country,
        region,
        teamSize: '15–50',
        minBudget,
        hourlyBand: '$100–$149/hr',
        verticalsJson: JSON.stringify([vertical]),
        specialtiesJson: JSON.stringify([]),
        claimed: false,
        verified: Boolean(body?.verified),
        featuredInJson: JSON.stringify([]),
        summary: tagline,
        highlightsJson: JSON.stringify(['Added via PickMyAgency Admin CMS']),
        status: 'published',
        createdAt: now,
        updatedAt: now,
      });

    return new Response(JSON.stringify({ ok: true, id: Number(res.insertId), slug }), {
      status: 201,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  return new Response(JSON.stringify({ error: 'Unsupported action' }), { status: 400 });
};
