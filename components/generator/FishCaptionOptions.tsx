"use client";
import { useCallback, useEffect, useState } from "react";
import { DEFAULT_FISH_CAPTION, type FishCaption } from "@/lib/generation/fishCaption";
const KEY = "faceontrend:fish-caption-draft";

export function useFishCaption(active: boolean) {
  const [caption, setCaption] = useState<FishCaption>(DEFAULT_FISH_CAPTION);
  useEffect(() => {
    if (!active) return;
    let mounted = true;
    queueMicrotask(() => {
      try {
        const value = JSON.parse(sessionStorage.getItem(KEY) ?? "null") as FishCaption | null;
        if (mounted && value && typeof value.enabled === "boolean" && typeof value.subject === "string" && value.subject.length <= 40 && ["he", "she"].includes(value.pronoun)) setCaption(value);
      } catch {}
    });
    return () => { mounted = false; };
  }, [active]);
  const update = useCallback((value: FishCaption) => {
    setCaption(value);
    try { sessionStorage.setItem(KEY, JSON.stringify(value)); } catch {}
  }, []);
  return [caption, update] as const;
}

export function appendFishCaption(form: FormData, caption: FishCaption) {
  if (!caption.enabled) return;
  form.set("fishCaption", "true");
  form.set("fishCaptionSubject", caption.subject);
  form.set("fishCaptionPronoun", caption.pronoun);
}

export function FishCaptionOptions({ value, onChange, disabled }: { value: FishCaption; onChange: (value: FishCaption) => void; disabled: boolean }) {
  return <fieldset disabled={disabled} className="rounded-xl border border-zinc-700 p-4 text-sm">
    <label className="flex items-center gap-2 font-semibold"><input type="checkbox" checked={value.enabled} onChange={event => onChange({...value, enabled:event.target.checked})}/>Add POV text (optional)</label>
    {value.enabled && <div className="mt-3 space-y-3">
      <label className="block">Subject<input aria-label="Caption subject" maxLength={40} value={value.subject} onChange={event => onChange({...value, subject:event.target.value})} className="mt-1 w-full rounded-lg border border-zinc-600 bg-transparent p-2" placeholder="Grandpa"/></label>
      <label className="block">Pronoun<select aria-label="Caption pronoun" value={value.pronoun} onChange={event => onChange({...value, pronoun:event.target.value as "he"|"she"})} className="ml-3 rounded-lg border border-zinc-600 bg-transparent p-2"><option value="he">he’d</option><option value="she">she’d</option></select></label>
      <p className="rounded-lg border border-zinc-700 p-3">POV: {value.subject || "…"} said {value.pronoun}&apos;d handle dinner</p>
      <p className="text-xs text-zinc-400">AI-generated text may vary in spelling and placement. Turn this off for a video without added text.</p>
    </div>}
  </fieldset>;
}
