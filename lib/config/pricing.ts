import type { NanoBananaResolution } from "./nanoBanana.ts";
import { isAspectRatio } from "./aspectRatios.ts";
import type { AspectRatio } from "./aspectRatios.ts";
import { referencePricingId } from "./referenceVersionIds.ts";
import { siteProfile } from "./siteProfile.ts";
import {
  calculateCreditsRequired,
  isBillableOutputDuration,
} from "./creditPolicy.ts";

export {
  calculateCreditsRequired,
  CREDIT_COST_EXAMPLES,
  CREDITS_PER_OUTPUT_SECOND,
} from "./creditPolicy.ts";

export const PLANS = [
  { id: "starter", priceUsd: siteProfile.creditPacks.starter.priceCents / 100, credits: siteProfile.creditPacks.starter.credits, recommended: false, productEnv: "WAFFO_PRODUCT_STARTER" },
  { id: "creator", priceUsd: siteProfile.creditPacks.creator.priceCents / 100, credits: siteProfile.creditPacks.creator.credits, recommended: true, productEnv: "WAFFO_PRODUCT_CREATOR" },
  { id: "pro", priceUsd: siteProfile.creditPacks.pro.priceCents / 100, credits: siteProfile.creditPacks.pro.credits, recommended: false, productEnv: "WAFFO_PRODUCT_PRO" },
] as const;

export type PlanId = (typeof PLANS)[number]["id"];
export const CHECKOUT_CURRENCY = siteProfile.currency;
export type DurationSeconds = number;
export type ResolutionId = "480P" | "720P" | "1080P";
export const GTA_LOADING_SCREEN_CREDITS = 20;
export const NANO_BANANA_IMAGE_CREDITS = { "1K": 10, "2K": 20, "4K": 30 } satisfies Record<NanoBananaResolution, number>;
export type { AspectRatio } from "./aspectRatios.ts";

export const RESOLUTIONS: { id: ResolutionId; label: string }[] = [
  { id: "480P", label: "480P" },
  { id: "720P", label: "720P HD" },
  { id: "1080P", label: "1080P Full HD" },
];

// Bailian cost constants only cover the resolutions Bailian actually supports.
// There is deliberately no 1080P entry: NanoAPI jobs record their own USD usage.
export const PROVIDER_CNY_PER_SECOND: Partial<Record<ResolutionId, number>> = {
  "480P": 0.3,
  "720P": 0.6,
};

export function getPlan(id: string) { return PLANS.find((plan) => plan.id === id); }
function positiveEnvInt(name: string): number | null {
  const value = Number(process.env[name]);
  return Number.isSafeInteger(value) && value > 0 ? value : null;
}
export function getConfiguredPlan(id: PlanId) {
  const plan = getPlan(id);
  if (!plan) return null;
  const upper = id.toUpperCase();
  const priceCents = positiveEnvInt(`CREDIT_PACK_${upper}_PRICE_CENTS`);
  const credits = positiveEnvInt(`CREDIT_PACK_${upper}_CREDITS`);
  if (!priceCents || !credits) return null;
  return { ...plan, priceUsd: priceCents / 100, credits };
}
export function getConfiguredPlans() {
  return PLANS.map((plan) => getConfiguredPlan(plan.id)).filter((plan): plan is NonNullable<typeof plan> => Boolean(plan));
}

/**
 * Reference pack for the generator's USD equivalence estimate: the recommended
 * pack when configured, otherwise the first configured pack. Undefined when no
 * pack is configured, which hides the estimate entirely.
 */
export function getCreditPackReference() {
  const plans = getConfiguredPlans();
  const plan = plans.find((item) => item.recommended) ?? plans[0];
  if (!plan) return undefined;
  return {
    packLabel: plan.id.charAt(0).toUpperCase() + plan.id.slice(1),
    priceUsd: plan.priceUsd,
    packCredits: plan.credits,
  } as const;
}
/** Legacy fallback for code paths without a registered template quote. */
export function getGenerationCredits(duration: DurationSeconds, _resolution?: ResolutionId) {
  void _resolution;
  return calculateCreditsRequired(duration);
}

const RESOLUTION_TIER_LABELS: Record<ResolutionId, string> = {
  "480P": "480P Standard",
  "720P": "720P HD",
  "1080P": "1080P Full HD",
};

/**
 * Resolution-tiered credit quotes for every active template. Prices scale
 * proportionally to each template's reference duration, anchored on the
 * original 15-second Coffee Making tiers (100 / 250 / 700) and rounded to
 * whole credits. Multi-duration templates list per-duration prices in
 * creditsByDuration. Keyed by template id, not by registry fields, so the
 * template registry stays free of pricing metadata.
 */
type ResolutionCreditMap = Partial<Record<ResolutionId, number>>;
const RESOLUTION_CREDIT_TIERS: Record<
  string,
  {
    durationSeconds: readonly number[];
    creditsByResolution: ResolutionCreditMap;
    creditsByDuration?: Partial<Record<number, ResolutionCreditMap>>;
  }
> = {
  "skibidi-babidi-boo-freestyle-ai": { durationSeconds: [30], creditsByResolution: { "480P": 200, "720P": 500, "1080P": 1400 } },
  "gta-5-goodbye-ai": { durationSeconds: [15], creditsByResolution: { "480P": 100, "720P": 250, "1080P": 700 } },
  "james-bond-reveal-ai": { durationSeconds: [10], creditsByResolution: { "480P": 67, "720P": 167, "1080P": 467 } },
  "ice-ice-baby-dance-ai": { durationSeconds: [12], creditsByResolution: { "720P": 200 } },
  "365-elevator-ai": { durationSeconds: [14], creditsByResolution: { "480P": 93, "720P": 233, "1080P": 653 } },
  "heaven-hug-ai": { durationSeconds: [10], creditsByResolution: { "480P": 67, "720P": 167, "1080P": 467 } },
  "kung-fu-turkey-ai": { durationSeconds: [10], creditsByResolution: { "480P": 67, "720P": 167, "1080P": 467 } },
  "shake-it-off-dance-ai": { durationSeconds: [13], creditsByResolution: { "480P": 87, "720P": 217 } },
  "riding-lion-ai": { durationSeconds: [5], creditsByResolution: { "480P": 33, "720P": 83, "1080P": 233 } },
  "dropped-truck-gta-6-ai": { durationSeconds: [10], creditsByResolution: { "480P": 67, "720P": 167, "1080P": 467 } },
  "bandit-juice-wrld-ai": { durationSeconds: [15], creditsByResolution: { "480P": 100, "720P": 250, "1080P": 700 } },
  "waiting-on-my-fries-ai": { durationSeconds: [22], creditsByResolution: { "480P": 147, "720P": 367, "1080P": 1027 } },
  "the-box-ai": { durationSeconds: [19], creditsByResolution: { "480P": 127, "720P": 317, "1080P": 887 } },
  "eight-legends-ai": { durationSeconds: [13], creditsByResolution: { "480P": 87, "720P": 217, "1080P": 607 } },
  "oh-my-carne-asada-ai": { durationSeconds: [13], creditsByResolution: { "480P": 87, "720P": 217, "1080P": 607 } },
  "pet-taxi-ai": { durationSeconds: [5], creditsByResolution: { "480P": 33, "720P": 83 } },
  "lil-yachty-walkout-ai": { durationSeconds: [24], creditsByResolution: { "480P": 160, "720P": 400, "1080P": 1120 } },
  "jingle-bell-brazil-dance-ai": { durationSeconds: [15], creditsByResolution: { "480P": 100, "720P": 250, "1080P": 700 } },
  "te-he-perdido-ai": { durationSeconds: [15], creditsByResolution: { "480P": 100, "720P": 250, "1080P": 700 } },
  "never-let-her-pay-ai": { durationSeconds: [11], creditsByResolution: { "480P": 73, "720P": 183, "1080P": 513 } },
  "dancing-with-santa-ai": { durationSeconds: [15], creditsByResolution: { "480P": 100, "720P": 250, "1080P": 700 } },
  "king-jin-ai": { durationSeconds: [10], creditsByResolution: { "480P": 67, "720P": 167, "1080P": 467 } },
  "pretend-drive-ai": { durationSeconds: [15], creditsByResolution: { "480P": 100, "720P": 250, "1080P": 700 } },
  "pimpwalk-entrance-ai": { durationSeconds: [14], creditsByResolution: { "480P": 93, "720P": 233, "1080P": 653 } },
  "need-for-speed-ai": { durationSeconds: [10, 20, 30], creditsByResolution: {}, creditsByDuration: { 10: { "480P": 67, "720P": 167, "1080P": 467 }, 20: { "480P": 133, "720P": 333, "1080P": 933 }, 30: { "480P": 200, "720P": 500, "1080P": 1400 } } },
  "babydoll-dance-ai": { durationSeconds: [10, 20, 30], creditsByResolution: {}, creditsByDuration: { 10: { "480P": 67, "720P": 167, "1080P": 467 }, 20: { "480P": 133, "720P": 333, "1080P": 933 }, 30: { "480P": 200, "720P": 500, "1080P": 1400 } } },
  "la-mujer-del-pelotero-ai": { durationSeconds: [11], creditsByResolution: { "480P": 73, "720P": 183, "1080P": 513 } },
  "bigxthaplug-give-it-all-ai": { durationSeconds: [10, 20, 30], creditsByResolution: {}, creditsByDuration: { 10: { "480P": 67, "720P": 167, "1080P": 467 }, 20: { "480P": 133, "720P": 333, "1080P": 933 }, 30: { "480P": 200, "720P": 500, "1080P": 1400 } } },
  "dog-grooming-time-ai": { durationSeconds: [10], creditsByResolution: { "480P": 67, "720P": 167, "1080P": 467 } },
  "misanthropy-meme-ai": { durationSeconds: [8], creditsByResolution: { "480P": 53, "720P": 133, "1080P": 373 } },
  "gangstas-paradise-ai": { durationSeconds: [30], creditsByResolution: { "480P": 200, "720P": 500, "1080P": 1400 } },
  "husband-emporium-ai": { durationSeconds: [22], creditsByResolution: { "480P": 147, "720P": 367, "1080P": 1027 } },
  "hey-boo-come-slide-with-me-ai": { durationSeconds: [28], creditsByResolution: { "480P": 187, "720P": 467, "1080P": 1307 } },
  "celebrity-red-carpet-ai": { durationSeconds: [10], creditsByResolution: { "480P": 67, "720P": 167, "1080P": 467 } },
  "dancing-dog-pool-party-ai": { durationSeconds: [13], creditsByResolution: { "480P": 87, "720P": 217, "1080P": 607 } },
  "christmas-pajama-dance-ai": { durationSeconds: [15], creditsByResolution: { "480P": 100, "720P": 250, "1080P": 700 } },
  "drake-hotline-bling-ai": { durationSeconds: [18], creditsByResolution: { "480P": 120, "720P": 300, "1080P": 840 } },
  "no-scrubs-ai": { durationSeconds: [22], creditsByResolution: { "480P": 147, "720P": 367, "1080P": 1027 } },
  "dito-ang-tingin-ai": { durationSeconds: [14], creditsByResolution: { "480P": 93, "720P": 233, "1080P": 653 } },
  "aint-you-my-gangsta-b-ai": { durationSeconds: [10], creditsByResolution: { "480P": 67, "720P": 167, "1080P": 467 } },
  "shut-up-stormzy-ai": { durationSeconds: [26], creditsByResolution: { "480P": 173, "720P": 433, "1080P": 1213 } },
  "careless-whisper-car-ai": { durationSeconds: [15], creditsByResolution: { "480P": 100, "720P": 250, "1080P": 700 } },
  "schooling-seniors-ai": { durationSeconds: [10], creditsByResolution: { "480P": 67, "720P": 167, "1080P": 467 } },
  "manchester-united-locker-room-ai": { durationSeconds: [10], creditsByResolution: { "480P": 67, "720P": 167, "1080P": 467 } },
  "can-i-ride-dance-ai": {
    durationSeconds: [10],
    creditsByResolution: { "480P": 67, "720P": 167, "1080P": 467 },
  },
  "i-love-the-smiths-ai": {
    durationSeconds: [19],
    creditsByResolution: { "480P": 127, "720P": 317, "1080P": 887 },
  },
  "shoulder-carry-ai": {
    durationSeconds: [9],
    creditsByResolution: { "480P": 60, "720P": 150, "1080P": 420 },
  },
  "vossi-bop-ai": {
    durationSeconds: [21],
    creditsByResolution: { "480P": 140, "720P": 350, "1080P": 980 },
  },
  "fish-cutting-meme-ai": {
    durationSeconds: [7],
    creditsByResolution: { "480P": 47, "720P": 117, "1080P": 327 },
  },
  "tiny-desk-ai": {
    durationSeconds: [19],
    creditsByResolution: { "480P": 127, "720P": 317, "1080P": 887 },
  },
  "dame-hombro-ai": {
    durationSeconds: [15],
    creditsByResolution: { "480P": 100, "720P": 250, "1080P": 700 },
  },
  "burning-bridges-ai": {
    durationSeconds: [29],
    creditsByResolution: { "480P": 193, "720P": 483, "1080P": 1353 },
  },
  "epic-dunk-ai": {
    durationSeconds: [6],
    creditsByResolution: { "480P": 40, "720P": 100, "1080P": 280 },
  },
  "my-ride-is-here-ai": {
    durationSeconds: [6, 12],
    creditsByResolution: { "480P": 40, "720P": 100, "1080P": 280 },
    creditsByDuration: { 6: { "480P": 40, "720P": 100, "1080P": 280 }, 12: { "480P": 80, "720P": 200, "1080P": 560 } },
  },
  "wassup-in-a-minute-ai": {
    durationSeconds: [4, 15],
    creditsByResolution: { "480P": 27, "720P": 67, "1080P": 187 },
    creditsByDuration: { 4: { "480P": 27, "720P": 67, "1080P": 187 }, 15: { "480P": 100, "720P": 250, "1080P": 700 } },
  },
  "toc-toc-dance-ai": {
    durationSeconds: [12],
    creditsByResolution: { "480P": 80, "720P": 200, "1080P": 560 },
  },
  "closing-door-prank-ai": {
    durationSeconds: [20],
    creditsByResolution: { "480P": 133, "720P": 333, "1080P": 933 },
  },
  "bicep-heart-ai": {
    durationSeconds: [7],
    creditsByResolution: { "480P": 47, "720P": 117, "1080P": 327 },
  },
  "money-flex-ai": {
    durationSeconds: [15],
    creditsByResolution: { "480P": 100, "720P": 250, "1080P": 700 },
  },
  "first-time-at-a-fancy-restaurant-ai": {
    durationSeconds: [13],
    creditsByResolution: { "480P": 87, "720P": 217, "1080P": 607 },
  },
  "hop-hop-hop-ai": {
    durationSeconds: [8],
    creditsByResolution: { "480P": 53, "720P": 133, "1080P": 373 },
  },
  "2027-new-year-ai-trend": {
    durationSeconds: [4],
    creditsByResolution: { "480P": 27, "720P": 67, "1080P": 187 },
  },
  "58th-floor-ai": {
    durationSeconds: [15],
    creditsByResolution: { "480P": 100, "720P": 250, "1080P": 700 },
  },
  "flamingo-float-ai": {
    durationSeconds: [8],
    creditsByResolution: { "480P": 53, "720P": 133, "1080P": 373 },
  },
  "chipmunks-dance-ai": {
    durationSeconds: [10, 20],
    creditsByResolution: {},
    creditsByDuration: {
      10: { "480P": 67, "720P": 167, "1080P": 467 },
      20: { "480P": 133, "720P": 333, "1080P": 933 },
    },
  },
  "end-of-watch-ai": {
    durationSeconds: [9],
    creditsByResolution: { "480P": 60, "720P": 150, "1080P": 420 },
  },
  "damon-salvatore-ai": {
    durationSeconds: [10, 15],
    creditsByResolution: {},
    creditsByDuration: {
      10: { "480P": 67, "720P": 167, "1080P": 467 },
      15: { "480P": 100, "720P": 250, "1080P": 700 },
    },
  },
  "window-peeper-ai": {
    durationSeconds: [14],
    creditsByResolution: { "480P": 93, "720P": 233, "1080P": 653 },
  },
  "jme-ai-video": {
    durationSeconds: [14],
    creditsByResolution: { "480P": 93, "720P": 233, "1080P": 653 },
  },
  "halloween-dance-ai": {
    durationSeconds: [12],
    creditsByResolution: { "480P": 80, "720P": 200, "1080P": 560 },
  },
  "millionaire-ai": {
    durationSeconds: [13],
    creditsByResolution: { "480P": 87, "720P": 217, "1080P": 607 },
  },
  "bulin-47-ai": {
    durationSeconds: [15],
    creditsByResolution: { "480P": 100, "720P": 250, "1080P": 700 },
  },
  "bad-times-ai": {
    durationSeconds: [15],
    creditsByResolution: { "480P": 100, "720P": 250, "1080P": 700 },
  },
  "ai-arrest-ai": {
    durationSeconds: [8],
    creditsByResolution: { "480P": 53, "720P": 133, "1080P": 373 },
  },
  "dime-dime-baby-ai": {
    durationSeconds: [9],
    creditsByResolution: { "480P": 60, "720P": 150, "1080P": 420 },
  },
  "gemini-rain-couple-ai": {
    durationSeconds: [5],
    creditsByResolution: { "480P": 33, "720P": 83, "1080P": 233 },
  },
  "coffee-making-ai": {
    durationSeconds: [15],
    creditsByResolution: { "480P": 100, "720P": 250, "1080P": 700 },
  },
  "jisoo-addicted-dance-ai": {
    durationSeconds: [15, 23],
    creditsByResolution: {},
    creditsByDuration: {
      15: { "480P": 100, "720P": 250, "1080P": 700 },
      23: { "480P": 153, "720P": 383, "1080P": 1073 },
    },
  },
  "first-time-in-a-fancy-cafe-ai": {
    durationSeconds: [21],
    creditsByResolution: { "480P": 140, "720P": 350, "1080P": 980 },
  },
};

/**
 * The single server-side quote for a template, duration and resolution
 * combination. Returns null when a tiered template is asked for a combination
 * it does not sell; the duration-based fallback exists only for unregistered
 * legacy callers and is not the public pricing rule for active templates.
 */
export function getTemplateGenerationCredits(
  templateId: string | null | undefined,
  duration: DurationSeconds,
  resolution: ResolutionId
): number | null {
  const tier = templateId ? RESOLUTION_CREDIT_TIERS[referencePricingId(templateId)!] : undefined;
  if (tier) {
    if (!tier.durationSeconds.includes(duration)) return null;
    const map = tier.creditsByDuration?.[duration] ?? tier.creditsByResolution;
    const credits = map[resolution];
    return typeof credits === "number" ? credits : null;
  }
  return calculateCreditsRequired(duration);
}

export interface ResolutionPrice {
  id: ResolutionId;
  label: string;
  credits: number;
}

function resolutionPriceList(map: ResolutionCreditMap): ResolutionPrice[] {
  return RESOLUTIONS
    .filter((item) => typeof map[item.id] === "number")
    .map((item) => ({
      id: item.id,
      label: RESOLUTION_TIER_LABELS[item.id],
      credits: map[item.id] as number,
    }));
}

/** Low-to-high tier labels and prices for templates with tiered pricing; null elsewhere. */
export function getTemplateResolutionPricing(
  templateId: string | null | undefined,
  duration?: DurationSeconds
): ResolutionPrice[] | null {
  const tier = templateId ? RESOLUTION_CREDIT_TIERS[referencePricingId(templateId)!] : undefined;
  if (!tier) return null;
  const map = duration !== undefined && tier.creditsByDuration?.[duration]
    ? tier.creditsByDuration[duration]
    : tier.creditsByResolution;
  return resolutionPriceList(map);
}

/** Per-duration tier prices for templates that price by duration; null elsewhere. */
export function getTemplateResolutionPricingByDuration(
  templateId: string | null | undefined
): Partial<Record<DurationSeconds, ResolutionPrice[]>> | null {
  const tier = templateId ? RESOLUTION_CREDIT_TIERS[referencePricingId(templateId)!] : undefined;
  if (!tier || !tier.creditsByDuration) return null;
  return Object.fromEntries(
    Object.entries(tier.creditsByDuration)
      .map(([duration, map]) => [Number(duration), resolutionPriceList(map ?? {})])
  );
}

export function normalizeResolution(value: string | null | undefined): ResolutionId | null {
  if (value === "480P" || value === "480p") return "480P";
  if (value === "720P" || value === "720p") return "720P";
  if (value === "1080P" || value === "1080p") return "1080P";
  return null;
}
export function normalizeDuration(value: string | number | null | undefined): DurationSeconds | null {
  const number = typeof value === "number" ? value : Number(value);
  return isBillableOutputDuration(number) ? number : null;
}
export function normalizeAspectRatio(value: string | null | undefined): AspectRatio | null {
  return isAspectRatio(value) ? value : null;
}
