import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ConfiguredLanding } from "@/components/content/ConfiguredLanding";
import { seoConfig, seoPage } from "@/lib/config/seo";
import { seoMetadata } from "@/lib/seo";

export function generateStaticParams() {
  return seoConfig.pages.filter((page) => page.path.split("/").filter(Boolean).length === 1 && !["pricing","about","terms","privacy","acceptable-use-policy","ai-models"].includes(page.path.slice(1))).map((page) => ({ segment: page.path.slice(1) }));
}
export async function generateMetadata({ params }: { params: Promise<{ segment: string }> }): Promise<Metadata> {
  const { segment } = await params;
  return seoMetadata(`/${segment}`);
}
export default async function ConfiguredPage({ params }: { params: Promise<{ segment: string }> }) {
  const path = `/${(await params).segment}`;
  const page = seoPage(path);
  if (!page || (page.contentKey !== "home" && page.contentKey !== "keyword")) notFound();
  return <ConfiguredLanding lang={page.locale} keyword={page.contentKey === "keyword"} />;
}
