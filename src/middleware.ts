import { defineMiddleware } from 'astro:middleware';
import { ensureDbReady } from './db';
import { getUserFromSessionToken, SESSION_COOKIE_NAME } from './lib/auth';

export const onRequest = defineMiddleware(async (context, next) => {
  await ensureDbReady();
  const token = context.cookies.get(SESSION_COOKIE_NAME)?.value;
  const user = await getUserFromSessionToken(token);
  context.locals.user = user;

  const pathname = context.url.pathname;

  if (pathname.startsWith('/admin') || pathname.startsWith('/api/admin')) {
    if (!user) {
      if (pathname.startsWith('/api/')) {
        return new Response(JSON.stringify({ error: 'Authentication required' }), {
          status: 401,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      return context.redirect(`/login?next=${encodeURIComponent(pathname)}`);
    }
    if (user.role !== 'admin') {
      if (pathname.startsWith('/api/')) {
        return new Response(JSON.stringify({ error: 'Admin access required' }), {
          status: 403,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      return context.redirect('/dashboard');
    }
  }

  if (pathname.startsWith('/dashboard') || pathname.startsWith('/api/dashboard')) {
    if (!user) {
      if (pathname.startsWith('/api/')) {
        return new Response(JSON.stringify({ error: 'Authentication required' }), {
          status: 401,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      return context.redirect(`/login?next=${encodeURIComponent(pathname)}`);
    }
  }

  const response = await next();
  const ct = response.headers.get('content-type') || '';
  if (ct.includes('text/html')) {
    const origin = (context.site ? context.site.toString() : 'https://pickmyagency.com').replace(/\/$/, '');
    response.headers.append('Link', `<${origin}/llms.txt>; rel="alternate"; type="text/plain"`);
  }
  return response;
});
