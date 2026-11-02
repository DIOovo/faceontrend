interface FaqItem {
  q: string;
  a: string;
}

export function FAQAccordion({ items }: { items: FaqItem[] }) {
  return (
    <div className="flex flex-col gap-2">
      {items.map((item, i) => (
        <details key={i} className="rounded-xl border border-zinc-800 bg-zinc-900/60 px-4 py-3">
          <summary className="flex items-center justify-between gap-4 text-sm font-semibold text-zinc-100">
            {item.q}
            <span className="faq-chevron shrink-0 text-lime-400 transition-transform">▾</span>
          </summary>
          <p className="mt-3 text-sm leading-relaxed text-zinc-400">{item.a}</p>
        </details>
      ))}
    </div>
  );
}
