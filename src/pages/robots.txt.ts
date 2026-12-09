import type { APIRoute } from 'astro';

export const GET: APIRoute = async ({ site }) => {
  const origin = (site ? site.toString() : 'https://pickmyagency.com').replace(/\/$/, '');

  const body = `# PickMyAgency robots.txt
# Content Signals: allow search & AI answer citation; disallow model training
Content-Signal: search=yes, ai-input=yes, ai-train=no

User-agent: *
Allow: /
Disallow: /admin
Disallow: /dashboard
Disallow: /api/
Disallow: /go/
Disallow: /login
Disallow: /register

User-agent: OAI-SearchBot
User-agent: ChatGPT-User
User-agent: GPTBot
User-agent: Claude-SearchBot
User-agent: ClaudeBot
User-agent: PerplexityBot
User-agent: Google-Extended
Allow: /
Disallow: /admin
Disallow: /dashboard
Disallow: /api/
Disallow: /go/
Disallow: /login
Disallow: /register

Sitemap: ${origin}/sitemap.xml
`;

  return new Response(body, {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};
