"use client";
import { OneTimeTemplateSelection } from "./OneTimeTemplateSelection";
import type { ComponentProps } from "react";
import { FishCaptionOptions, useFishCaption, appendFishCaption } from "@/components/generator/FishCaptionOptions";
import { trackTemplateEvent, trackEventOnce } from "@/lib/analytics/templateEvents";
import { NO_SCRUBS_PHOTO_ROLES } from "@/lib/config/noScrubsPhotoRoles";
import { HUSBAND_PHOTO_ROLES } from "@/lib/config/husbandPhotoRoles";
import { TINY_DESK_PHOTO_ROLES } from "@/lib/config/tinyDeskPhotoRoles";

import Link from "next/link";
import Image from "next/image";
import { RolePhotoUploads } from "@/components/generator/RolePhotoUploads";
import { useCallback, useEffect, useRef, useState } from "react";
import { content as en } from "@/content/en";
import { MAX_GUEST_UPLOAD_BYTES } from "@/lib/one-time/uploadLimits";

type Status = {
  paymentStatus?: string;
  entitlementStatus?: string;
  workflowStatus?: string;
  deliveryMode?: "browser" | "email";
  deliveryStatus?: string;
  hasEmail?: boolean;
  uploadAfterPayment?: boolean;
  templateId?: string;
  needsTemplateSelection?: boolean;
  standardOneTime?: boolean;
  minPhotos?: number;
  maxPhotos?: number;
  jobId?: string;
  jobStatus?: string | null;
  result?: { videoUrl: string; downloadUrl: string } | null;
  error?: string;
};

export function OneTimeClaim({ orderId, templates }: { orderId: string; templates: ComponentProps<typeof OneTimeTemplateSelection>["templates"] }) {
  const [status, setStatus] = useState<Status>({});
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [pollRevision, setPollRevision] = useState(0);
  const autoStarted = useRef(false);
  const [files, setFiles] = useState<File[]>([]);
  const [roleFiles, setRoleFiles] = useState<(File | null)[]>([null, null, null, null, null, null]);
  const [dancerFiles, setDancerFiles] = useState<[File | null, File | null]>([null, null]);
  const [consent, setConsent] = useState<boolean[]>(en.toolConsentItems.map(() => false));
  const [fishCaption, setFishCaption] = useFishCaption(status.templateId === "fish-cutting-meme-ai");
  const roleAwareJisoo = status.templateId === "jisoo-addicted-dance-ai";
  const roleAwareEndOfWatch = status.templateId === "end-of-watch-ai";
  const roleAwarePajama = status.templateId === "christmas-pajama-dance-ai" || status.templateId === "hey-boo-come-slide-with-me-ai";
  const roleAwareHotline = status.templateId === "drake-hotline-bling-ai";
  const roleAware58thFloor = status.templateId === "58th-floor-ai";
  const husband = status.templateId === "husband-emporium-ai";
  const tinyDesk = status.templateId === "tiny-desk-ai";
  const noScrubs = status.templateId === "no-scrubs-ai";
  const chipmunks = status.templateId === "chipmunks-dance-ai";
  const selectedFiles = husband || chipmunks || tinyDesk || noScrubs
    ? roleFiles.flatMap((file, index) => file ? [{ file, slot: index + 1 }] : [])
    : roleAwareJisoo || roleAwareEndOfWatch || roleAware58thFloor || roleAwareHotline || roleAwarePajama
    ? dancerFiles.flatMap((file, index) => file ? [{ file, slot: index + 1 }] : [])
    : files.map((file, index) => ({ file, slot: index + 1 }));

  const startGeneration = useCallback(async (legacyEmail?: string, upload?: FormData, source: "user" | "automatic" = "user") => {
    if (source === "user") trackTemplateEvent("generate_click", { purchase_mode: "one_time" });
    setBusy(true);
    setMessage("");
    const response = await fetch(`/api/one-time/orders/${encodeURIComponent(orderId)}`, {
      method: "POST",
      headers: upload ? undefined : { "Content-Type": "application/json" },
      body: upload ?? JSON.stringify(legacyEmail === undefined ? {} : { email: legacyEmail }),
    }).catch(() => null);
    const body = await response?.json().catch(() => ({})) as { error?: string } | undefined;
    if (!response?.ok) {
      setMessage(
        body?.error === "INVALID_CAPTION"
          ? "Enter a subject of up to 40 letters, numbers, spaces, hyphens or apostrophes and choose he or she."
          : body?.error === "INVALID_EMAIL"
          ? "Enter a valid email address."
          : body?.error === "FILE_TOO_LARGE"
            ? "Choose smaller photos. The combined upload must be 4 MiB or less."
          : body?.error === "NOT_ENOUGH_PHOTOS"
            ? "Choose the required number of photos in subject order."
          : body?.error === "IMAGE_NOT_ALLOWED" || body?.error === "PROMPT_NOT_ALLOWED"
            ? "These inputs did not pass the safety checks. Choose an authorized image and try again; your pass remains available."
          : body?.error === "GENERATION_TEMPORARILY_UNAVAILABLE"
            ? "Video generation is temporarily unavailable. Please try again later."
          : body?.error === "VIDEO_PROVIDER_NOT_CONFIGURED"
            ? "Video generation is temporarily unavailable. Your paid entitlement remains available; please try again later or contact support."
          : body?.error === "PROMPT_REVIEW_REQUIRED"
            ? "The content-safety service marked this request for review. No generation was started, this site does not automatically re-review it, and your one-time entitlement remains available."
          : body?.error === "GENERATION_STATE_UNCERTAIN"
            ? "The provider accepted the request, but its tracking state could not be saved. To prevent a duplicate paid run, this order is paused for support review."
          : body?.error?.startsWith("SEEAPI_")
            ? "This template specification is not supported by the selected video provider. Your paid entitlement remains available."
            : "We could not start this generation. Your paid entitlement has not been consumed."
      );
    } else {
      setStatus((current) => ({ ...current, entitlementStatus: "reserved", workflowStatus: "queued", jobStatus: "queued", hasEmail: legacyEmail ? true : current.hasEmail }));
      setPollRevision((current) => current + 1);
    }
    setBusy(false);
  }, [orderId]);

  useEffect(() => {
    let active = true;
    let timer: ReturnType<typeof setTimeout> | null = null;
    const poll = async () => {
      const response = await fetch(`/api/one-time/orders/${encodeURIComponent(orderId)}`, { cache: "no-store" }).catch(() => null);
      if (!active || !response) return;
      const next = await response.json().catch(() => ({})) as Status;
      if (response.ok) {
        const props = { purchase_mode: "one_time", product: "generate-once", template: next.templateId ?? "" };
        if (next.paymentStatus === "paid") trackEventOnce("purchase_completed", orderId, props);
        if (next.jobId && ["queued", "processing", "succeeded"].includes(next.jobStatus ?? "")) trackEventOnce("generation_started", next.jobId, props);
        if (next.jobId && next.result && next.jobStatus === "succeeded") trackEventOnce("generation_completed", next.jobId, props);
        if (next.jobId && next.jobStatus === "failed") trackEventOnce("generation_failed", next.jobId, props);
      }
      setStatus(next);
      if (!["completed", "delivered", "generation_failed", "action_required", "expired"].includes(next.workflowStatus || "")) {
        timer = setTimeout(poll, 2500);
      }
    };
    void poll();
    return () => { active = false; if (timer) clearTimeout(timer); };
  }, [orderId, pollRevision]);

  useEffect(() => {
    if (!status.uploadAfterPayment && status.deliveryMode === "browser" && status.workflowStatus === "awaiting_submission" && !autoStarted.current) {
      autoStarted.current = true;
      void startGeneration(undefined, undefined, "automatic");
    }
  }, [startGeneration, status.deliveryMode, status.workflowStatus, status.uploadAfterPayment]);

  async function submitPhotos() {
    if (busy) return;
    if (tinyDesk && !roleFiles[0]) return setMessage("Please upload the Lead photo. Band seats are optional.");
    if (chipmunks && roleFiles.slice(0, 3).some((file) => !file)) return setMessage("Upload the Center, Left and Right photos. Background is optional.");
    if (selectedFiles.length < (status.minPhotos ?? 1) || selectedFiles.length > (status.maxPhotos ?? 1)) return setMessage("Choose the supported number of photos.");
    if (selectedFiles.reduce((sum, item) => sum + item.file.size, 0) > MAX_GUEST_UPLOAD_BYTES) return setMessage("The combined upload must be 4 MiB or less. Choose smaller photos.");
    if (!consent.every(Boolean)) return setMessage("Confirm all authorization statements before generating.");
    const form = new FormData();
    if (status.templateId === "fish-cutting-meme-ai") appendFishCaption(form, fishCaption);
    form.set("photo", selectedFiles[0].file);
    selectedFiles.slice(1).forEach((item) => form.append("additionalPhotos", item.file));
    form.set("photoSlots", selectedFiles.map((item) => item.slot).join(","));
    form.set("consent", "true");
    await startGeneration(undefined, form);
  }

  if (status.error === "NOT_FOUND") return <p className="text-sm text-zinc-400">This order cannot be accessed in this browser. The order ID alone is not an access credential. If the browser session was cleared, contact support with your payment receipt.</p>;
  if (status.paymentStatus !== "paid") return <p className="text-sm text-zinc-400">We’re waiting for confirmation from the payment provider. You can safely leave this page and return from <Link href="/one-time/orders" className="text-lime-400 underline">Guest orders</Link> in this browser.</p>;

  // Compatibility path for orders created before browser delivery was introduced.
  if (status.deliveryMode === "email" && status.workflowStatus === "awaiting_email") {
    return <div className="space-y-4"><p className="text-sm text-zinc-300">This earlier order uses the original email-delivery flow. Enter the delivery email to continue.</p><input type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm" placeholder="you@example.com"/><button type="button" disabled={busy} onClick={() => void startGeneration(email)} className="w-full rounded-xl bg-lime-400 px-4 py-3 font-bold text-zinc-950 disabled:opacity-60">{busy ? "Starting…" : "Start video generation"}</button>{message&&<p role="alert" className="text-sm text-red-300">{message}</p>}</div>;
  }

  if (status.paymentStatus === "paid" && status.entitlementStatus === "available" && status.needsTemplateSelection) return <div className="space-y-4"><p className="text-sm text-zinc-300">Payment confirmed. Your universal pass covers one generation with any available template. {status.standardOneTime ? "Choose any available template below. This pass covers 720P at the template’s shortest available duration." : "Choose your template below. This pass generates at 720P; its original duration options remain available."}</p><OneTimeTemplateSelection orderId={orderId} templates={status.standardOneTime ? templates.filter(t => t.resolutions.includes("720P")).map(t => { const shortest = Math.min(...(t.versions?.length ? t.versions.map(v => v.duration) : t.durations)); return { ...t, durations: [shortest], resolutions: ["720P"], versions: t.versions?.filter(v => v.duration === shortest) }; }) : templates.filter(t => t.resolutions.includes("720P")).map(t => ({ ...t, resolutions: ["720P"] }))} onSelected={() => setPollRevision(value => value + 1)} /></div>;

  if (status.result) return <div data-one-time-template={status.templateId} className="space-y-4"><p className="text-sm font-semibold text-lime-400">Your video is ready.</p><video className="aspect-[9/16] w-full rounded-xl bg-black object-contain" src={status.result.videoUrl} controls playsInline preload="metadata"/><a data-analytics-download="one_time" href={status.result.downloadUrl} className="block rounded-xl bg-lime-400 px-4 py-3 text-center font-bold text-zinc-950 hover:bg-lime-300">Download MP4</a><p className="text-xs leading-5 text-amber-200">Save the downloaded video somewhere safe. Guest orders are tied to this browser session and may not be recoverable if browser data is cleared.</p><Link href="/one-time/orders" className="block text-center text-sm text-zinc-400 underline hover:text-lime-400">View all guest orders</Link></div>;
  if (status.uploadAfterPayment && status.entitlementStatus === "available") return <div data-one-time-template={status.templateId} className="space-y-4">
    <p className="text-sm font-semibold text-lime-400">Payment confirmed. Upload your photos to use this pass.</p>
    {(husband || chipmunks || tinyDesk || noScrubs) ? <RolePhotoUploads roles={husband ? HUSBAND_PHOTO_ROLES : noScrubs ? NO_SCRUBS_PHOTO_ROLES : tinyDesk ? TINY_DESK_PHOTO_ROLES : undefined} files={roleFiles} disabled={busy} onChange={(index, file) => {
      setRoleFiles((current) => current.map((item, i) => i === index ? file : item)); setMessage("");
    }} /> : roleAwareJisoo || roleAwareEndOfWatch || roleAware58thFloor || roleAwareHotline || roleAwarePajama ? <div className="grid gap-4 sm:grid-cols-2">
      {(roleAwarePajama ? ["Left dancer", "Right dancer"] : roleAwareHotline ? ["Main position", "Supporting position"] : roleAware58thFloor ? ["Image 1 (left in opening frame)", "Image 2 (right in opening frame)"] : roleAwareEndOfWatch ? ["Image 1", "Image 2"] : ["Dancer 1 (Jisoo) — optional", "Dancer 2 (Rosé) — optional"]).map((label, index) => <label key={label} className="block rounded-xl border border-zinc-700 bg-zinc-950 p-4 text-sm text-zinc-300">
        <span className="upload-role-label">
          {roleAwareEndOfWatch && <Image src={`/posters/end-of-watch-role-${index + 1}.webp`} alt={`${label} reference role`} width={40} height={40} className="upload-role-avatar" />}
          <span>{label}{roleAwareEndOfWatch && <span className="upload-role-description">{index === 0 ? "Bald character" : "Other character"}</span>}</span>
        </span>
        <input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={(event) => { const next=event.target.files?.[0]??null; setDancerFiles((current)=>current.map((file, fileIndex)=>fileIndex===index?next:file) as [File|null,File|null]); setMessage(""); }} className="mt-2 block w-full text-xs"/>
      </label>)}
    </div> : <label className="block text-sm text-zinc-300">Choose {status.minPhotos ?? 1}{(status.minPhotos ?? 1) === (status.maxPhotos ?? 1) ? "" : `–${status.maxPhotos ?? 1}`} photos in subject order
      <input type="file" accept="image/jpeg,image/png,image/webp" multiple={(status.maxPhotos ?? 1) > 1} disabled={busy} onChange={(event) => { setFiles(Array.from(event.target.files ?? [])); setMessage(""); }} className="mt-2 block w-full text-sm"/>
    </label>}
    {roleAwareJisoo && <p className="text-xs text-zinc-400">Upload either dancer or both. At least one photo is required; an empty dancer role is left unchanged.</p>}
    <p className="text-xs text-zinc-400">JPG, PNG or WebP. Combined upload: up to 4 MiB. Photos are checked before your pass is reserved.</p>
    {status.templateId === "fish-cutting-meme-ai" && <FishCaptionOptions value={fishCaption} onChange={setFishCaption} disabled={busy} />}
    {en.toolConsentItems.map((item, index) => <label key={item} className="flex items-start gap-2 text-xs leading-5 text-zinc-400"><input type="checkbox" checked={consent[index]} disabled={busy} onChange={(event) => setConsent((current) => current.map((value, i) => i === index ? event.target.checked : value))} className="mt-1 accent-lime-400"/><span>{item}</span></label>)}
    <button type="button" disabled={busy || !selectedFiles.length || !consent.every(Boolean)} onClick={() => void submitPhotos()} className="w-full rounded-xl bg-lime-400 px-4 py-3 font-bold text-zinc-950 disabled:opacity-60">{busy ? "Checking and starting…" : "Generate with my pass"}</button>
    {message && <p role="alert" className="text-sm text-amber-300">{message}</p>}
    <Link href="/one-time/orders" className="text-sm text-zinc-400 underline">Guest orders</Link>
  </div>;
  if (status.workflowStatus === "delivered") return <p className="text-sm text-lime-400">This earlier email-delivery order was completed. Use the private link sent to its delivery email.</p>;
  if (status.workflowStatus === "awaiting_delivery") return <p className="text-sm text-zinc-300">This earlier order is using the original email delivery process. Its saved video will not be lost while delivery retries.</p>;
  if (message && status.deliveryMode === "browser") return <div className="space-y-3"><p role="alert" className="text-sm text-amber-300">{message}</p><button type="button" disabled={busy} onClick={() => void startGeneration()} className="rounded-xl border border-amber-300 px-4 py-2 text-sm font-bold text-amber-200 disabled:opacity-60">{busy ? "Trying again…" : "Try again"}</button></div>;
  if (status.workflowStatus === "generation_failed") return <div className="space-y-3"><p className="text-sm text-amber-300">Generation did not complete. Your one-time entitlement remains available; no payment refund has been recorded automatically.</p><button type="button" disabled={busy} onClick={() => void startGeneration(status.deliveryMode === "email" ? email : undefined)} className="rounded-xl border border-amber-300 px-4 py-2 text-sm font-bold text-amber-200 disabled:opacity-60">{busy ? "Retrying…" : "Try generation again"}</button>{message&&<p role="alert" className="text-sm text-red-300">{message}</p>}</div>;
  if (status.workflowStatus === "action_required" && status.deliveryMode === "email" && status.deliveryStatus === "failed") return <p className="text-sm text-amber-300">Your generated video remains safely stored, but the original email delivery could not be completed after limited retries. Contact support to recover the private result.</p>;
  if (status.workflowStatus === "action_required") return <p className="text-sm text-amber-300">We could not safely confirm whether the provider accepted the generation request. To prevent a duplicate paid run, this order is paused for support review. Your entitlement has not been marked as consumed.</p>;
  if (status.workflowStatus === "expired") return <p className="text-sm text-amber-300">This unused one-time entitlement has expired.</p>;
  if (status.workflowStatus === "awaiting_submission" || busy) return <p className="text-sm text-zinc-300">Payment confirmed. Starting your video generation now—no account or delivery email is required.</p>;
  return <p className="text-sm text-zinc-300">Your video is being generated. You can leave this page and return from <Link href="/one-time/orders" className="text-lime-400 underline">Guest orders</Link> in this browser.</p>;
}
