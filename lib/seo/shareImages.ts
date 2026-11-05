import { readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { cacheLife } from "next/cache";
import { getTemplateBySlug, templateCatalog, type TemplateCatalogItem } from "../config/templateCatalog.ts";
import { templateImageAlt } from "./templateImageAlt.ts";

export const SHARE_IMAGE_SIZE = { width: 1200, height: 630 };

/** The home gallery starts with the newest registry entry in reverse order. */
export function homeShareTemplate(): TemplateCatalogItem {
  const template = templateCatalog.at(-1);
  if (!template) throw new Error("HOME_SHARE_TEMPLATE_MISSING");
  return template;
}

export function shareTemplate(slug: string): TemplateCatalogItem | undefined {
  return getTemplateBySlug(slug);
}

export function shareImageMetadata(template: TemplateCatalogItem) {
  return [{ id: template.slug, alt: templateImageAlt(template.title), size: SHARE_IMAGE_SIZE, contentType: "image/jpeg" }];
}

/** Public poster only: no signed video URLs or customer uploads enter share images. */
async function shareImageBytes(posterUrl: string): Promise<Uint8Array<ArrayBuffer>> {
  "use cache";
  cacheLife("max");
  if (!/^\/posters\/[a-zA-Z0-9_-]+\.(webp|png|jpe?g)$/.test(posterUrl)) {
    throw new Error("SHARE_POSTER_NOT_CONFIGURED");
  }
  const poster = await readFile(path.join(process.cwd(), "public", posterUrl));
  const [background, foreground] = await Promise.all([
    sharp(poster).resize(SHARE_IMAGE_SIZE.width, SHARE_IMAGE_SIZE.height, { fit: "cover" }).blur(25).modulate({ brightness: 0.7 }).toBuffer(),
    sharp(poster).resize(SHARE_IMAGE_SIZE.width, SHARE_IMAGE_SIZE.height, { fit: "inside" }).toBuffer(),
  ]);
  const image = await sharp(background).composite([{ input: foreground, gravity: "centre" }]).jpeg({ quality: 85 }).toBuffer();
  return new Uint8Array(image);
}

export async function renderShareImage(template: TemplateCatalogItem): Promise<Response> {
  if (!template.posterUrl) throw new Error("SHARE_POSTER_NOT_CONFIGURED");
  return new Response(await shareImageBytes(template.posterUrl), {
    headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=3600, s-maxage=86400" },
  });
}
