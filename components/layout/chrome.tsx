import { OneTimePassBadge } from "@/components/auth/OneTimePassBadge";
import { GeneratorChoiceFaq } from "@/components/content/GeneratorChoiceFaq";
import Link from "next/link";
import type { Lang } from "@/lib/i18n/dictionaries";
import { getDict } from "@/lib/i18n/dictionaries";
import { site } from "@/lib/config/site";
import { seoConfig } from "@/lib/config/seo";
import { AccountLink } from "@/components/auth/AccountLink";
import { CreditsBadge } from "@/components/auth/CreditsBadge";
import { LanguageMenu } from "./LanguageMenu";

export function Header({ lang }: { lang: Lang }) {
  const t = getDict(lang);
  return <header className="paper-ui sticky top-0 z-40 border-b border-zinc-800 bg-zinc-950/90 backdrop-blur"><div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
    <Link href={seoConfig.localeHomes.en} className="flex shrink-0 items-center gap-2 font-black tracking-tight"><span className="flex h-7 min-w-7 items-center justify-center rounded bg-lime-400 px-1 text-sm text-zinc-950">{site.shortBrand}</span><span className="hidden text-lg min-[480px]:inline">{site.brand}<span className="text-lime-400">.</span></span></Link>
    <nav className="flex min-w-0 items-center gap-2 text-sm sm:gap-4"><Link href={seoConfig.localeHomes.en} className="hidden text-zinc-300 hover:text-lime-400 sm:inline">{t.navHome}</Link><Link href="/pricing" className="hidden text-zinc-300 hover:text-lime-400 sm:inline">{t.navPricing}</Link><CreditsBadge lang={lang}/><OneTimePassBadge/><AccountLink lang={lang}/><LanguageMenu lang={lang}/></nav>
  </div></header>;
}

export function Footer({ lang }: { lang: Lang }) {
  const t = getDict(lang);
  const links = seoConfig.pages.filter((page) => ["keyword","pricing","about","models","terms","privacy","aup"].includes(page.contentKey));
  return <><GeneratorChoiceFaq /><footer className="paper-ui border-t border-zinc-800 bg-zinc-950"><div className="mx-auto max-w-5xl px-4 py-10"><div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-zinc-400"><Link href="/templates" className="hover:text-lime-400">All AI video templates</Link>{links.map((link)=><Link key={link.path} href={link.path} className="hover:text-lime-400">{link.h1}</Link>)}<Link href="/refund" className="hover:text-lime-400">Refund Policy</Link><Link href="/one-time/orders" className="hover:text-lime-400">Guest orders</Link></div><p className="mt-6 max-w-3xl text-xs leading-relaxed text-zinc-500">{t.footerDisclaimer}</p><p className="mt-4 text-xs text-zinc-600">© {site.copyrightYear} {site.brand} · Support: <a href={`mailto:${site.supportEmail}`} className="text-zinc-400 hover:text-lime-400">{site.supportEmail}</a></p></div></footer></>;
}
