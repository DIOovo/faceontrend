import { CreditsBadge } from "@/components/auth/CreditsBadge";
import { OneTimePassBadge } from "@/components/auth/OneTimePassBadge";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SiteWordmark } from "@/components/layout/SiteWordmark";

export function GalleryHeader() {
  return (
    <header className="zine-masthead">
      <div className="site-header">
        <SiteWordmark />
        <nav className="header-nav" aria-label="Main navigation">
          <Link className="header-link header-link--browse" href="/#templates">Explore templates</Link>
          <Link className="header-link" href="/templates">All AI video templates</Link>
          <Link className="header-link" href="/pricing">Pricing</Link>
          <Link className="header-link" href="/blog">Blog</Link>
          <CreditsBadge lang="en" />
          <OneTimePassBadge />
          <Link className="account-link" href="/account">My account <ArrowUpRight size={15} /></Link>
        </nav>
      </div>
    </header>
  );
}
