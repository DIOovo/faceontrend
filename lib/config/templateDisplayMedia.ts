import { showDisplayUrl } from "./showDisplayUrl.ts";
import { localDemoMedia } from "./localDemoMedia.ts";
import type { TemplateCatalogItem } from "./templateCatalog.ts";

/** Server-side opt-in: production keeps its verified R2 URLs by default. */
export function resolveTemplateDisplayMedia(template: TemplateCatalogItem): TemplateCatalogItem {
  if (process.env.LOCAL_DEMO_MEDIA === "true") {
    if (!Object.hasOwn(localDemoMedia, template.slug)) return template;
    return {
      ...template,
      posterUrl: `/demos/${template.slug}-poster.webp`,
      previewVideoUrl: `/demos/${template.slug}-preview.mp4`,
      demoVideoUrl: `/demos/${template.slug}.mp4`,
      previewHasSidebars: false,
    };
  }

  if (template.showFile) {
    const showUrl = showDisplayUrl(template.showFile);
    return {
      ...template,
      previewVideoUrl: showUrl,
      demoVideoUrl: showUrl,
    };
  }

  return template;
}
