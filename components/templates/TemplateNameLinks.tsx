import Link from "next/link";
import { splitTemplateMentions } from "@/lib/seo/templateMentions";

export function TemplateNameLinks({ text, currentSlug }: { text: string; currentSlug: string }) {
  return <>{splitTemplateMentions(text, currentSlug).map((part, index) => part.href
    ? <Link key={index} className="template-mention-link" href={part.href}>{part.text}</Link>
    : part.text)}</>;
}
