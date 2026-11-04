import type { Metadata } from "next";
import { ConfiguredLanding } from "@/components/content/ConfiguredLanding";
import { seoMetadata } from "@/lib/seo";

export const metadata: Metadata = seoMetadata("/ai-video-guide");

export default function GuidePage() {
  return <ConfiguredLanding lang="en" keyword />;
}
