# FaceOnTrend

FaceOnTrend is a shared AI-video template platform built with Next.js, Neon PostgreSQL, Neon Auth, Cloudflare R2, Waffo, and NanoAPI Genjutsu 1.0 motion control.

## Local setup

Copy `.env.example` to an ignored `.env.local` and supply only credentials owned by FaceOnTrend. Runtime database traffic uses pooled `DATABASE_URL`; migrations use direct `DATABASE_URL_UNPOOLED`.

```bash
npm install
npm run db:migrate
npm run dev
```

Neon Auth is mounted at `/api/auth/[...path]`. Configure Google and email OTP in Neon, and allow the production application callback `https://faceontrend.com/api/auth/callback`. Auth credentials and database URLs are server-only.

## Storage boundaries

- Existing public demos and reference videos remain in `vidoro-assets` at `https://assets.vidoro.io`; do not upload duplicates.
- Customer photos and paid results use the separate bucket named by `R2_PRIVATE_BUCKET` under the retained compatibility prefix `private/pioneertemplate/`. Do not rename this prefix: existing database rows point to those objects.
- The private bucket must have no public URL or custom domain. The application issues short-lived signed URLs.
- Production fails closed if Neon or private R2 is unavailable. Local mock storage exists only outside production.
- Real image moderation uses SeeAPI `nsfw-filter-2`; an unavailable or unknown verdict never passes.

## Payments and credits

Every template shares one wallet. Generation prices use the server-owned duration-and-resolution tiers in `lib/config/pricing.ts`; the UI quote and server reservation use the same source. The database provides idempotent hold, commit, release/refund, and purchase functions. Waffo checkout values come from the server catalog, webhook signatures are verified before writes, historical orders retain their original snapshots, and credit issuance is idempotent.

Real generation remains blocked until the Waffo store and matching products are reliably reported as production-enabled. New checkout sessions are additionally blocked unless Waffo reports the same price and currency as the local catalog. A checkout redirect is never treated as payment proof.

## Add a template

Follow [NEW_TEMPLATE_VARIABLES.md](./NEW_TEMPLATE_VARIABLES.md). Add one registry entry in `lib/config/generationTemplates.ts`; homepage cards, `/templates/[slug]`, SEO, supported durations, shared auth/wallet, and server-owned resolution pricing are derived automatically. No new schema, auth system, wallet, or payment route is needed.

## Checks

```bash
npm run typecheck
npm test
npm run lint
npm run check:template
npm run build
```

`npm run db:check` validates the `faceontrend` schema without writing. Fresh databases use `npm run db:migrate`. The in-place production rename is a separate guarded operation: `CONFIRM_FACEONTREND_SCHEMA_RENAME=faceontrend npm run db:migrate:brand`. Run it only as part of a coordinated application cutover, using `DATABASE_URL_UNPOOLED` and a verified recovery branch.
