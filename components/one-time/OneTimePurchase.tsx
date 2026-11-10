"use client";
import { trackTemplateEvent } from "@/lib/analytics/templateEvents";

import { useRef, useState } from "react";

type TemplateOption = { id: string; name: string; durations: readonly number[]; resolutions: readonly string[]; aspectRatio: string; versions?: { id: string; label: string; duration: number }[] };

export function OneTimePurchase({ templates, priceLabel }: { templates: TemplateOption[]; priceLabel: string }) {
  const [templateId, setTemplateId] = useState("");
  const [referenceId, setReferenceId] = useState("");
  const [resolution, setResolution] = useState("720P");
  const [selectedDuration, setSelectedDuration] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const submitting = useRef(false);
  const selected = templates.find((template) => template.id === templateId);
  const selectedVersion = selected?.versions?.find(version => version.id === referenceId) ?? selected?.versions?.[0];
  const duration = selectedVersion?.duration ?? (selected?.durations.includes(selectedDuration) ? selectedDuration : selected?.durations[0]) ?? 0;
  const outputResolution = selected?.resolutions.includes(resolution) ? resolution : selected?.resolutions[0] ?? "720P";

  async function buy() {
    if (submitting.current || !selected || !(selectedVersion ? selectedVersion.duration === duration : selected.durations.includes(duration))) return;
    trackTemplateEvent("purchase_click", { product: "generate-once", purchase_mode: "one_time", template: templateId, resolution: outputResolution, duration });
    submitting.current = true;
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/one-time/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ templateId: selected?.versions?.some(version => version.id === referenceId) ? referenceId : templateId, duration, resolution: outputResolution, aspectRatio: selected?.aspectRatio }),
      });
      const body = await response.json().catch(() => ({}));
      if (response.ok && typeof body.url === "string") {
        trackTemplateEvent("checkout_created", { product: "generate-once", purchase_mode: "one_time", template: templateId, resolution: outputResolution, duration });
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
          setReferenceId("");
          setError("");
        }} className="mt-2 w-full rounded-xl border border-zinc-700 bg-zinc-950 p-3 text-sm text-zinc-100">
          <option value="">Choose a template</option>
          {templates.map((template) => <option key={template.id} value={template.id}>{template.name}</option>)}
        </select>
      </label>
      {selected?.versions?.length ? <label className="block text-sm font-medium text-zinc-300">{selected.id === "my-ride-is-here-ai" ? "Scene version" : "Reference version"}
        <select aria-label="One-Time reference version" disabled={busy} value={referenceId || selected.id} onChange={(event) => setReferenceId(event.target.value)} className="mt-2 w-full rounded-xl border border-zinc-700 bg-zinc-950 p-3 text-sm text-zinc-100">
          {selected.versions.map(version => <option key={version.id} value={version.id}>{version.label}</option>)}
        </select>
        <span className="mt-2 block text-xs text-zinc-400">Same One-Time Pass price</span>
      </label> : <div className="text-sm font-medium text-zinc-300">Video output
        <p className="mt-2 rounded-xl border border-zinc-700 p-3 text-sm text-zinc-400">{outputResolution} · {selected?.aspectRatio ?? "9:16"} · No duration surcharge</p>
      </div>}
    </div>
    {selected && <div className="grid gap-3 sm:grid-cols-2">
      <label className="block text-sm font-medium text-zinc-300">Resolution
        <select aria-label="One-Time resolution" value={outputResolution} disabled={busy} onChange={event => setResolution(event.target.value)} className="mt-2 w-full rounded-xl border border-zinc-700 bg-zinc-950 p-3 text-sm text-zinc-100">
          {selected.resolutions.map(value => <option key={value} value={value}>{value}</option>)}
        </select>
      </label>
      {!selected.versions?.length && selected.durations.length > 1 && <label className="block text-sm font-medium text-zinc-300">Duration
        <select aria-label="One-Time duration" value={duration} disabled={busy} onChange={event => setSelectedDuration(Number(event.target.value))} className="mt-2 w-full rounded-xl border border-zinc-700 bg-zinc-950 p-3 text-sm text-zinc-100">
          {selected.durations.map(value => <option key={value} value={value}>{value}s</option>)}
        </select>
      </label>}
    </div>}
    <button type="button" onClick={() => void buy()} disabled={busy || !selected || !duration} className="w-full rounded-xl bg-lime-400 px-5 py-3 text-sm font-bold text-zinc-950 hover:bg-lime-300 disabled:cursor-not-allowed disabled:opacity-50">{busy ? "Opening checkout…" : `Buy One-Time Pass${priceLabel ? ` · ${priceLabel}` : ""}`}</button>
    {error && <p role="alert" className="text-sm text-amber-300">{error}</p>}
  </div>;
}
