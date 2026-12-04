import type { APIRoute } from 'astro';
import { clearSessionCookie, deleteSession, SESSION_COOKIE_NAME } from '../../../lib/auth';

export const POST: APIRoute = async ({ cookies }) => {
  const token = cookies.get(SESSION_COOKIE_NAME)?.value;
  deleteSession(token);
  clearSessionCookie(cookies);

  return new Response(JSON.stringify({ ok: true, redirectTo: '/' }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
};
