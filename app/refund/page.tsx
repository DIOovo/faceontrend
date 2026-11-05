import type { Metadata, ResolvingMetadata } from "next";
import { ConfiguredDocument } from "@/components/content/ConfiguredDocument";
import { pageShareMetadata } from "@/lib/seo/pageShareImages";
import { site } from "@/lib/config/site";

const description = "Read the FaceOnTrend Refund Policy to understand payment refund eligibility, failed-generation credit returns and restoration of One-Time Pass access.";

export async function generateMetadata(_props: unknown, parent: ResolvingMetadata): Promise<Metadata> {
  const inherited = await parent;
  const share = pageShareMetadata("refund");
  return {
    ...share,
    // Keep inherited sharing titles and URL; share the page description across all tags.
    openGraph: { ...inherited.openGraph, ...share.openGraph, description },
    twitter: { ...inherited.twitter, ...share.twitter, description },
    title: "Refund Policy",
    description,
    alternates: { canonical: `${site.url}/refund` },
  };
}

export default function Page() {
  return <ConfiguredDocument kind="refund" />;
}
