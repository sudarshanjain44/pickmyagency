import { defineMiddleware } from 'astro:middleware';
import { ensureDbReady } from './db';
import { getUserFromSessionToken, SESSION_COOKIE_NAME } from './lib/auth';

const PRIVATE_PREFIXES = ['/admin', '/dashboard', '/login', '/register', '/api/', '/go/'];

function isPrivatePath(pathname: string): boolean {
  return PRIVATE_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(prefix));
}

function htmlToMarkdown(html: string): string {
  const titleMatch = html.match(/<title>([^<]*)<\/title>/i);
  const descMatch = html.match(/<meta\s+name=["']description["']\s+content=["']([^"']*)["']/i);
  const mainMatch = html.match(/<main[^>]*>([\s\S]*?)<\/main>/i);
  const bodyHtml = mainMatch ? mainMatch[1] : html;

  let md = bodyHtml
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<svg[\s\S]*?<\/svg>/gi, '')
    .replace(/<h1[^>]*>([\s\S]*?)<\/h1>/gi, '\n# $1\n\n')
    .replace(/<h2[^>]*>([\s\S]*?)<\/h2>/gi, '\n## $1\n\n')
    .replace(/<h3[^>]*>([\s\S]*?)<\/h3>/gi, '\n### $1\n\n')
    .replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, '- $1\n')
    .replace(/<a[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi, '[$2]($1)')
    .replace(/<\/(p|div|section|article|tr)>/gi, '\n\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  const header: string[] = [];
  if (titleMatch?.[1]) header.push(`# ${titleMatch[1].trim()}`);
  if (descMatch?.[1]) header.push(`> ${descMatch[1].trim()}`);
  return (header.length ? header.join('\n\n') + '\n\n' : '') + md + '\n';
}

export const onRequest = defineMiddleware(async (context, next) => {
  await ensureDbReady();
  const token = context.cookies.get(SESSION_COOKIE_NAME)?.value;
  const user = await getUserFromSessionToken(token);
  context.locals.user = user;

  const pathname = context.url.pathname;
  const privateRoute = isPrivatePath(pathname);

  if (pathname.startsWith('/admin') || pathname.startsWith('/api/admin')) {
    if (!user) {
      if (pathname.startsWith('/api/')) {
        return new Response(JSON.stringify({ error: 'Authentication required' }), {
          status: 401,
          headers: {
            'Content-Type': 'application/json',
            'X-Robots-Tag': 'noindex, nofollow',
          },
        });
      }
      return context.redirect(`/login?next=${encodeURIComponent(pathname)}`);
    }
    if (user.role !== 'admin') {
      if (pathname.startsWith('/api/')) {
        return new Response(JSON.stringify({ error: 'Admin access required' }), {
          status: 403,
          headers: {
            'Content-Type': 'application/json',
            'X-Robots-Tag': 'noindex, nofollow',
          },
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
          headers: {
            'Content-Type': 'application/json',
            'X-Robots-Tag': 'noindex, nofollow',
          },
        });
      }
      return context.redirect(`/login?next=${encodeURIComponent(pathname)}`);
    }
  }

  let response = await next();
  if (privateRoute) {
    const headers = new Headers(response.headers);
    headers.set('X-Robots-Tag', 'noindex, nofollow');
    response = new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
  }

  const ct = response.headers.get('content-type') || '';
  if (ct.includes('text/html')) {
    const origin = (context.site ? context.site.toString() : 'https://pickmyagency.com').replace(/\/$/, '');
    const headers = new Headers(response.headers);
    headers.append('Link', `<${origin}/llms.txt>; rel="alternate"; type="text/plain"`);

    const accept = context.request.headers.get('accept') || '';
    if (!privateRoute && accept.includes('text/markdown')) {
      const html = await response.text();
      const markdown = htmlToMarkdown(html);
      headers.set('Content-Type', 'text/markdown; charset=utf-8');
      headers.set('Vary', 'Accept');
      headers.delete('Content-Length');
      return new Response(markdown, { status: response.status, headers });
    }

    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
  }
  return response;
});
