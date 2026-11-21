import { TemplateListPreview } from "@/components/templates/TemplateListPreview";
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
  const catalog = templateCatalog.map(resolveTemplateDisplayMedia);
  const groups = collectionOrder.map((collection) => ({
    collection,
    templates: catalog.filter((template) => template.collection === collection),
  }));

  const itemList = {
    "@context": "https://schema.org", "@type": "ItemList",
    itemListElement: groups.flatMap(group => group.templates).map((template, index) => ({
      "@type": "ListItem", position: index + 1,
      url: canonicalTemplateRoutes.get(template.slug)!.url, name: template.title,
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(itemList) }} />
      <GalleryHeader />
      <main className="templates-index">
        <header className="templates-index__intro">
          <h1>All AI Video Templates</h1>
          <p>
            Every FaceOnTrend format in one place. Pick a template, upload one or more
            authorized photos, and create a short vertical video. The exact duration,
            resolution, and credit cost are shown on each template page.
          </p>
          <Link href="/gta" className="inline-flex min-h-11 items-center gap-2 underline underline-offset-4">
            Explore GTA AI <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </header>
        {groups.map((group) => (
          <section key={group.collection} className="templates-index__group" aria-labelledby={`collection-${group.collection.replaceAll(" ", "-").toLowerCase()}`}>
            <div className="templates-index__group-head">
              <h2 id={`collection-${group.collection.replaceAll(" ", "-").toLowerCase()}`}>{group.collection}</h2>
              <span>{group.templates.length} templates</span>
            </div>
            <div className="templates-index__grid">
              {group.templates.map((template) => (
                <article key={template.slug} className="index-card">
                  <TemplateListPreview title={template.title} poster={template.posterUrl} src={template.demoVideoUrl ?? template.previewVideoUrl} />
                  <Link href={`/templates/${template.slug}`} className="index-card__link">
                  <div className="index-card__body">
                    <span className="index-card__category">{template.category}</span>
                    <h3>{template.title}</h3>
                    <p>{template.description}</p>
                    <div className="index-card__meta">
                      <span className="index-card__spec">{template.supportedDurationSeconds.join(" / ")}s output</span>
                      <span>{template.creditQuote ?? `${calculateCreditsRequired(template.supportedDurationSeconds[0])} Credits`}</span>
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
      <Footer lang="en" />
    </>
  );
}
