"use client";

import { showDisplayUrl } from "@/lib/config/showDisplayUrl";
import { getPosterDimensions } from "@/lib/config/posterDimensions";
import { useState, useSyncExternalStore, type ComponentProps } from "react";
import { GeneratorTool } from "./GeneratorTool";
import { TemplatePreviewVideo } from "@/components/templates/TemplatePreviewVideo";

type VersionOption = { id: string; label: string; src: string; poster: string; duration: number; supportedDurations?: readonly number[]; measuredSeconds: number; minPhotos?: number; maxPhotos?: number; aspectRatio?: "9:16" | "16:9"; examples?: readonly {showFile:string;posterUrl:string}[] };
function subscribeToReferenceChange(listener: () => void) {
  window.addEventListener("storage", listener);
  window.addEventListener("reference-version-change", listener);
  return () => { window.removeEventListener("storage", listener); window.removeEventListener("reference-version-change", listener); };
}
export function ReferenceVersionGenerator({ versions, ...generatorProps }: Omit<ComponentProps<typeof GeneratorTool>, "examplePreview" | "onBusyChange"> & { versions: VersionOption[] }) {
  const [busy, setBusy] = useState(false);
  const promptOnly = generatorProps.templateId === "my-ride-is-here-ai";
  const storageKey = `faceontrend:${generatorProps.templateId}:reference${generatorProps.templateId === "wassup-in-a-minute-ai" ? ":outdoor-first" : ""}`;
  const selectedId = useSyncExternalStore(subscribeToReferenceChange, () => {
    const saved = sessionStorage.getItem(storageKey);
    return versions.some(version => version.id === saved) ? saved! : versions[0].id;
  }, () => versions[0].id);
  const selected = versions.find(item => item.id === selectedId) ?? versions[0];
  const aspectRatio = selected.aspectRatio ?? generatorProps.aspectRatio;
  const example = selected.examples?.[0];
  const exampleSrc = example ? showDisplayUrl(example.showFile) : selected.src;
  const examplePoster = example?.posterUrl ?? selected.poster;
  const { width, height } = getPosterDimensions(examplePoster);
  const frame = height > width ? "portrait" : "landscape";
  const examplePreview = (
    <section className="generator-preview" aria-labelledby="template-example-title">
      <h3 id="template-example-title">Example video</h3>
      <figure className="generator-version-preview">
        <figcaption>{selected.label}</figcaption>
        <div className="template-detail__video-wrap" data-frame={frame}>
          <TemplatePreviewVideo src={exampleSrc} poster={examplePoster} />
        </div>
      </figure>
    </section>
  );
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
      <p className="mt-3 text-xs leading-relaxed text-zinc-400">{generatorProps.templateId === "babydoll-dance-ai" ? `Choose Duo (1–2 photos) or Group (1–6 photos), then 10, 20 or 30 seconds below. Upload the lead first, followed by additional dancers. Unfilled positions become new fictional AI dancers; no reference identities are retained.` : promptOnly ? `Choose your scene before adding a photo. Output: ${selected.duration}s · choose your aspect ratio below. The example is a preview only; generation uses your photo and the selected scene prompt, with no reference video.` : `Choose your reference before adding a photo. ${generatorProps.templateId === "aint-you-my-gangsta-b-ai" ? `Choose Yes or No. Image 1 asks; Image 2 answers. Output: 10s · 9:16. Reference: ${selected.measuredSeconds}s.` : `The reference measures ${selected.measuredSeconds}s. Output frame: ${selected.aspectRatio ?? generatorProps.aspectRatio}. Pricing uses the ${selected.duration}-second tier. ${selected.maxPhotos === 3 ? "Upload 1–3 photos for Left, Center and Right. Unfilled roles do not appear; no source people are retained." : "Upload one photo for the illustrated subject."}`}`}</p>

    </div>
    <GeneratorTool
      key={selected.id}
      {...generatorProps}
      templateId={selected.id}
      duration={selected.duration}
      supportedDurations={selected.supportedDurations ?? [selected.duration]}
      minPhotos={selected.minPhotos ?? generatorProps.minPhotos}
      maxPhotos={selected.maxPhotos ?? generatorProps.maxPhotos}
      aspectRatio={aspectRatio}
      nativeAspectRatios={promptOnly ? generatorProps.nativeAspectRatios : [aspectRatio]}
      examplePreview={examplePreview}
      onBusyChange={setBusy}
    />
  </div>;
}
