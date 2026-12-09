"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowDownToLine } from "lucide-react";
import { gtaLoadingScreenVehicleDemo } from "@/lib/config/gtaLoadingScreen";
import { clearNanoBananaDraft, emptyNanoBananaDraft, loadNanoBananaDraft, saveNanoBananaDraft, type NanoBananaDraft } from "@/lib/client/nanoBananaDraft";
import { nanoBanana, isNanoBananaAspectRatio, isNanoBananaResolution } from "@/lib/config/nanoBanana";
import { NANO_BANANA_IMAGE_CREDITS } from "@/lib/config/pricing";
import { UploadAuthorizationNotice, useUploadAuthorization } from "./UploadAuthorizationNotice";
import { imageRequestError, useImageGeneration } from "./useImageGeneration";

const signIn = `/account?next=${encodeURIComponent(nanoBanana.href)}`;
const field = "w-full rounded-none border border-[var(--paper-border)] bg-[var(--paper-input)] p-2.5 text-[var(--foreground)]";

const examplePrompt = "Place the silver sedan from the reference photo on a rain-soaked Tokyo side street at blue hour. Keep the body shape, silver paint, wheels, and front three-quarter angle. Add warm storefront light reflected in the wet pavement. Leave the license plate blank and keep signs unreadable. Make it look like a real automotive editorial photograph.";

export function NanoBananaGenerator({ enabled }: { enabled: boolean }) {
  const promptInput = useRef<HTMLTextAreaElement>(null);
  const draftRestored = useRef(false);
  const [draft, setDraft] = useState(emptyNanoBananaDraft);
  const [photo, setPhoto] = useState<File | null>(null);
  const [photoError, setPhotoError] = useState("");
  const { prompt, resolution, aspectRatio } = draft;
  const needsReferencePhoto = draft.hasReferencePhoto && !photo;
  const credits = NANO_BANANA_IMAGE_CREDITS[resolution];
  const authorization = useUploadAuthorization("en", true);
  const { auth, balance, imageUrl, pending, uncertain, insufficient, error, resetInputResult, submit } =
    useImageGeneration(nanoBanana.id, credits, enabled, "/api/images/generate");

  useEffect(() => {
    let mounted = true;
    queueMicrotask(() => {
      if (!mounted) return;
      if (!draftRestored.current) {
        const saved = loadNanoBananaDraft();
        if (saved) setDraft(saved);
        draftRestored.current = true;
      }
      if (auth === "in") clearNanoBananaDraft();
    });
    return () => { mounted = false; };
  }, [auth]);

  function updateDraft(changes: Partial<NanoBananaDraft>) {
    const next = { ...draft, ...changes };
    setDraft(next);
    if (auth !== "in") saveNanoBananaDraft(next);
  }

  function selectPhoto(next: File | null) {
    authorization.reset();
    resetInputResult();
    setPhotoError("");
    if (next && (next.size > nanoBanana.maxPhotoBytes || !["image/jpeg", "image/png", "image/webp"].includes(next.type))) {
      setPhoto(null);
      setPhotoError(imageRequestError(next.size > nanoBanana.maxPhotoBytes ? "FILE_TOO_LARGE" : "BAD_FILE_TYPE"));
      return;
    }
    setPhoto(next);
    updateDraft({ hasReferencePhoto: Boolean(next) });
  }

  async function generate(confirmed = false) {
    if (!enabled || auth !== "in" || !prompt.trim() || Boolean(photoError) || needsReferencePhoto || pending || (insufficient && !uncertain)) return;
    if (!authorization.accepted && !confirmed) {
      authorization.requestConfirmation(true);
      return;
    }
    const form = new FormData();
    form.set("prompt", prompt);
    form.set("resolution", resolution);
    form.set("aspectRatio", aspectRatio);
    if (photo) form.set("photo", photo);
    await submit(form);
  }

  return <div id="generator" className="mt-8 grid items-start gap-5 md:grid-cols-2">
    <aside className="min-w-0 space-y-5 md:col-start-2 md:row-start-1" aria-label="Example and image output">
      {(imageUrl || pending) && <section className="border border-[var(--paper-border)] p-5 sm:p-6" aria-labelledby="nano-image-output">
        <h2 id="nano-image-output" className="text-2xl font-black">Your image</h2>
        {imageUrl ? <>
          <Image className="my-4 max-h-[70vh] w-full bg-black object-contain" src={imageUrl} alt="Your generated image" width={1024} height={1024} unoptimized />
          <a className="nano-banana-cta" href={`${imageUrl}&download=1`}><ArrowDownToLine size={18} aria-hidden="true" /> Download PNG</a>
        </> : <p className="mt-3 text-sm text-[var(--muted)]" role="status">
          {uncertain ? "Check your creation history for the latest status." : "Your image will appear here when it’s ready. You can leave the page and come back later."}
        </p>}
      </section>}
      <section className="border border-[var(--paper-border)] p-4 sm:p-5" aria-labelledby="nano-image-example">
        <h2 id="nano-image-example" className="text-xl font-black">Photo editing example</h2>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:gap-3">
          <figure className="min-w-0">
            <Image src={gtaLoadingScreenVehicleDemo.source} alt="Silver sedan parked beside the water at dusk" width={1448} height={1086}
              sizes="(max-width: 767px) 43vw, 230px" className="aspect-[4/3] w-full bg-[var(--foreground)] object-contain" />
            <figcaption className="mt-1 text-xs font-semibold sm:text-sm">Original photo</figcaption>
          </figure>
          <figure className="min-w-0">
            <Image src="/collections/nano-banana/rainy-street-edit.webp" alt="The same silver sedan on a rainy street in Tokyo at blue hour" width={1000} height={563}
              sizes="(max-width: 767px) 43vw, 230px" className="aspect-[4/3] w-full bg-[var(--foreground)] object-contain" />
            <figcaption className="mt-1 text-xs font-semibold sm:text-sm">Nano Banana 3 result</figcaption>
          </figure>
        </div>
        <p className="mt-3 text-sm text-[var(--muted)]">Try this prompt with your own car photo.</p>
        <button type="button" className="mt-2 min-h-11 border border-[var(--foreground)] px-3 text-sm font-semibold hover:bg-[var(--surface)] disabled:cursor-not-allowed disabled:opacity-50"
          disabled={pending || uncertain} aria-controls="nano-banana-prompt" onClick={() => {
            updateDraft({ prompt: examplePrompt });
            promptInput.current?.focus();
          }}>Use example prompt</button>
      </section>
      <p><Link className="underline underline-offset-4" href="/history">View creation history</Link></p>
    </aside>
    <form className="min-w-0 space-y-5 border-2 border-[var(--foreground)] p-5 sm:p-6 md:col-start-1 md:row-start-1"
      onSubmit={(event) => { event.preventDefault(); void generate(); }}>
      <h2 className="text-2xl font-black">Make an image</h2>
      <fieldset disabled={pending || uncertain} className="min-w-0 space-y-4">
        <label className="grid gap-1.5 font-bold">
          Image prompt
          <textarea id="nano-banana-prompt" ref={promptInput} name="prompt" rows={5} required maxLength={nanoBanana.maxPromptLength} value={prompt}
            className={field + " resize-y font-normal"}
            placeholder="A waist-up portrait of a cyclist at sunrise, soft light and a simple background"
            onChange={(event) => updateDraft({ prompt: event.target.value })} />
        </label>
        <p className="text-right text-xs text-[var(--muted)]">{prompt.length.toLocaleString()} / {nanoBanana.maxPromptLength.toLocaleString()}</p>
        <label className="grid gap-1.5 font-bold">
          Reference photo <span className="text-xs font-normal text-[var(--muted)]">Optional · JPG, PNG or WebP up to 4 MiB</span>
          <input type="file" accept="image/jpeg,image/png,image/webp" className={field + " file:mr-2 file:font-bold"}
            onChange={(event) => { selectPhoto(event.target.files?.[0] ?? null); event.target.value = ""; }} />
        </label>
        {(photoError || needsReferencePhoto) && <div role="status" className="text-sm text-[var(--paper-error)]">
          {photoError || "Choose your reference photo again to continue editing."} <button type="button" className="ml-1 underline" onClick={() => selectPhoto(null)}>Continue without a photo</button>
        </div>}
        {photo && <div className="flex min-w-0 items-center gap-3 text-sm">
          <span className="truncate">{photo.name}</span>
          <button type="button" className="shrink-0 underline" onClick={() => selectPhoto(null)}>Remove</button>
        </div>}
        <div className="grid grid-cols-2 gap-3">
          <label className="grid gap-1.5 font-bold">Resolution
            <select className={field} value={resolution} onChange={(event) => {
              if (isNanoBananaResolution(event.target.value)) updateDraft({ resolution: event.target.value });
            }}>{nanoBanana.resolutions.map((size) => <option key={size} value={size}>{size}</option>)}</select>
          </label>
          <label className="grid gap-1.5 font-bold">Aspect ratio
            <select className={field} value={aspectRatio} onChange={(event) => {
              if (isNanoBananaAspectRatio(event.target.value)) updateDraft({ aspectRatio: event.target.value });
            }}>{nanoBanana.aspectRatios.map((ratio) => <option key={ratio} value={ratio}>{ratio}</option>)}</select>
          </label>
        </div>
      </fieldset>
      <p className="border-t border-[var(--paper-border)] pt-3" aria-live="polite">
        <strong>{credits} credits</strong> per PNG{balance !== null && <> · Balance {balance.toLocaleString()} credits</>}
      </p>
      {enabled && <UploadAuthorizationNotice lang="en" authorization={authorization} disabled={pending} onConfirm={() => void generate(true)} />}
      {!enabled ? <p role="status">Image generation is temporarily unavailable.</p>
        : auth === "out" ? <Link className="nano-banana-cta" href={signIn}>Sign in to generate</Link>
        : auth === "error" ? <p role="alert">Couldn’t check your account. Refresh this page to try again.</p>
        : <button type="submit" className="nano-banana-cta disabled:cursor-not-allowed disabled:opacity-50"
          disabled={auth !== "in" || !prompt.trim() || Boolean(photoError) || needsReferencePhoto || pending || (insufficient && !uncertain)}>
          {auth === "loading" ? "Checking your account…" : pending && !uncertain ? "Generating image…" : uncertain ? "Check this request" : "Generate image"}
        </button>}
      {insufficient && <p><Link className="underline underline-offset-4" href="/pricing#credit-packs">Get credits</Link></p>}
      {error && <p role="alert" className="text-sm">{error}</p>}
    </form>
  </div>;
}
