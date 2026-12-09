import { readFile } from "node:fs/promises";
import path from "node:path";
import sharp, { type OverlayOptions } from "sharp";
import { cacheLife } from "next/cache";
import { getTemplateBySlug, templateCatalog, type TemplateCatalogItem } from "../config/templateCatalog.ts";
import { templateImageAlt } from "./templateImageAlt.ts";

export const SHARE_IMAGE_SIZE = { width: 1200, height: 630 };

/** Use the newest template with a poster for the home share card. */
export function homeShareTemplate(): TemplateCatalogItem {
  const template = templateCatalog.filter((item) => item.posterUrl).at(-1);
  if (!template) throw new Error("HOME_SHARE_TEMPLATE_MISSING");
  return template;
}

export function shareTemplate(slug: string): TemplateCatalogItem | undefined {
  const template = getTemplateBySlug(slug);
  return template?.posterUrl ? template : undefined;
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
  return framedShareImage(poster);
}

async function framedShareImage(poster: Buffer): Promise<Uint8Array<ArrayBuffer>> {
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

/** The same Sharp/JPEG pipeline serves information-page cards and the index collage. */
export async function renderPageShareImage(key: import("./pageShareImages").PageShareKey | "home"): Promise<Response> {
  return new Response(await pageShareImageBytes(key), {
    headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=3600, s-maxage=86400" },
  });
}

async function pageShareImageBytes(key: import("./pageShareImages").PageShareKey | "home"): Promise<Uint8Array<ArrayBuffer>> {
  "use cache";
  cacheLife("max");
  const { pageShareImages, HOME_SHARE_POSTER_SLUGS } = await import("./pageShareImages");
  const card = key === "home" ? { topic: "FaceOnTrend", subtitle: "Turn your photos into trending AI videos" } : pageShareImages[key];
  if ("artwork" in card) {
    const poster = await readFile(path.join(process.cwd(), "public", card.artwork));
    return framedShareImage(poster);
  }
  // All text is trusted site-owned copy; escape before embedding it in an SVG.
  const escape = (text: string) => text.replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[char]!);
  const collage = key === "templates" || key === "home";
  const title = key === "acceptable-use-policy" ? ["Acceptable Use", "Policy"] : key === "ai-video-guide" ? ["AI Video", "Generator Guide"] : [card.topic];
  const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><rect width="1200" height="630" fill="#eeede5"/><rect x="56" y="52" width="178" height="36" rx="6" fill="#272c22"/><text x="70" y="77" font-family="sans-serif" font-weight="700" font-size="23" fill="#eeede5">FaceOnTrend</text><path d="M56 120H1144" stroke="#bfc2b5"/><text x="56" y="${collage ? 191 : 254}" font-family="sans-serif" font-weight="700" font-size="${collage ? 52 : 68}" fill="#272c22">${escape(title[0])}</text>${title[1] ? `<text x="56" y="337" font-family="sans-serif" font-weight="700" font-size="68" fill="#272c22">${escape(title[1])}</text>` : ""}<text x="56" y="${collage ? 235 : 410}" font-family="sans-serif" font-size="27" fill="#525c49">${escape(card.subtitle)}</text><text x="56" y="580" font-family="sans-serif" font-size="23" fill="#525c49">faceontrend.com${key === "home" ? "" : collage ? "/templates" : `/${key}`}</text><circle cx="1128" cy="574" r="17" fill="#bddb83"/></svg>`);
  const overlays: OverlayOptions[] = [];
  if (collage) {
    const posterUrls = key === "home"
      ? HOME_SHARE_POSTER_SLUGS.map(slug => {
          const template = getTemplateBySlug(slug);
          if (!template?.posterUrl) throw new Error("HOME_SHARE_POSTER_MISSING");
          return template.posterUrl;
        })
      : templateCatalog.flatMap(template => template.posterUrl ? [template.posterUrl] : []).reverse().slice(0, 5);
    const posters = await Promise.all(posterUrls.map(async posterUrl => sharp(await readFile(path.join(process.cwd(), "public", posterUrl))).resize(204, 262, { fit: "cover" }).toBuffer()));
    posters.forEach((input, index) => overlays.push({ input, left: 56 + index * 220, top: 270 }));
  }
  const image = await sharp(svg).composite(overlays).jpeg({ quality: 88 }).toBuffer();
  return new Uint8Array(image);
}
