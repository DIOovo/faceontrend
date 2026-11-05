import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getRelatedTemplates } from "@/lib/config/relatedTemplates";

export function RelatedTemplates({ slug }: { slug: string }) {
  const related = getRelatedTemplates(slug);
  if (!related.length) return null;
  return <section className="related-templates" aria-labelledby="related-templates-title">
    <h2 id="related-templates-title">Related AI video templates</h2>
    <ul>{related.map(template => <li key={template.slug}>
      <Link href={`/templates/${template.slug}`}><span>{template.title}</span><ArrowUpRight size={18} aria-hidden="true" /></Link>
    </li>)}</ul>
  </section>;
}
