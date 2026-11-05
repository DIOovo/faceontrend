import { notFound } from "next/navigation";
import { renderShareImage, shareImageMetadata, shareTemplate } from "@/lib/seo/shareImages";

type Props = { params: Promise<{ slug: string }> };

export async function generateImageMetadata({ params }: Props) {
  const template = shareTemplate((await params).slug);
  return template ? shareImageMetadata(template) : [];
}

export default async function OpenGraphImage({ params }: Props) {
  const template = shareTemplate((await params).slug);
  if (!template) notFound();
  return renderShareImage(template);
}
