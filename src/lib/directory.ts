import type { HydratedAgency } from './queries';

export function buildItemListJsonLd(
  title: string,
  pageUrl: string,
  agencies: HydratedAgency[],
  siteUrl: string
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: title,
    url: pageUrl,
    numberOfItems: agencies.length,
    itemListElement: agencies.map((agency, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: agency.name,
      url: new URL(`/agencies/${agency.slug}/`, siteUrl).toString(),
    })),
  };
}

export function buildFaqJsonLd(faqs: Array<{ question: string; answer: string }>) {
  if (!faqs.length) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}

export function buildBreadcrumbJsonLd(items: Array<{ name: string; url: string }>) {
  if (!items.length) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export function buildOrganizationJsonLd(siteUrl: string) {
  const origin = siteUrl.replace(/\/$/, '');
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'PickMyAgency',
    url: `${origin}/`,
    logo: `${origin}/images/pickmyagency-logo.png`,
    description:
      'Independent B2B agency discovery platform indexing vetted Healthcare/EHR, AI & Voice, and Growth Marketing agencies by public reviews, headquarters, and technical proof.',
  };
}

export function buildWebSiteJsonLd(siteUrl: string) {
  const origin = siteUrl.replace(/\/$/, '');
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'PickMyAgency',
    url: `${origin}/`,
    potentialAction: {
      '@type': 'SearchAction',
      target: `${origin}/agencies/?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };
}
