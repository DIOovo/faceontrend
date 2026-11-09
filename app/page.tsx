import { GeneratorChoiceFaq } from "@/components/content/GeneratorChoiceFaq";
import { HOME_SHARE_IMAGE } from "@/lib/seo/pageShareImages";
import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import Link from "next/link";
import { HomeTemplateGallery } from "@/components/templates/HomeTemplateGallery";
import { GalleryHeader } from "@/components/templates/GalleryHeader";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { getTemplateResolutionPricing } from "@/lib/config/pricing";
import { templateCatalog } from "@/lib/config/templateCatalog";
import { resolveTemplateDisplayMedia } from "@/lib/config/templateDisplayMedia";
import { site } from "@/lib/config/site";
import { generationTemplates } from "@/lib/config/generationTemplates";
import { oneTimeProduct } from "@/lib/config/oneTime";
import { HOME_SEO_TITLE, HOME_SEO_DESCRIPTION } from "@/lib/config/homeSeo";
import { HomeGeneratorContent } from "@/components/templates/HomeGeneratorContent";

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
    <main className="home-shell home-shell--paper">
      <GalleryHeader />

      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <h1 id="hero-title">AI Video Generator for <span>Trending Formats</span></h1>
          <p className="hero-tagline">Find the trend. Make it yours.</p>
          <p className="hero-intro">Turn your photos into a dance, a cinematic scene, or the next shareable moment. Choose your format and create with FaceOnTrend.</p>
          <a className="hero-browse" href="#templates">Find your template <ArrowDown size={16} /></a>
        </div>
        <Link className="hero-credit" href="/pricing">
          <span className="hero-credit__label">One wallet. Every template.<ArrowUpRight size={16} /></span>
          <span className="hero-credit__price">From <span>{lowestTierCredits}</span> credits per format</span>
          {oneTime && <span className="hero-credit__one-time">Or <strong>{new Intl.NumberFormat("en-US", { style: "currency", currency: oneTime.currency }).format(oneTime.amountCents / 100)} per 720P video</strong> · One-Time Pass</span>}
          <span className="hero-credit__note">Credit costs depend on video duration and resolution: 480P, 720P, or 1080P. The exact cost is shown before you generate.</span>
        </Link>
      </section>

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
