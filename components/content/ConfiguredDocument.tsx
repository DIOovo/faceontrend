import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";
import { pages } from "@/content/en";
import { site } from "@/lib/config/site";

type LegalKind = "terms" | "privacy" | "aup" | "refund";

function configuredText(text: string): string {
  return text
    .replaceAll("[SITE_NAME]", site.brand)
    .replaceAll("[SUPPORT_EMAIL]", site.supportEmail);
}

export function ConfiguredDocument({ kind }: { kind: "about" | LegalKind }) {
  if (kind === "about") {
    return <PageShell lang="en"><article className="mx-auto max-w-3xl px-4 py-12"><h1 className="text-3xl font-black tracking-tight">{pages.about.title}</h1><p className="mt-6 text-sm leading-7 text-zinc-300">{configuredText(pages.about.body)}</p><p className="mt-4 text-sm leading-7 text-zinc-300">The service is operated by Gao Heyang, an Individual / Sole Trader based in the People&apos;s Republic of China. Contact <a className="text-lime-400 underline" href={`mailto:${site.supportEmail}`}>{site.supportEmail}</a> for support, billing, privacy or rights questions.</p></article></PageShell>;
  }

  const page = pages.legal[kind];
  return (
    <PageShell lang="en">
      <article className="mx-auto max-w-3xl px-4 py-12">
        <h1 className="text-3xl font-black tracking-tight">{page.title}</h1>
        <p className="mt-6 text-sm leading-7 text-zinc-300">{page.body}</p>
        {kind === "refund" && (
          <div className="mt-6 rounded-xl border border-zinc-700 bg-zinc-900/60 p-5">
            <a href={`mailto:${site.supportEmail}?subject=FaceOnTrend%20Refund%20Request`} className="inline-flex rounded-lg bg-lime-400 px-4 py-2.5 text-sm font-bold text-zinc-950 hover:bg-lime-300">Request a Refund</a>
            <p className="mt-3 text-sm leading-6 text-zinc-300">Email <a className="text-lime-400 underline" href={`mailto:${site.supportEmail}`}>{site.supportEmail}</a> with your order ID and purchase email. Do not include full payment-card details. Refunds are subject to the policy below.</p>
          </div>
        )}
        {page.supplemental.map((section) => (
          <section key={section.title} className="mt-9">
            <h2 className="text-xl font-bold text-zinc-100">{section.title}</h2>
            {section.paragraphs.map((paragraph) => (
              <p key={paragraph} className="mt-3 text-sm leading-7 text-zinc-300">
                {configuredText(paragraph)}
              </p>
            ))}
            {"bullets" in section && section.bullets ? (
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-7 text-zinc-300">
                {section.bullets.map((item) => <li key={item}>{configuredText(item)}</li>)}
              </ul>
            ) : null}
          </section>
        ))}
        <nav aria-label="Policy pages" className="mt-10 flex flex-wrap gap-x-5 gap-y-2 text-sm text-zinc-400">
          <Link href="/terms" className="hover:text-lime-400">Terms of Service</Link>
          <Link href="/privacy" className="hover:text-lime-400">Privacy Policy</Link>
          <Link href="/acceptable-use-policy" className="hover:text-lime-400">Acceptable Use Policy</Link>
          <Link href="/refund" className="hover:text-lime-400">Refund Policy</Link>
        </nav>
      </article>
    </PageShell>
  );
}
