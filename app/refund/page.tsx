import type { Metadata, ResolvingMetadata } from "next";
import { ConfiguredDocument } from "@/components/content/ConfiguredDocument";
import { pageShareMetadata } from "@/lib/seo/pageShareImages";
import { site } from "@/lib/config/site";

export async function generateMetadata(_props: unknown, parent: ResolvingMetadata): Promise<Metadata> {
  const inherited = await parent;
  const share = pageShareMetadata("refund");
  return {
    ...share,
    // Add images without changing this page's currently inherited sharing text.
    openGraph: { ...inherited.openGraph, ...share.openGraph },
    twitter: { ...inherited.twitter, ...share.twitter },
    title: "Refund Policy",
    description: "How payment refunds and generation credit returns are handled.",
    alternates: { canonical: `${site.url}/refund` },
  };
}

export default function Page() {
  return <ConfiguredDocument kind="refund" />;
}
