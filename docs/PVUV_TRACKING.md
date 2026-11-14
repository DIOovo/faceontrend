# FaceOnTrend PVUV integration

Site: `aeRZ76C4` (`faceontrend.com`). Dedicated Codex connection: `pvuv_faceontrend`; other sites' connections are preserved. No credentials are stored in this repository.

## Recorded flows

```text
One-Time Pass: purchase click → checkout → verified purchase → photo → generate → server start → server success → download
Credits: pricing → checkout → verified purchase
         photo → generate → server start → server success → download
                                      ↘ server failure / service credits returned
```

`purchase`, `refund`, `generation_started`, `generation_succeeded`, `generation_failed`, `identified`, and `signup` are server events. Browser PVUV reporting suppresses the legacy terminal conversions `purchase_completed`, `generation_completed`, `generation_started`, `generation_failed`. Their existing Plausible and Umami reporting remains available. Existing historical browser events are not rewritten.

Both live Dodo and historical Waffo orders are covered. Dodo callbacks run only after validation and the database transaction commits. Waffo callbacks run after its signature, environment, site/store, immutable order, ownership, currency and amount checks and fulfillment. Repeated paid Waffo notifications are revalidated before analytics retries.

Purchase revenue uses the verified customer payment including tax, in its original currency and correct minor-unit scale (for example INR cents, JPY whole yen, KWD fils). It is not the USD catalog baseline, merchant settlement, or net profit. PVUV's documented revenue total supports USD; non-USD figures must be read by their original currency, not silently added as USD. Full cash refunds are separate `refund` goals carrying `refund_amount` and `refund_currency`, with no positive revenue. Partial refunds retain the existing manual reconciliation workflow. Returned service credits are not cash refunds.

Validated `_pv_id` is passed in provider checkout metadata. Guest orders use the same opaque hash of the signed session for payment and generation. Identity is derived only from verified Neon auth or a verified guest cookie, never a submitted request body. Both identities are linked when an account also owns an independent guest pass. Logout clears the previous SDK user cookie; a browser-derived identity resets anonymous attribution. `signup` requires an auth-provider creation timestamp after `PVUV_TRACKING_SINCE`, within seven days; existing users are not relabeled as new registrations.

## Configuration and boundaries

Production Vercel variables: `PVUV_SITE`, sensitive ingest-only `PVUV_INGEST_TOKEN`, `PVUV_TRACKING_SINCE`. Optional `PVUV_EXCLUDED_EMAILS`, `PVUV_EXCLUDED_USER_IDS`; admin email and known test users are excluded. Browser custom events support `faceontrend_analytics_optout=1`; anonymous automatic page views can occur before identity-based exclusion.

Event IDs deterministically deduplicate by provider/order or job/phase. Network delivery makes two bounded attempts using the same ID. Analytics errors do not roll back payments or alter generation outcomes. This is best-effort delivery, without a durable outbox: extended collector outages may lose events. Duplicate verified webhooks retry payment reporting, and job polling retries starts and terminal results when those jobs are revisited. No historical orders are backfilled.

PVUV plan and four saved funnels are configured: single-pass purchases, credit-pack purchases, credits generation/download, and single-pass purchase to generation/download. Review results from the deployed release onward; historical event names differ.

No database migration, template/model/prompt/price change, real payment or paid video request is part of this analytics change. Other concurrent working-tree changes are outside its scope.

Validation: full suite 280/280 passing, typecheck, lint, template checks (53 templates), production build; collector credential verified using an empty batch (no synthetic conversions). The complete live payment/generation path still requires a real customer order after deployment. Local identity and page-navigation smoke tests supplement the automated payment and event tests.

The user explicitly approved committing and pushing this integration on 2026-11-14. Production environment variables and PVUV funnel definitions are prepared. Pushing main triggers the project's existing Vercel deployment workflow; verify its release and live events after deployment.
