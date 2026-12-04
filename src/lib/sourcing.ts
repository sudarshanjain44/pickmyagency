export interface SerpResultItem {
  title: string;
  link: string;
  snippet: string;
  position: number;
}

export interface InspectedWebsite {
  domain: string;
  url: string;
  name: string;
  tagline: string;
  logoUrl: string;
  headquarters: string;
  city: string;
  country: string;
  signals: string[];
  contactEmail: string;
}

const AGGREGATOR_DOMAINS = new Set([
  'clutch.co',
  'g2.com',
  'goodfirms.co',
  'designrush.com',
  'sortlist.com',
  'upcity.com',
  'bark.com',
  'upwork.com',
  'fiverr.com',
  'linkedin.com',
  'youtube.com',
  'reddit.com',
  'wikipedia.org',
  'medium.com',
  'github.com',
  'slideshare.net',
  'x.com',
  'twitter.com',
  'facebook.com',
  'instagram.com',
]);

const SIGNAL_PATTERNS: Array<{ label: string; regex: RegExp }> = [
  { label: 'HIPAA', regex: /\bhipaa\b/i },
  { label: 'BAA', regex: /\b(baa|business associate agreement)\b/i },
  { label: 'Epic', regex: /\bepic\b|\bapp orchard\b/i },
  { label: 'athenahealth', regex: /\bathenahealth\b|\bathenaone\b/i },
  { label: 'Oracle Cerner', regex: /\bcerner\b|\boracle health\b/i },
  { label: 'FHIR R4', regex: /\bfhir\b|\bsmart on fhir\b/i },
  { label: 'HL7', regex: /\bhl7\b/i },
  { label: 'DICOM', regex: /\bdicom\b/i },
  { label: 'HITRUST', regex: /\bhitrust\b/i },
  { label: 'SOC 2', regex: /\bsoc\s?2\b/i },
  { label: 'FDA SaMD', regex: /\bfda\b|\bsamd\b/i },
  { label: 'ABDM', regex: /\babdm\b|\babha\b|\bayushman bharat\b|\bnha\b/i },
  { label: 'DPDP', regex: /\bdpdp\b/i },
  { label: 'Telehealth', regex: /\btelehealth\b|\btelemedicine\b/i },
  { label: 'RPM', regex: /\bremote patient monitoring\b|\brpm\b/i },
  { label: 'Vapi', regex: /\bvapi\b/i },
  { label: 'Retell AI', regex: /\bretell\b/i },
  { label: 'Bolna', regex: /\bbolna\b/i },
  { label: 'Sarvam', regex: /\bsarvam\b/i },
  { label: 'LiveKit', regex: /\blivekit\b/i },
  { label: 'ElevenLabs', regex: /\belevenlabs\b/i },
  { label: 'WhatsApp API', regex: /\bwhatsapp\b|\bwaba\b/i },
  { label: 'Zoho', regex: /\bzoho\b/i },
  { label: 'Razorpay', regex: /\brazorpay\b|\bupi\b/i },
  { label: 'Tally', regex: /\btally\b/i },
  { label: 'n8n', regex: /\bn8n\b/i },
  { label: 'Make', regex: /\bmake\.com\b|\bintegromat\b/i },
  { label: 'Clay', regex: /\bclay\b/i },
  { label: 'LangGraph', regex: /\blanggraph\b|\blangchain\b/i },
  { label: 'Voice AI', regex: /\bvoice ai\b|\bconversational ai\b/i },
  { label: 'Custom Python', regex: /\bpython\b/i },
  { label: 'SEO', regex: /\bseo\b|\bsearch engine optimization\b|\blocal seo\b/i },
  { label: 'Google Ads', regex: /\bgoogle ads\b|\bppc\b|\bsem\b/i },
  { label: 'Meta Ads', regex: /\bmeta ads\b|\bfacebook ads\b|\binstagram ads\b/i },
  { label: 'Performance Marketing', regex: /\bperformance marketing\b|\broas\b|\bcro\b/i },
  { label: 'Social Media', regex: /\bsocial media marketing\b|\bsmm\b|\bsmo\b/i },
  { label: 'Content Marketing', regex: /\bcontent marketing\b|\blink building\b/i },
  { label: 'MarTech', regex: /\bmartech\b|\bhubspot\b|\bmarketing automation\b/i },
];

export function getConfiguredSerpProvider(): 'Serper' | 'SerpAPI' | 'Google CSE' | null {
  if (process.env.SERPER_API_KEY) return 'Serper';
  if (process.env.SERPAPI_KEY) return 'SerpAPI';
  if (process.env.GOOGLE_CSE_KEY && process.env.GOOGLE_CSE_CX) return 'Google CSE';
  return null;
}

export function extractRootDomain(rawUrl: string): string | null {
  try {
    const parsed = new URL(rawUrl);
    return parsed.hostname.replace(/^www\./, '').toLowerCase();
  } catch {
    return null;
  }
}

export function isAggregatorDomain(domain: string): boolean {
  if (AGGREGATOR_DOMAINS.has(domain)) return true;
  for (const agg of AGGREGATOR_DOMAINS) {
    if (domain.endsWith(`.${agg}`)) return true;
  }
  return false;
}

/**
 * Fetches Google search results via sanctioned Search APIs (Serper, SerpAPI, or Google Custom Search).
 */
export async function searchGoogleSerp(keyword: string): Promise<SerpResultItem[]> {
  if (process.env.SERPER_API_KEY) {
    const res = await fetch('https://google.serper.dev/search', {
      method: 'POST',
      headers: {
        'X-API-KEY': process.env.SERPER_API_KEY,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ q: keyword, num: 10 }),
    });
    if (!res.ok) throw new Error(`Serper API failed (${res.status})`);
    const data = await res.json();
    const organic = Array.isArray(data?.organic) ? data.organic : [];
    return organic.map((item: any, idx: number) => ({
      title: String(item.title || ''),
      link: String(item.link || ''),
      snippet: String(item.snippet || ''),
      position: Number(item.position || idx + 1),
    }));
  }

  if (process.env.SERPAPI_KEY) {
    const params = new URLSearchParams({
      engine: 'google',
      q: keyword,
      api_key: process.env.SERPAPI_KEY,
      num: '10',
    });
    const res = await fetch(`https://serpapi.com/search.json?${params.toString()}`);
    if (!res.ok) throw new Error(`SerpAPI failed (${res.status})`);
    const data = await res.json();
    const organic = Array.isArray(data?.organic_results) ? data.organic_results : [];
    return organic.map((item: any, idx: number) => ({
      title: String(item.title || ''),
      link: String(item.link || ''),
      snippet: String(item.snippet || ''),
      position: Number(item.position || idx + 1),
    }));
  }

  if (process.env.GOOGLE_CSE_KEY && process.env.GOOGLE_CSE_CX) {
    const params = new URLSearchParams({
      key: process.env.GOOGLE_CSE_KEY,
      cx: process.env.GOOGLE_CSE_CX,
      q: keyword,
      num: '10',
    });
    const res = await fetch(`https://www.googleapis.com/customsearch/v1?${params.toString()}`);
    if (!res.ok) throw new Error(`Google CSE API failed (${res.status})`);
    const data = await res.json();
    const items = Array.isArray(data?.items) ? data.items : [];
    return items.map((item: any, idx: number) => ({
      title: String(item.title || ''),
      link: String(item.link || ''),
      snippet: String(item.snippet || ''),
      position: idx + 1,
    }));
  }

  throw new Error(
    'No Search API key configured. Set SERPER_API_KEY, SERPAPI_KEY, or GOOGLE_CSE_KEY + GOOGLE_CSE_CX in .env, or use the direct URL crawler.'
  );
}

function decodeHtmlEntities(str: string): string {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

function cleanTitleToAgencyName(rawTitle: string, domain: string): string {
  const firstSegment = rawTitle.split(/\s+[|\-–—:]\s+/)[0]?.trim() || '';
  if (firstSegment && firstSegment.length >= 2 && firstSegment.length <= 48) {
    return firstSegment;
  }
  const stem = domain.split('.')[0] || domain;
  return stem.charAt(0).toUpperCase() + stem.slice(1);
}

/**
 * Fetches a candidate agency homepage and extracts metadata, contact email, and compliance/stack signals.
 */
export async function inspectAgencyWebsite(
  rawUrl: string,
  fallbackTitle = '',
  fallbackSnippet = ''
): Promise<InspectedWebsite | null> {
  const normalizedUrl = rawUrl.startsWith('http') ? rawUrl : `https://${rawUrl}`;
  const domain = extractRootDomain(normalizedUrl);
  if (!domain || isAggregatorDomain(domain)) return null;

  const rootUrl = `https://${domain}`;
  let html = '';

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 9000);
    const res = await fetch(normalizedUrl, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'FindMyAgencyBot/1.0 (+https://findmyagency.example)',
        Accept: 'text/html,application/xhtml+xml',
      },
    });
    clearTimeout(timer);
    if (res.ok) {
      html = await res.text();
    }
  } catch {
    // Keep fallback SERP title/snippet if site blocks bot fetches or times out
  }

  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const ogSiteMatch = html.match(
    /<meta[^>]+property=["']og:site_name["'][^>]+content=["']([^"']+)["']/i
  );
  const metaDescMatch =
    html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i) ||
    html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+name=["']description["']/i) ||
    html.match(/<meta[^>]+property=["']og:description["'][^>]+content=["']([^"']+)["']/i);

  const rawTitle = decodeHtmlEntities(titleMatch?.[1] || fallbackTitle || domain);
  const name = decodeHtmlEntities(ogSiteMatch?.[1] || '') || cleanTitleToAgencyName(rawTitle, domain);
  const tagline =
    decodeHtmlEntities(metaDescMatch?.[1] || fallbackSnippet || rawTitle).slice(0, 220) ||
    `${name} specialist agency`;

  const plainText = html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ');
  const corpus = `${rawTitle} ${tagline} ${fallbackSnippet} ${plainText}`;

  const signals = SIGNAL_PATTERNS.filter((p) => p.regex.test(corpus)).map((p) => p.label);

  const mailtoMatch = html.match(/mailto:([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/i);
  const contactEmail = mailtoMatch?.[1] || '';

  const logoUrl = extractLogoUrl(html, rootUrl);
  let loc = extractLocation(html, domain);

  // If homepage didn't expose an address, check /contact or /contact-us
  if (!loc.country) {
    for (const subPath of ['/contact', '/contact-us', '/about']) {
      try {
        const ctrl = new AbortController();
        const t = setTimeout(() => ctrl.abort(), 5000);
        const subRes = await fetch(`${rootUrl}${subPath}`, {
          signal: ctrl.signal,
          headers: { 'User-Agent': 'FindMyAgencyBot/1.0 (+https://findmyagency.example)' },
        });
        clearTimeout(t);
        if (subRes.ok) {
          const subHtml = await subRes.text();
          loc = extractLocation(subHtml, domain);
          if (loc.country) break;
        }
      } catch {
        // ignore sub-page timeout
      }
    }
  }

  return {
    domain,
    url: rootUrl,
    name,
    tagline,
    logoUrl,
    headquarters: loc.headquarters,
    city: loc.city,
    country: loc.country,
    signals,
    contactEmail,
  };
}

const KNOWN_CITIES: Array<{ city: string; country: string; regex: RegExp }> = [
  { city: 'Bengaluru', country: 'India', regex: /\b(bengaluru|bangalore)\b/i },
  { city: 'Mumbai', country: 'India', regex: /\bmumbai\b/i },
  { city: 'Pune', country: 'India', regex: /\bpune\b/i },
  { city: 'Hyderabad', country: 'India', regex: /\bhyderabad\b/i },
  { city: 'Jaipur', country: 'India', regex: /\bjaipur\b/i },
  { city: 'Ahmedabad', country: 'India', regex: /\bahmedabad\b/i },
  { city: 'Surat', country: 'India', regex: /\bsurat\b/i },
  { city: 'Indore', country: 'India', regex: /\bindore\b/i },
  { city: 'Noida', country: 'India', regex: /\bnoida\b/i },
  { city: 'Gurugram', country: 'India', regex: /\b(gurugram|gurgaon)\b/i },
  { city: 'Chennai', country: 'India', regex: /\bchennai\b/i },
  { city: 'New Delhi', country: 'India', regex: /\b(new delhi|delhi)\b/i },
  { city: 'New York, NY', country: 'United States', regex: /\b(new york|brooklyn|manhattan)\b/i },
  { city: 'Los Angeles, CA', country: 'United States', regex: /\blos angeles\b/i },
  { city: 'San Francisco, CA', country: 'United States', regex: /\bsan francisco\b/i },
  { city: 'Austin, TX', country: 'United States', regex: /\baustin,?\s*tx\b/i },
  { city: 'Redmond, WA', country: 'United States', regex: /\bredmond,?\s*wa\b/i },
  { city: 'Seattle, WA', country: 'United States', regex: /\bseattle\b/i },
  { city: 'Boston, MA', country: 'United States', regex: /\b(boston|newton,?\s*ma|cambridge,?\s*ma)\b/i },
  { city: 'Chicago, IL', country: 'United States', regex: /\bchicago\b/i },
  { city: 'Ashburn, VA', country: 'United States', regex: /\bashburn,?\s*va\b/i },
  { city: 'Irvine, CA', country: 'United States', regex: /\birvine,?\s*ca\b/i },
  { city: 'Sunnyvale, CA', country: 'United States', regex: /\bsunnyvale,?\s*ca\b/i },
  { city: 'Denver, CO', country: 'United States', regex: /\bdenver,?\s*co\b/i },
  { city: 'London', country: 'United Kingdom', regex: /\blondon\b/i },
  { city: 'Toronto', country: 'Canada', regex: /\btoronto\b/i },
  { city: 'Warsaw', country: 'Poland', regex: /\bwarsaw\b/i },
  { city: 'Berlin', country: 'Germany', regex: /\bberlin\b/i },
  { city: 'Dubai', country: 'United Arab Emirates', regex: /\bdubai\b/i },
];

export function extractLocation(
  html: string,
  domain: string
): { headquarters: string; city: string; country: string } {
  // 1. Check JSON-LD PostalAddress
  const ldBlocks = html.matchAll(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi);
  for (const m of ldBlocks) {
    try {
      const text = m[1];
      const locality = text.match(/"addressLocality"\s*:\s*"([^"]+)"/i)?.[1]?.trim() || '';
      const region = text.match(/"addressRegion"\s*:\s*"([^"]+)"/i)?.[1]?.trim() || '';
      const countryRaw = text.match(/"addressCountry"\s*:\s*"([^"]+)"/i)?.[1]?.trim() || '';
      if (locality || countryRaw) {
        const country = normalizeCountry(countryRaw) || inferCountryFromRegion(region) || (domain.endsWith('.in') ? 'India' : '');
        const city = [locality, region].filter(Boolean).join(', ');
        const headquarters = [city, country].filter(Boolean).join(', ') || 'See website';
        return { headquarters, city, country };
      }
    } catch {}
  }

  // 2. Scan footer / visible text for known cities
  const plain = html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ');

  for (const entry of KNOWN_CITIES) {
    if (entry.regex.test(plain)) {
      return {
        headquarters: `${entry.city}, ${entry.country}`,
        city: entry.city,
        country: entry.country,
      };
    }
  }

  if (domain.endsWith('.in') || /\+91[\s-]?\d{4,5}/.test(plain)) {
    return { headquarters: 'India', city: '', country: 'India' };
  }
  if (/\+1[\s(-]?\d{3}/.test(plain) || /\bUnited States\b|\bUSA\b/i.test(plain)) {
    return { headquarters: 'United States', city: '', country: 'United States' };
  }
  return { headquarters: '', city: '', country: '' };
}

function normalizeCountry(raw: string): string {
  const s = raw.trim().toUpperCase();
  if (!s) return '';
  if (s === 'US' || s === 'USA' || s === 'UNITED STATES' || s === 'UNITED STATES OF AMERICA') return 'United States';
  if (s === 'IN' || s === 'IND' || s === 'INDIA') return 'India';
  if (s === 'UK' || s === 'GB' || s === 'UNITED KINGDOM') return 'United Kingdom';
  if (s === 'CA' || s === 'CANADA') return 'Canada';
  if (s === 'PL' || s === 'POLAND') return 'Poland';
  if (s === 'DE' || s === 'GERMANY') return 'Germany';
  if (s === 'NL' || s === 'NETHERLANDS') return 'Netherlands';
  if (s === 'HK' || s === 'HONG KONG') return 'Hong Kong';
  if (s === 'AU' || s === 'AUSTRALIA') return 'Australia';
  if (s === 'AE' || s === 'UAE' || s === 'UNITED ARAB EMIRATES') return 'United Arab Emirates';
  return raw.trim();
}

function inferCountryFromRegion(region: string): string {
  if (/^[A-Z]{2}$/.test(region.trim())) return 'United States';
  return '';
}

export function extractLogoUrl(html: string, baseUrl: string): string {
  if (!html) return '';
  const candidates: string[] = [];
  const brandStem = (() => {
    try {
      return new URL(baseUrl).hostname.replace(/^www\./, '').split('.')[0].toLowerCase();
    } catch {
      return '';
    }
  })();

  // 1. Apple touch icon (always the site's own square brand mark)
  const appleIcons = [
    ...html.matchAll(/<link[^>]+rel=["']apple-touch-icon(?:-precomposed)?["'][^>]+href=["']([^"']+)["']/gi),
    ...html.matchAll(/<link[^>]+href=["']([^"']+)["'][^>]+rel=["']apple-touch-icon(?:-precomposed)?["']/gi),
  ];
  for (const m of appleIcons) {
    if (m[1]) candidates.push(m[1]);
  }

  // 2. SVG or PNG <link rel="icon">
  const siteIcons = [
    ...html.matchAll(/<link[^>]+rel=["'](?:shortcut )?icon["'][^>]+href=["']([^"']+)["']/gi),
    ...html.matchAll(/<link[^>]+href=["']([^"']+)["'][^>]+rel=["'](?:shortcut )?icon["']/gi),
  ];
  for (const m of siteIcons) {
    if (m[1] && !/\.ico(?:\?|$)/i.test(m[1])) {
      candidates.push(m[1]);
    }
  }

  // 3. Header brand <img> (only inside <header> or matching domain stem, and never white-only SVGs)
  const headerSlice = html.match(/<header[\s\S]*?<\/header>/i)?.[0] || html.slice(0, 12000);
  for (const m of headerSlice.matchAll(/<img\b[^>]*>/gi)) {
    const tag = m[0];
    if (!/\blogo\b/i.test(tag)) continue;
    const src = tag.match(/\b(?:src|data-src)=["']([^"']+)["']/i)?.[1];
    if (!src || src.startsWith('data:') || /white/i.test(src)) continue;
    const alt = tag.match(/\balt=["']([^"']+)["']/i)?.[1] || '';
    if (brandStem && (src.toLowerCase().includes(brandStem) || alt.toLowerCase().includes(brandStem))) {
      candidates.push(src);
      break;
    }
  }

  // 4. Fallback .ico icon if nothing else
  for (const m of siteIcons) {
    if (m[1]) candidates.push(m[1]);
  }

  for (const raw of candidates) {
    try {
      const resolved = new URL(decodeHtmlEntities(raw), baseUrl).toString();
      if (resolved.startsWith('http')) return resolved;
    } catch {
      // skip invalid url
    }
  }
  return '';
}
