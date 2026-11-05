import { homeShareTemplate, renderShareImage, shareImageMetadata } from "@/lib/seo/shareImages";

export function generateImageMetadata() {
  return shareImageMetadata(homeShareTemplate());
}

export default async function OpenGraphImage() {
  return renderShareImage(homeShareTemplate());
}
