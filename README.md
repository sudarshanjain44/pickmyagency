# FindMyAgency

A **Broad Brand + Multi-Vertical Rollout** agency discovery platform built with **Astro SSR (`@astrojs/node`)**, **Tailwind CSS**, **SQLite (`better-sqlite3`)**, and **Drizzle ORM**.

## Architecture

- **Database & Auto-Seed (`src/db/schema.ts`, `src/db/index.ts`, `src/db/seed.ts`)**
  - Stores `verticals`, `agencies`, `users`, `sessions`, `agency_claims`, `match_requests`, `lead_assignments`, and `analytics_events` in `./data/findmyagency.db`.
  - Cold start automatically creates tables and seeds initial verticals/agencies from `src/content/` plus demo accounts.
- **Auth & Role Protection (`src/lib/auth.ts`, `src/middleware.ts`)**
  - Email + password authentication using `crypto.scryptSync` and HTTP-only session cookies (`fma_session`).
  - `/admin` and `/api/admin/*` require `role === 'admin'`.
  - `/dashboard` and `/api/dashboard/*` require authenticated sessions.
- **Public & Programmatic Routes**
  - `/`, `/[vertical]/`, `/[vertical]/[specialty]/`, `/agencies/[slug]/` — Served live from SQLite.
  - `/go/[slug]` — Logs `outbound_click` attribution events and redirects (`302`) to the agency's website.
  - `/match/` (`POST /api/match`) & `/submit/` (`POST /api/claims`) — Persist buyer match briefs and agency claims/sponsorship inquiries.
  - `/sitemap.xml` — Dynamically generated from active verticals, specialties, published agencies, and guides.
- **Portals**
  - `/admin` — Claims moderation queue, buyer match lead routing, agency verification & featured sponsorship slot manager, and Wave 1/Wave 2 vertical activation toggles.
  - `/dashboard` — Agency self-serve profile editor, matched leads inbox, and profile view / outbound click attribution analytics.

## Local Development

```bash
npm install
npm run dev
```

Build and run the standalone Node SSR server:

```bash
npm run build
node ./dist/server/entry.mjs
```

### Seeded Demo Accounts (Local)
- **Admin CMS (`/admin`):** `admin@findmyagency.local` / `Admin123!`
- **Agency Portal (`/dashboard`, HTD Health):** `htd@htdhealth.com` / `Agency123!`
