import { NanoBananaVideoLink } from "@/components/content/NanoBananaVideoLink";
import { TemplateListPreview } from "@/components/templates/TemplateListPreview";
import { GeneratorChoiceFaq } from "@/components/content/GeneratorChoiceFaq";
import { pageShareMetadata } from "@/lib/seo/pageShareImages";
import { canonicalTemplateRoutes } from "@/lib/config/templateRoutes";
import { serializeJsonLd } from "@/lib/seo/templateStructuredData";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { GalleryHeader } from "@/components/templates/GalleryHeader";
import { Footer } from "@/components/layout/chrome";
import { templateCatalog } from "@/lib/config/templateCatalog";
import { resolveTemplateDisplayMedia } from "@/lib/config/templateDisplayMedia";
import { calculateCreditsRequired } from "@/lib/config/creditPolicy";
import { nanoBanana } from "@/lib/config/nanoBanana";
import { gtaLoadingScreen } from "@/lib/config/gtaLoadingScreen";
import { GTA_LOADING_SCREEN_CREDITS } from "@/lib/config/pricing";

const shareMetadata = pageShareMetadata("templates");
const description = "Browse every FaceOnTrend AI video template: cinematic scenes, comedy skits, and dance formats that turn your photos into short vertical videos.";

export const metadata: Metadata = {
  ...shareMetadata,
  openGraph: { ...shareMetadata.openGraph, title: "All AI Video Templates | FaceOnTrend", description, url: "https://faceontrend.com/templates", type: "website" },
  twitter: { ...shareMetadata.twitter, title: "All AI Video Templates | FaceOnTrend", description, card: "summary_large_image" },
  title: { absolute: "All AI Video Templates | FaceOnTrend" },
  description:
    "Browse every FaceOnTrend AI video template: cinematic scenes, comedy skits, and dance formats that turn your photos into short vertical videos.",
  alternates: { canonical: "/templates" },
};

const collectionOrder = ["Cinematic", "Comedy", "Dance & music"] as const;

export default function AllTemplatesPage() {
  const videoCards = templateCatalog.map(resolveTemplateDisplayMedia).map((template) => ({
    ...template,
    preview: template.demoVideoUrl ?? template.previewVideoUrl,
    output: `${template.supportedDurationSeconds.join(" / ")}s output`,
    price: template.creditQuote ?? `${calculateCreditsRequired(template.supportedDurationSeconds[0])} Credits`,
    posterSize: undefined,
    posterAlt: undefined,
  }));
  const catalog = [...videoCards, {
    slug: gtaLoadingScreen.id,
    title: gtaLoadingScreen.title,
    description: gtaLoadingScreen.description,
    category: "AI image filter",
    collection: "Cinematic",
    posterUrl: gtaLoadingScreen.artwork,
    posterSize: { width: gtaLoadingScreen.width, height: gtaLoadingScreen.height },
    posterAlt: "Illustrated GTA 6 loading screen poster example",
    preview: undefined,
    output: "1K portrait PNG",
    price: `${GTA_LOADING_SCREEN_CREDITS} Credits`,
  }];
  const groups = collectionOrder.map((collection) => ({
    collection,
    templates: catalog.filter((template) => template.collection === collection),
  }));

  const itemListElement = groups.flatMap(group => group.templates).map((template, index) => ({
    "@type": "ListItem", position: index + 1,
    url: canonicalTemplateRoutes.get(template.slug)!.url, name: template.title,
  }));
  const itemList = {
    "@context": "https://schema.org", "@type": "ItemList",
    numberOfItems: itemListElement.length,
    itemListElement,
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(itemList) }} />
      <GalleryHeader />
      <main className="templates-index">
        <header className="templates-index__intro">
          <h1>All AI Video Templates</h1>
          <p>
            Every FaceOnTrend format in one place. Pick a template, upload authorized
            photos, and create a short video or illustrated poster. Check the output
            and credit cost on each template page.
          </p>
          <Link href="/gta" className="inline-flex min-h-11 items-center gap-2 underline underline-offset-4">
            Explore GTA AI <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </header>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-1 border-y border-[var(--paper-border)] py-2">
          <Link href={nanoBanana.href} className="inline-flex min-h-11 items-center gap-2 font-semibold underline underline-offset-4">
            Nano Banana 3 Image Generator <ArrowUpRight size={16} className="shrink-0" aria-hidden="true" />
          </Link>
          <NanoBananaVideoLink />
        </div>
        {groups.map((group) => (
          <section key={group.collection} className="templates-index__group" aria-labelledby={`collection-${group.collection.replaceAll(" ", "-").toLowerCase()}`}>
            <div className="templates-index__group-head">
              <h2 id={`collection-${group.collection.replaceAll(" ", "-").toLowerCase()}`}>{group.collection}</h2>
              <span>{group.templates.length} templates</span>
            </div>
            <div className="templates-index__grid">
              {group.templates.map((template) => (
                <article key={template.slug} className="index-card">
                  {(template.posterUrl || template.preview) && <TemplateListPreview title={template.title} poster={template.posterUrl} posterSize={template.posterSize} posterAlt={template.posterAlt} src={template.preview} />}
                  <Link href={`/templates/${template.slug}`} className="index-card__link">
                  <div className="index-card__body">
                    <span className="index-card__category">{template.category}</span>
                    <h3>{template.title}</h3>
                    <p>{template.description}</p>
                    <div className="index-card__meta">
                      <span className="index-card__spec">{template.output}</span>
                      <span>{template.price}</span>
                      <span className="index-card__arrow" aria-hidden="true"><ArrowUpRight size={17} /></span>
                    </div>
                  </div>
                  </Link>
                </article>
              ))}
            </div>
          </section>
        ))}
      </main>
      <GeneratorChoiceFaq />
      <Footer lang="en" />
    </>
  );
}
