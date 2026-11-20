import type { ReactNode } from "react";
import type { Lang } from "@/lib/i18n/dictionaries";
import { Footer, Header } from "./chrome";

export function PageShell({ lang, children }: { lang: Lang; children: ReactNode }) {
  return (
    <div lang={lang} className="paper-ui flex min-h-screen flex-col">
      <Header lang={lang} />
      <main className="zine-page flex-1">{children}</main>
      <Footer lang={lang} />
    </div>
  );
}
