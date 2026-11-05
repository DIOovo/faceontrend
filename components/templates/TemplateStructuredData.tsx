import { buildTemplateStructuredData, serializeJsonLd, type TemplateStructuredDataInput } from "@/lib/seo/templateStructuredData";

export function TemplateStructuredData(props: TemplateStructuredDataInput) {
  return <script type="application/ld+json" data-template-structured-data dangerouslySetInnerHTML={{ __html: serializeJsonLd(buildTemplateStructuredData(props)) }} />;
}
