import type { APIRoute } from 'astro';
import { eq, sql } from 'drizzle-orm';
import { db } from '../../../db';
import { agencies, sourcingCandidates, sourcingKeywords } from '../../../db/schema';
import {
  extractRootDomain,
  inspectAgencyWebsite,
  isAggregatorDomain,
  searchGoogleSerp,
} from '../../../lib/sourcing';

function mapSignalsToAgencyMetadata(verticalSlug: string, signals: string[]) {
  const sigSet = new Set(signals);

  const specialties: string[] = [];
  if (verticalSlug === 'healthcare') {
    if (sigSet.has('HIPAA') || sigSet.has('BAA')) specialties.push('hipaa-compliant-app-development');
    if (sigSet.has('Epic')) specialties.push('epic-ehr-integration-agencies');
    if (sigSet.has('athenahealth')) specialties.push('athenahealth-integration-partners');
    if (sigSet.has('FHIR R4') || sigSet.has('HL7')) specialties.push('hl7-fhir-development-agencies');
    if (sigSet.has('Telehealth') || sigSet.has('RPM')) specialties.push('telehealth-app-development-agencies');
    if (sigSet.has('ABDM') || sigSet.has('DPDP')) specialties.push('abdm-integration-agencies-india');
  } else if (verticalSlug === 'ai-agents') {
    if (sigSet.has('HIPAA') && (sigSet.has('Voice AI') || sigSet.has('Vapi') || sigSet.has('Retell AI'))) {
      specialties.push('hipaa-voice-ai-agencies');
    }
    if (sigSet.has('Vapi') || sigSet.has('Retell AI') || sigSet.has('LiveKit') || sigSet.has('Voice AI')) {
      specialties.push('voice-ai-development-agencies');
    }
    if (sigSet.has('Bolna') || sigSet.has('Sarvam')) {
      specialties.push('voice-ai-agencies-india');
    }
    if (sigSet.has('WhatsApp API') || sigSet.has('Zoho') || sigSet.has('Razorpay') || sigSet.has('Tally')) {
      specialties.push('whatsapp-automation-agencies-india');
    }
    if (sigSet.has('n8n') || sigSet.has('Make') || sigSet.has('LangGraph')) {
      specialties.push('workflow-automation-agencies');
    }
    if (sigSet.has('Clay')) specialties.push('gtm-outbound-ai-agencies');
  } else if (verticalSlug === 'marketing') {
    if (sigSet.has('SEO')) specialties.push('seo-and-organic-growth');
    if (sigSet.has('Google Ads') || sigSet.has('Meta Ads') || sigSet.has('Performance Marketing')) {
      specialties.push('performance-marketing-ppc');
    }
    if (sigSet.has('Social Media')) specialties.push('social-and-brand-marketing');
    if (sigSet.has('Content Marketing')) specialties.push('content-and-link-building');
    if (sigSet.has('MarTech')) specialties.push('martech-and-crm-growth');
  }

  const healthcare =
    verticalSlug === 'healthcare'
      ? {
          signsBAA: sigSet.has('BAA') ? 'Yes' : 'Unverified',
          ehrs: ['Epic', 'athenahealth', 'Oracle Cerner', 'ABDM'].filter((e) => sigSet.has(e)),
          standards: ['HL7', 'FHIR R4', 'DICOM'].filter((s) => sigSet.has(s)),
          compliance: ['HIPAA', 'HITRUST', 'SOC 2', 'FDA SaMD', 'ABDM', 'DPDP'].filter((c) => sigSet.has(c)),
          useCases: ['Telehealth', 'RPM'].filter((u) => sigSet.has(u)),
        }
      : null;

  const aiAgents =
    verticalSlug === 'ai-agents'
      ? {
          agentTypes: ['Voice AI', 'WhatsApp AI', 'Workflow Automation'].filter((t) =>
            t === 'Voice AI'
              ? sigSet.has('Voice AI') || sigSet.has('Vapi') || sigSet.has('Retell AI') || sigSet.has('Bolna') || sigSet.has('Sarvam')
              : t === 'WhatsApp AI'
              ? sigSet.has('WhatsApp API')
              : true
          ),
          stack: [
            'Vapi',
            'Retell AI',
            'Bolna',
            'Sarvam',
            'LiveKit',
            'ElevenLabs',
            'WhatsApp API',
            'Zoho',
            'Razorpay',
            'Tally',
            'n8n',
            'Make',
            'Clay',
            'LangGraph',
            'Custom Python',
          ].filter((s) => sigSet.has(s)),
          industries: sigSet.has('HIPAA') ? ['Healthcare', 'B2B'] : ['B2B'],
          hipaaReady: sigSet.has('HIPAA'),
        }
      : null;

  const marketing =
    verticalSlug === 'marketing'
      ? {
          channels: ['SEO', 'Performance Ads', 'Social Media', 'Content Marketing', 'MarTech'].filter((c) => {
            if (c === 'SEO') return sigSet.has('SEO');
            if (c === 'Performance Ads') return sigSet.has('Google Ads') || sigSet.has('Meta Ads') || sigSet.has('Performance Marketing');
            if (c === 'Social Media') return sigSet.has('Social Media');
            if (c === 'Content Marketing') return sigSet.has('Content Marketing');
            return sigSet.has('MarTech');
          }),
          tools: ['Google Ads', 'Meta Ads', 'SEO', 'MarTech'].filter((t) => sigSet.has(t)),
          industries: ['B2B', 'D2C', 'Local & SMB'],
          publicReviews: [],
        }
      : null;

  return { specialties, healthcare, aiAgents, marketing };
}

export const POST: APIRoute = async ({ request }) => {
  const body = await request.json().catch(() => null);
  const action = typeof body?.action === 'string' ? body.action : '';
  const now = new Date().toISOString();

  if (action === 'add_keyword') {
    const keyword = typeof body?.keyword === 'string' ? body.keyword.trim().toLowerCase() : '';
    const verticalSlug = typeof body?.verticalSlug === 'string' ? body.verticalSlug.trim() : 'healthcare';
    const specialtySlug = typeof body?.specialtySlug === 'string' ? body.specialtySlug.trim() : '';

    if (!keyword) {
      return new Response(JSON.stringify({ error: 'Keyword is required' }), { status: 400 });
    }

    await db.insert(sourcingKeywords)
      .values({
        keyword,
        verticalSlug,
        specialtySlug,
        resultsCount: 0,
        createdAt: now,
      })
      .onDuplicateKeyUpdate({ set: { id: sql`id` } });

    return new Response(JSON.stringify({ ok: true }), { status: 201 });
  }

  if (action === 'run_serp') {
    const keywordId = Number(body?.keywordId);
    const [kw] = await db.select().from(sourcingKeywords).where(eq(sourcingKeywords.id, keywordId)).limit(1);
    if (!kw) {
      return new Response(JSON.stringify({ error: 'Keyword not found' }), { status: 404 });
    }

    try {
      const serpItems = await searchGoogleSerp(kw.keyword);
      let added = 0;

      for (const item of serpItems) {
        const domain = extractRootDomain(item.link);
        if (!domain || isAggregatorDomain(domain)) continue;

        const inspected = await inspectAgencyWebsite(item.link, item.title, item.snippet);
        if (!inspected) continue;

        await db.insert(sourcingCandidates)
          .values({
            keywordId: kw.id,
            domain: inspected.domain,
            sourceUrl: item.link,
            serpTitle: item.title,
            serpSnippet: item.snippet,
            serpPosition: item.position,
            verticalSlug: kw.verticalSlug,
            specialtySlug: kw.specialtySlug,
            extractedName: inspected.name,
            extractedTagline: inspected.tagline,
            logoUrl: inspected.logoUrl,
            headquarters: inspected.headquarters,
            city: inspected.city,
            country: inspected.country,
            detectedSignalsJson: JSON.stringify(inspected.signals),
            contactEmail: inspected.contactEmail,
            status: 'new',
            createdAt: now,
          })
          .onDuplicateKeyUpdate({ set: { id: sql`id` } });
        added += 1;
      }

      await db.update(sourcingKeywords)
        .set({ lastRunAt: now, resultsCount: added })
        .where(eq(sourcingKeywords.id, kw.id));

      return new Response(JSON.stringify({ ok: true, added }), { status: 200 });
    } catch (err: any) {
      return new Response(
        JSON.stringify({ error: err?.message || 'SERP search failed' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }
  }

  if (action === 'crawl_urls') {
    const urlsText = typeof body?.urlsText === 'string' ? body.urlsText : '';
    const verticalSlug = typeof body?.verticalSlug === 'string' ? body.verticalSlug.trim() : 'healthcare';
    const specialtySlug = typeof body?.specialtySlug === 'string' ? body.specialtySlug.trim() : '';
    const rawUrls = urlsText
      .split(/\r?\n/)
      .map((u: string) => u.trim())
      .filter(Boolean)
      .slice(0, 20);

    let crawled = 0;
    for (const rawUrl of rawUrls) {
      const inspected = await inspectAgencyWebsite(rawUrl);
      if (!inspected) continue;

      await db.insert(sourcingCandidates)
        .values({
          keywordId: null,
          domain: inspected.domain,
          sourceUrl: inspected.url,
          serpTitle: inspected.name,
          serpSnippet: inspected.tagline,
          serpPosition: 0,
          verticalSlug,
          specialtySlug,
          extractedName: inspected.name,
          extractedTagline: inspected.tagline,
          logoUrl: inspected.logoUrl,
          headquarters: inspected.headquarters,
          city: inspected.city,
          country: inspected.country,
          detectedSignalsJson: JSON.stringify(inspected.signals),
          contactEmail: inspected.contactEmail,
          status: 'new',
          createdAt: now,
        })
        .onDuplicateKeyUpdate({ set: { id: sql`id` } });
      crawled += 1;
    }

    return new Response(JSON.stringify({ ok: true, crawled }), { status: 200 });
  }

  if (action === 'import_candidate') {
    const candidateId = Number(body?.candidateId);
    const [cand] = await db
      .select()
      .from(sourcingCandidates)
      .where(eq(sourcingCandidates.id, candidateId))
      .limit(1);

    if (!cand) {
      return new Response(JSON.stringify({ error: 'Candidate not found' }), { status: 404 });
    }

    const signals = JSON.parse(cand.detectedSignalsJson || '[]') as string[];
    const mapped = mapSignalsToAgencyMetadata(cand.verticalSlug, signals);
    if (cand.specialtySlug && !mapped.specialties.includes(cand.specialtySlug)) {
      mapped.specialties.push(cand.specialtySlug);
    }

    const overrideName = typeof body?.name === 'string' && body.name.trim() ? body.name.trim() : cand.extractedName;
    const baseSlug = overrideName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const slug = baseSlug || cand.domain.replace(/\./g, '-');
    const [existingSlug] = await db.select().from(agencies).where(eq(agencies.slug, slug)).limit(1);
    const finalSlug = existingSlug ? `${slug}-${cand.id}` : slug;

    const overrideCountry =
      typeof body?.country === 'string' && body.country.trim()
        ? body.country.trim()
        : cand.country || '';
    const overrideCity =
      typeof body?.city === 'string' && body.city.trim()
        ? body.city.trim()
        : cand.city || '';
    const overrideHq =
      typeof body?.headquarters === 'string' && body.headquarters.trim()
        ? body.headquarters.trim()
        : cand.headquarters || [overrideCity, overrideCountry].filter(Boolean).join(', ') || 'See website';
    const overrideRegion =
      typeof body?.region === 'string' && body.region.trim()
        ? body.region.trim()
        : overrideCountry === 'India'
        ? 'India + Global'
        : overrideCountry === 'United States'
        ? 'US-Onshore'
        : 'Global / Hybrid';

    await db.insert(agencies)
      .values({
        slug: finalSlug,
        name: overrideName,
        tagline: cand.extractedTagline || `${overrideName} specialist agency`,
        website: `https://${cand.domain}`,
        logoUrl: cand.logoUrl || '',
        headquarters: overrideHq,
        city: overrideCity,
        country: overrideCountry,
        region: overrideRegion,
        teamSize: 'Undisclosed',
        minBudget: 'Not disclosed',
        hourlyBand: 'Not disclosed',
        verticalsJson: JSON.stringify([cand.verticalSlug]),
        specialtiesJson: JSON.stringify(mapped.specialties),
        claimed: false,
        verified: false,
        featuredInJson: JSON.stringify([]),
        summary: cand.serpSnippet || cand.extractedTagline,
        highlightsJson: JSON.stringify(
          signals.length
            ? [`Detected signals on public website: ${signals.join(', ')}`]
            : [`Sourced from ${cand.domain}`]
        ),
        healthcareJson: mapped.healthcare ? JSON.stringify(mapped.healthcare) : null,
        aiAgentsJson: mapped.aiAgents ? JSON.stringify(mapped.aiAgents) : null,
        marketingJson: mapped.marketing ? JSON.stringify(mapped.marketing) : null,
        status: 'published',
        createdAt: now,
        updatedAt: now,
      });

    await db.update(sourcingCandidates)
      .set({ status: 'imported' })
      .where(eq(sourcingCandidates.id, cand.id));

    return new Response(JSON.stringify({ ok: true, slug: finalSlug }), { status: 201 });
  }

  if (action === 'ignore_candidate') {
    const candidateId = Number(body?.candidateId);
    await db.update(sourcingCandidates)
      .set({ status: 'ignored' })
      .where(eq(sourcingCandidates.id, candidateId));
    return new Response(JSON.stringify({ ok: true }), { status: 200 });
  }

  return new Response(JSON.stringify({ error: 'Invalid sourcing action' }), { status: 400 });
};
