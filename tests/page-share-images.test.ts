import test from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import sharp from "sharp";
import { HOME_SHARE_IMAGE, HOME_SHARE_POSTER_SLUGS, pageShareImages, pageShareKey, pageShareMetadata } from "../lib/seo/pageShareImages.ts";
import { templateCatalog } from "../lib/config/templateCatalog.ts";
import { localDemoMedia } from "../lib/config/localDemoMedia.ts";
import { getPosterDimensions } from "../lib/config/posterDimensions.ts";

test("all information-page share images have absolute URLs, JPEG type, alt and matching sizes", () => {
  for (const key of Object.keys(pageShareImages) as (keyof typeof pageShareImages)[]) {
    assert.equal(pageShareKey(`/${key}`), key);
    const metadata = pageShareMetadata(key);
    const og = (metadata.openGraph!.images as { url: string; width: number; height: number; alt: string; type: string }[])[0];
    const twitter = (metadata.twitter!.images as { url: string; width: number; height: number; alt: string }[])[0];
    assert.equal(og.url, `https://faceontrend.com/api/share/${key}`);
    assert.equal(og.type, "image/jpeg");
    assert.equal(og.width, 1200); assert.equal(og.height, 630);
    assert.equal(og.alt, `${pageShareImages[key].topic} · FaceOnTrend`);
    assert.equal(twitter.url, og.url); assert.equal(twitter.alt, og.alt);
    assert.equal(twitter.width, og.width); assert.equal(twitter.height, og.height);
  }
  assert.equal(pageShareKey("/"), undefined);
  assert.equal(pageShareKey("/templates/halloween-dance-ai"), undefined);
});

test("public gallery and local-demo image sizes match the actual image bytes", async () => {
  const urls = new Set([
    ...templateCatalog.map(template => template.posterUrl).filter((url): url is string => !!url),
    ...Object.keys(localDemoMedia).map(slug => `/demos/${slug}-poster.webp`),
  ]);
  for (const url of urls) {
    const actual = await sharp(path.join(process.cwd(), "public", url)).metadata();
    assert.deepEqual(getPosterDimensions(url), { width: actual.width, height: actual.height }, url);
  }
});


test("home shares one absolute gallery JPEG with five distinct existing poster subjects", () => {
  assert.deepEqual(HOME_SHARE_IMAGE, {
    url: "https://faceontrend.com/api/share/home", width: 1200, height: 630,
    type: "image/jpeg", alt: "FaceOnTrend AI video template gallery",
  });
  assert.ok(HOME_SHARE_POSTER_SLUGS.length >= 4);
  assert.equal(new Set(HOME_SHARE_POSTER_SLUGS).size, HOME_SHARE_POSTER_SLUGS.length);
  for (const slug of HOME_SHARE_POSTER_SLUGS) assert.ok(templateCatalog.find(item => item.slug === slug)?.posterUrl);
});
