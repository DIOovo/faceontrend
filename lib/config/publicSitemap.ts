import {
  aiVideoGuideContentUpdatedAt,
  homepageContentUpdatedAt,
  pricingContentUpdatedAt,
  privacyContentUpdatedAt,
  staticPagesContentUpdatedAt,
  templatesContentUpdatedAt,
} from "./publicContentDates.ts";
import { templateCatalog } from "./templateCatalog.ts";
import { nanoBanana } from "./nanoBanana.ts";
import { gtaLoadingScreen } from "./gtaLoadingScreen.ts";
import { blogPosts } from "./blog.ts";

const origin = "https://faceontrend.com";

export type PublicSitemapEntry = {
  url: string;
  lastModified: string;
  changeFrequency: "daily" | "weekly" | "monthly";
  priority: number;
};

export function publicSitemapEntries(): PublicSitemapEntry[] {
  return [
    {
      url: origin,
      lastModified: homepageContentUpdatedAt,
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${origin}/ai-video-guide`,
      lastModified: aiVideoGuideContentUpdatedAt,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${origin}/blog`,
      lastModified: blogPosts[0].publishedAt,
      changeFrequency: "weekly",
      priority: 0.6,
    },
    ...blogPosts.map((post) => ({
      url: `${origin}${post.path}`,
      lastModified: post.publishedAt,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    {
      url: `${origin}/templates`,
      lastModified: templatesContentUpdatedAt,
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: `${origin}/gta`,
      lastModified: "2026-11-21T18:47:00+08:00",
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: `${origin}${gtaLoadingScreen.href}`,
      lastModified: "2026-11-21T18:47:00+08:00",
      changeFrequency: "weekly",
      priority: 0.8,
    },
    ...[nanoBanana.href, nanoBanana.videoHref].map((path) => ({
      url: `${origin}${path}`,
      lastModified: "2026-12-09T10:11:04+08:00",
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...templateCatalog.map((template) => ({
      url: `${origin}/templates/${template.slug}`,
      lastModified: template.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    {
      url: `${origin}/pricing`,
      lastModified: pricingContentUpdatedAt,
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: `${origin}/ai-models`,
      lastModified: staticPagesContentUpdatedAt,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${origin}/about`,
      lastModified: staticPagesContentUpdatedAt,
      changeFrequency: "monthly",
      priority: 0.4,
    },
    {
      url: `${origin}/privacy`,
      lastModified: privacyContentUpdatedAt,
      changeFrequency: "monthly",
      priority: 0.4,
    },
    {
      url: `${origin}/terms`,
      lastModified: staticPagesContentUpdatedAt,
      changeFrequency: "monthly",
      priority: 0.4,
    },
    {
      url: `${origin}/acceptable-use-policy`,
      lastModified: staticPagesContentUpdatedAt,
      changeFrequency: "monthly",
      priority: 0.4,
    },
    {
      url: `${origin}/refund`,
      lastModified: staticPagesContentUpdatedAt,
      changeFrequency: "monthly",
      priority: 0.4,
    },
  ];
}
