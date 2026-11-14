# FaceOnTrend operating rules

## Scope and invariants

- Modify only this project. Do not change the seven original sites or `ai-video-site-starter`.
- Preserve the homepage's black editorial style, vertical video-card row, hover expansion, mobile tap behavior, lazy video loading, and click-through to `/templates/[slug]`.
- Ordinary Demo playback starts on the first click on the video cover or card. Never allow multiple Demo videos to play at once.
- Do not change a template's provider model, exact prompt, reference, supported duration, resolution, aspect ratio, audio, prompt extension, photo ordering, or safety flow without explicit evidence and approval.
- Do not commit, push, deploy, perform a real payment, or submit a paid Wan job automatically.

## Stable template registry

- `lib/config/generationTemplates.ts` is the single registry. An ordinary new hotspot is one configuration entry, not a new page, route, database schema, wallet, auth setup, or payment integration.
- Follow `NEW_TEMPLATE_VARIABLES.md`. Never invent R2 paths, product IDs, pricing, model details, or demo URLs. Commercial-use authorization is the project owner's responsibility and is not represented by a template gate.
- Public demos/references use the existing `vidoro-assets` bucket and `https://assets.vidoro.io`. Customer uploads/results must use the separate private R2 bucket and signed URLs.

## Unified credits

- All active formats use the server-owned duration-and-resolution tiers in `lib/config/pricing.ts`. Never accept a client-supplied credit amount or infer a charge from a Demo/Reference Video.
- Keep the displayed quote and server reservation on the same `getTemplateGenerationCredits()` source. Do not add pricing fields to individual template registry entries.
- All templates share the same Neon-backed wallet. Preserve transaction safety, idempotent reserve/commit/release, failure refunds, duplicate-submit protection, and payment-event idempotency.
- One-Time Pass keeps its independent entitlement workflow and must never also charge Credits for the same generation.

## Platform boundaries

- Neon PostgreSQL is the sole business database. Runtime uses pooled `DATABASE_URL`; migrations use direct `DATABASE_URL_UNPOOLED`. Credentials are server-only.
- Neon Auth is the sole account system and must support Google plus email OTP. A verified Neon user ID is the business owner ID.
- The production application callback is `https://faceontrend.com/api/auth/callback`; keep redirects internal and configure the Neon-managed Google callback exactly as shown by its console.
- Cloudflare R2 is the sole binary store. `vidoro-assets` is public media only; `R2_PRIVATE_BUCKET` has no public/custom domain and stores private customer data under the retained compatibility prefix `private/pioneertemplate/`. Never rename that prefix during a brand or database migration.
- The order’s payment provider (Dodo for new purchases) is the payment authority. Verify raw webhook signatures before writes, then verify site/store, owner, product, currency, amount, and idempotency.
- New Checkout sessions require exact local/remote Product ID, currency, and price parity. Historical and delayed webhooks are validated against their immutable local order snapshots.
- Generation and recovery must not depend on Waffo merchant readiness or prompt scanning. Preserve historical Waffo payment webhooks and order ownership.
- Preserve fal.ai imageutils/nsfw image moderation. Unknown, failed or unavailable image moderation must block generation before paid side effects.

## Verification

- Run `npm run typecheck`, `npm test`, `npm run lint`, `npm run check:template`, and `npm run build` after relevant changes.
- Do not claim Neon, Auth, R2, Waffo, or production readiness without verifying the real external state. Missing console access or credentials is an explicit external blocker.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
