import type { TemplateCatalogItem } from "../config/templateCatalog.ts";
import type { TemplateEditorialContent } from "../config/templateEditorialContent.ts";

export type TemplateStructuredDataInput = {
  template: TemplateCatalogItem;
  editorialContent?: TemplateEditorialContent;
  siteUrl: string;
  demoDurationSeconds?: number;
};

/** The same registry/editorial values are rendered as the page's visible content. */
export function buildTemplateStructuredData({ template, editorialContent, siteUrl, demoDurationSeconds }: TemplateStructuredDataInput) {
  const absolute = (url: string) => new URL(url, siteUrl).href;
  const pageUrl = absolute(`/templates/${template.slug}`);
  const breadcrumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "FaceOnTrend", item: siteUrl.replace(/\/$/, "") },
      { "@type": "ListItem", position: 2, name: "All AI Video Templates", item: absolute("/templates") },
      { "@type": "ListItem", position: 3, name: template.title, item: pageUrl },
    ],
  };
  const videoSrc = template.demoVideoUrl ?? template.previewVideoUrl;
  const video = template.previewVideoUrl && videoSrc && template.posterUrl ? {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: template.pageTitle,
    description: template.heroDescription ?? template.seoDescription,
    thumbnailUrl: absolute(template.posterUrl),
    contentUrl: absolute(videoSrc),
    uploadDate: template.publishedAt || template.updatedAt,
    ...(demoDurationSeconds && Number.isFinite(demoDurationSeconds) && demoDurationSeconds > 0
      ? { duration: `PT${Number(demoDurationSeconds.toFixed(3))}S` } : {}),
  } : undefined;
  const faq = editorialContent?.faqs.length ? {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: editorialContent.faqs.map(({ question, answer }) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: { "@type": "Answer", text: answer },
    })),
  } : undefined;
  return [breadcrumbs, ...(video ? [video] : []), ...(faq ? [faq] : [])];
}

export function serializeJsonLd(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}
