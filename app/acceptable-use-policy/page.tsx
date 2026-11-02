import type { Metadata } from "next";
import { ConfiguredDocument } from "@/components/content/ConfiguredDocument";
import { seoMetadata } from "@/lib/seo";
export const metadata: Metadata = seoMetadata("/acceptable-use-policy");
export default function Page() { return <ConfiguredDocument kind="aup" />; }
