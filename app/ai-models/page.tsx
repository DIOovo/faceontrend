import type { Metadata } from "next";
import Link from "next/link";
import { NanoBananaImagePricing } from "@/components/content/NanoBananaImagePricing";
import { PageShell } from "@/components/layout/PageShell";
import { nanoBanana } from "@/lib/config/nanoBanana";
import { gtaLoadingScreen } from "@/lib/config/gtaLoadingScreen";
import { GTA_LOADING_SCREEN_CREDITS } from "@/lib/config/pricing";
import { videoConfig } from "@/lib/config/video";
import { seoMetadata } from "@/lib/seo";

export const metadata: Metadata = seoMetadata("/ai-models");

export default function ModelsPage() {
  const models = [...new Set(videoConfig.templates
    .filter((template) => template.display.publicPage !== false)
    .map((template) => template.provider === "nanoapi"
      ? template.nanoApiModel === "seedance-2.5" ? "Seedance 2.5" : "Genjutsu 1.0"
      : "Wan 3.0 Video"))];

  return <PageShell lang="en">
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-3xl font-black">AI models</h1>
      <section className="mt-6">
        <h2 className="text-xl font-bold">Video generation</h2>
        <p className="mt-2 text-zinc-300">FaceOnTrend templates use {models.join(", ")}. Each template shows the durations, resolutions, and aspect ratios available for that scene.</p>
      </section>
      <section className="mt-8">
        <h2 className="text-xl font-bold">Image generation</h2>
        <h3 className="mt-4 font-bold"><Link className="underline underline-offset-4" href={nanoBanana.href}>Nano Banana 3</Link></h3>
        <p className="mt-2 text-zinc-300">Google’s Nano Banana 3 runs through Replicate. Create one PNG from a prompt or edit one photo. Choose square, vertical, or landscape framing.</p>
        <NanoBananaImagePricing />
        <h3 className="mt-6 font-bold"><Link className="underline underline-offset-4" href={gtaLoadingScreen.href}>GPT Image 2.6 Medium</Link></h3>
        <p className="mt-2 text-zinc-300">The GTA 6 Loading Screen template runs through NanoAPI and costs {GTA_LOADING_SCREEN_CREDITS} credits for one 1K portrait PNG.</p>
      </section>
    </div>
  </PageShell>;
}
