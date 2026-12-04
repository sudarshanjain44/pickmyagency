import crypto from 'node:crypto';
import type { AstroCookies } from 'astro';
import { eq, gt, and } from 'drizzle-orm';
import { db } from '../db';
import { sessions, users } from '../db/schema';

export const SESSION_COOKIE_NAME = 'fma_session';
const SESSION_TTL_DAYS = 7;

export function createSession(userId: number): string {
  const token = crypto.randomBytes(32).toString('hex');
  const now = new Date();
  const expiresAt = new Date(now.getTime() + SESSION_TTL_DAYS * 24 * 60 * 60 * 1000).toISOString();

  db.insert(sessions)
    .values({
      id: token,
      userId,
      expiresAt,
      createdAt: now.toISOString(),
    })
    .run();

  return token;
}

export function getUserFromSessionToken(token: string | undefined) {
  if (!token) return null;
  const nowIso = new Date().toISOString();

  const row = db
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
    .get();

  if (!row) return null;

  return {
    id: row.userId,
    email: row.email,
    name: row.name,
    role: row.role as 'admin' | 'agency',
    agencyId: row.agencyId,
  };
}

export function deleteSession(token: string | undefined) {
  if (!token) return;
  db.delete(sessions).where(eq(sessions.id, token)).run();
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
