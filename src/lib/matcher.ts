import { getLocationFlag } from './location';
import { getPublishedAgencies, type HydratedAgency } from './queries';

export interface MatchQuery {
  vertical?: string;
  capabilities?: string[];
  country?: string;
  city?: string;
  budget?: string;
  freeText?: string;
}

export interface ScoredAgencyMatch {
  id: number;
  slug: string;
  name: string;
  tagline: string;
  logoUrl: string;
  website: string;
  headquarters: string;
  country: string;
  flag: string;
  minBudget: string;
  verified: boolean;
  score: number;
  matchPercent: number;
  reasons: string[];
}

const BUDGET_RANK: Record<string, number> = {
  'Not disclosed': 0,
  '$1k+': 1,
  '$5k+': 1,
  '$10k+': 1,
  '$10k-$25k': 1,
  '$25k+': 2,
  '$25k-$50k': 2,
  '$50k+': 3,
  '$50k-$150k': 3,
  '$100k+': 4,
  '$150k+': 4,
};

const KEYWORD_RULES: Array<{ token: string; label: string; regex: RegExp; verticalHint?: string }> = [
  { token: 'epic', label: 'Epic EHR', regex: /\bepic\b|\bapp orchard\b/i, verticalHint: 'healthcare' },
  { token: 'athenahealth', label: 'athenahealth', regex: /\bathena\w*\b/i, verticalHint: 'healthcare' },
  { token: 'oracle cerner', label: 'Oracle Cerner', regex: /\bcerner\b|\boracle health\b/i, verticalHint: 'healthcare' },
  { token: 'fhir', label: 'FHIR R4', regex: /\bfhir\b|\bsmart on fhir\b/i, verticalHint: 'healthcare' },
  { token: 'hl7', label: 'HL7', regex: /\bhl7\b/i, verticalHint: 'healthcare' },
  { token: 'hipaa', label: 'HIPAA', regex: /\bhipaa\b/i, verticalHint: 'healthcare' },
  { token: 'baa', label: 'Signed BAA', regex: /\bbaa\b|\bbusiness associate\b/i, verticalHint: 'healthcare' },
  { token: 'abdm', label: 'ABDM / ABHA', regex: /\babdm\b|\babha\b|\bnha\b/i, verticalHint: 'healthcare' },
  { token: 'telehealth', label: 'Telehealth / RPM', regex: /\btelehealth\b|\btelemedicine\b|\brpm\b/i, verticalHint: 'healthcare' },
  { token: 'fda', label: 'FDA SaMD', regex: /\bfda\b|\bsamd\b/i, verticalHint: 'healthcare' },
  { token: 'healthcare', label: 'Healthcare IT', regex: /\bhealthcare\b|\bhealth tech\b|\bhealthtech\b|\behr\b|\bemr\b/i, verticalHint: 'healthcare' },
  { token: 'vapi', label: 'Vapi', regex: /\bvapi\b/i, verticalHint: 'ai-agents' },
  { token: 'retell', label: 'Retell AI', regex: /\bretell\b/i, verticalHint: 'ai-agents' },
  { token: 'voice ai', label: 'Voice AI', regex: /\bvoice\b|\bcalling\b|\bphone agent\b|\bbolna\b|\bsarvam\b/i, verticalHint: 'ai-agents' },
  { token: 'bolna', label: 'Bolna / Indic Voice', regex: /\bbolna\b|\bsarvam\b|\bhindi\b|\bvernacular\b/i, verticalHint: 'ai-agents' },
  { token: 'whatsapp', label: 'WhatsApp API', regex: /\bwhatsapp\b|\bwaba\b/i, verticalHint: 'ai-agents' },
  { token: 'n8n', label: 'n8n Automation', regex: /\bn8n\b|\bworkflow\b|\bautomation\b/i, verticalHint: 'ai-agents' },
  { token: 'zoho', label: 'Zoho / Tally', regex: /\bzoho\b|\btally\b|\brazorpay\b/i, verticalHint: 'ai-agents' },
  { token: 'clay', label: 'Clay / GTM', regex: /\bclay\b|\bgtm\b|\boutbound\b/i, verticalHint: 'ai-agents' },
  { token: 'langgraph', label: 'LangGraph / RAG', regex: /\blanggraph\b|\blangchain\b|\brag\b/i, verticalHint: 'ai-agents' },
  { token: 'ai', label: 'AI Engineering', regex: /\bai agents?\b|\bchatbot\b|\bllm\b/i, verticalHint: 'ai-agents' },
  { token: 'seo', label: 'SEO & Organic', regex: /\bseo\b|\blocal seo\b|\btechnical seo\b|\bsearch engine optimization\b|\bgeo\b|\baeo\b/i, verticalHint: 'marketing' },
  { token: 'ppc', label: 'Performance / PPC', regex: /\bppc\b|\bsem\b|\bgoogle ads\b|\bmeta ads\b|\bfacebook ads\b|\bpaid ads\b|\bperformance marketing\b|\broas\b/i, verticalHint: 'marketing' },
  { token: 'social media', label: 'Social & Brand', regex: /\bsocial media\b|\bsmm\b|\bsmo\b|\bbranding\b|\badvertising\b/i, verticalHint: 'marketing' },
  { token: 'content marketing', label: 'Content & Links', regex: /\bcontent marketing\b|\blink building\b|\bdigital pr\b|\bcopywriting\b/i, verticalHint: 'marketing' },
  { token: 'martech', label: 'MarTech & CRM', regex: /\bmartech\b|\bcrm\b|\babm\b|\bhubspot\b|\bmarketing automation\b/i, verticalHint: 'marketing' },
  { token: 'marketing', label: 'Digital Marketing', regex: /\bmarketing\b|\bgrowth marketing\b|\bdigital strategy\b/i, verticalHint: 'marketing' },
];

const UNSUPPORTED_CATEGORY_RULES: Array<{ label: string; regex: RegExp; waveNote: string }> = [
  {
    label: 'E-commerce / Shopify / NetSuite',
    regex: /\b(shopify|magento|woocommerce|bigcommerce|ecommerce|e-commerce|netsuite)\b/i,
    waveNote: 'E-commerce ERP & Migration agencies are scheduled for our Wave 2 rollout and are not live yet.',
  },
  {
    label: 'General Web / Design / WordPress',
    regex: /\b(wordpress|webflow|framer|ui\/ux|graphic design|web design)\b/i,
    waveNote: 'We do not index standalone web design or WordPress agencies yet. Try Healthcare/EHR, AI Automation, or Growth Marketing.',
  },
];

const LOCATION_RULES: Array<{ country: string; city?: string; regex: RegExp }> = [
  { country: 'India', city: 'Pune', regex: /\bpune\b/i },
  { country: 'India', city: 'Bengaluru', regex: /\b(bengaluru|bangalore)\b/i },
  { country: 'India', city: 'Mumbai', regex: /\bmumbai\b/i },
  { country: 'India', city: 'Surat', regex: /\bsurat\b/i },
  { country: 'India', city: 'Ahmedabad', regex: /\bahmedabad\b/i },
  { country: 'India', city: 'Noida', regex: /\bnoida\b/i },
  { country: 'India', city: 'Jaipur', regex: /\bjaipur\b/i },
  { country: 'India', city: 'Hyderabad', regex: /\bhyderabad\b/i },
  { country: 'India', city: 'Indore', regex: /\bindore\b/i },
  { country: 'India', regex: /\bindia\b/i },
  { country: 'United States', city: 'New York', regex: /\bnew york\b|\bnyc\b/i },
  { country: 'United States', regex: /\bunited states\b|\busa\b|\bus-only\b|\bus onshore\b|\bin the us\b|\bcalifornia\b|\bredmond\b|\bboston\b/i },
  { country: 'United Kingdom', city: 'London', regex: /\blondon\b/i },
  { country: 'United Kingdom', regex: /\bunited kingdom\b|\buk\b|\beurope\b/i },
  { country: 'United Arab Emirates', city: 'Dubai', regex: /\bdubai\b/i },
  { country: 'United Arab Emirates', regex: /\buae\b/i },
];

const STOP_WORDS = new Set([
  'agency',
  'agencies',
  'studio',
  'studios',
  'company',
  'companies',
  'firm',
  'firms',
  'partner',
  'partners',
  'developer',
  'developers',
  'service',
  'services',
  'best',
  'top',
  'good',
  'need',
  'want',
  'looking',
  'find',
  'hire',
  'get',
  'for',
  'and',
  'the',
  'with',
  'near',
  'from',
  'under',
  'over',
  'budget',
  'india',
  'usa',
  'united',
  'states',
  'pune',
  'mumbai',
  'bengaluru',
  'bangalore',
  'surat',
  'ahmedabad',
  'noida',
  'jaipur',
  'hyderabad',
  'indore',
  'london',
  'dubai',
  'new',
  'york',
]);

export function parseFreeTextToQuery(text: string): MatchQuery {
  const capabilities: string[] = [];
  let inferredVertical = '';

  for (const rule of KEYWORD_RULES) {
    if (rule.regex.test(text)) {
      capabilities.push(rule.token);
      if (!inferredVertical && rule.verticalHint) {
        inferredVertical = rule.verticalHint;
      }
    }
  }

  let country = '';
  let city = '';
  for (const loc of LOCATION_RULES) {
    if (loc.regex.test(text)) {
      country = loc.country;
      if (loc.city) city = loc.city;
      break;
    }
  }

  let budget = '';
  if (/\b(10k|15k|20k|under 25k)\b/i.test(text)) budget = '$10k-$25k';
  else if (/\b(25k|30k|40k|under 50k)\b/i.test(text)) budget = '$25k-$50k';
  else if (/\b(50k|75k|100k|120k)\b/i.test(text)) budget = '$50k-$150k';
  else if (/\b(150k|200k|enterprise)\b/i.test(text)) budget = '$150k+';

  return {
    vertical: inferredVertical || undefined,
    capabilities,
    country: country || undefined,
    city: city || undefined,
    budget: budget || undefined,
    freeText: text,
  };
}

function buildAgencyCorpus(agency: HydratedAgency): string {
  return JSON.stringify({
    name: agency.name,
    tagline: agency.tagline,
    summary: agency.summary,
    headquarters: agency.headquarters,
    city: agency.city,
    country: agency.country,
    specialties: agency.specialties,
    highlights: agency.highlights,
    healthcare: agency.healthcare,
    aiAgents: agency.aiAgents,
    marketing: agency.marketing,
  }).toLowerCase();
}

export async function runRuleBasedMatcher(input: MatchQuery, limit = 3): Promise<{
  matches: ScoredAgencyMatch[];
  interpreted: MatchQuery;
  noMatchReason?: string;
}> {
  const freeText = (input.freeText || '').trim();
  const freeParsed = freeText ? parseFreeTextToQuery(freeText) : {};
  const vertical = input.vertical && input.vertical !== 'all' ? input.vertical : freeParsed.vertical;
  const capabilities = Array.from(
    new Set([...(input.capabilities || []), ...(freeParsed.capabilities || [])])
  );
  const country =
    input.country && input.country !== 'Any Location' ? input.country : freeParsed.country;
  const city = input.city || freeParsed.city;
  const budget = input.budget || freeParsed.budget;

  // Guard 1: Check if user explicitly asked for an unsupported category (e.g. "marketing agencies in pune")
    if (freeText && capabilities.length === 0 && !vertical) {
    for (const unsupported of UNSUPPORTED_CATEGORY_RULES) {
      if (unsupported.regex.test(freeText)) {
        return {
          matches: [],
          interpreted: { vertical, capabilities, country, city, budget, freeText },
          noMatchReason: `${unsupported.waveNote} Try Healthcare/ABDM, AI Automation, or Growth Marketing.`,
        };
      }
    }
  }

  const intentTokens = freeText
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 3 && !STOP_WORDS.has(w));

  const all = await getPublishedAgencies();
  const pool = vertical ? all.filter((a) => a.verticals.includes(vertical)) : all;

  // Guard 2: If freeText specified a service keyword not in KEYWORD_RULES, require agencies to actually match it
  const filteredPool =
    capabilities.length === 0 && !vertical && intentTokens.length > 0
      ? pool.filter((ag) => {
          const corpus = buildAgencyCorpus(ag);
          return intentTokens.every((tok) => corpus.includes(tok));
        })
      : pool;

  if (filteredPool.length === 0) {
    return {
      matches: [],
      interpreted: { vertical, capabilities, country, city, budget, freeText },
      noMatchReason:
        'No studios in our current Healthcare/EHR, AI/Automation, or Marketing hubs matched that specific request. Try picking one of our active tracks or submit a custom brief.',
    };
  }

  const scored: ScoredAgencyMatch[] = filteredPool.map((agency) => {
    let score = 15;
    const reasons: string[] = [];
    const corpus = buildAgencyCorpus(agency);

    // 1. Vertical match
    if (vertical && agency.verticals.includes(vertical)) {
      score += 22;
      reasons.push(
        vertical === 'healthcare'
          ? 'Healthcare & EHR Hub'
          : vertical === 'marketing'
          ? 'Marketing & Growth Hub'
          : 'AI & Automation Hub'
      );
    }

    // 2. Capability & stack rules
    let capHits = 0;
    const matchedLabels: string[] = [];
    for (const cap of capabilities) {
      const rule = KEYWORD_RULES.find((r) => r.token === cap);
      const hit = rule ? rule.regex.test(corpus) : corpus.includes(cap.toLowerCase());
      if (hit) {
        capHits += 1;
        matchedLabels.push(rule ? rule.label : cap);
      }
    }

    if (capHits > 0) {
      score += Math.min(capHits * 18, 40);
      reasons.push(`Matches ${matchedLabels.slice(0, 3).join(', ')}`);
    } else if (capabilities.length > 0) {
      score -= 15;
    }

    // 3. Location / City & Country preference rule
    if (city && (agency.city.toLowerCase().includes(city.toLowerCase()) || agency.headquarters.toLowerCase().includes(city.toLowerCase()))) {
      score += 26;
      reasons.push(`HQ in ${agency.headquarters}`);
    } else if (country) {
      if (country === 'United Kingdom / Europe') {
        if (['United Kingdom', 'Netherlands', 'Germany', 'Poland'].includes(agency.country)) {
          score += 20;
          reasons.push(`HQ in ${agency.country}`);
        } else {
          score -= 10;
        }
      } else if (agency.country.toLowerCase() === country.toLowerCase()) {
        score += 20;
        reasons.push(`HQ in ${agency.headquarters || agency.country}`);
      } else if (country === 'United States' && agency.region.includes('North America')) {
        score += 8;
        reasons.push('North America delivery overlap');
      } else {
        score -= 10;
      }
    } else if (agency.headquarters) {
      reasons.push(`HQ: ${agency.headquarters}`);
    }

    // 4. Budget compatibility rule
    if (budget) {
      const buyerRank = BUDGET_RANK[budget] ?? 2;
      const agencyRank = BUDGET_RANK[agency.minBudget] ?? 0;
      if (agencyRank === 0) {
        score += 4;
      } else if (agencyRank <= buyerRank) {
        score += 12;
        reasons.push(`Fits ${budget} (${agency.minBudget} min)`);
      } else {
        score -= 12;
      }
    }

    // 5. Verification & Public Review bonus
    const topReview = agency.marketing?.publicReviews?.[0];
    if (topReview) {
      if ((topReview.rating ?? 0) >= 4.8) score += 10;
      else if ((topReview.rating ?? 0) >= 4.2) score += 6;
      else score += 2;
      reasons.push(
        topReview.rating !== undefined
          ? `★ ${topReview.rating.toFixed(1)}/5 ${topReview.source}${topReview.reviewCount ? ` (${topReview.reviewCount})` : ''}`
          : `${topReview.source} Listed`
      );
    }
    if (agency.verified) {
      score += 8;
      reasons.push('Verified profile');
    }
    if (agency.featuredIn.length > 0) {
      score += 4;
    }

    const boundedScore = Math.max(10, Math.min(score, 100));
    const matchPercent = Math.min(99, Math.max(55, Math.round(50 + boundedScore * 0.49)));

    return {
      id: agency.id,
      slug: agency.slug,
      name: agency.name,
      tagline: agency.tagline,
      logoUrl: agency.logoUrl,
      website: agency.website,
      headquarters: agency.headquarters,
      country: agency.country,
      flag: getLocationFlag(agency.country || agency.headquarters, agency.region),
      minBudget: agency.minBudget,
      verified: agency.verified,
      score: boundedScore,
      matchPercent,
      reasons: reasons.slice(0, 3),
    };
  });

  scored.sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));

  return {
    matches: scored.slice(0, limit),
    interpreted: { vertical, capabilities, country, city, budget, freeText },
  };
}
