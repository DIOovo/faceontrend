import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";
import { NanoBananaGenerator } from "@/components/generator/NanoBananaGenerator";
import { nanoBanana } from "@/lib/config/nanoBanana";
import { nanoBananaGenerationReady } from "@/lib/jobs/service";
import { seoMetadata } from "@/lib/seo";

import "./nano-banana.css";

export const metadata: Metadata = seoMetadata(nanoBanana.href);

export default function NanoBananaImagePage() {
  return <PageShell lang="en">
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
      <header className="max-w-3xl">
        <h1 className="text-4xl font-black tracking-tight sm:text-6xl">Nano Banana 3 Image Generator</h1>
        <p className="mt-4 text-lg">Create a PNG from a prompt or edit one photo with Google’s Nano Banana 3 model, served by Replicate.</p>
      </header>
      <NanoBananaGenerator enabled={nanoBananaGenerationReady()} />
      <section className="mt-10 border-t-2 border-[var(--foreground)] pt-5">
        <h2 className="text-2xl font-black">Take your image into a video</h2>
        <p className="mt-2">Download your PNG and use it as the subject photo in a FaceOnTrend video template.</p>
        <Link className="mt-3 inline-block underline underline-offset-4" href={nanoBanana.videoHref}>Explore Nano Banana image to video →</Link>
      </section>
      <p className="mt-8 text-sm text-[var(--muted)]">Nano Banana is a product of Google. FaceOnTrend is not affiliated with, endorsed by, or sponsored by Google.</p>
    </div>
  </PageShell>;
}
