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

const lowestTierCredits = Math.min(
  ...generationTemplates.filter((template) => template.display.publicPage !== false).flatMap((template) => (
    getTemplateResolutionPricing(template.id, template.durationSeconds[0])?.map((tier) => tier.credits) ?? []
  ))
);

export const metadata: Metadata = {
  title: "FaceOnTrend | Trending AI Video Templates",
  description:
    "Explore trending AI video templates and open the format you want to create next.",
  alternates: { canonical: "/" },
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
          <h1 id="hero-title">Find the trend.<br /><span>Make it yours.</span></h1>
          <p className="hero-intro">The internet’s next favorite video starts with you.<br className="desktop-break" /> Explore a template. Bring your own photo.</p>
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

      <footer className="site-footer">
        <span>Good ideas deserve a first take.</span>
        <nav aria-label="Footer"><Link href="/templates">All AI video templates</Link><Link href="/terms">Terms</Link><Link href="/privacy">Privacy</Link><Link href="/acceptable-use-policy">Acceptable use</Link></nav>
        <span>© FaceOnTrend · Support: <a href={`mailto:${site.supportEmail}`}>{site.supportEmail}</a></span>
      </footer>
    </main>
  );
}
