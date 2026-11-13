import { oneTimeTemplateOptions } from "@/lib/one-time/templateOptions";
import type { Metadata } from "next";
import { PageShell } from "@/components/layout/PageShell";
import { OneTimeClaim } from "@/components/one-time/OneTimeClaim";

export const metadata: Metadata = { title: "One-Time Video Order", robots: { index: false, follow: false } };
export const instant = false;

export default async function Page({ searchParams }: { searchParams: Promise<{ order?: string | string[] }> }) {
  const value = (await searchParams).order;
  const orderId = typeof value === "string" ? value : "";
  return <PageShell lang="en"><div className="mx-auto max-w-xl px-4 py-12"><h1 className="text-3xl font-black">Your one-time video</h1><p className="mt-2 text-sm text-zinc-400">No account required. Payment confirmation, generation, preview and download all happen through this secure browser session.</p><div className="mt-6 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6">{orderId ? <OneTimeClaim orderId={orderId} templates={oneTimeTemplateOptions()}/> : <p className="text-sm text-zinc-400">No order was provided.</p>}</div></div></PageShell>;
}
