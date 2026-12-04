import fs from 'node:fs';
import path from 'node:path';
import Database from 'better-sqlite3';

const dbPath = path.resolve(process.cwd(), 'data/findmyagency.db');
const db = new Database(dbPath);
db.pragma('journal_mode = WAL');

// Ensure marketing_json column exists
const cols = db.prepare('PRAGMA table_info(agencies)').all();
if (!cols.some((c) => c.name === 'marketing_json')) {
  db.exec('ALTER TABLE agencies ADD COLUMN marketing_json TEXT');
}

const now = new Date().toISOString();

// Sync marketing vertical from JSON
const mktRaw = JSON.parse(
  fs.readFileSync(path.resolve(process.cwd(), 'src/content/verticals/marketing.json'), 'utf-8')
);
db.prepare(`
  INSERT INTO verticals (
    slug, name, short_name, wave, status, headline, description,
    seo_title, seo_description, typical_budget_range, differentiator_note,
    specialties_json, faqs_json, created_at, updated_at
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  ON CONFLICT(slug) DO UPDATE SET
    name = excluded.name,
    short_name = excluded.short_name,
    wave = excluded.wave,
    status = excluded.status,
    headline = excluded.headline,
    description = excluded.description,
    seo_title = excluded.seo_title,
    seo_description = excluded.seo_description,
    typical_budget_range = excluded.typical_budget_range,
    differentiator_note = excluded.differentiator_note,
    specialties_json = excluded.specialties_json,
    faqs_json = excluded.faqs_json,
    updated_at = excluded.updated_at
`).run(
  mktRaw.slug,
  mktRaw.name,
  mktRaw.shortName,
  mktRaw.wave,
  mktRaw.status,
  mktRaw.headline,
  mktRaw.description,
  mktRaw.seoTitle,
  mktRaw.seoDescription,
  mktRaw.typicalBudgetRange,
  mktRaw.differentiatorNote,
  JSON.stringify(mktRaw.specialties ?? []),
  JSON.stringify(mktRaw.faqs ?? []),
  now,
  now
);

const puneMarketingAgencies = [
  {
    slug: 'i-knowledge-factory-ikf',
    name: 'I Knowledge Factory (IKF)',
    tagline: 'Established Pune digital branding, SEO, performance ads, and web studio founded in 2000.',
    website: 'https://www.ikf.co.in/',
    logoUrl: 'https://www.ikf.co.in/favicon.ico?favicon.8d1a5ad4.ico',
    headquarters: 'Pune, Maharashtra, India',
    city: 'Pune',
    country: 'India',
    region: 'India + Global',
    teamSize: 'Undisclosed',
    minBudget: 'Not disclosed',
    hourlyBand: 'Not disclosed',
    specialties: [
      'marketing-agencies-pune',
      'seo-and-organic-growth',
      'performance-marketing-ppc',
      'social-and-brand-marketing',
    ],
    summary:
      'Founded in 2000 and headquartered in Pune with a Mumbai office, IKF delivers technical SEO, Google Ads / PPC, social media management, branding, and custom website development.',
    highlights: [
      '4.9 / 5 across 15 verified client reviews on Clutch',
      '5.0 / 5 rating across GoodFirms SEO & digital marketing categories',
      '25+ years operating out of Pune across B2B, manufacturing, healthcare, and D2C',
    ],
    marketing: {
      channels: ['SEO', 'Performance Ads', 'Social Media', 'Branding'],
      tools: ['Google Ads', 'Technical SEO', 'Analytics'],
      industries: ['B2B', 'Healthcare', 'Manufacturing', 'D2C'],
      publicReviews: [
        {
          source: 'Clutch',
          rating: 4.9,
          reviewCount: 15,
          note: 'Clients highlight structural SEO improvements, web engineering, and responsive project management.',
        },
        {
          source: 'GoodFirms',
          rating: 5.0,
          note: 'Rated across SEO, web design, and digital marketing directories.',
        },
      ],
    },
  },
  {
    slug: 'cannibals-media',
    name: 'Cannibals Media',
    tagline: 'Kharadi, Pune content marketing, authority link building, SEO, and growth agency.',
    website: 'https://cannibals.digital/',
    logoUrl: 'https://cannibals.digital/wp-content/uploads/2019/06/cropped-site-logo-e1559570028197-192x192.png',
    headquarters: 'Pune, Maharashtra, India',
    city: 'Pune',
    country: 'India',
    region: 'India + Global',
    teamSize: 'Undisclosed',
    minBudget: '$1k+',
    hourlyBand: '$25 - $49 / hr',
    specialties: [
      'marketing-agencies-pune',
      'content-and-link-building',
      'seo-and-organic-growth',
      'performance-marketing-ppc',
    ],
    summary:
      'Headquartered in Kharadi, Pune, Cannibals Media focuses on white-hat SEO link building, long-form content marketing, search visibility, and Google Ads growth campaigns.',
    highlights: [
      '5.0 / 5 verified client score on Clutch ($25–$49/hr rate band)',
      '4.8 / 5 average score on GoodFirms for inbound marketing & schedule adherence',
      'Specializes in editorial SEO link acquisition and B2B content pipelines',
    ],
    marketing: {
      channels: ['Content Marketing', 'SEO', 'Link Building', 'Performance Ads'],
      tools: ['Google Ads', 'SEO Audits', 'Outreach & PR'],
      industries: ['SaaS', 'B2B', 'Digital Publishers'],
      publicReviews: [
        {
          source: 'Clutch',
          rating: 5.0,
          note: 'Verified reviews cite strong project management, communication, and organic traffic gains.',
        },
        {
          source: 'GoodFirms',
          rating: 4.8,
          note: 'Recognized for timely delivery and inbound content execution.',
        },
      ],
    },
  },
  {
    slug: 'osumare-marketing-solutions',
    name: 'Osumare Marketing Solutions',
    tagline: 'Performance marketing, SEO, social media, and CRO studio in Kharadi, Pune.',
    website: 'https://osumare.com/',
    logoUrl: 'https://osumare.com/wp-content/uploads/2023/10/icon-1.png',
    headquarters: 'Pune, Maharashtra, India',
    city: 'Pune',
    country: 'India',
    region: 'India + Global',
    teamSize: '50-249',
    minBudget: '$1k+',
    hourlyBand: '$25 - $49 / hr',
    specialties: [
      'marketing-agencies-pune',
      'seo-and-organic-growth',
      'performance-marketing-ppc',
      'social-and-brand-marketing',
    ],
    summary:
      'Based in Kharadi, Pune with a 53+ member team, Osumare executes full-funnel SEO, PPC advertising, social media growth, and conversion rate optimization for SMB and mid-market brands.',
    highlights: [
      '5.0 / 5 across 3 verified reviews on GoodFirms',
      '4.8 / 5 across 200+ regional ratings on Justdial',
      'Clutch pricing tier: $1,000+ min project / $25–$49/hr',
    ],
    marketing: {
      channels: ['SEO', 'Performance Ads', 'Social Media', 'CRO'],
      tools: ['Google Ads', 'Meta Ads', 'Local SEO'],
      industries: ['Real Estate', 'E-commerce', 'Healthcare', 'SMEs'],
      publicReviews: [
        {
          source: 'GoodFirms',
          rating: 5.0,
          reviewCount: 3,
          note: 'Verified digital marketing agency profile.',
        },
        {
          source: 'Justdial',
          rating: 4.8,
          reviewCount: 200,
          note: 'High regional client satisfaction across Pune web & marketing engagements.',
        },
      ],
    },
  },
  {
    slug: 'mmag-pune',
    name: 'MMAG',
    tagline: 'ROI-driven creative branding, UI/UX, SEO, and performance campaign studio in Pune.',
    website: 'https://mmag.in/',
    logoUrl: 'https://mmag.in/wp-content/uploads/2026/02/cropped-Group-1171275584-192x192.png',
    headquarters: 'Pune, Maharashtra, India',
    city: 'Pune',
    country: 'India',
    region: 'India + Global',
    teamSize: 'Undisclosed',
    minBudget: '$1k+',
    hourlyBand: '$25 - $49 / hr',
    specialties: [
      'marketing-agencies-pune',
      'social-and-brand-marketing',
      'seo-and-organic-growth',
      'performance-marketing-ppc',
    ],
    summary:
      'Founded in 2018 in Pune, MMAG pairs UI/UX and brand design with SEO, social media management, and paid campaign execution for growth-stage companies.',
    highlights: [
      '5.0 / 5 across 2 verified reviews on Clutch',
      'Clutch rate band: $25–$49/hr with $1,000+ minimum project size',
      'Combines brand design, UX, SEO, and paid social campaigns',
    ],
    marketing: {
      channels: ['Social Media', 'Branding', 'SEO', 'Performance Ads'],
      tools: ['UI/UX Design', 'Google Ads', 'Meta Ads'],
      industries: ['B2B', 'Consumer Brands', 'Tech Startups'],
      publicReviews: [
        {
          source: 'Clutch',
          rating: 5.0,
          reviewCount: 2,
          note: 'Verified clients praise punctuality, project management, and brand alignment.',
        },
      ],
    },
  },
  {
    slug: 'netcom-business-solutions',
    name: 'NetCom Business Solutions',
    tagline: 'Viman Nagar, Pune SEO, Google Ads, social media, and web engineering partner.',
    website: 'https://www.netcom-india.com/',
    logoUrl: 'https://www.netcom-india.com/NBS.png',
    headquarters: 'Pune, Maharashtra, India',
    city: 'Pune',
    country: 'India',
    region: 'India + Global',
    teamSize: 'Undisclosed',
    minBudget: 'Not disclosed',
    hourlyBand: 'Not disclosed',
    specialties: [
      'marketing-agencies-pune',
      'seo-and-organic-growth',
      'performance-marketing-ppc',
      'social-and-brand-marketing',
    ],
    summary:
      'Operating from Viman Nagar, Pune, NetCom Business Solutions delivers structured SEO campaigns, Google Ads management, social media marketing, and web development for SMEs.',
    highlights: [
      '~4.9 / 5 average across regional Google, Trustindex, and Justdial reviews',
      'Active B2B vendor profiles on Clutch and GoodFirms',
      'Recognized locally for structured organic search and account management',
    ],
    marketing: {
      channels: ['SEO', 'Performance Ads', 'Social Media', 'Content Marketing'],
      tools: ['Google Ads', 'Technical SEO', 'Analytics'],
      industries: ['SMEs', 'B2B', 'Local Services'],
      publicReviews: [
        {
          source: 'Google',
          rating: 4.9,
          note: 'Aggregated ~4.9/5 rating across Trustindex, Google, and Justdial local reviews.',
        },
        {
          source: 'Clutch',
          note: 'Verified vendor profile for SME SEO, PPC, and content marketing.',
        },
      ],
    },
  },
  {
    slug: 'brainmine-web-solutions',
    name: 'Brainmine Web Solutions',
    tagline: 'Full-service Pune SEO, PPC, social media optimization (SMO), and web agency.',
    website: 'https://www.brainminetech.com/',
    logoUrl: 'https://www.brainminetech.com/images/favicon.ico',
    headquarters: 'Pune, Maharashtra, India',
    city: 'Pune',
    country: 'India',
    region: 'India + Global',
    teamSize: 'Undisclosed',
    minBudget: 'Not disclosed',
    hourlyBand: 'Not disclosed',
    specialties: [
      'marketing-agencies-pune',
      'seo-and-organic-growth',
      'performance-marketing-ppc',
      'social-and-brand-marketing',
    ],
    summary:
      'Brainmine Web Solutions builds cost-effective SEO, PPC, social media optimization, and custom web programs tailored to Indian and global startups and SMEs.',
    highlights: [
      '4.3–5.0 / 5 category scores across GoodFirms SEO, SMM, and Web Design',
      '4.5 / 5 regional client score on Justdial',
      'Turnkey SEO + paid search + custom website delivery from Pune HQ',
    ],
    marketing: {
      channels: ['SEO', 'Performance Ads', 'Social Media'],
      tools: ['Google Ads', 'SMO', 'On-Page SEO'],
      industries: ['Startups', 'SMEs', 'E-commerce'],
      publicReviews: [
        {
          source: 'GoodFirms',
          rating: 4.6,
          note: 'Listed across GoodFirms SEO, Web Design, and Social Media leaderboards.',
        },
        {
          source: 'Justdial',
          rating: 4.5,
          note: 'Positive client remarks for SEO execution and quick turnarounds.',
        },
      ],
    },
  },
  {
    slug: 'srv-media',
    name: 'SRV Media',
    tagline: 'ISO-certified Pune performance marketing, enterprise SEO, brand strategy, and PR firm.',
    website: 'https://www.srvmedia.com/',
    logoUrl: 'https://www.srvmedia.com/wp-content/uploads/2023/11/fevicon-2.png',
    headquarters: 'Pune, Maharashtra, India',
    city: 'Pune',
    country: 'India',
    region: 'India + Global',
    teamSize: '50-249',
    minBudget: '$1k+',
    hourlyBand: '$25 - $49 / hr',
    specialties: [
      'marketing-agencies-pune',
      'performance-marketing-ppc',
      'seo-and-organic-growth',
      'social-and-brand-marketing',
      'martech-and-crm-growth',
    ],
    summary:
      'Founded in 2011 and headquartered in Pune, SRV Media is an ISO-certified 50–249 person agency running integrated performance marketing, enterprise SEO, analytics, and PR.',
    highlights: [
      '4.2 / 5 across 254 Google Reviews plus ~4.4–4.5 Justdial rating',
      'Clutch verified profile: 50–249 employees, $25–$49/hr rate band',
      'Strong track record across higher education, healthcare, and enterprise B2B',
    ],
    marketing: {
      channels: ['Performance Ads', 'SEO', 'Social Media', 'Content & PR', 'MarTech'],
      tools: ['Google Ads', 'Meta Ads', 'Data Analytics'],
      industries: ['Higher Education', 'Enterprise', 'Healthcare', 'D2C'],
      publicReviews: [
        {
          source: 'Google',
          rating: 4.2,
          reviewCount: 254,
          note: '254 public Google Business reviews reflecting multi-year regional scale.',
        },
        {
          source: 'Clutch',
          note: 'Profiled with 50–249 employees, founded 2011, $25–$49/hr band.',
        },
      ],
    },
  },
  {
    slug: 'brand-pillars',
    name: 'Brand Pillars',
    tagline: 'Pune technical SEO, local search, and Google Business Profile optimization specialist.',
    website: 'https://brandpillars.in/',
    logoUrl: 'https://brandpillars.in/wp-content/uploads/2024/09/Brand-Pillars-icon1-150x150.jpg',
    headquarters: 'Pune, Maharashtra, India',
    city: 'Pune',
    country: 'India',
    region: 'India + Global',
    teamSize: 'Undisclosed',
    minBudget: '$1k+',
    hourlyBand: '$50 - $99 / hr',
    specialties: [
      'marketing-agencies-pune',
      'seo-and-organic-growth',
      'content-and-link-building',
    ],
    summary:
      'Founded in Pune with 10+ years of search experience, Brand Pillars focuses on technical SEO, local pack ranking, Google Business Profile recovery, and B2B/healthcare search.',
    highlights: [
      'Strong Google Business & regional reputation for Local SEO & GMB recovery',
      'Clutch listed vendor profile ($50–$99/hr specialist tier)',
      'Dedicated focus on healthcare, manufacturing, and B2B organic acquisition',
    ],
    marketing: {
      channels: ['SEO', 'Local SEO', 'Content Marketing'],
      tools: ['Google Business Profile', 'Technical SEO', 'Search Console'],
      industries: ['Healthcare', 'Manufacturing', 'B2B'],
      publicReviews: [
        {
          source: 'Google',
          note: 'Clients highlight prompt communication and complex Google Business Profile resolution.',
        },
        {
          source: 'Clutch',
          note: 'Listed for digital strategy, SEO, and content marketing ($50–$99/hr).',
        },
      ],
    },
  },
  {
    slug: 'amura-marketing-technologies',
    name: 'Amura Marketing Technologies',
    tagline: 'AI-driven growth marketing, SEO/AEO, ABM, and CRM MarTech agency in Pune.',
    website: 'https://www.amuratech.com/',
    logoUrl: 'https://www.amuratech.com/favicon.webp',
    headquarters: 'Pune, Maharashtra, India',
    city: 'Pune',
    country: 'India',
    region: 'India + Global',
    teamSize: '50-249',
    minBudget: '$5k+',
    hourlyBand: '$25 - $49 / hr',
    specialties: [
      'marketing-agencies-pune',
      'martech-and-crm-growth',
      'performance-marketing-ppc',
      'seo-and-organic-growth',
    ],
    summary:
      'Founded in 2009 and headquartered in Pune, Amura combines performance marketing, AI search (AEO), ABM, and CRM automation—and built the Sell.Do real estate MarTech suite.',
    highlights: [
      'Listed on Clutch ($5,000+ minimum project size, $25–$49/hr rate band)',
      'Pioneer in MarTech engineering and Sell.Do lead-to-revenue CRM workflows',
      'Serves enterprise real estate, BFSI, education, and D2C teams across India',
    ],
    marketing: {
      channels: ['MarTech', 'Performance Ads', 'SEO & AEO', 'ABM'],
      tools: ['Sell.Do CRM', 'Google Ads', 'Marketing Automation'],
      industries: ['Real Estate', 'BFSI', 'Education', 'Enterprise D2C'],
      publicReviews: [
        {
          source: 'Clutch',
          note: 'Verified vendor profile listing $5,000+ minimums and $25–$49/hr band.',
        },
      ],
    },
  },
  {
    slug: 'socialchamps-media',
    name: 'SocialChamps Media',
    tagline: 'Bavdhan, Pune social media marketing, PPC, branding, and GEO growth agency.',
    website: 'https://socialchamps.com/',
    logoUrl: 'https://socialchamps.com/wp-content/uploads/2025/02/cropped-SocialChamps-logo-1-1-192x192.png',
    headquarters: 'Pune, Maharashtra, India',
    city: 'Pune',
    country: 'India',
    region: 'India + Global',
    teamSize: '50-249',
    minBudget: 'Not disclosed',
    hourlyBand: '< $25 / hr',
    specialties: [
      'marketing-agencies-pune',
      'social-and-brand-marketing',
      'performance-marketing-ppc',
      'seo-and-organic-growth',
    ],
    summary:
      'Headquartered in Bavdhan, Pune with US presence, SocialChamps runs social media campaigns, paid search/PPC, brand positioning, and Generative Engine Optimization (GEO) for 400+ brands.',
    highlights: [
      'Featured in Clutch Leaders Matrix for Display Advertising & Digital Strategy',
      'Profiled on GoodFirms with 50–249 employees (<$25/hr pricing tier)',
      'End-to-end social creative, SEM/PPC, and GEO search execution',
    ],
    marketing: {
      channels: ['Social Media', 'Performance Ads', 'Branding', 'SEO & GEO'],
      tools: ['Meta Ads', 'Google Ads', 'Social Creative'],
      industries: ['D2C', 'Hospitality', 'B2B', 'Retail'],
      publicReviews: [
        {
          source: 'Clutch',
          note: 'Recognized in Clutch Leaders Matrix for Display Advertising & Digital Strategy.',
        },
        {
          source: 'GoodFirms',
          note: 'Listed Pune digital & social media studio (50–249 employees).',
        },
      ],
    },
  },
];

const upsertStmt = db.prepare(`
  INSERT INTO agencies (
    slug, name, tagline, website, logo_url, headquarters, city, country, region,
    team_size, min_budget, hourly_band, verticals_json, specialties_json,
    claimed, verified, featured_in_json, summary, highlights_json,
    healthcare_json, ai_agents_json, marketing_json, status, created_at, updated_at
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'published', ?, ?)
  ON CONFLICT(slug) DO UPDATE SET
    name = excluded.name,
    tagline = excluded.tagline,
    website = excluded.website,
    logo_url = excluded.logo_url,
    headquarters = excluded.headquarters,
    city = excluded.city,
    country = excluded.country,
    region = excluded.region,
    team_size = excluded.team_size,
    min_budget = excluded.min_budget,
    hourly_band = excluded.hourly_band,
    verticals_json = excluded.verticals_json,
    specialties_json = excluded.specialties_json,
    summary = excluded.summary,
    highlights_json = excluded.highlights_json,
    marketing_json = excluded.marketing_json,
    status = 'published',
    updated_at = excluded.updated_at
`);

const tx = db.transaction((items) => {
  for (const ag of items) {
    upsertStmt.run(
      ag.slug,
      ag.name,
      ag.tagline,
      ag.website,
      ag.logoUrl,
      ag.headquarters,
      ag.city,
      ag.country,
      ag.region,
      ag.teamSize,
      ag.minBudget,
      ag.hourlyBand,
      JSON.stringify(['marketing']),
      JSON.stringify(ag.specialties),
      0,
      0,
      JSON.stringify([]),
      ag.summary,
      JSON.stringify(ag.highlights),
      null,
      null,
      JSON.stringify(ag.marketing),
      now,
      now
    );
  }
});

tx(puneMarketingAgencies);

const counts = db.prepare('SELECT verticals_json, count(*) as c FROM agencies GROUP BY verticals_json').all();
console.log('Seeded Pune marketing agencies:', puneMarketingAgencies.length);
console.log('Updated DB agency counts:', counts);
