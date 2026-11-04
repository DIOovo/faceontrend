# Add a FaceOnTrend format

New formats use one registry entry in `lib/config/generationTemplates.ts`. Do not create a page, route, card component, pricing rule, checkout handler, wallet, database table, or provider adapter for an ordinary new format.

Copy one existing entry with the same `generationMode`, then replace its values with verified values from the source project:

```ts
{
  id: "new-template-ai",
  display: {
    order: 8,
    publishedAt: "2026-11-01T14:28:25+08:00", // Actual first public launch; keep fixed afterward.
    updatedAt: "2026-11-01T14:28:25+08:00",
    title: "New Template",
    pageTitle: "New Template AI Video Generator",
    seoTitle: "New Template AI Video Generator | FaceOnTrend",
    seoDescription: "A factual search description using only the template's photo count, duration, aspect ratio, resolution, and purchase flow.",
    shortTitle: "NT",
    category: "Dance video",
    description: "One concise public description.",
    destinationUrl: "https://verified-original-site.example",
    posterUrl: "/posters/new-template-ai.webp",
    collection: "Dance & music",
    tone: "blue",
    previewVideoUrl: "https://assets.vidoro.io/verified-folder/preview.mp4",
    // Optional. Only for local review; never used for billing.
    localDemo: { sourceFile: "new-template.mp4", posterSeconds: 1 },
  },
  title: {
    en: "Provider-facing template name",
    es: "Provider-facing template name",
    de: "Provider-facing template name",
    it: "Provider-facing template name",
  },
  model: "wan3.0-video",
  prompt: "Exact provider prompt",
  durationSeconds: [10],
  resolutions: ["720P"],
  aspectRatios: ["9:16"],
  audio: true,
  promptExtend: false,
  referenceByDuration: {
    10: "https://assets.vidoro.io/verified-folder/reference.mp4",
  },
  generationMode: "reference-edit",
  // Optional when a format requires more than one photo. Defaults to 1.
  minPhotos: 1,
  maxPhotos: 1,
  trustedReferenceUrlPrefixes: [
    "https://assets.vidoro.io/verified-folder/",
  ],
}
```

## What is automatic

Homepage Latest uses `display.publishedAt`, includes all public templates from the last 7 × 24 hours, and expires them automatically. Use the actual first launch time (including timezone) when adding a video. Keep it unchanged when updating SEO, demos, references, or generation settings; `updatedAt` remains the separate sitemap/copy revision time. Expired videos remain in All templates. An empty Latest section never hides the collection navigation.

Popular picks is owner-managed only: edit `POPULAR_TEMPLATE_SLUGS` in `lib/config/homeCollections.ts` in the desired order. New videos do not enter Popular picks automatically. The current selection is retained until the owner requests a change.

Existing imported templates were initialized from this repository's initial import (2026-11-02); Jisoo and Fancy Cafe use the commit that first made them public (2026-11-03). These dates do not claim to predate the project's Git history.

One valid registry entry automatically creates:

- the homepage card and collection filter membership;
- `/templates/[slug]` and optional legacy routes;
- the Demo player and optional local Demo override;
- duration and resolution selectors;
- `durationSeconds × 10` credit display and server-side charge;
- the shared authenticated wallet and purchase entry;
- Reserve / Commit / Release behavior and idempotency protection;
- One-Time Pass support when the shared product is configured;
- sitemap entries and metadata;
- server validation, moderation and the existing Wan 3.0 request path.

## Generation modes

- `reference-edit`: one or more ordered identity photos plus the duration-matched reference video.
- `reference-images`: two or more ordered identity photos and Prompt only; SeeAPI uses `reference-to-video` without a reference video.
- `image-scene`: one photo and Prompt only; no reference video is sent.
- `dance-edit`: one to five ordered photos plus the duration-matched reference video. The server builds and moderates the exact ordered dancer prompt it submits.

Set `minPhotos` and `maxPhotos` to the same value when a format requires an exact photo count. Both Credits and One-Time flows enforce the range on the server.

An ordinary new format should select one of these modes. A genuinely new provider or a fundamentally different input type is an explicit platform capability, not a template configuration change.

## Required checks

1. Put any local review file in `demovideo/` and its poster in `public/posters/`.
2. Run `npm run media:prepare -- new-template-ai` when `localDemo` is present.
3. Run `npm run template:check` for fast registry validation.
4. Keep `display.publicPage: false` until its Prompt, provider compatibility, and required references are technically verified; remove that override to publish and enable the template.
5. Run `npm run typecheck`, `npm test`, `npm run lint`, `npm run check:template`, and `npm run build` before release.

Commercial-use authorization is managed by the project owner and is not a template field or an automatic generation gate.

Do not add `credits_per_second`, a credit rate, price, Waffo Product ID, user data, order data, or credentials to a template. Every format inherits the FaceOnTrend wallet; its supported duration-and-resolution combinations must be added to the shared server-owned pricing table in `lib/config/pricing.ts`.
