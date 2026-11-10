# FaceOnTrend conversion tracking

The shared client helper sends events to PVUV, Plausible and Umami. PVUV uses its public `pvuv("event", name, properties)` API and a bounded pre-load queue. Tracker errors do not block the product. No email, photo name, caption text, private media URL, payment token, order ID or job ID is included in custom event properties. Order/job IDs are used only in local browser deduplication keys.

## Events

| Event | Trigger |
| --- | --- |
| template_card_click | Open a template link, or select a homepage preview card |
| template_video_play | First actual playback per demo element per route visit |
| pricing_click | Click an internal /pricing link |
| upload_click | Open a template photo picker |
| photo_selected | A file input receives one or more files (not a successful server upload) |
| generation_option_changed | Change a template duration, resolution or version selector |
| generate_click | Click generate; includes attempts blocked by client validation |
| generation_started | Credits API returns a job ID, or a paid guest job is observed queued/processing/succeeded |
| generation_completed | Server job status is succeeded; guest delivery must also expose its authorized result |
| generation_failed | Server job status is failed; not a transient polling/network error |
| purchase_click | Click a One-Time Pass or Credits purchase button |
| checkout_created | Checkout API returns a hosted checkout URL |
| purchase_completed | Authenticated/guest-authorized order-status response confirms paid |
| download_click | Click a result download link (not proof the file finished downloading) |

Existing template_* events for Jisoo/Cafe remain for older dashboards. New generic events cover every template. Demo playback is not counted twice on these two pages.

Properties depend on the event: template, location, resolution, duration, count, slot, product and purchase_mode. `one_time` and `credits` identify the purchase workflow, not the payment processor. Do not infer Dodo/Waffo or actual settlement currency from browser tracking.

## Saved PVUV funnels

- 积分包购买: /pricing -> purchase_click -> checkout_created -> purchase_completed. All event steps require purchase_mode=credits.
- 单次包购买: purchase_click -> checkout_created -> purchase_completed. All steps require purchase_mode=one_time. Covers pricing and template page entry points.
- 视频生成与下载: photo_selected -> generate_click -> generation_started -> generation_completed -> download_click.

The last funnel follows the generation workflow. For guests, payment happens before the photo upload and should be analyzed separately in the purchase funnel.

## Coverage and verification

This is browser-observed analytics, not a financial ledger. A payment without a return visit, a blocked tracker, a different browser, or cleared browser storage can be missing or duplicated. Payment truth remains the existing signed Webhooks and database. No server-to-server reporting credentials, database tables or Webhook modifications were added.

Conversions are deduplicated by order/job in localStorage, with an in-memory fallback and a bounded pre-load queue. Tracker errors do not change payment or generation outcomes. Browser-only fake responses were used to check events without creating real payments or paid AI jobs. Fake tests must not send events to production collectors.

After deployment, verify new real interactions appear in PVUV's event health view and that event names and properties match the funnels. Old missing events cannot be backfilled by renaming funnel steps. A paid status screenshot or a return URL alone is not proof of a conversion.
