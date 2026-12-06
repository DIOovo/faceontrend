import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";
import {
  R2_VIDEO_BUCKET, R2_VIDEO_ORIGIN, getDemoVideoUrls, getGeneratorDemoVideoUrl, r2VideoUrl,
  resolveReferenceVideoSource, videoConfig, videoConfigurationReady,
} from "../lib/config/video.ts";
import { BUCKETS, scopedStoragePath } from "../lib/storage.ts";

const editable = [
  "lib/config/site.ts", "lib/config/siteProfile.ts", "lib/config/video.ts", "lib/config/pricing.ts", "lib/config/seo.ts",
  "content/en.ts", "content/es.ts", "content/de.ts", "content/it.ts",
];

test("the generated configuration layer and localized content files exist", async () => {
  for (const file of editable) await access(new URL(`../${file}`, import.meta.url));
});

test("FaceOnTrend exposes the available server-owned generation configurations", () => {
  assert.equal(videoConfigurationReady(), true);
  const availableTemplates = videoConfig.templates.filter((template) => template.display.publicPage !== false);
  assert.equal(availableTemplates.length, 78);
  assert.deepEqual(availableTemplates.map((template) => template.id), [
    "damon-salvatore-ai", "window-peeper-ai", "jme-ai-video", "halloween-dance-ai",
    "millionaire-ai", "bulin-47-ai", "bad-times-ai", "ai-arrest-ai", "dime-dime-baby-ai",
    "coffee-making-ai", "jisoo-addicted-dance-ai", "first-time-in-a-fancy-cafe-ai", "end-of-watch-ai", "chipmunks-dance-ai", "flamingo-float-ai", "58th-floor-ai", "2027-new-year-ai-trend", "hop-hop-hop-ai", "first-time-at-a-fancy-restaurant-ai", "money-flex-ai", "bicep-heart-ai", "closing-door-prank-ai", "toc-toc-dance-ai", "wassup-in-a-minute-ai", "my-ride-is-here-ai", "epic-dunk-ai", "burning-bridges-ai", "dame-hombro-ai", "tiny-desk-ai", "fish-cutting-meme-ai", "vossi-bop-ai", "shoulder-carry-ai", "i-love-the-smiths-ai", "can-i-ride-dance-ai", "schooling-seniors-ai", "manchester-united-locker-room-ai", "careless-whisper-car-ai", "shut-up-stormzy-ai", "aint-you-my-gangsta-b-ai", "dito-ang-tingin-ai", "no-scrubs-ai", "drake-hotline-bling-ai", "christmas-pajama-dance-ai", "dancing-dog-pool-party-ai", "celebrity-red-carpet-ai", "hey-boo-come-slide-with-me-ai", "husband-emporium-ai", "gangstas-paradise-ai", "misanthropy-meme-ai", "la-mujer-del-pelotero-ai", "dog-grooming-time-ai", "bigxthaplug-give-it-all-ai", "need-for-speed-ai", "babydoll-dance-ai", "pimpwalk-entrance-ai", "pretend-drive-ai", "king-jin-ai", "dancing-with-santa-ai", "never-let-her-pay-ai", "te-he-perdido-ai", "jingle-bell-brazil-dance-ai", "lil-yachty-walkout-ai", "skibidi-babidi-boo-freestyle-ai", "gta-5-goodbye-ai", "james-bond-reveal-ai", "pet-taxi-ai", "oh-my-carne-asada-ai", "riding-lion-ai", "dropped-truck-gta-6-ai", "bandit-juice-wrld-ai", "waiting-on-my-fries-ai", "the-box-ai", "eight-legends-ai", "ice-ice-baby-dance-ai", "365-elevator-ai", "heaven-hug-ai", "kung-fu-turkey-ai", "shake-it-off-dance-ai",
  ]);
  assert.equal(videoConfig.templates.filter((template) => template.display.publicPage).length, 5);
  assert.equal(videoConfig.templates.find((template) => template.id === "window-peeper-ai")?.generationMode, "reference-edit");
  assert.equal(videoConfig.templates.find((template) => template.id === "halloween-dance-ai")?.maxPhotos, 5);
  assert.deepEqual(videoConfig.templates.find((template) => template.id === "bad-times-ai")?.durationSeconds, [15]);
  assert.deepEqual(videoConfig.templates.find((template) => template.id === "bad-times-ai")?.resolutions, ["480P", "720P", "1080P"]);
  assert.equal(videoConfig.templates.find((template) => template.id === "ai-arrest-ai")?.generationMode, "reference-edit");
  assert.equal(videoConfig.templates.find((template) => template.id === "ai-arrest-ai")?.referenceByDuration[8], "AIArrest/AIArrest-8s.mp4");
  assert.equal(videoConfig.templates.find((template) => template.id === "dime-dime-baby-ai")?.maxPhotos, 1);
  assert.equal(videoConfig.templates.find((template) => template.id === "gemini-rain-couple-ai")?.generationMode, "reference-edit");
  assert.deepEqual(videoConfig.templates.find((template) => template.id === "gemini-rain-couple-ai")?.referenceByDuration, { "5": "GeminiRainCouple/couple.mp4" });
  assert.equal(videoConfig.templates.find((template) => template.id === "gemini-rain-couple-ai")?.minPhotos, 2);
  assert.equal(videoConfig.templates.find((template) => template.id === "gemini-rain-couple-ai")?.maxPhotos, 2);
  assert.match(videoConfig.templates.find((template) => template.id === "gemini-rain-couple-ai")?.prompt ?? "", /Video 1/);
  assert.equal(videoConfig.templates.find((template) => template.id === "gemini-rain-couple-ai")?.display.publicPage, false);
  assert.equal(videoConfigurationReady("gemini-rain-couple-ai"), false);
  assert.equal(videoConfigurationReady("jisoo-addicted-dance-ai"), true);
  assert.equal(videoConfigurationReady("first-time-in-a-fancy-cafe-ai"), true);
  const coffee = videoConfig.templates.find((template) => template.id === "coffee-making-ai");
  assert.equal(coffee?.generationMode, "reference-edit");
  assert.equal(coffee?.minPhotos, 2);
  assert.equal(coffee?.maxPhotos, 2);
  assert.equal(coffee?.referenceByDuration[15], "CoffeeMakingAI/CoffeeMakingAIreference.mp4");
  assert.deepEqual(coffee?.durationSeconds, [15]);
  assert.deepEqual(videoConfig.trustedReferenceUrlPrefixes, []);
  assert.equal(getGeneratorDemoVideoUrl(), undefined);
  assert.deepEqual(getDemoVideoUrls(), []);
});

test("the optional generator Demo is independent from the ordinary Demo list", () => {
  assert.equal(getGeneratorDemoVideoUrl({}), undefined);
  assert.equal(getGeneratorDemoVideoUrl({ generatorDemoVideoUrl: "" }), undefined);
  assert.equal(getGeneratorDemoVideoUrl({ generatorDemoVideoUrl: " https://assets.vidoro.io/site/main.mp4 " }), "https://assets.vidoro.io/site/main.mp4");
  assert.deepEqual(getDemoVideoUrls({ demoVideoUrls: ["ordinary.mp4"] }), ["ordinary.mp4"]);
});

test("demo video arrays support any count and retain the legacy single URL fallback", () => {
  assert.deepEqual(getDemoVideoUrls({ demoVideoUrls: [] }), []);
  assert.deepEqual(getDemoVideoUrls({ demoVideoUrls: ["one.mp4"] }), ["one.mp4"]);
  assert.deepEqual(getDemoVideoUrls({ demoVideoUrls: ["one.mp4", "two.mp4", "three.mp4", "four.mp4"] }), [
    "one.mp4", "two.mp4", "three.mp4", "four.mp4",
  ]);
  assert.deepEqual(getDemoVideoUrls({ demoVideoUrl: "legacy.mp4" }), ["legacy.mp4"]);
  assert.deepEqual(getDemoVideoUrls({ demoVideoUrls: [], demoVideoUrl: "legacy.mp4" }), []);
});

test("demo cards play on the first user action and keep only one video active", async () => {
  const card = await readFile(new URL("../components/content/VideoExampleCard.tsx", import.meta.url), "utf8");
  assert.match(card, /^"use client";/);
  assert.match(card, /await video\.play\(\)/);
  assert.match(card, /video\.muted = false/);
  assert.match(card, /video\.muted = true/);
  assert.match(card, /activeDemoVideo && activeDemoVideo !== video/);
  assert.match(card, /playbackAttempts\.get\(video\) !== attempt/);
  assert.match(card, /video\.pause\(\)/);
  assert.match(card, /video\.currentTime = 0/);
  assert.match(card, /playsInline/);
  assert.match(card, /preload=\{autoPlayMuted \? "auto" : "none"\}/);
  assert.match(card, /autoPlay=\{autoPlayMuted\}/);
  assert.match(card, /muted=\{autoPlayMuted\}/);
  assert.match(card, /featured \? "object-contain" : "object-cover"/);
  assert.match(card, /onError=/);
  assert.match(card, /controls/);
  assert.match(card, /useEffect\(\(\) => \{/);
  assert.match(card, /return \(\) => \{/);

  const agents = await readFile(new URL("../AGENTS.md", import.meta.url), "utf8");
  assert.match(agents, /first click on the video cover or card/);
  assert.match(agents, /Never allow multiple Demo videos to play at once/);
});

test("reference videos use private R2 paths or explicitly trusted HTTPS URLs", async () => {
  const trusted = ["https://assets.example.com/templates/"];

  assert.deepEqual(resolveReferenceVideoSource("demo/reference.mp4", trusted), {
    type: "storage",
    path: "demo/reference.mp4",
  });
  assert.deepEqual(resolveReferenceVideoSource("https://assets.example.com/templates/reference.mp4", trusted), {
    type: "https",
    url: "https://assets.example.com/templates/reference.mp4",
  });

  for (const value of [
    "http://assets.example.com/templates/reference.mp4",
    "https://assets.example.com.evil.test/templates/reference.mp4",
    "https://assets.example.com/templates-evil/reference.mp4",
    "https://assets.example.com/templates/reference.txt",
    "https://assets.example.com/templates/%2f../reference.mp4",
    "https://",
  ]) {
    assert.throws(() => resolveReferenceVideoSource(value, trusted), /WAN3_REFERENCE_URL_NOT_ALLOWED/);
  }

  const provider = await readFile(new URL("../lib/providers/wan3Video.provider.ts", import.meta.url), "utf8");
  assert.match(provider, /privateObjectRef\(BUCKETS\.templates, reference\.path\)/);
});

test("R2 media uses the fixed Vidoro origin and exact MD paths", () => {
  assert.equal(R2_VIDEO_BUCKET, "vidoro-assets");
  assert.equal(R2_VIDEO_ORIGIN, "https://assets.vidoro.io");
  assert.equal(r2VideoUrl("sample-site", "demo 1.mp4"), "https://assets.vidoro.io/sample-site/demo%201.mp4");
  assert.equal(r2VideoUrl("sample-site/sub", "reference.mp4"), "https://assets.vidoro.io/sample-site/sub/reference.mp4");
  for (const [folder, file] of [["", "a.mp4"], ["../site", "a.mp4"], ["site", "../a.mp4"], ["site?x", "a.mp4"]]) {
    assert.throws(() => r2VideoUrl(folder, file), /R2_VIDEO_PATH_INVALID/);
  }
});

test("private R2 uploads and results use a dedicated non-public namespace", () => {
  assert.equal(scopedStoragePath(BUCKETS.uploads, "user/job.jpg"), "private/pioneertemplate/uploads/user/job.jpg");
  assert.equal(scopedStoragePath(BUCKETS.results, "one-time/result.mp4"), "private/pioneertemplate/outputs/one-time/result.mp4");
  assert.equal(scopedStoragePath(BUCKETS.templates, "reference.mp4"), "private/pioneertemplate/templates/reference.mp4");
});

test("production upload validates file signatures before moderation or storage", async () => {
  const service = await readFile(new URL("../lib/jobs/service.ts", import.meta.url), "utf8");
  const sniff = service.indexOf("sniffImageContentType(photo.data)");
  const moderation = service.indexOf("runNsfwDetection(photo)");
  const upload = service.indexOf("putObject(");
  assert.ok(sniff > -1 && sniff < moderation && sniff < upload);
});

test("Waffo products have no committed fallback IDs", async () => {
  const catalog = await readFile(new URL("../lib/payments/catalog.ts", import.meta.url), "utf8");
  assert.doesNotMatch(catalog, /PRODUCT_ID_DEFAULT|PROD_[A-Za-z0-9]{10,}/);
});

test("trimmed starter environment excludes retired optional features", async () => {
  const env = await readFile(new URL("../.env.example", import.meta.url), "utf8");
  for (const name of [
    "NEXT_PUBLIC_PLAUSIBLE_SCRIPT_URL", "NEXT_PUBLIC_GA_ID", "MODERATION_ADMIN_USER_IDS",
    "REAL_GENERATION_TEST_USER_IDS", "WAFFO_PRODUCT_BUSINESS", "WAFFO_CHECKOUT_ALLOWLIST",
    "WAFFO_PRIVATE_KEY_BASE64", "PUBLIC_FIGURE_GATE_ENABLED", "PUBLIC_FIGURE_MIN_CONFIDENCE",
    "AWS_REGION", "AWS_ACCESS_KEY_ID", "AWS_SECRET_ACCESS_KEY", "CLOUDFLARE_ACCOUNT_ID",
    "CLOUDFLARE_EMAIL_API_TOKEN", "EMAIL_FROM_ADDRESS", "EMAIL_DELIVERY_PROVIDER",
  ]) {
    assert.doesNotMatch(env, new RegExp(`^${name}=`, "m"), `${name} should not be in .env.example`);
  }

  for (const file of [
    "app/moderation-test/page.tsx", "app/api/moderation-test/route.ts",
    "lib/config/publicFigures.ts", "lib/moderation/publicFigureDetection.ts",
    "lib/config/realGenerationAccess.ts", "lib/payments/allowlist.ts",
  ]) {
    await assert.rejects(access(new URL(`../${file}`, import.meta.url)));
  }
});

test("production gates and the stable one-registry workflow are documented", async () => {
  const env = await readFile(new URL("../.env.example", import.meta.url), "utf8");
  assert.match(env, /^GENERATION_PUBLIC_ENABLED=true$/m);
  assert.match(env, /^CREDIT_PURCHASES_ENABLED=true$/m);
  assert.match(env, /^ONE_TIME_PURCHASE_ENABLED=true$/m);
  assert.match(env, /^REAL_GENERATION_ENABLED=1$/m);

  const features = await readFile(new URL("../lib/config/features.ts", import.meta.url), "utf8");
  assert.match(features, /GENERATION_PUBLIC_ENABLED !== "false"/);
  assert.match(features, /CREDIT_PURCHASES_ENABLED !== "false"/);
  assert.match(features, /ONE_TIME_PURCHASE_ENABLED !== "false"/);

  await access(new URL("../NEW_TEMPLATE_VARIABLES.md", import.meta.url));
  await access(new URL("../neon/migrations/0001_faceontrend.sql", import.meta.url));

  const agents = await readFile(new URL("../AGENTS.md", import.meta.url), "utf8");
  assert.match(agents, /Neon PostgreSQL/);
  assert.match(agents, /server-owned duration-and-resolution tiers/);
  assert.match(agents, /\/api\/auth\/callback/);
});

test("production pages contain no template-stage copy or unresolved legal placeholders", async () => {
  const files = [
    "components/content/ConfiguredDocument.tsx", "components/content/ConfiguredLanding.tsx",
    "app/pricing/page.tsx", "app/ai-models/page.tsx", "content/en.ts",
  ];
  const text = (await Promise.all(files.map((file) => readFile(new URL(`../${file}`, import.meta.url), "utf8")))).join("\n");
  assert.doesNotMatch(text, /Starter copy|Coming Soon|before launch|Review this text/i);
  assert.doesNotMatch(text, /\[(AI_PROVIDER|STORAGE_PROVIDER|PAYMENT_PROVIDER|MODERATION_PROVIDER|DATA_RETENTION_POLICY|REFUND_POLICY_DETAILS|GOVERNING_LAW)/);
  assert.match(text, /Gao Heyang/);
  assert.match(text, /Individual \/ Sole Trader/);
});

test("credit checkout remains authenticated and webhook validation remains intact", async () => {
  const checkout = await readFile(new URL("../app/api/waffo/checkout/route.ts", import.meta.url), "utf8");
  const webhook = await readFile(new URL("../app/api/waffo/webhook/route.ts", import.meta.url), "utf8");
  assert.match(checkout, /getVerifiedAuthUser/);
  assert.match(checkout, /LOGIN_REQUIRED/);
  assert.match(checkout, /resolveCatalogProduct/);
  assert.match(webhook, /verifyWaffoWebhook/);
  assert.match(webhook, /notifiedCents/);
  assert.match(webhook, /purchaseCredits/);
});
