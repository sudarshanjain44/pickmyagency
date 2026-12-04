import type { APIRoute } from 'astro';
import { eq } from 'drizzle-orm';
import { db } from '../../../db';
import { agencies, users } from '../../../db/schema';
import { createSession, setSessionCookie } from '../../../lib/auth';
import { hashPassword } from '../../../lib/password';

export const POST: APIRoute = async ({ request, cookies }) => {
  const body = await request.json().catch(() => null);
  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body?.password === 'string' ? body.password : '';
  const name = typeof body?.name === 'string' ? body.name.trim() : '';
  const agencyName = typeof body?.agencyName === 'string' ? body.agencyName.trim() : '';
  const website = typeof body?.website === 'string' ? body.website.trim() : '';
  const vertical = typeof body?.vertical === 'string' ? body.vertical.trim() : 'healthcare';

  if (!email || !password || password.length < 8 || !name || !agencyName || !website) {
    return new Response(
      JSON.stringify({ error: 'All fields are required and password must be at least 8 characters.' }),
      { status: 400, headers: { 'Content-Type': 'application/json' } }
    );
  }

  const [existing] = await db.select().from(users).where(eq(users.email, email)).limit(1);
  if (existing) {
    return new Response(JSON.stringify({ error: 'An account with this email already exists.' }), {
      status: 409,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const slugBase = agencyName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const slug = `${slugBase}-${Date.now().toString(36).slice(-4)}`;
  const now = new Date().toISOString();

  // Create pending agency record tied to this account so they can immediately manage their draft
  const [agencyRes] = await db
    .insert(agencies)
    .values({
      slug,
      name: agencyName,
      tagline: `${agencyName} — specialist agency profile (pending admin review).`,
      website,
      logoUrl: '',
      headquarters: 'United States',
      region: 'North America + Global',
      teamSize: '10–50',
      minBudget: '$25k+',
      hourlyBand: '$100–$149/hr',
      verticalsJson: JSON.stringify([vertical]),
      specialtiesJson: JSON.stringify([]),
      claimed: true,
      verified: false,
      featuredInJson: JSON.stringify([]),
      summary: `${agencyName} registered via self-serve onboarding and is pending moderation review.`,
      highlightsJson: JSON.stringify(['Profile submitted directly by agency team']),
      status: 'pending',
      createdAt: now,
      updatedAt: now,
    });

  const agencyId = Number(agencyRes.insertId);

  const [userRes] = await db
    .insert(users)
    .values({
      email,
      passwordHash: hashPassword(password),
      name,
      role: 'agency',
      agencyId,
      createdAt: now,
    });

  const token = await createSession(Number(userRes.insertId));
  setSessionCookie(cookies, token);

  return new Response(JSON.stringify({ ok: true, redirectTo: '/dashboard' }), {
    status: 201,
    headers: { 'Content-Type': 'application/json' },
  });
};
