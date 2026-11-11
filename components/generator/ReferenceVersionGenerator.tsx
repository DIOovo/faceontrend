"use client";

import { useState, useSyncExternalStore, type ComponentProps } from "react";
import { GeneratorTool } from "./GeneratorTool";
import { TemplatePreviewVideo } from "@/components/templates/TemplatePreviewVideo";

type VersionOption = { id: string; label: string; src: string; poster: string; duration: number; measuredSeconds: number };
function subscribeToReferenceChange(listener: () => void) {
  window.addEventListener("storage", listener);
  window.addEventListener("reference-version-change", listener);
  return () => { window.removeEventListener("storage", listener); window.removeEventListener("reference-version-change", listener); };
}
export function ReferenceVersionGenerator({ versions, ...generatorProps }: Omit<ComponentProps<typeof GeneratorTool>, "onBusyChange"> & { versions: VersionOption[] }) {
  const [busy, setBusy] = useState(false);
  const promptOnly = generatorProps.templateId === "my-ride-is-here-ai";
  const storageKey = `faceontrend:${generatorProps.templateId}:reference`;
  const selectedId = useSyncExternalStore(subscribeToReferenceChange, () => {
    const saved = sessionStorage.getItem(storageKey);
    return versions.some(version => version.id === saved) ? saved! : versions[0].id;
  }, () => versions[0].id);
  const selected = versions.find(item => item.id === selectedId) ?? versions[0];
  return <div className="space-y-4">
    <div className="generator-version-selector rounded-2xl border border-zinc-700 bg-zinc-900/60 p-4">
      <label className="block text-sm font-semibold text-zinc-200">{promptOnly ? "Scene version" : "Reference version"}
        <select data-template-change="template_reference_change" aria-label="Reference version" value={selected.id} disabled={busy} onChange={(event) => {
          sessionStorage.setItem(storageKey, event.target.value);
          window.dispatchEvent(new Event("reference-version-change"));
        }} className="mt-2 w-full rounded-xl border border-zinc-700 bg-zinc-950 p-3 text-sm text-zinc-100">
          {versions.map(version => <option key={version.id} value={version.id}>{version.label}</option>)}
        </select>
      </label>
      <p className="mt-3 text-xs leading-relaxed text-zinc-400">{promptOnly ? `Choose your scene before adding a photo. Output: ${selected.duration}s · 9:16. The example is a preview only; generation uses your photo and the selected scene prompt, with no reference video.` : `Choose your reference before adding a photo. ${generatorProps.templateId === "aint-you-my-gangsta-b-ai" ? `Choose Yes or No. Image 1 asks; Image 2 answers. Output: 10s · 9:16. Reference: ${selected.measuredSeconds}s.` : `The original ${selected.measuredSeconds}s clip keeps its 16:9 frame and side bars. Pricing uses the 4-second minimum.`}`}</p>

    </div>
    <GeneratorTool key={selected.id} {...generatorProps} templateId={selected.id} duration={selected.duration} supportedDurations={[selected.duration]} onBusyChange={setBusy}/>
      <figure className="generator-version-preview">
        <figcaption>{selected.label}</figcaption>
        <TemplatePreviewVideo key={selected.id} src={selected.src} poster={selected.poster}/>
      </figure>
  </div>;
}
