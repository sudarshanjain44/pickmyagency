import type { APIRoute } from 'astro';
import { eq } from 'drizzle-orm';
import { db } from '../../../db';
import { agencies } from '../../../db/schema';

function toStringArray(val: unknown): string[] | undefined {
  if (Array.isArray(val)) {
    return val.map((s) => String(s).trim()).filter(Boolean);
  }
  if (typeof val === 'string') {
    return val
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return undefined;
}

function toLineArray(val: unknown): string[] | undefined {
  if (Array.isArray(val)) {
    return val.map((s) => String(s).trim()).filter(Boolean);
  }
  if (typeof val === 'string') {
    return val
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return undefined;
}

function defaultFavicon(website: string): string {
  try {
    const host = new URL(website).hostname.replace(/^www\./, '');
    return host ? `https://www.google.com/s2/favicons?domain=${host}&sz=128` : '';
  } catch {
    return '';
  }
}

export const POST: APIRoute = async ({ request }) => {
  const body = await request.json().catch(() => null);
  const action = typeof body?.action === 'string' ? body.action : 'update';
  const now = new Date().toISOString();

  if (action === 'delete') {
    const id = Number(body?.id);
    if (!id) {
      return new Response(JSON.stringify({ error: 'Agency ID required' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const [existing] = await db.select().from(agencies).where(eq(agencies.id, id)).limit(1);
    if (!existing) {
      return new Response(JSON.stringify({ error: 'Agency not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    await db.delete(agencies).where(eq(agencies.id, id));
    return new Response(JSON.stringify({ ok: true, deletedId: id }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  if (action === 'update') {
    const id = Number(body?.id);
    if (!id) {
      return new Response(JSON.stringify({ error: 'Agency ID required' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const [existing] = await db.select().from(agencies).where(eq(agencies.id, id)).limit(1);
    if (!existing) {
      return new Response(JSON.stringify({ error: 'Agency not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const featuredIn = toStringArray(body?.featuredIn) ?? JSON.parse(existing.featuredInJson || '[]');
    const verticalsArr = toStringArray(body?.verticals);
    const specialtiesArr = toStringArray(body?.specialties);
    const highlightsArr = toLineArray(body?.highlights);

    let reviewsJson = existing.reviewsJson;
    if (Array.isArray(body?.reviews)) {
      reviewsJson = JSON.stringify(body.reviews);
    } else if (typeof body?.reviewsJson === 'string') {
      reviewsJson = body.reviewsJson.trim() || null;
    }

    const foundedYear =
      body?.foundedYear === null || body?.foundedYear === ''
        ? null
        : body?.foundedYear !== undefined && Number.isFinite(Number(body.foundedYear))
        ? Number(body.foundedYear)
        : existing.foundedYear;

    await db
      .update(agencies)
      .set({
        name: typeof body?.name === 'string' && body.name.trim() ? body.name.trim() : existing.name,
        tagline: typeof body?.tagline === 'string' && body.tagline.trim() ? body.tagline.trim() : existing.tagline,
        website: typeof body?.website === 'string' && body.website.trim() ? body.website.trim() : existing.website,
        logoUrl: typeof body?.logoUrl === 'string' ? body.logoUrl.trim() : existing.logoUrl,
        headquarters: typeof body?.headquarters === 'string' && body.headquarters.trim() ? body.headquarters.trim() : existing.headquarters,
        city: typeof body?.city === 'string' ? body.city.trim() : existing.city,
        country: typeof body?.country === 'string' ? body.country.trim() : existing.country,
        region: typeof body?.region === 'string' && body.region.trim() ? body.region.trim() : existing.region,
        teamSize: typeof body?.teamSize === 'string' && body.teamSize.trim() ? body.teamSize.trim() : existing.teamSize,
        foundedYear,
        minBudget: typeof body?.minBudget === 'string' && body.minBudget.trim() ? body.minBudget.trim() : existing.minBudget,
        hourlyBand: typeof body?.hourlyBand === 'string' && body.hourlyBand.trim() ? body.hourlyBand.trim() : existing.hourlyBand,
        verticalsJson: verticalsArr ? JSON.stringify(verticalsArr) : existing.verticalsJson,
        specialtiesJson: specialtiesArr ? JSON.stringify(specialtiesArr) : existing.specialtiesJson,
        summary: typeof body?.summary === 'string' && body.summary.trim() ? body.summary.trim() : existing.summary,
        highlightsJson: highlightsArr ? JSON.stringify(highlightsArr) : existing.highlightsJson,
        reviewsJson,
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
    const verticalsArr =
      toStringArray(body?.verticals) ||
      (typeof body?.vertical === 'string' && body.vertical.trim() ? [body.vertical.trim()] : ['healthcare']);
    const specialtiesArr = toStringArray(body?.specialties) || [];
    const highlightsArr = toLineArray(body?.highlights) || ['Added via PickMyAgency Admin CMS'];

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

    const foundedYear =
      body?.foundedYear !== undefined && body?.foundedYear !== '' && Number.isFinite(Number(body.foundedYear))
        ? Number(body.foundedYear)
        : null;

    const reviewsJson = Array.isArray(body?.reviews) && body.reviews.length > 0
      ? JSON.stringify(body.reviews)
      : null;

    const [res] = await db.insert(agencies).values({
      slug,
      name,
      tagline,
      website,
      logoUrl: typeof body?.logoUrl === 'string' && body.logoUrl.trim() ? body.logoUrl.trim() : defaultFavicon(website),
      headquarters,
      city,
      country,
      region: typeof body?.region === 'string' && body.region.trim() ? body.region.trim() : 'North America',
      teamSize: typeof body?.teamSize === 'string' && body.teamSize.trim() ? body.teamSize.trim() : '10 - 49',
      foundedYear,
      minBudget: typeof body?.minBudget === 'string' && body.minBudget.trim() ? body.minBudget.trim() : '$25,000+',
      hourlyBand: typeof body?.hourlyBand === 'string' && body.hourlyBand.trim() ? body.hourlyBand.trim() : '$50 - $99 / hr',
      verticalsJson: JSON.stringify(verticalsArr),
      specialtiesJson: JSON.stringify(specialtiesArr),
      claimed: Boolean(body?.claimed),
      verified: Boolean(body?.verified),
      featuredInJson: JSON.stringify(toStringArray(body?.featuredIn) || []),
      summary: typeof body?.summary === 'string' && body.summary.trim() ? body.summary.trim() : tagline,
      highlightsJson: JSON.stringify(highlightsArr),
      reviewsJson,
      status: typeof body?.status === 'string' && body.status ? body.status : 'published',
      createdAt: now,
      updatedAt: now,
    });

    return new Response(JSON.stringify({ ok: true, id: Number(res.insertId), slug }), {
      status: 201,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  return new Response(JSON.stringify({ error: 'Unsupported action' }), {
    status: 400,
    headers: { 'Content-Type': 'application/json' },
  });
};
