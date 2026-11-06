# Live payment providers

`PAYMENT_PROVIDER=dodo` sends all new credit-pack and One-Time purchases to Dodo Live. `waffo`, unset, or any other value selects Waffo. This is a server-only environment variable. Requests cannot override it. Environment changes require a new production deployment on Vercel.

Keep all Waffo credentials and both Live endpoints permanently enabled:
- `/api/waffo/webhook`
- `/api/dodo/webhook` (events: payment.succeeded, payment.failed, refund.succeeded)

Dodo requires `DODO_LIVE_API_KEY` (checkout_sessions:write, products:read, payments:read, refunds:read) and `DODO_LIVE_WEBHOOK_SECRET`. Use the existing Live webhook endpoint secret. Sandbox credentials never fulfill Live orders; the old token-gated test Checkout and receipt-only `/api/dodo/test-webhook` are disabled in production.

Dodo catalog: One-Time USD 9.99; Starter USD 29.90 / 1000; Creator USD 49.90 / 1800; Pro USD 99.90 / 3800. Exact remote product prices are checked before checkout creation. Localized currency, conversion, charm pricing, and tax are calculated by Dodo's configured business settings, not by this application.

## Immutable order binding

Existing Waffo order snapshots remain unchanged. New Dodo orders store `dodo:<product_id>` in the existing product_id column and a JSON session binding in gateway_order_id. No database migrations are required. Never edit these snapshots manually. Delivery uses the original order, not the currently selected provider or current product catalog.

Dodo verifies the raw webhook signature and timestamp, retrieves the payment/refund from the authenticated Live API, checks business, session, owner, product, quantity, USD order baseline, and payment status. Actual customer charge and settlement amounts/currencies/tax are retained separately in gateway_order_id. Foreign-currency totals are never compared directly with the USD product price. Transactional order locks and existing credit/entitlement functions prevent duplicate delivery.

Failed payments do not grant rights. Full refunds reverse the original purchase using existing wallet/entitlement behavior. Refund-before-payment deliveries are fulfilled and reversed in one transaction. As with existing Waffo handling, partial refunds require manual reconciliation; they do not automatically revoke a complete pass/pack. Already consumed entitlements cannot be undone; credit reversals follow the existing remaining-balance policy.

## Rollback

Set Production PAYMENT_PROVIDER to waffo and redeploy the same code. Keep Dodo credentials and webhook enabled so previously created Dodo orders can finish and be refunded. Do not roll back to code that lacks the Dodo webhook after accepting Dodo purchases.

## Verification boundaries

Automated tests use an isolated local Postgres-compatible engine and synthetic signed notifications, including duplicate success/refund, rejected ownership and currency data, failed payments, and refund-before-payment. Live Checkout creation and localized previews do not prove a charged-payment lifecycle. Do not claim a real paid end-to-end test without an authorized real payment.
