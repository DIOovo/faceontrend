import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getRecommendedTemplates, getTemplateBySlug, templateCatalog, templateRecommendationLabel } from "@/lib/config/templateCatalog";
import { GalleryHeader } from "@/components/templates/GalleryHeader";
import { Footer } from "@/components/layout/chrome";
import Image from "next/image";
import { ArrowLeft, ArrowUpRight, Film } from "lucide-react";
import { resolveTemplateDisplayMedia } from "@/lib/config/templateDisplayMedia";
import { GeneratorTool } from "@/components/generator/GeneratorTool";
import { TemplatePreviewVideo } from "@/components/templates/TemplatePreviewVideo";
import { getTemplate as getGenerationTemplate } from "@/lib/config/templates";
import { generationPublicEnabled } from "@/lib/config/features";
import { videoConfigurationReady } from "@/lib/config/video";
import { oneTimeCheckoutReady, oneTimeProduct } from "@/lib/config/oneTime";
import type { ResolutionId } from "@/lib/config/credits";
import { getTemplateResolutionPricing, getTemplateResolutionPricingByDuration, getCreditPackReference } from "@/lib/config/credits";
import { generationTemplates } from "@/lib/config/generationTemplates";
import { templateProviderReady } from "@/lib/providers/providerSelection";
import { getTemplateEditorialContent } from "@/lib/config/templateEditorialContent";
import { TemplateEditorialContent } from "@/components/templates/TemplateEditorialContent";

const COFFEE_PHOTO_LABELS = {
  first: "Character A",
  second: "Character B",
} as const;

const NANOAPI_MODEL_LABEL = "Genjutsu 1.0";

/** Upload-order constraints that the registry itself does not express as text. */
const PHOTO_ORDER_NOTES: Record<string, string> = {
  "coffee-making-ai": "Image 1 defines Character A on the left, and Image 2 defines Character B on the right.",
  "gemini-rain-couple-ai": "Image 1 and Image 2 identify the two central subjects.",
  "halloween-dance-ai": "Photos keep the order you upload them in, so select your files in the left-to-right cast order you want on screen.",
};

function templateUploadGuidance(template: (typeof generationTemplates)[number]): string {
  const min = template.minPhotos ?? 1;
  const max = template.maxPhotos ?? 1;
  const photoCount = min === max
    ? (min === 1 ? "Upload one photo." : "Upload exactly two photos.")
    : `Upload one to ${max} photos, and each photo becomes one member of the cast.`;
  const orderNote = PHOTO_ORDER_NOTES[template.id];
  const outputSpec = `The result is a ${template.durationSeconds.join(" / ")}-second ${template.resolutions.join(" / ")} ${template.aspectRatios[0]} video.`;
  return [photoCount, orderNote, outputSpec].filter(Boolean).join(" ");
}

export const instant = false;

export function generateStaticParams() {
  return templateCatalog.flatMap((template) => {
    const { slug, legacySlugs = [] } = template as typeof template & {
      legacySlugs?: readonly string[];
    };
    return [slug, ...legacySlugs].map((routeSlug) => ({ slug: routeSlug }));
  });
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const template = getTemplateBySlug(slug);
  if (!template) return {};
  return {
    title: { absolute: template.seoTitle },
    description: template.seoDescription,
    openGraph: {
      title: template.seoTitle,
      description: template.seoDescription,
      url: `/templates/${template.slug}`,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: template.seoTitle,
      description: template.seoDescription,
    },
    alternates: { canonical: `/templates/${template.slug}` },
  };
}

export default async function TemplatePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const configuredTemplate = getTemplateBySlug(slug);
  if (!configuredTemplate) notFound();
  const template = resolveTemplateDisplayMedia(configuredTemplate);
  const generationTemplate = getGenerationTemplate(template.slug);
  const registeredTemplate = generationTemplates.find((item) => item.id === template.slug);
  if (!registeredTemplate) notFound();
  const supportedDurations = generationTemplate?.supportedDurationSeconds ?? registeredTemplate.durationSeconds;
  const supportedResolutions = generationTemplate?.supportedResolutions ?? registeredTemplate.resolutions;
  const resolutionPricing = getTemplateResolutionPricing(template.slug, supportedDurations[0]);
  const resolutionPricingByDuration = getTemplateResolutionPricingByDuration(template.slug);
  const initialResolution = (
    resolutionPricing?.some((item) => item.id === "720P") ? "720P" : supportedResolutions[0]
  ) as ResolutionId;
  const minPhotos = generationTemplate?.minPhotos ?? registeredTemplate.minPhotos ?? 1;
  const maxPhotos = generationTemplate?.maxPhotos ?? registeredTemplate.maxPhotos ?? 1;
  const aspectRatio = generationTemplate
    ? (generationTemplate.height >= generationTemplate.width ? "9:16" : "16:9")
    : registeredTemplate.aspectRatios[0];
  const modelLabel = generationTemplate?.providerOverride === "nanoapi"
    ? NANOAPI_MODEL_LABEL
    : registeredTemplate.model.replace("wan3.0-video", "Wan 3.0 Video");
  const generationAvailable = Boolean(
    generationTemplate && generationPublicEnabled &&
    videoConfigurationReady(template.slug) &&
    templateProviderReady(generationTemplate.providerOverride)
  );
  const editorialContent = getTemplateEditorialContent(template.slug);
  const recommendedTemplates = getRecommendedTemplates(template.slug);
  const uploadGuidance = templateUploadGuidance(registeredTemplate);
  const oneTime = oneTimeProduct();

  return (
    <>
    <GalleryHeader />
    <main className="template-detail">
      <nav className="template-detail__nav" aria-label="Template page navigation">
        <Link className="back-link" href="/templates">
          <ArrowLeft size={15} /> All AI video templates
        </Link>
        {template.destinationUrl ? (
          <a className="external-link" href={template.destinationUrl} rel="noreferrer">
            Open original site <ArrowUpRight size={15} />
          </a>
        ) : null}
      </nav>

      <div className="template-detail__grid">
        <div className="template-detail__copy">
          <p className="detail-category"><Film size={15} />{template.category}</p>
          <h1>{template.pageTitle}</h1>
          <p className="template-detail__description">{template.seoDescription}</p>
          <div className="template-detail__facts">
            <span>{modelLabel}</span>
            <span>{generationTemplate ? `${registeredTemplate.durationSeconds.join(" / ")}s output` : "Output duration pending verification"}</span>
            <span>{resolutionPricing
              ? `${resolutionPricing[0].id}–${resolutionPricing[resolutionPricing.length - 1].id} · From ${Math.min(...resolutionPricing.map((item) => item.credits))} Credits`
              : "Server-priced output tier"}</span>
          </div>
        </div>

        <div className="template-detail__video-wrap">
          {template.previewVideoUrl && template.posterUrl ? (
            <TemplatePreviewVideo src={template.demoVideoUrl ?? template.previewVideoUrl} poster={template.posterUrl} />
          ) : (
            <div className="template-detail__empty">
              {template.posterUrl ? <Image src={template.posterUrl} alt="" fill sizes="(max-width: 767px) 100vw, 45vw" /> : <div className="template-detail__placeholder" aria-hidden="true">{template.shortTitle}</div>}
              <p>Video preview is coming soon. The template page is ready to explore.</p>
            </div>
          )}
        </div>
      </div>
      <section className="template-generator" aria-labelledby="template-generator-title">
        <div className="template-generator__intro">
          <p className="detail-category">FaceOnTrend generator</p>
          <h2 id="template-generator-title">Create with this template</h2>
          <p>{generationTemplate
            ? uploadGuidance
            : "Review the upload flow, duration, resolution and credit cost for this format. Generation stays unavailable until its source material and output specification pass verification."}</p>
        </div>
        <GeneratorTool
          lang="en"
          generationEnabled={generationAvailable}
          oneTimePurchaseAvailable={Boolean(generationTemplate && oneTimeCheckoutReady(template.slug))}
          templateId={template.slug}
          duration={supportedDurations[0]}
          resolution={initialResolution}
          aspectRatio={aspectRatio}
          supportedDurations={supportedDurations}
          supportedResolutions={supportedResolutions as readonly ResolutionId[]}
          minPhotos={minPhotos}
          maxPhotos={maxPhotos}
          modelLabel={modelLabel}
          photoLabels={template.slug === "coffee-making-ai" ? COFFEE_PHOTO_LABELS : undefined}
          resolutionPricing={resolutionPricing ?? undefined}
          resolutionPricingByDuration={resolutionPricingByDuration ?? undefined}
          oneTimeLockResolution={resolutionPricing ? "720P" : undefined}
          oneTimePrice={oneTime ? { amountCents: oneTime.amountCents, currency: oneTime.currency } : undefined}
          creditPackReference={getCreditPackReference()}
        />
      </section>
      {editorialContent ? <TemplateEditorialContent content={editorialContent} /> : null}
      <section className="detail-more" aria-labelledby="more-templates">
        <h2 id="more-templates">Find your next format</h2>
        <div className="detail-more__links">{recommendedTemplates.map(item => (
          <Link key={item.slug} href={`/templates/${item.slug}`}>{templateRecommendationLabel(item.pageTitle)}<ArrowUpRight size={15} /></Link>
        ))}</div>
        <Link className="detail-more__all" href="/templates">Browse all AI video templates<ArrowUpRight size={15} /></Link>
      </section>
    </main>
    <Footer lang="en" />
    </>
  );
}
