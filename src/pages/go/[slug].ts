import type { APIRoute } from 'astro';
import { getAgencyBySlug, logAnalyticsEvent } from '../../lib/queries';

export const GET: APIRoute = async ({ params, request, url }) => {
  const slug = params.slug;
  if (!slug) {
    return new Response('Missing agency slug', { status: 400 });
  }

  const agency = await getAgencyBySlug(slug);
  if (!agency || agency.status !== 'published') {
    return new Response('Agency not found', { status: 404 });
  }

  const from = url.searchParams.get('from') || '/';
  const referrer = request.headers.get('referer') || '';
  const userAgent = request.headers.get('user-agent') || '';

  await logAnalyticsEvent({
    agencyId: agency.id,
    eventType: 'outbound_click',
    sourcePath: from,
    referrer,
    userAgent: userAgent.slice(0, 200),
  });

  return new Response(null, {
    status: 302,
    headers: { Location: agency.website },
  });
};
