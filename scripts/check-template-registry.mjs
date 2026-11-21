import { isAspectRatio } from "../lib/config/aspectRatios.ts";
import { stat } from "node:fs/promises";
import path from "node:path";
import { generationTemplates } from "../lib/config/generationTemplates.ts";
import { POPULAR_TEMPLATE_SLUGS } from "../lib/config/homeCollections.ts";

const errors = [];
const ids = new Set();
const orders = new Set();
const routes = new Set();
const allowedModes = new Set(["reference-edit", "reference-images", "image-scene", "dance-edit"]);
const allowedResolutions = new Set(["480P", "720P", "1080P"]);

function fail(id, message) {
  errors.push(`${id}: ${message}`);
}

for (const template of generationTemplates) {
  const id = template.id || "<missing-id>";
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) fail(id, "id must be a lowercase kebab-case slug");
  if (ids.has(id)) fail(id, "duplicate id");
  if (routes.has(id)) fail(id, `duplicate route ${id}`);
  ids.add(id);
  routes.add(id);

  if (!template.display || !Number.isInteger(template.display.order) || template.display.order < 1) {
    fail(id, "display.order must be a positive integer");
  } else if (orders.has(template.display.order)) {
    fail(id, `duplicate display.order ${template.display.order}`);
  } else orders.add(template.display.order);

  for (const key of ["title", "pageTitle", "seoTitle", "seoDescription", "shortTitle", "category", "description"]) {
    if (!template.display?.[key]?.trim()) fail(id, `display.${key} is required`);
  }
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}[+-]\d{2}:\d{2}$/.test(template.display?.updatedAt ?? "")) {
    fail(id, "display.updatedAt must be an ISO 8601 timestamp with a numeric timezone offset");
  }
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}[+-]\d{2}:\d{2}$/.test(template.display?.publishedAt ?? "") || !Number.isFinite(Date.parse(template.display.publishedAt))) {
    fail(id, "display.publishedAt must be a fixed first-publication timestamp with timezone offset");
  }
  if (template.display?.destinationUrl && !/^https:\/\//.test(template.display.destinationUrl)) fail(id, "destinationUrl must be HTTPS");
  if (template.display?.posterUrl && !template.display.posterUrl.startsWith("/")) fail(id, "posterUrl must be site-relative");
  if (template.display?.previewVideoUrl && !/^https:\/\/assets\.vidoro\.io\//.test(template.display.previewVideoUrl)) {
    fail(id, "previewVideoUrl must use https://assets.vidoro.io");
  }
  for (const alias of template.display?.legacySlugs ?? []) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(alias)) fail(id, `invalid legacy slug ${alias}`);
    if (routes.has(alias)) fail(id, `duplicate route ${alias}`);
    routes.add(alias);
  }

  if (!allowedModes.has(template.generationMode)) fail(id, "unsupported generationMode");
  if (!Number.isInteger(template.maxPhotos) || template.maxPhotos < 1 || template.maxPhotos > 6) {
    fail(id, "maxPhotos must be between 1 and 6");
  }
  const minPhotos = template.minPhotos ?? 1;
  if (!Number.isInteger(minPhotos) || minPhotos < 1 || minPhotos > template.maxPhotos) {
    fail(id, "minPhotos must be between 1 and maxPhotos");
  }
  const fixedImages = template.nanoApiFixedReferenceImages ?? [];
  if (fixedImages.length) {
    if (template.provider !== "nanoapi" || template.generationMode !== "reference-edit") {
      fail(id, "fixed reference images require a NanoAPI reference-edit template");
    }
    const imageLimit = template.nanoApiModel === "seedance-2.5" ? 30 : 10;
    if (template.maxPhotos + fixedImages.length > imageLimit || new Set(fixedImages).size !== fixedImages.length) {
      fail(id, "fixed reference images must be unique and fit within the total image limit");
    }
    if (fixedImages.some(image => !/^(?:[\w-]+\/)+[\w.-]+\.(?:png|jpe?g|webp)$/i.test(image))) {
      fail(id, "fixed reference images must be relative paths in the private template folder");
    }
  }
  if (template.generationMode === "image-scene" && template.maxPhotos !== 1) {
    fail(id, "image-scene accepts exactly one photo");
  }
  // Genjutsu motion_control does not accept a prompt. NanoAPI entries may leave
  // the field empty instead of storing a script the provider will never send.
  if (typeof template.prompt !== "string" || template.prompt.length > 10_000) {
    fail(id, "prompt must contain 0-10000 characters");
  } else if (template.provider !== "nanoapi" && !template.prompt.trim()) {
    fail(id, "prompt must contain 1-10000 characters");
  }
  if (!template.durationSeconds.length || template.durationSeconds.some((value) => !Number.isInteger(value) || value < 1 || value > 30)) {
    fail(id, "durationSeconds must contain integers from 1 to 30");
  }
  if (!template.resolutions.length || template.resolutions.some((value) => !allowedResolutions.has(value))) {
    fail(id, "resolutions must contain 480P, 720P and/or 1080P");
  }
  if (template.display.defaultResolution && !template.resolutions.includes(template.display.defaultResolution)) {
    fail(id, "display.defaultResolution must be a supported resolution");
  }
  if (template.resolutions.includes("1080P") && template.provider !== "nanoapi") {
    fail(id, "1080P is only supported by the nanoapi provider");
  }
  if (!template.aspectRatios.length || template.aspectRatios.some(ratio => !isAspectRatio(ratio)) || new Set(template.aspectRatios).size !== template.aspectRatios.length) {
    fail(id, "invalid or duplicate output aspect ratio");
  }
  if (template.nanoApiModel !== "seedance-2.5" && (template.aspectRatios.length !== 1 || !["9:16", "16:9"].includes(template.aspectRatios[0]))) {
    fail(id, "reference-led templates must retain their original frame");
  }
  // Every available reference-led format must include its reference clip.
  if (
    template.display.publicPage !== false &&
    template.generationMode !== "image-scene" &&
    template.generationMode !== "reference-images"
  ) {
    for (const duration of template.durationSeconds) {
      if (!template.referenceByDuration[duration]) fail(id, `missing reference for ${duration}s`);
    }
  }
  for (const forbidden of ["creditsPerSecond", "creditPrice", "price", "waffoProductId"]) {
    if (Object.hasOwn(template, forbidden)) fail(id, `${forbidden} does not belong in template configuration`);
  }

  if (template.display?.localDemo) {
    const file = path.resolve("demovideo", template.display.localDemo.sourceFile);
    try {
      const info = await stat(file);
      if (!info.isFile() || info.size < 1) fail(id, `local demo is not a readable file: ${file}`);
    } catch {
      fail(id, `local demo is missing: ${file}`);
    }
  }
}

if (new Set(POPULAR_TEMPLATE_SLUGS).size !== POPULAR_TEMPLATE_SLUGS.length) fail("Popular picks", "duplicate template selection");
for (const slug of POPULAR_TEMPLATE_SLUGS) {
  if (!ids.has(slug)) fail("Popular picks", `unknown template ${slug}`);
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log(`Template registry check passed (${generationTemplates.length} templates).`);
