"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowDownToLine, RotateCcw, Upload } from "lucide-react";
import { gtaLoadingScreen, gtaLoadingScreenVehicleDemo, GTA_LOADING_SCREEN_MAX_PHOTO_BYTES } from "@/lib/config/gtaLoadingScreen";
import { createClientRequestId } from "@/lib/client/requestId";
import { notifyAccountState } from "@/lib/client/accountEvents";
import { UploadAuthorizationNotice, useUploadAuthorization } from "./UploadAuthorizationNotice";
import { LoadingPosterReveal } from "./LoadingPosterReveal";

const jobKey = `faceontrend:${gtaLoadingScreen.id}:job`;
const requestKey = `faceontrend:${gtaLoadingScreen.id}:request`;
const signIn = `/account?next=${encodeURIComponent(gtaLoadingScreen.href)}`;

function requestError(code?: string): string {
  switch (code) {
    case "AUTH_REQUIRED": return "Sign in to generate your poster.";
    case "INSUFFICIENT_CREDITS": return "You need more credits for this poster.";
    case "GENERATION_ALREADY_IN_PROGRESS": return "A creation is already running. Check your history before starting another.";
    case "IMAGE_NOT_ALLOWED": return "This photo did not pass the safety check. Choose another authorized photo.";
    case "IMAGE_MODERATION_UNAVAILABLE": return "The photo check is temporarily unavailable. Try again later.";
    case "FILE_TOO_LARGE": return "Choose a photo up to 4 MiB.";
    case "BAD_FILE_TYPE": return "Choose a JPG, PNG, or WebP photo.";
    case "NO_CONSENT": return "Confirm all four declarations before generating.";
    case "PROVIDER_CREATE_FAILED": return "The image provider could not start processing. Reserved credits were returned.";
    case "GENERATION_STATE_UNCERTAIN":
    case "PROVIDER_CREATE_OUTCOME_UNKNOWN": return "The request may have started. Check your history for its status before creating another poster.";
    default: return "We couldn’t start the poster. Check your connection and try again.";
  }
}

export function LoadingScreenGenerator({ credits, enabled }: { credits: number; enabled: boolean }) {
  const authorization = useUploadAuthorization("en");
  const [auth, setAuth] = useState<"loading" | "in" | "out" | "error">("loading");
  const [balance, setBalance] = useState<number | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [source, setSource] = useState<string | null>(null);
  const [jobId, setJobId] = useState<string | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [uncertain, setUncertain] = useState(false);
  const [error, setError] = useState("");
  const [replay, setReplay] = useState(0);
  const [example, setExample] = useState<"portrait" | "vehicle">("portrait");
  const submittingRef = useRef(false);
  const pending = submitting || Boolean(jobId);
  const insufficient = balance !== null && balance < credits;
  const showExample = !imageUrl && !source;
  const demo = example === "vehicle"
    ? gtaLoadingScreenVehicleDemo
    : { source: gtaLoadingScreen.demoPhoto, result: gtaLoadingScreen.artwork };

  useEffect(() => () => { if (source) URL.revokeObjectURL(source); }, [source]);

  useEffect(() => {
    const controller = new AbortController();
    const init = { cache: "no-store" as const, signal: controller.signal };
    async function restore() {
      try {
        const me = await fetch("/api/auth/me", init);
        if (!me.ok) throw Error();
        const { loggedIn } = await me.json();
        if (controller.signal.aborted) return;
        if (!loggedIn) { setAuth("out"); return; }
        const saved = sessionStorage.getItem(jobKey);
        if (saved) setJobId(saved);
        const [account, latest] = await Promise.allSettled([
          fetch("/api/account/credits", init).then((r) => r.ok ? r.json() : null),
          saved ? Promise.resolve(null) : fetch("/api/jobs/latest", init).then((r) => r.ok ? r.json() : null),
        ]);
        if (controller.signal.aborted) return;
        if (account.status === "fulfilled" && typeof account.value?.credits === "number") setBalance(account.value.credits);
        if (latest.status === "fulfilled" && latest.value?.templateId === gtaLoadingScreen.id) {
          if (latest.value.result?.imageUrl) setImageUrl(latest.value.result.imageUrl);
          else if (["queued", "processing"].includes(latest.value.status)) setJobId(latest.value.jobId);
          else sessionStorage.removeItem(requestKey);
        }
        setAuth("in");
      } catch {
        if (!controller.signal.aborted) setAuth("error");
      }
    }
    void restore();
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!jobId) return;
    const currentJobId = jobId;
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout>;
    let failures = 0;
    function finish() {
      sessionStorage.removeItem(jobKey);
      sessionStorage.removeItem(requestKey);
      setJobId(null);
      setUncertain(false);
      notifyAccountState({ type: "CREDITS_CHANGED" });
    }
    async function poll() {
      try {
        const response = await fetch(`/api/jobs/${encodeURIComponent(currentJobId)}`, { cache: "no-store", signal: controller.signal });
        if (controller.signal.aborted) return;
        if ([401, 404].includes(response.status)) {
          if (response.status === 401) setAuth("out");
          setError(response.status === 401 ? requestError("AUTH_REQUIRED") : "This poster could not be found in your history.");
          finish();
          return;
        }
        if (!response.ok) throw Error();
        const job = await response.json();
        if (controller.signal.aborted) return;
        if (job.templateId !== gtaLoadingScreen.id) { finish(); return; }
        failures = 0;
        if (typeof job.balance === "number") setBalance(job.balance);
        if (job.errorCode === "PROVIDER_CREATE_OUTCOME_UNKNOWN") {
          setError(requestError(job.errorCode));
          setUncertain(true);
          return;
        }
        if (job.status === "succeeded" && job.result?.imageUrl) {
          setImageUrl(job.result.imageUrl);
          setReplay(0);
          setError("");
          finish();
          return;
        }
        if (job.status === "failed") {
          setError(job.refunded
            ? "The poster could not be generated. Your credits were returned."
            : "The poster could not be generated. Try another authorized photo.");
          finish();
          return;
        }
        setError(job.errorCode === "RESULT_DELIVERY_PENDING" ? "Your poster is ready at the provider. We’re saving it to your account." : "");
      } catch {
        if (!controller.signal.aborted && ++failures >= 3) setError("The status check is temporarily unavailable. We’ll keep checking.");
      }
      if (!controller.signal.aborted) timer = setTimeout(poll, 3500);
    }
    void poll();
    return () => { controller.abort(); clearTimeout(timer); };
  }, [jobId]);

  function selectPhoto(next: File | null) {
    authorization.reset();
    setImageUrl(null);
    setSource(null);
    setError("");
    if (next && (!["image/jpeg", "image/png", "image/webp"].includes(next.type) || next.size > GTA_LOADING_SCREEN_MAX_PHOTO_BYTES)) {
      setError(requestError(next.size > GTA_LOADING_SCREEN_MAX_PHOTO_BYTES ? "FILE_TOO_LARGE" : "BAD_FILE_TYPE"));
      setFile(null);
      return;
    }
    setFile(next);
    if (next) setSource(URL.createObjectURL(next));
    sessionStorage.removeItem(requestKey);
  }

  async function generate(confirmed = false) {
    if (!enabled || auth !== "in" || !file || (insufficient && !uncertain) || pending || submittingRef.current) return;
    if (!authorization.accepted && !confirmed) {
      authorization.requestConfirmation(true);
      return;
    }
    submittingRef.current = true;
    setSubmitting(true);
    setError("");
    setImageUrl(null);
    const key = sessionStorage.getItem(requestKey) ?? createClientRequestId();
    sessionStorage.setItem(requestKey, key);
    try {
      const form = new FormData();
      form.set("templateId", gtaLoadingScreen.id);
      form.set("photo", file);
      form.set("consent", "true");
      const response = await fetch("/api/generate", { method: "POST", body: form, headers: { "Idempotency-Key": key } });
      const job = await response.json();
      if (!response.ok) {
        if (job.error === "AUTH_REQUIRED") setAuth("out");
        const unknown = job.error === "GENERATION_STATE_UNCERTAIN" || job.error === "INTERNAL_ERROR";
        setUncertain(unknown);
        if (!unknown) sessionStorage.removeItem(requestKey);
        setError(requestError(unknown ? "GENERATION_STATE_UNCERTAIN" : job.error));
        return;
      }
      if (typeof job.jobId !== "string") throw Error();
      if (typeof job.balance === "number") setBalance(job.balance);
      sessionStorage.setItem(jobKey, job.jobId);
      setJobId(job.jobId);
      notifyAccountState({ type: "CREDITS_CHANGED" });
    } catch {
      setUncertain(true);
      setError(requestError("GENERATION_STATE_UNCERTAIN"));
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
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
