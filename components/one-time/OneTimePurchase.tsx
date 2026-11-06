"use client";

import { useRef, useState } from "react";

type TemplateOption = { id: string; name: string; durations: readonly number[] };

export function OneTimePurchase({ templates, priceLabel }: { templates: TemplateOption[]; priceLabel: string }) {
  const [templateId, setTemplateId] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const submitting = useRef(false);
  const selected = templates.find((template) => template.id === templateId);
  const duration = selected?.durations[0] ?? 0;

  async function buy() {
    if (submitting.current || !selected?.durations.includes(duration)) return;
    submitting.current = true;
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/one-time/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ templateId, duration, resolution: "720P", aspectRatio: "9:16" }),
      });
      const body = await response.json().catch(() => ({}));
      if (response.ok && typeof body.url === "string") {
        window.location.assign(body.url);
        return;
      }
      setError(body.error === "RATE_LIMITED"
        ? "Too many checkout attempts. Please try again later."
        : "Checkout is temporarily unavailable. Please try again.");
    } catch {
      setError("We could not open checkout. Please check your connection and try again.");
    }
    submitting.current = false;
    setBusy(false);
  }

  return <div className="w-full space-y-3">
    <div className="grid gap-3 sm:grid-cols-2">
      <label className="block text-sm font-medium text-zinc-300">Template
        <select value={templateId} disabled={busy} onChange={(event) => {
          setTemplateId(event.target.value);
          setError("");
        }} className="mt-2 w-full rounded-xl border border-zinc-700 bg-zinc-950 p-3 text-sm text-zinc-100">
          <option value="">Choose a template</option>
          {templates.map((template) => <option key={template.id} value={template.id}>{template.name}</option>)}
        </select>
      </label>
      <div className="text-sm font-medium text-zinc-300">Video output
        <p className="mt-2 rounded-xl border border-zinc-700 p-3 text-sm text-zinc-400">720P · 9:16 · No duration surcharge</p>
      </div>
    </div>
    <button type="button" onClick={() => void buy()} disabled={busy || !selected || !duration} className="w-full rounded-xl bg-lime-400 px-5 py-3 text-sm font-bold text-zinc-950 hover:bg-lime-300 disabled:cursor-not-allowed disabled:opacity-50">{busy ? "Opening checkout…" : `Buy One-Time Pass${priceLabel ? ` · ${priceLabel}` : ""}`}</button>
    {error && <p role="alert" className="text-sm text-amber-300">{error}</p>}
  </div>;
}
