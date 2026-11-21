import { gtaLoadingScreenVehicleDemo } from "./gtaLoadingScreen.ts";

export type BlogPost = {
  path: string;
  title: string;
  seoTitle: string;
  description: string;
  publishedAt: string;
  cover: { src: string; alt: string; width: number; height: number };
};

export const gtaAiGuide = {
  path: "/blog/gta-ai-images-and-videos",
  title: "How to Make GTA AI Images and Videos From a Photo",
  seoTitle: "How to Make GTA AI Images and Videos | FaceOnTrend",
  description: "Learn how to make a GTA AI loading screen or video from one photo. Choose a portrait or vehicle photo, try three templates, and spot fan-made clips.",
  publishedAt: "2026-11-21T21:04:53+08:00",
  cover: {
    src: "/collections/gta/coastal-city-dusk.webp",
    alt: "Illustrated coastal city with palm trees and a pink-orange sunset",
    width: 1536,
    height: 1024,
  },
} satisfies BlogPost;

export const gtaAiCarGuide = {
  path: "/blog/gta-6-ai-car-loading-screen",
  title: "Turn Your Car Into a GTA 6-Style Loading Screen With AI",
  seoTitle: "GTA 6 AI Car Loading Screen From a Photo | FaceOnTrend",
  description: "Turn a car photo into GTA 6-inspired loading-screen art. See a BMW before and after and learn how to keep the grille, wheels and paint recognizable.",
  publishedAt: "2026-11-21T21:08:35+08:00",
  cover: {
    src: gtaLoadingScreenVehicleDemo.source,
    alt: "A gray BMW 5 Series photographed beside the water on wet pavement at dusk",
    width: 1448,
    height: 1086,
  },
} satisfies BlogPost;

export const blogPosts = [gtaAiCarGuide, gtaAiGuide] as const;

export function formatBlogDate(timestamp: string) {
  return new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "Asia/Shanghai" }).format(new Date(timestamp));
}
