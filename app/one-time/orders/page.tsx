import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";
import { GuestOrderHistory } from "@/components/one-time/GuestOrderHistory";

export const metadata: Metadata = { title: "Guest Orders", robots: { index: false, follow: false } };

export default function Page() {
  return <PageShell lang="en"><div className="mx-auto max-w-3xl px-4 py-12"><div className="flex flex-wrap items-end justify-between gap-4"><div><h1 className="text-3xl font-black">Guest orders</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-zinc-400">Orders and generated videos available to this secure anonymous browser session. No account or email is required.</p></div><Link href="/" className="text-sm font-semibold text-lime-400">Create another video</Link></div><div className="mt-5 rounded-xl border border-amber-400/30 bg-amber-400/10 p-4 text-sm leading-6 text-amber-200">Download and save completed videos. If this browser&apos;s site data is cleared, these guest records may no longer be accessible.</div><GuestOrderHistory/></div></PageShell>;
}
