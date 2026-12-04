import { defineMiddleware } from 'astro:middleware';
import { ensureDbReady } from './db';

export const onRequest = defineMiddleware(async (context, next) => {
  await ensureDbReady();

  const response = await next();
  const ct = response.headers.get('content-type') || '';
  if (ct.includes('text/html')) {
    const origin = (context.site ? context.site.toString() : 'https://pickmyagency.com').replace(/\/$/, '');
    response.headers.append('Link', `<${origin}/llms.txt>; rel="alternate"; type="text/plain"`);
  }
  return response;
});
