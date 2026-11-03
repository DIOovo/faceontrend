import type { Metadata } from "next";
import { PageShell } from "@/components/layout/PageShell";
import { seoMetadata } from "@/lib/seo";
import { videoConfig } from "@/lib/config/video";
export const metadata: Metadata = seoMetadata("/ai-models");
export default function ModelsPage(){ const models=[...new Set(videoConfig.templates.filter((template)=>template.display.publicPage!==false).map((template)=>template.provider==="nanoapi"?"Genjutsu 1.0":"Wan 3.0 Video"))]; return <PageShell lang="en"><div className="mx-auto max-w-3xl px-4 py-12"><h1 className="text-3xl font-black">AI models</h1><p className="mt-5 text-zinc-300">Current FaceOnTrend templates use {models.join(" and ")} for reference-image and reference-video editing. Each template offers only the durations, resolutions and aspect ratios verified for that format.</p></div></PageShell>; }
