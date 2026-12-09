"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowDownToLine, RotateCcw, Upload } from "lucide-react";
import { gtaLoadingScreen, gtaLoadingScreenVehicleDemo, GTA_LOADING_SCREEN_MAX_PHOTO_BYTES } from "@/lib/config/gtaLoadingScreen";
import { imageRequestError, useImageGeneration } from "./useImageGeneration";
import { UploadAuthorizationNotice, useUploadAuthorization } from "./UploadAuthorizationNotice";
import { LoadingPosterReveal } from "./LoadingPosterReveal";

const signIn = `/account?next=${encodeURIComponent(gtaLoadingScreen.href)}`;

export function LoadingScreenGenerator({ credits, enabled }: { credits: number; enabled: boolean }) {
  const authorization = useUploadAuthorization("en");
  const { auth, balance, imageUrl, pending, uncertain, insufficient, error, setError, resetInputResult, submit } =
    useImageGeneration(gtaLoadingScreen.id, credits, enabled);
  const [file, setFile] = useState<File | null>(null);
  const [source, setSource] = useState<string | null>(null);
  const [replay, setReplay] = useState(0);
  const [example, setExample] = useState<"portrait" | "vehicle">("portrait");
  const showExample = !imageUrl && !source;
  const demo = example === "vehicle"
    ? gtaLoadingScreenVehicleDemo
    : { source: gtaLoadingScreen.demoPhoto, result: gtaLoadingScreen.artwork };

  useEffect(() => () => { if (source) URL.revokeObjectURL(source); }, [source]);

  function selectPhoto(next: File | null) {
    authorization.reset();
    resetInputResult();
    setSource(null);
    if (next && (!["image/jpeg", "image/png", "image/webp"].includes(next.type) || next.size > GTA_LOADING_SCREEN_MAX_PHOTO_BYTES)) {
      setError(imageRequestError(next.size > GTA_LOADING_SCREEN_MAX_PHOTO_BYTES ? "FILE_TOO_LARGE" : "BAD_FILE_TYPE"));
      setFile(null);
      return;
    }
    setFile(next);
    if (next) setSource(URL.createObjectURL(next));
  }

  async function generate(confirmed = false) {
    if (!enabled || auth !== "in" || !file || (insufficient && !uncertain) || pending) return;
    if (!authorization.accepted && !confirmed) {
      authorization.requestConfirmation(true);
      return;
    }
    const form = new FormData();
    form.set("photo", file);
    await submit(form);
  }

  return <div className="loading-workspace" id="generator">
    <div className="loading-visual" id="poster-preview">
      {showExample && <div className="loading-examples" role="group" aria-label="Loading screen examples">
        <button type="button" aria-pressed={example === "portrait"} onClick={() => setExample("portrait")}>Portrait</button>
        <button type="button" aria-pressed={example === "vehicle"} onClick={() => setExample("vehicle")}>Vehicle</button>
      </div>}
      {imageUrl ? <LoadingPosterReveal key={`${imageUrl}:${replay}`} source={source} result={imageUrl} />
        : source ? <div className="loading-poster"><Image src={source} alt="Your selected photo" fill unoptimized className="loading-poster__source" /></div>
        : <LoadingPosterReveal key={`demo:${example}:${replay}`} source={demo.source} result={demo.result} demo={example} />}
      <div className="loading-caption">
        <span>{imageUrl ? "Your finished poster" : source ? "Your source photo" : "Example · GPT Image 2.6 Medium"}</span>
        <span>{gtaLoadingScreen.width} × {gtaLoadingScreen.height} PX</span>
      </div>
      {(imageUrl || showExample) && <div className="loading-result-actions">
        <button type="button" onClick={() => setReplay((value) => value + 1)}><RotateCcw size={16} aria-hidden="true" /> {showExample ? "Replay example" : "Replay reveal"}</button>
        {imageUrl && <a href={`${imageUrl}&download=1`}><ArrowDownToLine size={17} aria-hidden="true" /> Download PNG</a>}
      </div>}
    </div>
    <form className="loading-form" onSubmit={(event) => { event.preventDefault(); void generate(); }}>
      <h2>Make your loading screen</h2>
      <p>Use one clear photo of a person, a pair, a pet or a vehicle.</p>
      <label className="loading-upload">
        <Upload size={21} aria-hidden="true" />
        <span><strong>{file?.name ?? "Choose a photo"}</strong><small>JPG, PNG or WebP · up to 4 MiB</small></span>
        <input aria-label="Choose a photo" type="file" accept="image/jpeg,image/png,image/webp"
          disabled={pending || uncertain || !enabled} onChange={(event) => { selectPhoto(event.target.files?.[0] ?? null); event.target.value = ""; }} />
      </label>
      <UploadAuthorizationNotice lang="en" authorization={authorization} disabled={pending || !enabled} onConfirm={() => void generate(true)} />
      <p className="loading-cost">{credits} credits per PNG{balance !== null && <> · Balance {balance} credits</>}</p>
      {!enabled ? <p role="status">Poster generation is temporarily unavailable.</p>
        : auth === "out" ? <Link className="loading-submit" href={signIn}>Sign in to create</Link>
        : auth === "error" ? <p role="alert">Account status could not be checked. Refresh this page to try again.</p>
        : <button type="submit" className="loading-submit" disabled={auth !== "in" || !file || pending || (insufficient && !uncertain)}>
          {auth === "loading" ? "Checking your account…" : pending ? "Creating your poster…" : uncertain ? "Check this request" : "Generate poster"}
        </button>}
      {insufficient && <Link href="/pricing" className="loading-text-link">Get credits</Link>}
      {pending && <p role="status">You can leave this page. Your poster will be saved to <Link className="loading-text-link" href="/history">your history</Link>.</p>}
      {imageUrl && <p role="status">Your poster is ready. <a className="loading-text-link" href="#poster-preview">View your poster</a></p>}
      {error && <p role="alert" className="loading-error">{error} {uncertain && <Link className="loading-text-link" href="/history">Open history</Link>}</p>}
    </form>
  </div>;
}
