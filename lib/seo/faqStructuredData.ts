export type VisibleFaq = { question: string; answer: string };

/** Pass the same FAQ records used to render the visible questions and answers. */
export function buildFaqPage(faqs: readonly VisibleFaq[]) {
  if (!faqs.length) return undefined;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map(({ question, answer }) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: { "@type": "Answer", text: answer },
    })),
  };
}
