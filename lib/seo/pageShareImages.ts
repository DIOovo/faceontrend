import type { Metadata } from "next";
import { siteProfile } from "../config/siteProfile.ts";

/** Home-only image configuration. Existing page and template cards are unchanged. */
export const HOME_SHARE_IMAGE = {
  url: new URL("/api/share/home", siteProfile.domain).href,
  width: 1200, height: 630,
  type: "image/jpeg",
  alt: "FaceOnTrend AI video template gallery",
} as const;
export const HOME_SHARE_POSTER_SLUGS = [
  "halloween-dance-ai", "first-time-in-a-fancy-cafe-ai", "damon-salvatore-ai",
  "flamingo-float-ai", "my-ride-is-here-ai",
] as const;

/** Shared page-level image metadata; existing text metadata stays with each page. */
export const pageShareImages = {
  templates: { topic: "All AI Video Templates", subtitle: "Dance, comedy, cinematic scenes and trending formats" },
  pricing: { topic: "Pricing and credits", subtitle: "Compare Credits and One-Time Pass" },
  "ai-video-guide": { topic: "AI Video Generator Guide", subtitle: "Photos, roles, output settings and troubleshooting" },
  about: { topic: "About FaceOnTrend", subtitle: "An independent AI video creation service" },
  "nano-banana-image-generator": { topic: "Nano Banana 3 Image Generator", subtitle: "Create or edit an image from a prompt", artwork: "/collections/nano-banana/rainy-street-edit.webp" },
  "nano-banana-video": { topic: "Nano Banana Image to Video", subtitle: "A guide to using still images in video templates", artwork: "/posters/celebrity-red-carpet-ai.webp" },
  "ai-models": { topic: "AI models", subtitle: "The technology behind your video" },
  privacy: { topic: "Privacy Policy", subtitle: "How your account, photos and videos are handled" },
  terms: { topic: "Terms of Service", subtitle: "Accounts, content and service terms" },
  "acceptable-use-policy": { topic: "Acceptable Use Policy", subtitle: "Safe and authorized video creation" },
  refund: { topic: "Refund Policy", subtitle: "Payment refunds and generation credit returns" },
} as const;
export type PageShareKey = keyof typeof pageShareImages;
export function pageShareKey(path: string): PageShareKey | undefined {
  const key = path.replace(/^\//, "");
  return Object.hasOwn(pageShareImages, key) ? key as PageShareKey : undefined;
}

export function pageShareMetadata(key: PageShareKey): Metadata {
  const image = {
    url: new URL(`/api/share/${key}`, siteProfile.domain).href,
    width: 1200, height: 630,
    alt: `${pageShareImages[key].topic} · FaceOnTrend`,
  };
  return {
    openGraph: { images: [{ ...image, type: "image/jpeg" }] },
    twitter: { images: [image] },
    // Next emits Twitter image alt, but does not serialize its width/height fields.
    other: { "twitter:image:width": "1200", "twitter:image:height": "630" },
  };
}
