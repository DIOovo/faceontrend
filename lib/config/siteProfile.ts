/**
 * FaceOnTrend-owned public site configuration.
 * Secrets and Waffo product IDs remain in ignored environment files.
 */
export const siteProfile = {
  slug: "faceontrend",
  brand: "FaceOnTrend",
  shortBrand: "FaceOnTrend",
  domain: "https://faceontrend.com",
  supportEmail: "support@faceontrend.com",
  primaryLanguage: "en",
  targetMarket: "Global",
  currency: "USD",
  primaryKeyword: "AI video templates",
  homeTitle: "Popular AI video templates in one place",
  metaTitle: "AI Video Templates | FaceOnTrend",
  metaDescription: "Create AI videos with popular formats from one shared FaceOnTrend account and credit wallet.",
  productDescription: "Choose a template, upload your authorized photo and create a private AI video after safety checks.",
  creditPacks: {
    starter: { priceCents: 0, credits: 0 },
    creator: { priceCents: 0, credits: 0 },
    pro: { priceCents: 0, credits: 0 },
  },
  video: {
    prompt: "",
    r2Folder: "",
    referenceByDuration: {} as Partial<Record<5 | 10 | 15, string>>,
    generatorDemoVideo: "",
    demoVideos: [] as readonly string[],
    durationSeconds: [15] as readonly (5 | 10 | 15)[],
    resolutions: ["720P"] as readonly ("480P" | "720P")[],
    aspectRatios: ["9:16"] as readonly ("9:16" | "16:9")[],
    active: false,
  },
} as const;
