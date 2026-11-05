import type { TemplateEditorialContent as TemplateEditorialContentData } from "@/lib/config/templateEditorialContent";

import { TemplateNameLinks } from "./TemplateNameLinks";

export function TemplateEditorialContent({ content, currentSlug }: { content: TemplateEditorialContentData; currentSlug: string }) {
  return (
    <section className="template-editorial" aria-labelledby="template-editorial-title">
      {content.aliases?.length ? (
        <p className="template-editorial__aliases"><strong>Also known as:</strong> {content.aliases.join(" · ")}</p>
      ) : null}
      <div className="template-editorial__intro">
        <h2 id="template-editorial-title">{content.heading}</h2>
        <div className="template-editorial__prose">
          {content.paragraphs.map((paragraph) => <p key={paragraph}><TemplateNameLinks text={paragraph} currentSlug={currentSlug} /></p>)}
        </div>
      </div>

      {content.sections?.map((section) => (
        <div key={section.heading} className="template-editorial__section">
          <h2>{section.heading}</h2>
          <div className="template-editorial__body">
            {section.paragraphs?.length ? (
              <div className="template-editorial__prose">
                {section.paragraphs.map((paragraph) => <p key={paragraph}><TemplateNameLinks text={paragraph} currentSlug={currentSlug} /></p>)}
              </div>
            ) : null}
            {section.subsections?.map((subsection) => (
              <div key={subsection.heading} className="template-editorial__subsection">
                <h3>{subsection.heading}</h3>
                <p><TemplateNameLinks text={subsection.paragraph} currentSlug={currentSlug} /></p>
              </div>
            ))}
          </div>
        </div>
      ))}

      <div className="template-faq" aria-labelledby="template-faq-title">
        <h2 id="template-faq-title">{content.faqHeading ?? "Frequently asked questions"}</h2>
        <div className="template-faq__list">
          {content.faqs.map((faq) => (
            <article key={faq.question}>
              <h3>{faq.question}</h3>
              <p><TemplateNameLinks text={faq.answer} currentSlug={currentSlug} /></p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
