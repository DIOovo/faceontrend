"use client";

import { useState } from "react";
import type { GlobalVideoProviderId } from "@/lib/providers/types";

export function VideoProviderSettings({
  initialProvider,
  configured,
  production,
}: {
  initialProvider: GlobalVideoProviderId;
  configured: Record<GlobalVideoProviderId, boolean>;
  production: boolean;
}) {
  const [provider, setProvider] = useState<GlobalVideoProviderId>(initialProvider);
  const [saved, setSaved] = useState<GlobalVideoProviderId>(initialProvider);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function save() {
    setBusy(true);
    setMessage("");
    const response = await fetch("/api/admin/settings/video-provider", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ provider }),
    }).catch(() => null);
    const body = await response?.json().catch(() => ({})) as { error?: string; activeProvider?: GlobalVideoProviderId } | undefined;
    if (!response?.ok) {
      setMessage(body?.error === "ADMIN_REQUIRED" ? "Administrator access is required." : "The setting could not be saved.");
    } else {
      setSaved(provider);
      setMessage(configured[provider]
        ? production
          ? "Saved. New generation jobs will use this provider."
          : `Saved for production. Local jobs still follow VIDEO_API_PROVIDER (${body?.activeProvider ?? initialProvider}).`
        : "Saved, but this provider is missing its server-side API key. New jobs will be rejected until it is configured.");
    }
    setBusy(false);
  }

  const options: Array<{ id: GlobalVideoProviderId; label: string; detail: string }> = [
    { id: "bailian", label: "Alibaba Cloud Bailian", detail: "Existing Wan 3.0 integration" },
    { id: "seeapi", label: "SeeAPI — Wan 3.0", detail: "Wan 3.0 reference-to-video and image-to-video API" },
  ];

  return <div className="space-y-6">
    <div className="space-y-3">
      {options.map((option) => <label key={option.id} className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 ${provider === option.id ? "border-lime-400 bg-lime-400/5" : "border-zinc-800 bg-zinc-900/50"}`}>
        <input type="radio" name="video-provider" value={option.id} checked={provider === option.id} onChange={() => setProvider(option.id)} className="mt-1 accent-lime-400" />
        <span className="flex-1">
          <span className="block font-semibold text-white">{option.label}</span>
          <span className="mt-1 block text-sm text-zinc-400">{option.detail}</span>
        </span>
        <span className={`rounded-full px-2 py-1 text-xs ${configured[option.id] ? "bg-lime-400/10 text-lime-300" : "bg-amber-400/10 text-amber-200"}`}>
          {configured[option.id] ? "Key configured" : "Key missing"}
        </span>
      </label>)}
    </div>
    <button type="button" disabled={busy || provider === saved} onClick={() => void save()} className="rounded-xl bg-lime-400 px-5 py-3 font-bold text-zinc-950 disabled:cursor-not-allowed disabled:opacity-50">
      {busy ? "Saving…" : "Save provider"}
    </button>
    {message && <p role="status" className="text-sm text-zinc-300">{message}</p>}
    <p className="text-xs leading-5 text-zinc-500">This changes only newly created jobs. Existing jobs remain bound to the provider stored on their task record.</p>
  </div>;
}
