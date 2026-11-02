import type { Metadata } from "next";
import { ConfiguredDocument } from "@/components/content/ConfiguredDocument";
import { site } from "@/lib/config/site";

export const metadata: Metadata = {
  title: "Refund Policy",
  description: "How payment refunds and generation credit returns are handled.",
  alternates: { canonical: `${site.url}/refund` },
};

export default function Page() {
  return <ConfiguredDocument kind="refund" />;
}
