# Template interaction analytics

Scope: `/templates/jisoo-addicted-dance-ai` and `/templates/first-time-in-a-fancy-cafe-ai` only. Existing scripts continue to collect pageviews; this change does not send extra pageviews.

Both Plausible and Umami receive the same events:

| Event | Meaning |
| --- | --- |
| `template_generate_click` | Clicked Generate video, before validation; not a successful generation |
| `template_one_time_click` | Clicked Buy One-Time Pass; not a completed payment |
| `template_pricing_click` | Clicked a pricing link in the generator, header, or footer |
| `template_upload_click` | Opened an upload/replace control; not proof a photo was uploaded |
| `template_duration_change` | Selected a different duration |
| `template_resolution_change` | Selected a different resolution |
| `template_video_play` | First playback of each hero/demo video per page mount; loops are not counted |

Properties: `template` (slug), `duration` (seconds), `resolution`, `credits`. Upload clicks add `slot` (1/2); pricing/video events add `location`; selection changes add `value`. No photos, filenames, user IDs, order IDs, credentials, or emails are included.

## Dashboard setup

- Plausible: sign in at https://analytics.blurb.cam, open FaceOnTrend site settings → Goals → Add goal → Custom event. Add each exact event name from the table. After release, use Goal conversions and filter by page or `template`. Custom-property breakdowns depend on the installed Plausible version/plan.
- Umami: open the FaceOnTrend website at https://umami.blurb.cam, then Events. Inspect event properties to filter by `template`, duration, resolution, or location. No separate event-goal registration is required for Umami event collection.

On 2026-11-04, all seven custom event goals were created and verified in the FaceOnTrend Plausible dashboard using Ego. They have Chinese display labels for generation, one-time purchase, pricing, uploads, duration, resolution, and example playback. All seven properties (`template`, `duration`, `resolution`, `credits`, `slot`, `location`, `value`) were also registered and verified after reload. Changes must be committed, pushed, and deployed before production traffic sends these new events. Browser blockers or tracker load failures can suppress analytics; they never block the actual button action.

## Verification

Local browser tests replaced both tracker functions with collectors and verified matching events and properties, including Jisoo 23s / 720P / 383 credits and Fancy Cafe 21s / 1080P / 980 credits. Paid actions were prevented during these checks. These checks verify browser dispatch, not ingestion by the production analytics services.
