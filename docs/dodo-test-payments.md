# Dodo One-Time Pass sandbox

This phase creates sandbox Checkout sessions and verifies webhook deliveries only.
It does **not** create local orders, grant a pass, start generation, or write Neon.
Waffo and the existing UI remain the production payment flow.

## Preview configuration

Set these server-only variables on the isolated Preview deployment:

- `DODO_TEST_ENABLED=true` (defaults to disabled; Production is hard-blocked)
- `DODO_TEST_API_KEY`: Dodo Test API key
- `DODO_TEST_ONE_TIME_PRODUCT_ID`: existing $9.99 USD one-time product
- `DODO_TEST_ACCESS_TOKEN`: random test access token, at least 32 characters
- `DODO_TEST_WEBHOOK_SECRET`: signing secret from the manually created Test webhook
- Existing `ONE_TIME_SESSION_SECRET`: retained guest session signing secret
- Optional `DODO_TEST_RETURN_URL`: trusted return page. Defaults to this Preview's
  `/pricing?dodo_test=returned`. Returning here is never proof of payment.

Send `POST /api/dodo/checkout` with `Content-Type: application/json`, the
`x-dodo-test-token` header, and the existing One-Time request fields:
`templateId`, `duration`, `resolution`, `aspectRatio`. For example:
`{"templateId":"window-peeper-ai","duration":14,"resolution":"720P","aspectRatio":"9:16"}`.
Other fields (including product ID, amount, currency, metadata) are rejected.
The SDK retrieves the configured product and checks $9.99 USD, fixed one-time
pricing before creating a session on `test_mode`. Dodo handles adaptive currency
and charm pricing; this code sends no override.

Manually create a **Test** webhook for `<preview>/api/dodo/test-webhook`, selecting
`payment.succeeded` and `payment.failed`, then set its signing secret above and
redeploy the Preview. Missing configuration returns 503; missing, stale, invalid,
or body-mismatched signatures return 401. A valid signed delivery returns
`received: true, fulfillmentEnabled: false`. All event types are receipt-only.
Delivery replay has no business side effects; receipts are not durably stored in
this phase. Future fulfillment needs persistent order snapshots and idempotency
before this endpoint can grant anything.

Vercel Preview protection may block Dodo delivery before it reaches the route.
If a public POST redirects to Vercel login or returns a protection error, report
that blocker; do not disable project protection. Do not use a browser bypass
cookie as evidence that Dodo can deliver webhooks.

No Dashboard product, webhook, real payment, or migration is created by this code.
