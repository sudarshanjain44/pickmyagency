import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { getAllVerticals, getPublishedAgencies } from '../lib/queries';

export const GET: APIRoute = async ({ site }) => {
  const origin = (site ? site.toString() : 'https://pickmyagency.com').replace(/\/$/, '');
  const verticals = (await getAllVerticals()).filter((v) => v.status === 'active');
  const agencies = await getPublishedAgencies();
  const guides = await getCollection('guides');

  const lines: string[] = [
    '# PickMyAgency',
    '',
    `> Independent B2B agency discovery platform indexing ${agencies.length} verified studios across Healthcare/EHR, Vertical AI & Voice Agents, and Growth & Marketing. Filtered by verified public reviews, confirmed headquarters, and technical/compliance proof—zero pay-to-play rankings.`,
    '',
    '## Core Directory Pages',
    `- [Homepage](${origin}/): Browse agencies by service, headquarters location, compliance, and stack.`,
    `- [Full Agency Directory](${origin}/agencies/): Search and filter all ${agencies.length} indexed agencies.`,
    `- [60-Second Match Desk](${origin}/match/): Submit project specs for a 3-agency shortlist.`,
    `- [Vetting & Cost Guides](${origin}/guides/): Independent checklists for hiring technical & marketing agencies.`,
    '',
    '## Active Vertical Hubs',
  ];

  for (const v of verticals) {
    lines.push(`- [${v.name}](${origin}/${v.slug}/): ${v.description}`);
    for (const s of v.specialties) {
      lines.push(`  - [${s.title}](${origin}/${v.slug}/${s.slug}/)`);
    }
  }

  lines.push('', '## Buyer Vetting Guides');
  for (const g of guides) {
    lines.push(`- [${g.data.title}](${origin}/guides/${g.data.slug}/): ${g.data.description}`);
  }

  return new Response(lines.join('\n') + '\n', {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};
