import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageShell } from "@/components/layout/PageShell";
import { VideoProviderSettings } from "@/components/admin/VideoProviderSettings";
import { getVerifiedAuthUser } from "@/lib/auth";
import { isAdminUser } from "@/lib/admin";
import { getSelectedVideoProviderId } from "@/lib/providers/settings";
import { providerConfigured } from "@/lib/providers";

export const metadata: Metadata = { title: "Admin settings — FaceOnTrend", robots: { index: false, follow: false } };
export const instant = false;

export default async function AdminSettingsPage() {
  const user = await getVerifiedAuthUser();
  if (!isAdminUser(user)) notFound();
  const provider = await getSelectedVideoProviderId();
  return <PageShell lang="en">
    <main className="mx-auto max-w-3xl px-4 py-12">
      <p className="text-xs font-bold uppercase tracking-[0.22em] text-lime-400">Administrator</p>
      <h1 className="mt-3 text-3xl font-black tracking-tight">Generation settings</h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-zinc-400">Choose the provider used when a new video task is created. API keys remain server-side.</p>
      <section className="mt-8 rounded-3xl border border-zinc-800 bg-black/40 p-5 sm:p-7" aria-labelledby="provider-heading">
        <h2 id="provider-heading" className="text-lg font-bold">Video Generation Provider</h2>
        <div className="mt-5">
          <VideoProviderSettings
            initialProvider={provider}
            configured={{ bailian: providerConfigured("bailian"), seeapi: providerConfigured("seeapi") }}
            production={process.env.NODE_ENV === "production"}
          />
        </div>
      </section>
    </main>
  </PageShell>;
}
