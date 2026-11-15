# Payment return and generation recovery

The order status endpoint remains the payment authority; a successful redirect is never payment proof. The existing transaction locks and provider idempotency keys remain unchanged.

## Implemented

- Template checkout saves selected photos in browser IndexedDB under the returned order ID. The claim page restores only the matching template, retaining empty subject slots. Users review photos and authorize submission themselves. Failed storage never blocks checkout.
- Drafts can be restored for 24 hours, are limited to six photos and 4 MiB total, and only the most recent checkout draft is retained. Expired drafts are removed when read; successful completion, terminal payment status, or the Clear action deletes the draft. Files can remain physically stored while the browser is closed, so the UI states restoration availability rather than promising timed background deletion. Browser data clearing, another checkout, or storage restrictions can prevent restoration.
- Claim-page photo changes are saved for refresh recovery. Restored role photos get previews; template-specific slot ordering and moderation still apply on the server.
- An immediate submission lock prevents duplicate requests from rapid clicks. After any submission response, the UI checks order state before allowing another submit. Unknown responses never promise that a pass was unused or refunded.
- Order polling retries transient network/HTTP/JSON failures while retaining the last known state. Closed payment/workflow states stop polling. A browser refresh resumes from the owned order.
- Pending, queued, generating, failed/retryable, support-review and completed states have separate explanations. Failed generation restores a use only when the server reports it available; this is not a cash refund.
- Guest history refreshes automatically, labels queued tasks correctly and distinguishes an unavailable history request from an empty order list.
- Credit purchase confirmation preserves the order URL on timeout and offers a retry. It clears the payment query only after a confirmed paid state.

## Validation boundaries

Unit tests cover draft limits/expiry/template isolation, unavailable browser storage, closed versus active order polling and honest handling of unknown submission outcomes. Browser QA uses local fake order responses and a synthetic image: transient offline recovery, role-photo restoration, two clicks yielding one POST, queued status, failed-generation retry and mobile overflow. No real checkout or paid generation is submitted.

Existing server payment and generation reporting remains at the verified fulfillment and job-result boundaries. These UI changes do not backfill historical analytics or prove any production order was paid or delivered. Publishing requires the repository's explicit approval step.
