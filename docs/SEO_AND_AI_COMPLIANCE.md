# FindMyAgency — Search Engine & AI Agent Compliance Policy

> **Mandatory Reference:** Follow every rule in this document whenever adding agencies, verticals, city hubs, JSON-LD structured data, or Match Bot logic.

---

## 1. Search Engine Rules (Google Search Essentials & Spam Policies)

### A. Third-Party Reviews & Structured Data (`AggregateRating` Ban)
- **NEVER emit `AggregateRating` or `Review` JSON-LD** for ratings sourced from external platforms (Clutch, GoodFirms, Google Business, Justdial, Sortlist, Trustpilot). Google's Review Snippet policy strictly prohibits marking up third-party aggregated reviews as your own structured data and can issue a **Structured Data Manual Action**.
- **Display external ratings as plain attributed UI elements only** (e.g., `★ 4.9/5 Clutch (15)`), never inside `<script type="application/ld+json">`.
- **First-party exception:** `AggregateRating` / `Review` schema may only be added in the future for **original, verified reviews collected directly on FindMyAgency** from matched buyers.
- **Approved JSON-LD schemas currently in use:**
  - `Organization` on `/agencies/[slug]/` (name, url, logo, original summary, `sameAs`).
  - `ItemList` on directory and vertical hubs.
  - `FAQPage` for original editorial FAQs visible on the page.
- **Parity rule:** Every field inside JSON-LD must match visible text on the page.

### B. Anti-Thin-Content & Anti-Scaled-Content Rules
- **No verbatim review scraping:** Never copy-paste client review paragraphs from Clutch, GoodFirms, or Google Maps. Summarize themes in original, concise wording.
- **No doorway/cookie-cutter city pages:** Only launch a city or specialty hub (e.g., `/marketing/marketing-agencies-pune/`, `/marketing/marketing-agencies-bengaluru/`) when there is a real cohort of verified, locally headquartered agencies and genuinely distinct local data (verified HQs, pricing tiers, review distribution, and stack/channel filters).
- **Original differentiation:** Every profile must carry structured filtering signals aggregators lack or bury (HQ city + country flags, vertical stack/compliance/channel tags, verified domain status, and transparent budget/hourly tiers).

### C. Links, Sponsorships & Editorial Integrity
- **Outbound affiliate/directory links:** Outbound links via `/go/[slug]` must keep `rel="noopener noreferrer nofollow"`. If a placement is paid/sponsored, also include `sponsored` (`rel="noopener noreferrer nofollow sponsored"`).
- **Zero pay-to-play organic sorting:** Organic directory order and Match Bot scoring must never be silently altered by payments; any featured/sponsored slot must be clearly labeled (`Featured`).
- **Accurate HTTP status codes & canonicals:** Active hubs return `200` with clean self-referencing canonicals; inactive Wave 2 hubs return `404` and stay excluded from `sitemap.xml`.

---

## 2. AI Agent, Answer Engine (GEO/AEO) & Sourcing Rules

### A. Strict Factual Grounding (Zero Fabrication)
- **Never invent or extrapolate** star ratings, review counts, client counts, founding years, team sizes, minimum budgets, or compliance claims (HIPAA, BAA, ABDM, SOC 2).
- If a credible platform lists an agency **without** a published numeric rating (e.g., Clutch Leaders Matrix or an unreviewed GoodFirms profile), leave `rating` undefined (`Listed Profile`) rather than estimating a score.
- Verify headquarters accuracy: do **not** tag an agency under a city hub if its true HQ is elsewhere (e.g., branch-only presence without confirmed local HQ).

### B. Machine-Readable Clarity Without Cloaking
- Serve the **exact same factual data** to human visitors, Googlebot, and AI crawlers (ChatGPT/Perplexity/Gemini search bots). Never inject hidden keyword blocks or bot-only markup.
- Keep `MatchBotWidget` / `src/lib/matcher.ts` honest:
  - When a user queries an unsupported or Wave 2 vertical (e.g., Shopify/NetSuite), return `matches: []` with an explicit `noMatchReason`—never force-return unrelated agencies just because a city name matched.

### C. Sanctioned Sourcing Conduct
- Never bypass CAPTCHAs, logins, rate limits, or anti-bot protections on third-party directories.
- Rely strictly on sanctioned search APIs, public search snippets, and direct HTTP `GET` checks of each agency's own public website (verifying HTTP `200`, live domain, official logo/favicon, and confirmed HQ/services before publishing).

---

## 3. Pre-Publish Checklist (New City, Vertical, or Agency Batch)

1. **Live Domain Check:** Confirm agency official website returns HTTP `200` and matches the agency's real domain (not an aggregator link).
2. **HQ Verification:** Confirm city and country on the agency's own website or verified profile before assigning a city hub.
3. **Public Review Verification:** Record exact `source`, `rating` (only if explicitly observed), and `reviewCount` (only if explicitly observed); omit unverified numbers.
4. **Schema Safety Check:** Confirm no `AggregateRating` or `Review` JSON-LD was added for external ratings.
5. **Matcher Verification:** Rebuild (`ASTRO_TELEMETRY_DISABLED=1 npm run build`) and test `POST /api/bot-match` for both valid city/service queries and out-of-scope Wave 2 queries.
