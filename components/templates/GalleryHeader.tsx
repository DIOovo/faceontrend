import { CreditsBadge } from "@/components/auth/CreditsBadge";
import { OneTimePassBadge } from "@/components/auth/OneTimePassBadge";
import Link from "next/link";
import { ArrowUpRight, Layers2 } from "lucide-react";

export function GalleryHeader() {
  return (
    <header className="site-header">
      <Link className="wordmark" href="/" aria-label="FaceOnTrend home">
        <span className="wordmark-symbol"><Layers2 size={20} strokeWidth={1.8} /></span>
        Face<span>OnTrend</span>
      </Link>
      <nav className="header-nav" aria-label="Main navigation">
        <Link className="header-link header-link--browse" href="/#templates">Explore templates</Link>
        <Link className="header-link" href="/templates">All AI video templates</Link>
        <Link className="header-link" href="/pricing">Pricing</Link>
        <CreditsBadge lang="en" />
        <OneTimePassBadge />
        <Link className="account-link" href="/account">My account <ArrowUpRight size={15} /></Link>
      </nav>
    </header>
  );
}
