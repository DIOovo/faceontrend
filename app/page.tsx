import { GeneratorChoiceFaq } from "@/components/content/GeneratorChoiceFaq";
import { HOME_SHARE_IMAGE } from "@/lib/seo/pageShareImages";
import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import Link from "next/link";
import Image from "next/image";
import { HomeTemplateGallery } from "@/components/templates/HomeTemplateGallery";
import { GalleryHeader } from "@/components/templates/GalleryHeader";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { getTemplateResolutionPricing } from "@/lib/config/pricing";
import { templateCatalog } from "@/lib/config/templateCatalog";
import { resolveTemplateDisplayMedia } from "@/lib/config/templateDisplayMedia";
import { site } from "@/lib/config/site";
import { generationTemplates } from "@/lib/config/generationTemplates";
import { nanoBanana } from "@/lib/config/nanoBanana";
import { oneTimeProduct } from "@/lib/config/oneTime";
import { HOME_SEO_TITLE, HOME_SEO_DESCRIPTION } from "@/lib/config/homeSeo";
import { HomeGeneratorContent } from "@/components/templates/HomeGeneratorContent";
import { getPopularTemplates } from "@/lib/config/homeCollections";
import "./home-zine.css";

const popular = getPopularTemplates(templateCatalog);
const collage = ["dancing-dog-pool-party-ai", "vossi-bop-ai", "careless-whisper-car-ai"]
  .flatMap(slug => {
    const template = popular.find(item => item.slug === slug);
    return template?.posterUrl ? [{ ...template, posterUrl: template.posterUrl }] : [];
  });

const lowestTierCredits = Math.min(
  ...generationTemplates.filter((template) => template.display.publicPage !== false).flatMap((template) => (
    getTemplateResolutionPricing(template.id, template.durationSeconds[0])?.map((tier) => tier.credits) ?? []
  ))
);

export const metadata: Metadata = {
  title: { absolute: HOME_SEO_TITLE },
  description: HOME_SEO_DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: {
    title: HOME_SEO_TITLE,
    description: HOME_SEO_DESCRIPTION,
    url: site.url,
    type: "website",
    images: [HOME_SHARE_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: HOME_SEO_TITLE,
    description: HOME_SEO_DESCRIPTION,
    images: [HOME_SHARE_IMAGE],
  },
};

async function getHomeGalleryData() {
  "use cache";
  cacheLife("minutes");
  return { catalog: [...templateCatalog].reverse().map(resolveTemplateDisplayMedia), initialTime: Date.now() };
}

async function HomeGallery() {
  const data = await getHomeGalleryData();
  return <HomeTemplateGallery {...data} />;
}

export default function HomePage() {
  const oneTime = oneTimeProduct();
  return (
    <main className="home-shell home-shell--paper home-zine">
      <GalleryHeader />

      <section className="zine-hero" aria-labelledby="hero-title">
        <div className="zine-hero__copy">
          <p className="zine-issue">Issue 001 / Trend Archive</p>
          <h1 id="hero-title" className="sr-only">AI Video Generator for <span>Trending Formats</span></h1>
          <p className="zine-headline"><span>YOUR FACE.</span><span>EVERY TREND.</span></p>
          <p className="zine-intro">Turn your photos into the internet&apos;s wildest AI videos. Pick a trend, upload a face, make it yours.</p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <a className="zine-cta" href="#templates">EXPLORE THE TRENDS <ArrowDown size={20} aria-hidden="true" /></a>
            <Link href={nanoBanana.href} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold underline underline-offset-4">
              Nano Banana 3 Image Generator <ArrowUpRight size={16} className="shrink-0" aria-hidden="true" />
            </Link>
          </div>
        </div>
        <div className="zine-collage" aria-label="Featured templates">
          {collage.map((template, index) => <Link key={template.slug} className="zine-print" href={`/templates/${template.slug}`}>
            <span className="zine-print__image">
              <Image src={template.posterUrl} alt="" fill sizes="(max-width: 767px) 36vw, 235px" loading={index === 1 ? "eager" : "lazy"} />
            </span>
            <span className="zine-print__caption">{template.title}<ArrowUpRight size={13} aria-hidden="true" /></span>
          </Link>)}
        </div>
      </section>

      <div className="zine-price">
        <Link className="hero-credit" href="/pricing">
          <span className="hero-credit__label">One wallet. Every template.<ArrowUpRight size={16} /></span>
          <span className="hero-credit__price">From <span>{lowestTierCredits}</span> credits per format</span>
          {oneTime && <span className="hero-credit__one-time">Or <strong>{new Intl.NumberFormat("en-US", { style: "currency", currency: oneTime.currency }).format(oneTime.amountCents / 100)} per video</strong> · One-Time Pass</span>}
          <span className="hero-credit__note">Credit costs depend on video duration and resolution: 480P, 720P, or 1080P. The exact cost is shown before you generate.</span>
        </Link>
      </div>

      <section id="templates" className="gallery-section" aria-labelledby="gallery-title">
        <HomeGallery />
      </section>

      <HomeGeneratorContent oneTimePrice={oneTime ? new Intl.NumberFormat("en-US", { style: "currency", currency: oneTime.currency }).format(oneTime.amountCents / 100) : undefined} />

      <GeneratorChoiceFaq />

      <footer className="site-footer">
        <span>Good ideas deserve a first take.</span>
        <nav aria-label="Footer"><Link href="/templates">All AI video templates</Link><Link href="/terms">Terms</Link><Link href="/privacy">Privacy</Link><Link href="/acceptable-use-policy">Acceptable use</Link><Link href="/refund">Refund Policy</Link></nav>
        <span>© FaceOnTrend · Support: <a href={`mailto:${site.supportEmail}`}>{site.supportEmail}</a></span>
      </footer>
    </main>
  );
}
