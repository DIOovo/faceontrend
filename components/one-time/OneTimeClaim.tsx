"use client";
import { refreshOneTimePasses } from "@/lib/client/useOneTimePasses";
import { SpeedTransportOptions } from "@/components/generator/SpeedTransportOptions";
import { GenerationPixelTrail } from "@/components/generator/GenerationPixelTrail";
import type { SpeedTransport } from "@/lib/generation/speedTransport";
import { loadPhotoDraft, savePhotoDraft, deletePhotoDraft } from "@/lib/one-time/photoDraft";
import { PAYMENT_TERMINAL, shouldPollClaim, submissionFailure } from "@/lib/one-time/claimState";
import { WASSUP_TRIO_ROLES } from "@/lib/config/wassupTrioRoles";
import { SHAKE_IT_OFF_PHOTO_ROLES, SHAKE_IT_OFF_TEMPLATE_ID } from "@/lib/config/shakeItOffPhotoRoles";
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
import { UploadAuthorizationNotice, useUploadAuthorization } from "@/components/generator/UploadAuthorizationNotice";
import { MAX_GUEST_UPLOAD_BYTES } from "@/lib/one-time/uploadLimits";
import { BANDIT_PHOTO_ROLES, BANDIT_TEMPLATE_ID } from "@/lib/config/banditPhotoRoles";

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
  durationSeconds?: number;
  resolution?: string;
};

export function OneTimeClaim({ orderId, templates, inline = false }: {
  orderId: string;
  templates: ComponentProps<typeof OneTimeTemplateSelection>["templates"];
  inline?: boolean;
}) {
  const [status, setStatus] = useState<Status>({});
  const authorization = useUploadAuthorization("en");
  const [email, setEmail] = useState("");
  const [requestBusy, setBusy] = useState(false);
  const [checkingOrder, setCheckingOrder] = useState(false);
  const busy = requestBusy || checkingOrder;
  const awaitingOrder = useRef(false);
  const draftDirty = useRef(false);
  const [message, setMessage] = useState("");
  const [pollRevision, setPollRevision] = useState(0);
  const autoStarted = useRef(false);
  const submitting = useRef(false);
  const [statusError, setStatusError] = useState("");
  const [restoredPhotos, setRestoredPhotos] = useState(false);
  const draftLoaded = useRef("");
  const [files, setFiles] = useState<File[]>([]);
  const [roleFiles, setRoleFiles] = useState<(File | null)[]>([null, null, null, null, null, null]);
  const [dancerFiles, setDancerFiles] = useState<[File | null, File | null]>([null, null]);
  const [speedTransport, setSpeedTransport] = useState<SpeedTransport>("photo");
  const [fishCaption, setFishCaption] = useFishCaption(status.templateId === "fish-cutting-meme-ai");
  const iceIceBaby = status.templateId === "ice-ice-baby-dance-ai";
  const petTaxi = status.templateId === "pet-taxi-ai";
  const fries = status.templateId === "waiting-on-my-fries-ai";
  const missingCounterDancer = fries && !dancerFiles[0];
  const elevator = status.templateId === "365-elevator-ai";
  const heavenHug = status.templateId === "heaven-hug-ai";
  const bandit = status.templateId === BANDIT_TEMPLATE_ID;
  const missingRequiredRolePhoto = (bandit || elevator || heavenHug) && dancerFiles.some((file) => !file);
  const roleAwareJisoo = status.templateId === "jisoo-addicted-dance-ai";
  const roleAwareEndOfWatch = status.templateId === "end-of-watch-ai";
  const roleAwarePajama = status.templateId === "christmas-pajama-dance-ai" || status.templateId === "hey-boo-come-slide-with-me-ai";
  const roleAwareHotline = status.templateId === "te-he-perdido-ai" || status.templateId === "drake-hotline-bling-ai" || status.templateId === "pimpwalk-entrance-ai";
  const roleAware58thFloor = status.templateId === "58th-floor-ai";
  const shakeItOff = status.templateId === SHAKE_IT_OFF_TEMPLATE_ID;
  const trioRoles = shakeItOff ? SHAKE_IT_OFF_PHOTO_ROLES
    : status.templateId === "wassup-in-a-minute-ai-v5" || status.templateId === "jingle-bell-brazil-dance-ai" ? WASSUP_TRIO_ROLES : undefined;
  const husband = status.templateId === "husband-emporium-ai";
  const tinyDesk = status.templateId === "tiny-desk-ai";
  const officeCar = status.templateId === "careless-whisper-car-ai" || status.templateId === "the-office-car-ai";
  const lockerRoom = status.templateId === "manchester-united-locker-room-ai";
  const hombro = status.templateId === "dame-hombro-ai";
  const noScrubs = status.templateId === "no-scrubs-ai";
  const chipmunks = status.templateId === "chipmunks-dance-ai";
  const usesTwoPhotoSlots = iceIceBaby || fries || elevator || heavenHug || bandit || roleAwareJisoo || roleAwareEndOfWatch || roleAware58thFloor || roleAwareHotline || roleAwarePajama || petTaxi;
  const roleBased = Boolean(trioRoles || husband || chipmunks || tinyDesk || noScrubs || officeCar || lockerRoom || hombro);
  const selectedFiles = roleBased
    ? roleFiles.flatMap((file, index) => file ? [{ file, slot: index + 1 }] : [])
    : usesTwoPhotoSlots
    ? dancerFiles.flatMap((file, index) => file ? [{ file, slot: index + 1 }] : [])
    : files.map((file, index) => ({ file, slot: index + 1 }));

  const startGeneration = useCallback(async (legacyEmail?: string, upload?: FormData, source: "user" | "automatic" = "user") => {
    if (submitting.current || awaitingOrder.current) return;
    submitting.current = true;
    if (source === "user") trackTemplateEvent("generate_click", { purchase_mode: "one_time" });
    setBusy(true);
    setMessage("");
    const response = await fetch(`/api/one-time/orders/${encodeURIComponent(orderId)}`, {
      method: "POST",
      headers: upload ? undefined : { "Content-Type": "application/json" },
      body: upload ?? JSON.stringify(legacyEmail === undefined ? {} : { email: legacyEmail }),
    }).catch(() => null);
    const body = await response?.json().catch(() => ({})) as { error?: string; jobId?: string; status?: string } | undefined;
    if (!response?.ok || !body?.jobId) {
      setMessage(submissionFailure(body?.error));
    } else {
      setStatus((current) => ({ ...current, jobId: body.jobId, entitlementStatus: body.status === "succeeded" ? "consumed" : "reserved", workflowStatus: body.status ?? "queued", jobStatus: body.status ?? "queued", hasEmail: legacyEmail ? true : current.hasEmail }));
    }
    refreshOneTimePasses();
    // Refresh after every outcome, including a lost response after server acceptance.
    awaitingOrder.current = true;
    setCheckingOrder(true);
    setPollRevision((current) => current + 1);
    submitting.current = false;
    setBusy(false);
  }, [orderId]);

  useEffect(() => {
    let active = true;
    let timer: ReturnType<typeof setTimeout> | null = null;
    const poll = async () => {
      const response = await fetch(`/api/one-time/orders/${encodeURIComponent(orderId)}`, { cache: "no-store", signal: AbortSignal.timeout(15000) }).catch(() => null);
      if (!active) return;
      if (!response || !response.ok && response.status !== 404) {
        setStatusError("We couldn’t refresh this order. Retrying automatically. Do not pay again or resubmit while its status is unknown.");
        timer = setTimeout(poll, 5000);
        return;
      }
      const next = await response.json().catch(() => ({})) as Status;
      if (!active) return;
      if (response.ok && typeof next.paymentStatus !== "string") {
        setStatusError("We couldn’t read the order status. Retrying automatically; please do not pay again.");
        timer = setTimeout(poll, 5000);
        return;
      }
      if (response.ok) {
        const props = { purchase_mode: "one_time", product: "generate-once", template: next.templateId ?? "" };
        if (next.paymentStatus === "paid") trackEventOnce("purchase_completed", orderId, props);
        if (next.jobId && ["queued", "processing", "succeeded"].includes(next.jobStatus ?? "")) trackEventOnce("generation_started", next.jobId, props);
        if (next.jobId && next.result && next.jobStatus === "succeeded") trackEventOnce("generation_completed", next.jobId, props);
        if (next.jobId && next.jobStatus === "failed") trackEventOnce("generation_failed", next.jobId, props);
      }
      if (!active) return;
      setStatusError("");
      if (!submitting.current) { setStatus(next); awaitingOrder.current = false; setCheckingOrder(false); }
      if (shouldPollClaim(next)) {
        timer = setTimeout(poll, 2500);
      }
    };
    void poll();
    return () => { active = false; if (timer) clearTimeout(timer); };
  }, [orderId, pollRevision]);

  useEffect(() => {
    if (!inline && status.paymentStatus === "paid" && !status.uploadAfterPayment && status.deliveryMode === "browser" && status.workflowStatus === "awaiting_submission" && !autoStarted.current) {
      autoStarted.current = true;
      void startGeneration(undefined, undefined, "automatic");
    }
  }, [inline, startGeneration, status.deliveryMode, status.workflowStatus, status.uploadAfterPayment, status.paymentStatus]);

  useEffect(() => {
    if (inline || !status.templateId || draftLoaded.current === `${orderId}:${status.templateId}`) return;
    const templateId = status.templateId;
    let active = true;
    void loadPhotoDraft(orderId, templateId).then(draft => {
      if (!active || draftDirty.current) return;
      draftLoaded.current = `${orderId}:${templateId}`;
      if (!draft) return;
      if (draft.mode === "roles") setRoleFiles(draft.files);
      else if (draft.mode === "dancers" && (usesTwoPhotoSlots)) setDancerFiles([draft.files[0] ?? null, draft.files[1] ?? null]);
      else setFiles(draft.files.filter((f): f is File => Boolean(f)));
      setRestoredPhotos(true);
    });
    return () => { active = false; };
  }, [inline, orderId, status.templateId, usesTwoPhotoSlots]);

  useEffect(() => {
    if (status.result || PAYMENT_TERMINAL.has(status.paymentStatus ?? "")) void deletePhotoDraft(orderId);
  }, [orderId, status.result, status.paymentStatus]);

  useEffect(() => {
    if (status.paymentStatus !== "paid" || status.entitlementStatus !== "available" || !status.templateId || !draftDirty.current) return;
    const dancers = usesTwoPhotoSlots;
    const selected = roleBased ? roleFiles : dancers ? dancerFiles : files;
    if (!selected.some(Boolean)) return;
    void savePhotoDraft(orderId, { templateId: status.templateId, mode: roleBased ? "roles" : dancers ? "dancers" : "files", files: selected });
  }, [orderId, status.paymentStatus, status.entitlementStatus, status.templateId, roleFiles, dancerFiles, files, roleBased, usesTwoPhotoSlots]);

  const missingCenterDancer = shakeItOff && !roleFiles[0];

  async function submitPhotos(confirmed = false) {
    if (busy) return;
    if (missingRequiredRolePhoto) return setMessage(heavenHug ? "Upload both reunion photos." : elevator ? "Upload both elevator role photos." : "Upload both Bandit role photos.");
    if (missingCenterDancer) return setMessage("Upload the Center dancer photo first.");
    if (missingCounterDancer) return setMessage("Upload the counter dancer photo first.");
    if (petTaxi && dancerFiles.some((file) => !file)) return setMessage("Upload both required photos: Passenger first, then Taxi.");
    if (tinyDesk && !roleFiles[0]) return setMessage("Please upload the Lead photo. Band seats are optional.");
    if (chipmunks && roleFiles.slice(0, 3).some((file) => !file)) return setMessage("Upload the Center, Left and Right photos. Background is optional.");
    if (selectedFiles.length < (status.minPhotos ?? 1) || selectedFiles.length > (status.maxPhotos ?? 1)) return setMessage("Choose the supported number of photos.");
    if (selectedFiles.reduce((sum, item) => sum + item.file.size, 0) > MAX_GUEST_UPLOAD_BYTES) return setMessage("The combined upload must be 4 MiB or less. Choose smaller photos.");
    if (!authorization.accepted && !confirmed) {
      authorization.requestConfirmation(true);
      return;
    }
    await savePhotoDraft(orderId, { templateId: status.templateId ?? "", files: roleBased ? roleFiles : (usesTwoPhotoSlots) ? dancerFiles : files, mode: roleBased ? "roles" : (usesTwoPhotoSlots) ? "dancers" : "files" });
    const form = new FormData();
    if (status.templateId === "need-for-speed-ai") form.set("speedTransport", speedTransport);
    if (status.templateId === "fish-cutting-meme-ai") appendFishCaption(form, fishCaption);
    form.set("photo", selectedFiles[0].file);
    selectedFiles.slice(1).forEach((item) => form.append("additionalPhotos", item.file));
    form.set("photoSlots", selectedFiles.map((item) => item.slot).join(","));
    form.set("consent", "true");
    await startGeneration(undefined, form);
  }

  function content() {
  if (inline && !status.paymentStatus && !status.error) return <p role="status" className="text-sm text-zinc-300">Checking your generation…</p>;
  if (status.error === "NOT_FOUND") return <p className="text-sm text-zinc-400">This order cannot be accessed in this browser. The order ID alone is not an access credential. If the browser session was cleared, contact support with your payment receipt.</p>;
  if (PAYMENT_TERMINAL.has(status.paymentStatus ?? "")) return <p role="status" className="text-sm text-amber-200">Payment status: {status.paymentStatus}. This pass cannot start a new generation. Check Guest orders or contact support with your receipt before purchasing again.</p>;
  if (status.paymentStatus !== "paid") return <p className="text-sm text-zinc-400">We’re waiting for confirmation from the payment provider. Please do not pay again. You can safely leave this page and return from <Link href="/one-time/orders" className="text-lime-400 underline">Guest orders</Link> in this browser.</p>;

  if (inline && status.entitlementStatus === "available") return <p role="status" className="text-sm text-amber-200">
    {status.workflowStatus === "generation_failed"
      ? "Generation failed. Your pass is available to retry with your selected photos."
      : "No active generation is recorded yet. If this status persists, return to the generator to retry with your selected photos."}
  </p>;

  // Compatibility path for orders created before browser delivery was introduced.
  if (status.deliveryMode === "email" && status.workflowStatus === "awaiting_email") {
    return <div className="space-y-4"><p className="text-sm text-zinc-300">This earlier order uses the original email-delivery flow. Enter the delivery email to continue.</p><input type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm" placeholder="you@example.com"/><button type="button" disabled={busy} onClick={() => void startGeneration(email)} className="w-full rounded-xl bg-lime-400 px-4 py-3 font-bold text-zinc-950 disabled:opacity-60">{busy ? "Starting…" : "Start video generation"}</button>{message&&<p role="alert" className="text-sm text-red-300">{message}</p>}</div>;
  }

  if (status.paymentStatus === "paid" && status.entitlementStatus === "available" && status.needsTemplateSelection) return <div className="space-y-4"><p className="text-sm text-zinc-300">Payment confirmed. Your universal pass covers one generation with any available template. {status.standardOneTime ? "Choose any available template below. This pass covers 720P at the template’s shortest available duration." : "Choose your template below. This pass generates at 720P; its original duration options remain available."}</p><OneTimeTemplateSelection orderId={orderId} templates={status.standardOneTime ? templates.filter(t => t.resolutions.includes("720P")).map(t => { const shortest = Math.min(...(t.versions?.length ? t.versions.map(v => v.duration) : t.durations)); return { ...t, durations: [shortest], resolutions: ["720P"], versions: t.versions?.filter(v => v.duration === shortest) }; }) : templates.filter(t => t.resolutions.includes("720P")).map(t => ({ ...t, resolutions: ["720P"] }))} onSelected={() => setPollRevision(value => value + 1)} /></div>;

  if (status.result) return <div data-one-time-template={status.templateId} className="space-y-4"><p className="text-sm font-semibold text-lime-400">Your video is ready.</p><video className="aspect-[9/16] w-full rounded-xl bg-black object-contain" src={status.result.videoUrl} controls playsInline preload="metadata"/><a data-analytics-download="one_time" href={status.result.downloadUrl} className="block rounded-xl bg-lime-400 px-4 py-3 text-center font-bold text-zinc-950 hover:bg-lime-300">Download MP4</a><p className="text-xs leading-5 text-amber-200">Save the downloaded video somewhere safe. Guest orders are tied to this browser session and may not be recoverable if browser data is cleared.</p><Link href="/one-time/orders" className="block text-center text-sm text-zinc-400 underline hover:text-lime-400">View all guest orders</Link></div>;
  if (status.uploadAfterPayment && status.entitlementStatus === "available" && !["action_required", "expired"].includes(status.workflowStatus ?? "")) return <div data-one-time-template={status.templateId} className="space-y-4">
    {status.workflowStatus === "generation_failed" && <p role="status" className="text-sm text-amber-200">The previous generation failed. Your pass is available to try again; this is not a payment refund. Review the photos below before retrying.</p>}
    <p className="text-sm font-semibold text-lime-400">Payment confirmed. Review your photos, then generate with this pass.</p>
    <p className="text-xs text-zinc-400">{restoredPhotos ? "Your selected photos were restored from this browser. Review the roles before submitting." : "If your earlier photos aren’t shown, select them again. Browsers may prevent photo recovery after checkout."} Selected photos are kept in this browser and can be restored for 24 hours. They are not uploaded until you submit. On a shared device, clear them when finished.</p>
    {selectedFiles.length > 0 && <p className="text-xs text-zinc-300">{selectedFiles.length} photo(s) selected: {selectedFiles.map(item => item.file.name).join(", ")} <button type="button" disabled={busy} className="underline" onClick={() => { authorization.reset(); draftDirty.current = true; setFiles([]); setRoleFiles([null,null,null,null,null,null]); setDancerFiles([null,null]); setRestoredPhotos(false); void deletePhotoDraft(orderId); }}>Clear selected photos</button></p>}
    {roleBased ? <RolePhotoUploads roles={trioRoles ? trioRoles : husband ? HUSBAND_PHOTO_ROLES : noScrubs ? NO_SCRUBS_PHOTO_ROLES : tinyDesk ? TINY_DESK_PHOTO_ROLES : officeCar ? [{ label: "Driver", description: "Image 1 · at the steering wheel", optional: false }, { label: "Front passenger", description: "Image 2 · beside the driver", optional: false }, { label: "Back-seat passenger", description: "Image 3 · in the rear seat", optional: false }] : lockerRoom ? [{ label: "Seated person", description: "Image 1 · on the bench", optional: false }, { label: "Standing person", description: "Image 2 · already in the room", optional: false }, { label: "Entering person", description: "Image 3 · comes through the door", optional: false }] : hombro ? [{ label: "Image 1", description: "Lead performer", optional: false }, { label: "Image 2", description: "Additional performer", optional: true }, { label: "Image 3", description: "Additional performer", optional: true }] : undefined} files={roleFiles} disabled={busy} onChange={(index, file) => {
      authorization.reset(); draftDirty.current = true; setRoleFiles((current) => current.map((item, i) => i === index ? file : item)); setMessage("");
    }} /> : usesTwoPhotoSlots ? <div className="grid gap-4 sm:grid-cols-2">
      {(bandit ? BANDIT_PHOTO_ROLES.map(({ label }) => label + " (required)") : fries ? ["Counter dancer (required)", "Coworker at the fryer (optional)"] : elevator ? ["Person already waiting (required)", "Person walking in (required)"] : heavenHug ? ["First reunion subject (required)", "Second reunion subject (required)"] : petTaxi ? ["Image 1 · Passenger (required)", "Image 2 · Taxi (required)"] : iceIceBaby ? ["Left dancer (optional)", "Right dancer (optional)"] : roleAwarePajama ? ["Left dancer", "Right dancer"] : roleAwareHotline ? status.templateId === "te-he-perdido-ai" ? ["Image 1 · Balcony", "Image 2 · Dance floor"] : status.templateId === "pimpwalk-entrance-ai" ? ["Image 1 · Entering person", "Image 2 · Door holder"] : ["Main position", "Supporting position"] : roleAware58thFloor ? ["Image 1 (left in opening frame)", "Image 2 (right in opening frame)"] : roleAwareEndOfWatch ? ["Image 1", "Image 2"] : ["Dancer 1 (Jisoo) — optional", "Dancer 2 (Rosé) — optional"]).map((label, index) => <label key={label} className="block rounded-xl border border-zinc-700 bg-zinc-950 p-4 text-sm text-zinc-300">
        <span className="upload-role-label">
          {roleAwareEndOfWatch && <Image src={`/posters/end-of-watch-role-${index + 1}.webp`} alt={`${label} reference role`} width={40} height={40} className="upload-role-avatar" />}
          <span>{label}{roleAwareEndOfWatch && <span className="upload-role-description">{index === 0 ? "Bald character" : "Other character"}</span>}</span>
        </span>
        {petTaxi && dancerFiles[index] && <span className="mt-2 block break-all text-xs text-zinc-400">Selected: {dancerFiles[index]?.name}</span>}
        <input type="file" accept="image/jpeg,image/png,image/webp" required={petTaxi || bandit || elevator || heavenHug || (fries && index === 0)} disabled={busy} onChange={(event) => { authorization.reset(); draftDirty.current = true; const next=event.target.files?.[0]??null; setDancerFiles((current)=>current.map((file, fileIndex)=>fileIndex===index?next:file) as [File|null,File|null]); setMessage(""); }} className="mt-2 block w-full text-xs"/>
      </label>)}
    </div> : <label className="block text-sm text-zinc-300">
      {status.templateId === "dropped-truck-gta-6-ai"
        ? "Choose one photo that shows the whole vehicle"
        : <>Choose {status.minPhotos ?? 1}{(status.minPhotos ?? 1) === (status.maxPhotos ?? 1) ? "" : `–${status.maxPhotos ?? 1}`} photos in subject order</>}
      <input type="file" accept="image/jpeg,image/png,image/webp" multiple={(status.maxPhotos ?? 1) > 1} disabled={busy} onChange={(event) => { authorization.reset(); draftDirty.current = true; setFiles(Array.from(event.target.files ?? [])); setMessage(""); }} className="mt-2 block w-full text-sm"/>
    </label>}
    {iceIceBaby && <p className="text-xs text-zinc-400">Add at least one photo. A fictional dancer fills any empty position.</p>}
    {roleAwareJisoo && <p className="text-xs text-zinc-400">Upload either dancer or both. At least one photo is required; an empty dancer role is left unchanged.</p>}
    <p className="text-xs text-zinc-400">JPG, PNG or WebP. Combined upload: up to 4 MiB. Photos are checked before your pass is reserved.</p>
    {status.templateId === "need-for-speed-ai" && <SpeedTransportOptions value={speedTransport} onChange={setSpeedTransport} disabled={busy} />}
    {status.templateId === "fish-cutting-meme-ai" && <FishCaptionOptions value={fishCaption} onChange={setFishCaption} disabled={busy} />}
    <UploadAuthorizationNotice lang="en" authorization={authorization} disabled={busy} onConfirm={() => void submitPhotos(true)} />
    <button type="button" disabled={busy || !selectedFiles.length || missingRequiredRolePhoto || missingCounterDancer || missingCenterDancer || (petTaxi && dancerFiles.some((file) => !file))} onClick={() => void submitPhotos()} className="w-full rounded-xl bg-lime-400 px-4 py-3 font-bold text-zinc-950 disabled:opacity-60">{busy ? "Checking and starting…" : "Generate with my pass"}</button>
    {message && <p role="alert" className="text-sm text-amber-300">{message}</p>}
    <Link href="/one-time/orders" className="text-sm text-zinc-400 underline">Guest orders</Link>
  </div>;
  if (status.workflowStatus === "delivered") return <p className="text-sm text-lime-400">This earlier email-delivery order was completed. Use the private link sent to its delivery email.</p>;
  if (status.workflowStatus === "awaiting_delivery") return <p className="text-sm text-zinc-300">This earlier order is using the original email delivery process. Its saved video will not be lost while delivery retries.</p>;
  if (message && status.deliveryMode === "browser" && status.workflowStatus === "awaiting_submission") return <div className="space-y-3"><p role="alert" className="text-sm text-amber-300">{message}</p><button type="button" disabled={busy} onClick={() => void startGeneration()} className="rounded-xl border border-amber-300 px-4 py-2 text-sm font-bold text-amber-200 disabled:opacity-60">{busy ? "Trying again…" : "Try again"}</button></div>;
  if (status.workflowStatus === "generation_failed") return <div className="space-y-3"><p className="text-sm text-amber-300">Generation did not complete. Your one-time entitlement remains available; no payment refund has been recorded automatically.</p><button type="button" disabled={busy} onClick={() => void startGeneration(status.deliveryMode === "email" ? email : undefined)} className="rounded-xl border border-amber-300 px-4 py-2 text-sm font-bold text-amber-200 disabled:opacity-60">{busy ? "Retrying…" : "Try generation again"}</button>{message&&<p role="alert" className="text-sm text-red-300">{message}</p>}</div>;
  if (status.workflowStatus === "action_required" && status.deliveryMode === "email" && status.deliveryStatus === "failed") return <p className="text-sm text-amber-300">Your generated video remains safely stored, but the original email delivery could not be completed after limited retries. Contact support to recover the private result.</p>;
  if (status.workflowStatus === "action_required") return <p className="text-sm text-amber-300">We could not safely confirm whether the provider accepted the generation request. To prevent a duplicate paid run, this order is paused for support review. Your entitlement has not been marked as consumed.</p>;
  if (status.workflowStatus === "expired") return <p className="text-sm text-amber-300">This unused one-time entitlement has expired.</p>;
  if (status.workflowStatus === "awaiting_submission" || busy) return <p className="text-sm text-zinc-300">Payment confirmed. Starting your video generation now—no account or delivery email is required.</p>;
  return <p role="status" className="text-sm text-zinc-300">{status.jobStatus === "queued" || status.workflowStatus === "queued" ? "Your video is queued." : "Your video is being generated."} No need to submit again.  You can leave this page and return from <Link href="/one-time/orders" className="text-lime-400 underline">Guest orders</Link> in this browser.</p>;
  }
  const generationStatus = status.jobStatus ?? status.workflowStatus;
  const hasActiveJob = shouldPollClaim(status) && status.workflowStatus !== "awaiting_delivery" &&
    (generationStatus === "queued" || generationStatus === "processing");
  const showGenerationTrail = status.paymentStatus === "paid" && !status.result && !statusError && !status.error &&
    (requestBusy || hasActiveJob);

  return <div className="space-y-5">
    {!inline && <p className="text-xs text-zinc-400">Order {orderId} · <Link href="/one-time/orders" className="underline">Guest orders</Link></p>}
    {status.paymentStatus === "paid" && <p role="status" className="text-sm text-lime-400">Payment confirmed · One-Time Pass{status.templateId ? ` · ${status.templateId}` : ""}{status.durationSeconds ? ` · ${status.durationSeconds}s ${status.resolution ?? ""}` : ""}</p>}
    {statusError && <div role="alert" className="text-sm text-amber-200">{statusError} <button type="button" className="underline" onClick={() => setPollRevision(v => v + 1)}>Check order now</button></div>}
    {content()}
    {showGenerationTrail && <GenerationPixelTrail />}
  </div>;
}
