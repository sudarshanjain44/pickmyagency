import fs from 'node:fs';
import path from 'node:path';
import Database from 'better-sqlite3';

const dbPath = path.resolve(process.cwd(), 'data/findmyagency.db');
const db = new Database(dbPath);
db.pragma('journal_mode = WAL');

const now = new Date().toISOString();

// Sync updated marketing.json (with Bengaluru specialty)
const mktRaw = JSON.parse(
  fs.readFileSync(path.resolve(process.cwd(), 'src/content/verticals/marketing.json'), 'utf-8')
);
db.prepare(`
  UPDATE verticals
  SET specialties_json = ?, updated_at = ?
  WHERE slug = ?
`).run(JSON.stringify(mktRaw.specialties ?? []), now, mktRaw.slug);

const bengaluruMarketingAgencies = [
  {
    slug: 'inqnest',
    name: 'Inqnest',
    tagline: 'Bengaluru-based full-funnel SEO, paid ads, and B2B digital strategy studio.',
    website: 'https://www.inqnest.com/',
    logoUrl: 'https://www.google.com/s2/favicons?domain=inqnest.com&sz=128',
    headquarters: 'Bengaluru, Karnataka, India',
    city: 'Bengaluru',
    country: 'India',
    region: 'India + Global',
    teamSize: 'Undisclosed',
    minBudget: '$1k+',
    hourlyBand: '$25 - $49 / hr',
    specialties: [
      'marketing-agencies-bengaluru',
      'seo-and-organic-growth',
      'performance-marketing-ppc',
      'content-and-link-building',
    ],
    summary:
      'Operating from Bengaluru with a presence in New Delhi, Inqnest delivers technical SEO, paid advertising (PPC), content strategy, and web development for B2B, software, and consulting teams.',
    highlights: [
      '5.0 / 5 across 12 verified client reviews on Clutch',
      'Clutch pricing tier: $1,000+ minimum project / $25–$49/hr',
      'Praised by B2B tech clients for proactive management and organic traffic gains',
    ],
    marketing: {
      channels: ['SEO', 'Performance Ads', 'Content Marketing', 'Social Media'],
      tools: ['Google Ads', 'Technical SEO', 'Analytics'],
      industries: ['B2B', 'SaaS', 'Tech Consulting'],
      publicReviews: [
        {
          source: 'Clutch',
          rating: 5.0,
          reviewCount: 12,
          note: '12 verified reviews highlighting organic search growth, responsiveness, and inbound strategy.',
        },
      ],
    },
  },
  {
    slug: 'growthmak',
    name: 'Growthmak',
    tagline: 'AI-powered B2B growth, SEO, PPC, and demand-generation agency in Bengaluru.',
    website: 'https://growthmak.com/',
    logoUrl: 'https://growthmak.com/apple-icon.png?apple-icon.0woifa_zmrry-.png',
    headquarters: 'Bengaluru, Karnataka, India',
    city: 'Bengaluru',
    country: 'India',
    region: 'India + Global',
    teamSize: 'Undisclosed',
    minBudget: 'Not disclosed',
    hourlyBand: 'Not disclosed',
    specialties: [
      'marketing-agencies-bengaluru',
      'performance-marketing-ppc',
      'seo-and-organic-growth',
      'martech-and-crm-growth',
    ],
    summary:
      'Bengaluru growth marketing agency building connected demand-generation engines across SEO, PPC, and conversion-focused web engineering.',
    highlights: [
      '~4.9 / 5 across ~9 verified Clutch reviews',
      'Strong alignment between paid demand generation, SEO, and revenue goals',
      'Recognized for responsive project management in B2B campaigns',
    ],
    marketing: {
      channels: ['Performance Ads', 'SEO', 'MarTech', 'CRO'],
      tools: ['Google Ads', 'AI Growth Workflows', 'Analytics'],
      industries: ['B2B', 'SaaS', 'Startups'],
      publicReviews: [
        {
          source: 'Clutch',
          rating: 4.9,
          reviewCount: 9,
          note: 'Client reviews highlight data-driven execution, PPC/SEO alignment, and project management.',
        },
      ],
    },
  },
  {
    slug: 'first-launch',
    name: 'First Launch',
    tagline: 'Full-service Bengaluru growth agency serving 250+ B2B, SaaS, fintech & healthcare brands.',
    website: 'https://firstlaunch.in/',
    logoUrl: 'https://firstlaunch.in/wp-content/themes/firstlaunch/build/img/favicon.png',
    headquarters: 'Bengaluru, Karnataka, India',
    city: 'Bengaluru',
    country: 'India',
    region: 'India + Global',
    teamSize: 'Undisclosed',
    minBudget: 'Not disclosed',
    hourlyBand: 'Not disclosed',
    specialties: [
      'marketing-agencies-bengaluru',
      'seo-and-organic-growth',
      'performance-marketing-ppc',
      'social-and-brand-marketing',
    ],
    summary:
      'Headquartered in Bengaluru, First Launch partners with 250+ B2B, SaaS, fintech, and healthcare companies on technical SEO, paid media, branding, and custom websites.',
    highlights: [
      '5.0 / 5 verified Clutch standing for B2B milestone execution',
      'Featured across GoodFirms and Clutch for tech-enabled growth marketing',
      'Deep vertical experience in SaaS, fintech, and healthcare acquisition',
    ],
    marketing: {
      channels: ['SEO', 'Performance Ads', 'Social Media', 'Branding'],
      tools: ['Google Ads', 'Technical SEO', 'Conversion Tracking'],
      industries: ['SaaS', 'Fintech', 'Healthcare', 'B2B'],
      publicReviews: [
        {
          source: 'Clutch',
          rating: 5.0,
          note: 'Verified B2B client feedback highlighting ROI-driven SEO and paid media execution.',
        },
        {
          source: 'GoodFirms',
          note: 'Listed Bengaluru growth marketing partner for startups and scaling brands.',
        },
      ],
    },
  },
  {
    slug: 'ittisa-digital-media',
    name: 'Ittisa Digital Media',
    tagline: 'Bengaluru 360-degree digital marketing, social media, branding, and SEO studio.',
    website: 'https://ittisa.com/',
    logoUrl: 'https://ittisa.com/wp-content/uploads/2022/09/index.png',
    headquarters: 'Bengaluru, Karnataka, India',
    city: 'Bengaluru',
    country: 'India',
    region: 'India + Global',
    teamSize: 'Undisclosed',
    minBudget: 'Not disclosed',
    hourlyBand: 'Not disclosed',
    specialties: [
      'marketing-agencies-bengaluru',
      'social-and-brand-marketing',
      'seo-and-organic-growth',
      'performance-marketing-ppc',
    ],
    summary:
      'Based in Bengaluru, Ittisa delivers social media management, brand positioning, SEO, and performance campaigns for startups, B2B, healthcare, and real estate brands.',
    highlights: [
      'Verified Clutch profile with positive small-to-midmarket client reviews',
      'Praised for seamless workflows, creative campaigns, and communication',
      'Full-funnel social, SEO, and digital brand strategy from Bangalore HQ',
    ],
    marketing: {
      channels: ['Social Media', 'Branding', 'SEO', 'Performance Ads'],
      tools: ['Meta Ads', 'Google Ads', 'Creative Strategy'],
      industries: ['Startups', 'B2B', 'Healthcare', 'Real Estate'],
      publicReviews: [
        {
          source: 'Clutch',
          note: 'Verified profile highlighting creative execution and proactive client communication.',
        },
      ],
    },
  },
  {
    slug: 'social-panga',
    name: 'Social Panga',
    tagline: 'Integrated creative, social media, influencer, video, and digital agency in Bengaluru.',
    website: 'https://socialpanga.com/',
    logoUrl: 'https://socialpanga.com/wp-content/themes/socialpanga/assets/images/favicons/apple-touch-icon.png',
    headquarters: 'Bengaluru, Karnataka, India',
    city: 'Bengaluru',
    country: 'India',
    region: 'India + Global',
    teamSize: 'Undisclosed',
    minBudget: 'Not disclosed',
    hourlyBand: 'Not disclosed',
    specialties: [
      'marketing-agencies-bengaluru',
      'social-and-brand-marketing',
      'performance-marketing-ppc',
      'content-and-link-building',
    ],
    summary:
      'Headquartered in Bengaluru, Social Panga is an integrated creative and digital agency specializing in social campaigns, influencer marketing, video production, SEO, and PPC.',
    highlights: [
      '~4.2 / 5 across 100+ regional ratings on Justdial',
      'Featured across Clutch and GoodFirms Indian creative/digital directories',
      'Great Place to Work-certified team known for consumer brand campaigns',
    ],
    marketing: {
      channels: ['Social Media', 'Branding', 'Performance Ads', 'Content Marketing'],
      tools: ['Meta Ads', 'Influencer & Video', 'Media Planning'],
      industries: ['D2C', 'Consumer Brands', 'Retail', 'Tech'],
      publicReviews: [
        {
          source: 'Justdial',
          rating: 4.2,
          reviewCount: 100,
          note: '100+ regional ratings alongside Clutch and GoodFirms agency listings.',
        },
      ],
    },
  },
  {
    slug: 'nextwebi',
    name: 'Nextwebi',
    tagline: 'Bengaluru web engineering, technical SEO, PPC, and social media growth partner.',
    website: 'https://www.nextwebi.com/',
    logoUrl: 'https://assets.nextwebi.com/assets/images/fav-icon.png',
    headquarters: 'Bengaluru, Karnataka, India',
    city: 'Bengaluru',
    country: 'India',
    region: 'India + Global',
    teamSize: 'Undisclosed',
    minBudget: 'Not disclosed',
    hourlyBand: 'Not disclosed',
    specialties: [
      'marketing-agencies-bengaluru',
      'seo-and-organic-growth',
      'performance-marketing-ppc',
      'social-and-brand-marketing',
    ],
    summary:
      'Based in Bengaluru, Nextwebi combines custom web and e-commerce development with SEO, PPC, and social media campaigns for regional and global businesses.',
    highlights: [
      '~4.5 / 5 across 260+ regional ratings on Justdial',
      'Listed on GoodFirms for Bengaluru digital marketing and web engineering',
      '~4.0 / 5 rating footprint on Trustpilot for web & digital delivery',
    ],
    marketing: {
      channels: ['SEO', 'Performance Ads', 'Social Media'],
      tools: ['Google Ads', 'Technical SEO', 'Web Conversion'],
      industries: ['E-commerce', 'SMEs', 'B2B'],
      publicReviews: [
        {
          source: 'Justdial',
          rating: 4.5,
          reviewCount: 260,
          note: '260+ local ratings for web design and digital marketing delivery.',
        },
        {
          source: 'GoodFirms',
          note: 'Verified Bengaluru digital & web development vendor listing.',
        },
      ],
    },
  },
  {
    slug: 'webenza',
    name: 'Webenza',
    tagline: 'Data-driven Bengaluru 360° digital, SEO, social media, and brand growth agency.',
    website: 'https://www.webenza.com/',
    logoUrl: 'https://www.google.com/s2/favicons?domain=webenza.com&sz=128',
    headquarters: 'Bengaluru, Karnataka, India',
    city: 'Bengaluru',
    country: 'India',
    region: 'India + Global',
    teamSize: 'Undisclosed',
    minBudget: 'Not disclosed',
    hourlyBand: 'Not disclosed',
    specialties: [
      'marketing-agencies-bengaluru',
      'social-and-brand-marketing',
      'seo-and-organic-growth',
      'performance-marketing-ppc',
    ],
    summary:
      'Long-standing Bengaluru digital agency delivering AI-informed 360-degree marketing strategies, enterprise social media management, SEO, and performance campaigns.',
    highlights: [
      'Listed across Clutch and GoodFirms for Bengaluru digital marketing',
      'Regional review averages around 3.9–4.3 / 5 across Justdial and employer indices',
      'Enterprise brand management, SEO, and multi-channel execution',
    ],
    marketing: {
      channels: ['Social Media', 'SEO', 'Performance Ads', 'Branding'],
      tools: ['Analytics', 'Google Ads', 'Social Listening'],
      industries: ['Enterprise', 'Consumer Brands', 'B2B'],
      publicReviews: [
        {
          source: 'GoodFirms',
          note: 'Listed Bengaluru 360-degree digital marketing and creative studio.',
        },
        {
          source: 'Justdial',
          rating: 4.1,
          note: 'Regional directory ratings averaging ~3.9–4.3/5.',
        },
      ],
    },
  },
  {
    slug: 'langoor',
    name: 'Langoor',
    tagline: 'Bengaluru AI-led brand strategy, creative technology, UI/UX, and digital marketing.',
    website: 'https://www.langoor.com/',
    logoUrl: 'https://www.google.com/s2/favicons?domain=langoor.com&sz=128',
    headquarters: 'Bengaluru, Karnataka, India',
    city: 'Bengaluru',
    country: 'India',
    region: 'India + Global',
    teamSize: 'Undisclosed',
    minBudget: 'Not disclosed',
    hourlyBand: 'Not disclosed',
    specialties: [
      'marketing-agencies-bengaluru',
      'martech-and-crm-growth',
      'social-and-brand-marketing',
      'performance-marketing-ppc',
    ],
    summary:
      'Founded in Bengaluru, Langoor blends AI-led digital marketing, brand strategy, creative technology, and product-led UX for enterprise and growth brands.',
    highlights: [
      'Featured on DesignRush and regional business directories (~4.0+/5)',
      'Strong focus on digital transformation, product-led growth, and MarTech',
      'Bengaluru headquarters serving India and global enterprise accounts',
    ],
    marketing: {
      channels: ['MarTech', 'Branding', 'Performance Ads', 'Social Media'],
      tools: ['Marketing Automation', 'UI/UX Strategy', 'Data & AI'],
      industries: ['Enterprise', 'Technology', 'Consumer Brands'],
      publicReviews: [
        {
          source: 'Google',
          note: 'Featured on DesignRush & regional directories (~4.0+/5) from Bengaluru HQ.',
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

tx(bengaluruMarketingAgencies);

const counts = db.prepare('SELECT verticals_json, count(*) as c FROM agencies GROUP BY verticals_json').all();
const cityCounts = db.prepare("SELECT city, count(*) as c FROM agencies WHERE verticals_json = '[\"marketing\"]' GROUP BY city").all();
console.log('Seeded Bengaluru marketing agencies:', bengaluruMarketingAgencies.length);
console.log('Total agency counts:', counts);
console.log('Marketing agencies by city:', cityCounts);
