import { NanoBananaVideoLink } from "@/components/content/NanoBananaVideoLink";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowLeft, ArrowUpRight } from "lucide-react";
import { Footer } from "@/components/layout/chrome";
import { GalleryHeader } from "@/components/templates/GalleryHeader";
import { TemplateListPreview } from "@/components/templates/TemplateListPreview";
import { LoadingPosterReveal } from "@/components/generator/LoadingPosterReveal";
import { generationTemplates } from "@/lib/config/generationTemplates";
import { getTemplateBySlug } from "@/lib/config/templateCatalog";
import { resolveTemplateDisplayMedia } from "@/lib/config/templateDisplayMedia";
import { gtaLoadingScreen } from "@/lib/config/gtaLoadingScreen";
import { gtaAiGuide } from "@/lib/config/blog";
import "./gta.css";

const title = "GTA AI – Loading Screen & Video Templates | FaceOnTrend";
const description = "Create GTA AI images and videos from one photo. Make a GTA 6 loading screen, star in GTA 5 Goodbye, or swap in your ride in Dropped Truck GTA 6.";
const cover = "/collections/gta/coastal-city-dusk.webp";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/gta" },
  openGraph: { title, description, url: "/gta", type: "website", images: [cover] },
  twitter: { card: "summary_large_image", title, description, images: [cover] },
};

const scenes = [
  { slug: "gta-5-goodbye-ai", tag: "Sunset farewell" },
  { slug: "dropped-truck-gta-6-ai", tag: "Downtown burnout" },
].flatMap(scene => {
  const template = getTemplateBySlug(scene.slug);
  if (!template) return [];
  return [{
    ...scene,
    template: resolveTemplateDisplayMedia(template),
    paused: generationTemplates.find(item => item.id === scene.slug)?.generationPaused === true,
  }];
});

export default function GtaCollectionPage() {
  return (
    <div className="gta-collection">
      <GalleryHeader />
      <main>
        <section className="gta-hero" aria-labelledby="gta-title">
          <div className="gta-hero-art">
            <Image src={cover} alt="" fill sizes="(max-width: 767px) 100vw, 76vw" preload />
          </div>
          <div className="gta-hero-inner">
            <Link className="gta-back-link" href="/templates">
              <ArrowLeft size={14} aria-hidden="true" /> All templates
            </Link>
            <p className="gta-kicker">Photo to image or video</p>
            <h1 className="gta-title" id="gta-title"><span>GTA</span>{" "}<span>AI</span></h1>
            <p className="gta-intro">Turn one photo into GTA-inspired fan art or a short video. Make a neon loading screen, take the lead in a sunset farewell, or put your own ride in a downtown burnout.</p>
            <a className="gta-cta" href="#scenes">Browse templates <ArrowDown size={19} aria-hidden="true" /></a>
            <div className="mt-3"><NanoBananaVideoLink /></div>
          </div>
        </section>
        <section className="gta-scenes" id="scenes" aria-labelledby="gta-scenes-title">
          <div className="gta-section-head">
            <h2 id="gta-scenes-title">GTA AI templates</h2>
            <p>Preview a poster and two video scenes before choosing your template.</p>
          </div>
          <div className="gta-grid">
            <article className="gta-card">
              <Link href={gtaLoadingScreen.href} className="gta-still-cover index-card__poster" aria-label="Open the GTA 6 Loading Screen image template">
                <LoadingPosterReveal source={gtaLoadingScreen.demoPhoto} result={gtaLoadingScreen.artwork} demo="portrait" />
              </Link>
              <div className="gta-card-copy">
                <div className="gta-card-tags"><span>AI image · PNG</span></div>
                <h3>{gtaLoadingScreen.title}</h3>
                <p>{gtaLoadingScreen.description}</p>
                <Link className="gta-card-link" href={gtaLoadingScreen.href}>
                  Create a loading screen <ArrowUpRight size={17} aria-hidden="true" />
                </Link>
              </div>
            </article>
            {scenes.map(({ template, tag, paused }) => (
              <article className="gta-card" key={template.slug}>
                <TemplateListPreview
                  title={template.title}
                  poster={template.posterUrl}
                  src={template.demoVideoUrl ?? template.previewVideoUrl}
                />
                <div className="gta-card-copy">
                  <div className="gta-card-tags">
                    <span>AI video · {tag}</span>
                    {paused && <span className="gta-paused">Generation paused</span>}
                  </div>
                  <h3>{template.title}</h3>
                  <p>{template.description}</p>
                  <Link className="gta-card-link" href={`/templates/${template.slug}`} aria-label={`${paused ? "View example for" : "Open template"} ${template.title}`}>
                    {paused ? "View example" : "Open template"} <ArrowUpRight size={17} aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>
        <section className="gta-guide" aria-labelledby="gta-guide-title">
          <div className="gta-section-head">
            <h2 id="gta-guide-title">How to make a GTA AI image or video</h2>
          </div>
          <p>Choose a template and upload one photo you have permission to use. For a GTA 6 Loading Screen poster, pick a clear portrait or pet photo. For GTA 5 Goodbye, use a photo of the person you want to cast as the departing guest. For Dropped Truck GTA 6, choose a well-lit photo that shows the whole vehicle and its wheels.</p>
          <p>Review the price and output options before you generate. The loading screen saves as a portrait PNG. GTA 5 Goodbye and Dropped Truck GTA 6 produce horizontal MP4 videos you can preview and download.</p>
          <nav aria-label="GTA AI formats" className="my-4 flex flex-wrap gap-x-5 gap-y-2">
            <Link href={gtaLoadingScreen.href} className="underline underline-offset-4">{gtaLoadingScreen.title}</Link>
            {scenes.map(({ template }) => <Link key={template.slug} className="underline underline-offset-4" href={`/templates/${template.slug}`}>{template.title}</Link>)}
          </nav>
          <Link href={gtaAiGuide.path} className="underline underline-offset-4">{gtaAiGuide.title} <ArrowUpRight size={15} className="inline" aria-hidden="true" /></Link>
        </section>
      </main>
      <Footer lang="en" />
    </div>
  );
}
