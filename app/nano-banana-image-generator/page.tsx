import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";
import { NanoBananaGenerator } from "@/components/generator/NanoBananaGenerator";
import { NANO_BANANA_IMAGE_CREDITS } from "@/lib/config/pricing";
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
        <p className="mt-2 text-sm font-semibold">From {NANO_BANANA_IMAGE_CREDITS["1K"]} credits · Sign-in required</p>
      </header>
      <NanoBananaGenerator enabled={nanoBananaGenerationReady()} />
      <section className="mt-10 border-t-2 border-[var(--foreground)] pt-5" aria-labelledby="nano-banana-how-to">
        <h2 id="nano-banana-how-to" className="text-2xl font-black">How to use Nano Banana 3</h2>
        <div className="mt-4 grid gap-5 sm:grid-cols-3">
          <div>
            <h3 className="font-black">Generate from text</h3>
            <p className="mt-2 text-sm leading-relaxed">Describe the subject, setting, lighting and framing you want. For a product photo, try a bicycle outside a bakery at sunrise, seen from the side, with soft light and room around the wheels. Leave the photo field empty to create an image from your description.</p>
          </div>
          <div>
            <h3 className="font-black">Edit a reference photo</h3>
            <p className="mt-2 text-sm leading-relaxed">Upload one JPG, PNG or WebP up to 4 MiB. Name what should stay and what should change. The example keeps the color, body shape and angle of the car, then changes the setting and lighting to a Tokyo street at blue hour.</p>
          </div>
          <div>
            <h3 className="font-black">Choose the output</h3>
            <p className="mt-2 text-sm leading-relaxed">Pick 1K for drafts, 2K for a larger image, or 4K when you need more room to crop. Choose 1:1 for a square image, 9:16 for vertical framing or 16:9 for landscape. Every generation gives you one downloadable PNG. Reserved credits are returned when generation definitively fails.</p>
          </div>
        </div>
      </section>
      <section className="mt-10 border-t border-[var(--paper-border)] pt-5">
        <h2 className="text-2xl font-black">Take your image into a video</h2>
        <p className="mt-2">Download your PNG and use it as the subject photo in a FaceOnTrend video template.</p>
        <Link className="mt-3 inline-block underline underline-offset-4" href={nanoBanana.videoHref}>Explore Nano Banana image to video →</Link>
      </section>
      <p className="mt-8 text-sm text-[var(--muted)]">Nano Banana is a product of Google. FaceOnTrend is not affiliated with, endorsed by, or sponsored by Google.</p>
    </div>
  </PageShell>;
}
