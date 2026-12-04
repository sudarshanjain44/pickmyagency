import crypto from 'node:crypto';
import type { AstroCookies } from 'astro';
import { eq, gt, and } from 'drizzle-orm';
import { db, ensureDbReady } from '../db';
import { sessions, users } from '../db/schema';

export const SESSION_COOKIE_NAME = 'fma_session';
const SESSION_TTL_DAYS = 7;

export async function createSession(userId: number): Promise<string> {
  await ensureDbReady();
  const token = crypto.randomBytes(32).toString('hex');
  const now = new Date();
  const expiresAt = new Date(now.getTime() + SESSION_TTL_DAYS * 24 * 60 * 60 * 1000).toISOString();

  await db.insert(sessions).values({
    id: token,
    userId,
    expiresAt,
    createdAt: now.toISOString(),
  });

  return token;
}

export async function getUserFromSessionToken(token: string | undefined) {
  if (!token) return null;
  await ensureDbReady();
  const nowIso = new Date().toISOString();

  const [row] = await db
    .select({
      sessionId: sessions.id,
      expiresAt: sessions.expiresAt,
      userId: users.id,
      email: users.email,
      name: users.name,
      role: users.role,
      agencyId: users.agencyId,
    })
    .from(sessions)
    .innerJoin(users, eq(sessions.userId, users.id))
    .where(and(eq(sessions.id, token), gt(sessions.expiresAt, nowIso)))
    .limit(1);

  if (!row) return null;

  return {
    id: row.userId,
    email: row.email,
    name: row.name,
    role: row.role as 'admin' | 'agency',
    agencyId: row.agencyId,
  };
}

export async function deleteSession(token: string | undefined) {
  if (!token) return;
  await ensureDbReady();
  await db.delete(sessions).where(eq(sessions.id, token));
}

export function setSessionCookie(cookies: AstroCookies, token: string) {
  cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_TTL_DAYS * 24 * 60 * 60,
    secure: process.env.NODE_ENV === 'production',
  });
}

export function clearSessionCookie(cookies: AstroCookies) {
  cookies.delete(SESSION_COOKIE_NAME, { path: '/' });
}
