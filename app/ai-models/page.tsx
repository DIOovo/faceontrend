import type { Metadata } from "next";
import { PageShell } from "@/components/layout/PageShell";
import { seoMetadata } from "@/lib/seo";
import { videoConfig } from "@/lib/config/video";
export const metadata: Metadata = seoMetadata("/ai-models");
export default function ModelsPage(){ const template=videoConfig.templates[0]; return <PageShell lang="en"><div className="mx-auto max-w-3xl px-4 py-12"><h1 className="text-3xl font-black">AI models</h1><p className="mt-5 text-zinc-300">This service uses {template.model} for reference-image and reference-video editing. Only specifications verified for the active template are offered.</p></div></PageShell>; }
