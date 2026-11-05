import { homeShareTemplate, renderShareImage, shareImageMetadata } from "@/lib/seo/shareImages";

export function generateImageMetadata() {
  return shareImageMetadata(homeShareTemplate());
}

export default async function TwitterImage() {
  return renderShareImage(homeShareTemplate());
}
