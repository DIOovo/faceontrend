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
import { SiteWordmark } from "./SiteWordmark";

export function Header({ lang }: { lang: Lang }) {
  const t = getDict(lang);
  return (
    <header className="zine-masthead sticky top-0 z-40">
      <div className="site-header site-header--utility">
        <SiteWordmark />
        <nav className="header-nav" aria-label="Main navigation">
          <Link href={seoConfig.localeHomes.en} className="header-link">{t.navHome}</Link>
          <Link href="/templates" className="header-link">Templates</Link>
          <Link href="/pricing" className="header-link">{t.navPricing}</Link>
          <Link href="/blog" className="header-link">Blog</Link>
          <CreditsBadge lang={lang} />
          <OneTimePassBadge />
          <AccountLink lang={lang} />
          <LanguageMenu lang={lang} />
        </nav>
      </div>
    </header>
  );
}

export function Footer({ lang }: { lang: Lang }) {
  const t = getDict(lang);
  const links = seoConfig.pages.filter((page) => ["keyword","pricing","about","models","terms","privacy","aup"].includes(page.contentKey));
  return <><GeneratorChoiceFaq /><footer className="zine-footer"><div className="mx-auto max-w-5xl px-4 py-10"><div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-zinc-400"><Link href="/templates" className="hover:text-lime-400">All AI video templates</Link>{links.map((link)=><Link key={link.path} href={link.path} className="hover:text-lime-400">{link.h1}</Link>)}<Link href="/refund" className="hover:text-lime-400">Refund Policy</Link><Link href="/one-time/orders" className="hover:text-lime-400">Guest orders</Link></div><p className="mt-6 max-w-3xl text-xs leading-relaxed text-zinc-500">{t.footerDisclaimer}</p><p className="mt-4 text-xs text-zinc-600">© {site.copyrightYear} {site.brand} · Support: <a href={`mailto:${site.supportEmail}`} className="text-zinc-400 hover:text-lime-400">{site.supportEmail}</a></p></div></footer></>;
}
