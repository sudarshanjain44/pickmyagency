import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { getAllVerticals, getPublishedAgencies } from '../lib/queries';

export const GET: APIRoute = async ({ site }) => {
  const origin = (site ? site.toString() : 'https://findmyagency.example').replace(/\/$/, '');
  const verticals = (await getAllVerticals()).filter((v) => v.status === 'active');
  const agencies = await getPublishedAgencies();
  const guides = await getCollection('guides');

  const urls: string[] = [
    `${origin}/`,
    `${origin}/agencies/`,
    `${origin}/guides/`,
    `${origin}/match/`,
    `${origin}/submit/`,
  ];

  for (const v of verticals) {
    urls.push(`${origin}/${v.slug}/`);
    for (const s of v.specialties) {
      urls.push(`${origin}/${v.slug}/${s.slug}/`);
    }
  }

  for (const a of agencies) {
    urls.push(`${origin}/agencies/${a.slug}/`);
  }

  for (const g of guides) {
    urls.push(`${origin}/guides/${g.data.slug}/`);
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${u}</loc></url>`).join('\n')}
</urlset>`;

  return new Response(xml, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
    },
  });
};
