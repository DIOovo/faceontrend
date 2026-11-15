"use client";
import { OUTPUT_ASPECT_RATIOS } from "@/lib/config/aspectRatios";
import { trackTemplateEvent } from "@/lib/analytics/templateEvents";

import { useRef, useState } from "react";

type TemplateOption = { id: string; name: string; durations: readonly number[]; resolutions: readonly string[]; aspectRatio: string; versions?: { id: string; label: string; duration: number; aspectRatio?: string }[] };

export function OneTimeTemplateSelection({ templates, orderId, onSelected }: { templates: TemplateOption[]; orderId: string; onSelected: () => void }) {
  const [templateId, setTemplateId] = useState("");
  const [referenceId, setReferenceId] = useState("");
  const [outputAspect, setOutputAspect] = useState("");
  const [resolution, setResolution] = useState("720P");
  const [selectedDuration, setSelectedDuration] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const submitting = useRef(false);
  const selected = templates.find((template) => template.id === templateId);
  const selectedVersion = selected?.versions?.find(version => version.id === referenceId) ?? selected?.versions?.[0];
  const duration = selectedVersion?.duration ?? (selected?.durations.includes(selectedDuration) ? selectedDuration : selected?.durations[0]) ?? 0;
  const aspect = outputAspect || selectedVersion?.aspectRatio || selected?.aspectRatio || "9:16";
  const outputResolution = selected?.resolutions.includes(resolution) ? resolution : selected?.resolutions[0] ?? "720P";

  async function buy() {
    if (submitting.current || !selected || !(selectedVersion ? selectedVersion.duration === duration : selected.durations.includes(duration))) return;

    submitting.current = true;
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/one-time/orders/${encodeURIComponent(orderId)}/selection`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ templateId: selectedVersion?.id ?? templateId, duration, resolution: outputResolution, aspectRatio: aspect }),
      });
      const body = await response.json().catch(() => ({}));
      if (response.ok) {
        trackTemplateEvent("one_time_template_selected", { product: "generate-once", purchase_mode: "one_time", template: templateId, resolution: outputResolution, duration });
        onSelected();
        return;
      }
      setError(body.error === "RATE_LIMITED"
        ? "Too many checkout attempts. Please try again later."
        : "We could not select this template. Refresh the order and try again; your pass remains available.");
    } catch {
      setError("We could not save your selection. Please check your connection and try again.");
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
          setOutputAspect("");
          setError("");
        }} className="mt-2 w-full rounded-xl border border-zinc-700 bg-zinc-950 p-3 text-sm text-zinc-100">
          <option value="">Choose a template</option>
          {templates.map((template) => <option key={template.id} value={template.id}>{template.name}</option>)}
        </select>
      </label>
      {selected?.versions?.length ? <label className="block text-sm font-medium text-zinc-300">{selected.id === "my-ride-is-here-ai" ? "Scene version" : "Reference version"}
        <select aria-label="One-Time reference version" disabled={busy} value={selectedVersion?.id ?? ""} onChange={(event) => setReferenceId(event.target.value)} className="mt-2 w-full rounded-xl border border-zinc-700 bg-zinc-950 p-3 text-sm text-zinc-100">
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
    {selected && <label className="block text-sm font-medium text-zinc-300">Output aspect ratio
      <select value={aspect} disabled={busy} onChange={event => setOutputAspect(event.target.value)} className="mt-2 w-full rounded-xl border border-zinc-700 bg-zinc-950 p-3 text-sm text-zinc-100">
        {OUTPUT_ASPECT_RATIOS.map(ratio => <option key={ratio} value={ratio}>{ratio}</option>)}
      </select>
      <span className="mt-2 block text-xs text-zinc-400">Reference-led templates keep the full picture with black padding when the selected frame differs. Same One-Time Pass price.</span>
    </label>}
    <button type="button" onClick={() => void buy()} disabled={busy || !selected || !duration} className="w-full rounded-xl bg-lime-400 px-5 py-3 text-sm font-bold text-zinc-950 hover:bg-lime-300 disabled:cursor-not-allowed disabled:opacity-50">{busy ? "Saving…" : "Use this template"}</button>
    {error && <p role="alert" className="text-sm text-amber-300">{error}</p>}
  </div>;
}
