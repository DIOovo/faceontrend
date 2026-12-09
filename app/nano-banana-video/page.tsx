import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { FAQAccordion } from "@/components/content/FAQAccordion";
import { PageShell } from "@/components/layout/PageShell";
import { nanoBanana } from "@/lib/config/nanoBanana";
import { getTemplateResolutionPricing } from "@/lib/config/pricing";
import { getTemplateBySlug } from "@/lib/config/templateCatalog";
import { generationPublicEnabled } from "@/lib/config/features";
import { realGenerationEnabled } from "@/lib/providers";
import { videoConfigurationReady } from "@/lib/config/video";
import { absoluteUrl, seoMetadata } from "@/lib/seo";
import { buildFaqPage } from "@/lib/seo/faqStructuredData";
import { serializeJsonLd } from "@/lib/seo/templateStructuredData";

import "../nano-banana-image-generator/nano-banana.css";

const featuredSlug = "celebrity-red-carpet-ai";
const videoReady = generationPublicEnabled && realGenerationEnabled && videoConfigurationReady(featuredSlug);
const guideHeading = "Nano Banana Image to Video Guide";
const guideTitle = `${guideHeading} | FaceOnTrend`;
const guideDescription = "Learn how to turn a Nano Banana image into a video with FaceOnTrend templates. See example scenes, photo requirements, resolutions, and credit costs.";
const generatorMetadata = seoMetadata(nanoBanana.videoHref);

export const metadata: Metadata = videoReady ? generatorMetadata : {
  ...generatorMetadata,
  title: { absolute: guideTitle },
  description: guideDescription,
  openGraph: { ...generatorMetadata.openGraph, title: guideTitle, description: guideDescription },
  twitter: { ...generatorMetadata.twitter, title: guideTitle, description: guideDescription },
};

const featuredHref = `/templates/${featuredSlug}`;
const featuredDuration = 10;
const featuredTiers = getTemplateResolutionPricing(featuredSlug, featuredDuration) ?? [];
const roles = [
  [featuredSlug, "Cast one portrait as the guest on the red carpet. Choose a clear waist-up image so the face and outfit both read in the vertical frame."],
  ["james-bond-reveal-ai", "Use one photo for the person revealed in the tuxedo scene. Distinct facial features help the subject stay recognizable as the light changes."],
  ["58th-floor-ai", "Cast two performers on either side of the hanging microphone. Prepare a separate image for each position and follow the role labels on the upload form."],
  ["pimpwalk-entrance-ai", "Choose a subject for the entrance and another for the person holding the door. Separate portraits help you keep the two roles easy to tell apart."],
  ["end-of-watch-ai", "Put two subjects in the locker-room scene. Use separate portraits and check the on-page role examples before assigning the two positions."],
] as const;

const questions = [
  { question: "Can I use an image made with Nano Banana 3?", answer: "Yes. Download the image and upload it to the template’s photo slot. Use images and likenesses you have permission to use, and confirm the upload declarations before generating." },
  { question: "What kind of photo works best?", answer: "Start with one well-lit person facing the camera, a sharp face, and room around the head and shoulders. For a multi-role scene, prepare a separate picture for each subject the template requires." },
  { question: "Can I generate a video directly in Nano Banana?", answer: "Nano Banana creates and edits still images. To add motion here, save the image and upload it to a FaceOnTrend video template. The template supplies the scene and uses a separate video model." },
  { question: "How long is the video and how much does it cost?", answer: `The five templates here produce clips between 9 and 15 seconds. Celebrity Red Carpet is ${featuredDuration} seconds and starts at ${featuredTiers[0]?.credits} credits. Each template shows its available durations and exact quote before you generate.` },
  { question: "Is there sound?", answer: "The five video templates on this page support audio. The template determines the soundtrack or scene audio. Listen to its example to see what fits your clip." },
];

const link = "font-semibold underline underline-offset-4";
const heading = "text-2xl font-black tracking-tight sm:text-3xl";

export default function NanoBananaVideoPage() {
  const breadcrumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "FaceOnTrend", item: absoluteUrl("/") },
      { "@type": "ListItem", position: 2, name: "AI Video", item: absoluteUrl("/templates") },
      { "@type": "ListItem", position: 3, name: videoReady ? "Nano Banana Video" : guideHeading, item: absoluteUrl(nanoBanana.videoHref) },
    ],
  };

  return <PageShell lang="en">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd([breadcrumbs, buildFaqPage(questions)]) }} />
    <article className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-14">
      <header className="max-w-3xl border-b-2 border-[var(--foreground)] pb-5">
        <h1 className="text-4xl font-black tracking-tight sm:text-6xl">{videoReady ? "Nano Banana Video Generator" : guideHeading}</h1>
        <p className="mt-3 text-base sm:text-lg">Make a still image with Nano Banana, then put it in motion with a FaceOnTrend video template.</p>
        <div className="mt-4 flex flex-wrap items-center gap-3 sm:mt-5 sm:gap-4">
          <Link className="nano-banana-cta" href={videoReady ? featuredHref : nanoBanana.href}>
            {videoReady ? "Create your video" : "Create a Nano Banana image"} <ArrowUpRight size={18} aria-hidden="true" />
          </Link>
          <Link className={link} href={videoReady ? nanoBanana.href : featuredHref}>
            {videoReady ? "Make a Nano Banana image" : "Preview the template"}
          </Link>
        </div>
        {!videoReady && <p className="mt-3 text-sm text-[var(--muted)]">Video generation is temporarily unavailable. You can still browse the scenes and check their requirements.</p>}
      </header>

      <section className="mt-4 max-w-3xl space-y-2 sm:mt-6">
        <h2 className={heading}>What is Nano Banana?</h2>
        <p className="text-sm sm:text-base">Nano Banana is Google’s family of models for creating and editing still images. Set the subject’s appearance in Nano Banana, then use a FaceOnTrend template for the action, camera framing, and timing. <a className={link} href="https://deepmind.google/models/nano-banana/nano-banana-3/">Read Google’s model overview.</a></p>
      </section>

      <section className="mt-5 space-y-3 sm:mt-7 sm:space-y-4">
        <h2 className={heading}>How to make a video from a Nano Banana image</h2>
        <ol className="grid gap-3 sm:grid-cols-3">
          <li className="border border-[var(--paper-border)] p-4">
            <h3 className="font-black">1. Make your image in Nano Banana</h3>
            <p className="mt-2">Describe a single subject with even light and a clear view of the face. Ask for breathing room around the head and shoulders. A simple background helps keep the subject distinct. If you’re preparing two roles, make and save each portrait separately.</p>
          </li>
          <li className="border border-[var(--paper-border)] p-4">
            <h3 className="font-black">2. Upload it here and pick a template</h3>
            <p className="mt-2">Save the picture as a JPG, PNG, or WebP. Open the template and look at the example first. Check the number of photo slots and put each image in the position labeled for its role. Use only images you have permission to upload.</p>
          </li>
          <li className="border border-[var(--paper-border)] p-4">
            <h3 className="font-black">3. Choose resolution and generate</h3>
            <p className="mt-2">In the template’s generator, select an available resolution and review the credit quote. Once the job finishes, preview the video and download it from your history. Reserved credits return automatically when generation definitively fails.</p>
          </li>
        </ol>
      </section>

      <section className="mt-10 space-y-4">
        <h2 className={heading}>Which templates work best with Nano Banana images</h2>
        <p className="max-w-3xl">Choose by role first. A single portrait works well for a solo appearance or reveal. For a conversation or performance, make one picture for each participant and preview how the camera frames them. For phone-first posts, check whether the template outputs 9:16. Landscape scenes are useful when the composition needs room for more than one subject or for the setting.</p>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {roles.map(([slug, description]) => {
            const template = getTemplateBySlug(slug);
            if (!template) return null;
            return <li key={slug} className="min-w-0 border border-[var(--foreground)]">
              <Link className="block h-full" href={`/templates/${slug}`}>
                {template.posterUrl && <div className="relative aspect-video bg-[var(--foreground)]">
                  <Image src={template.posterUrl} alt="" fill sizes="(max-width: 640px) 95vw, 320px" className="object-contain" />
                </div>}
                <div className="p-4">
                  <h3 className="flex items-center justify-between gap-2 font-black">{template.title}<ArrowUpRight size={16} className="shrink-0" aria-hidden="true" /></h3>
                  <p className="mt-2 text-sm">{description}</p>
                </div>
              </Link>
            </li>;
          })}
        </ul>
        <p className="max-w-3xl">A clean source image helps when a close-up fills the screen. Try a more neutral expression for a dramatic scene and a pose with visible shoulders when the shot includes movement. When a scene already supplies a costume or an environment, concentrate your image prompt on the parts viewers should recognize, such as the face, hair, or glasses. A busy background or cropping across the face gives the video model less usable information. When making a vertical clip, leave room on either side of the subject so small changes in framing do not cut off their shoulders.</p>
      </section>

      <section className="mt-10 max-w-3xl space-y-3">
        <h2 className={heading}>What you get</h2>
        <p>Celebrity Red Carpet makes a {featuredDuration}-second 9:16 video with sound. Choose the resolution to suit where you’ll use the clip. The exact credit cost is shown before you generate. The table uses the same quote as the template.</p>
        <table className="w-full border border-[var(--foreground)] text-left text-sm">
          <caption className="sr-only">Celebrity Red Carpet credits by video resolution</caption>
          <thead><tr><th scope="col" className="p-3">Resolution</th><th scope="col" className="p-3">Credits per video</th></tr></thead>
          <tbody>{featuredTiers.map(({ id, credits }) => <tr key={id} className="border-t border-[var(--paper-border)]">
            <th scope="row" className="p-3">{id}</th><td className="p-3">{credits}</td>
          </tr>)}</tbody>
        </table>
        <p>Generation time depends on queue and processing. Keep your job in history while it runs, then watch the complete clip to check the motion, sound, and appearance before you share it. If you create the source PNG on FaceOnTrend, its credit quote is shown separately on the image generator.</p>
      </section>

      <section className="mt-10 max-w-3xl space-y-4">
        <h2 className={heading}>Nano Banana video FAQ</h2>
        <FAQAccordion items={questions.map(({ question, answer }) => ({ q: question, a: answer }))} />
      </section>

      <section className="mt-10 space-y-3 border-t-2 border-[var(--foreground)] pt-5">
        <h2 className={heading}>More AI video templates</h2>
        <p>Explore <Link className={link} href="/templates">all AI video templates</Link> for dance, comedy, and cinematic scenes, or browse <Link className={link} href="/gta">GTA AI</Link> for a loading-screen image and two vehicle and character videos.</p>
        <p className="text-sm text-[var(--muted)]">Nano Banana is a product of Google. FaceOnTrend is not affiliated with, endorsed by, or sponsored by Google.</p>
      </section>
    </article>
  </PageShell>;
}
