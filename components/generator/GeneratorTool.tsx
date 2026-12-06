"use client";
import { useRouter } from "next/navigation";
import { loadCreationDraft, saveCreationDraft, clearCreationDraft } from "@/lib/client/creationDraft";
import { useOneTimePasses, refreshOneTimePasses } from "@/lib/client/useOneTimePasses";
import { OneTimeClaim } from "@/components/one-time/OneTimeClaim";
import { submissionFailure } from "@/lib/one-time/claimState";
import { MAX_GUEST_UPLOAD_BYTES } from "@/lib/one-time/uploadLimits";
import { SpeedTransportOptions } from "@/components/generator/SpeedTransportOptions";
import type { SpeedTransport } from "@/lib/generation/speedTransport";
import { createClientRequestId } from "@/lib/client/requestId";
import { MobileGeneratorBar } from "./MobileGeneratorBar";
import { GenerationPixelTrail } from "./GenerationPixelTrail";
import { savePhotoDraft, loadPhotoDraft, deletePhotoDraft } from "@/lib/one-time/photoDraft";
import { WASSUP_TRIO_ROLES } from "@/lib/config/wassupTrioRoles";
import { UploadAuthorizationNotice, useUploadAuthorization } from "./UploadAuthorizationNotice";
import { FishCaptionOptions, useFishCaption, appendFishCaption } from "./FishCaptionOptions";
import { trackTemplateEvent, trackEventOnce } from "@/lib/analytics/templateEvents";
import { NO_SCRUBS_PHOTO_ROLES } from "@/lib/config/noScrubsPhotoRoles";
import { HUSBAND_PHOTO_ROLES } from "@/lib/config/husbandPhotoRoles";
import { TINY_DESK_PHOTO_ROLES } from "@/lib/config/tinyDeskPhotoRoles";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { RolePhotoUploads } from "./RolePhotoUploads";
import { getDict, type Lang } from "@/lib/i18n/dictionaries";
import { notifyAccountState } from "@/lib/client/accountEvents";
import {
  CHECKOUT_CURRENCY,
  getGenerationCredits,
  type AspectRatio,
  type DurationSeconds,
  type ResolutionId,
} from "@/lib/config/credits";

type Phase = "idle" | "checkout" | "submitting" | "running" | "done" | "error";
type GenerationBlockReason = "sign_in_required" | "missing_photos" | "confirmation_required"
  | "insufficient_credits" | "pass_unavailable" | "template_unavailable" | "file_too_large";

interface ResultPayload {
  audioUrl: string;
  silentUrl?: string | null;
  posterUrl?: string | null;
}

export function GeneratorTool({
  lang,
  generationEnabled,
  oneTimePurchaseAvailable,
  templateId,
  duration,
  resolution,
  aspectRatio,
  supportedAspectRatios,
  nativeAspectRatios,
  supportedDurations,
  supportedResolutions,
  minPhotos = 1,
  maxPhotos = 1,
  modelLabel = "Wan 3.0 Video",
  photoLabels,
  photoRolePreviews,
  durationVerified = true,
  resolutionPricing,
  resolutionPricingByDuration,
  oneTimePrice,
  oneTimeDuration,
  creditPackReference,
  examplePreview,
  uploadGuide,
  onBusyChange,
}: {
  lang: Lang;
  generationEnabled: boolean;
  oneTimePurchaseAvailable: boolean;
  templateId: string;
  duration: DurationSeconds;
  resolution: ResolutionId;
  aspectRatio: AspectRatio;
  supportedAspectRatios?: readonly AspectRatio[];
  nativeAspectRatios?: readonly AspectRatio[];
  supportedDurations?: readonly number[];
  supportedResolutions?: readonly ResolutionId[];
  minPhotos?: number;
  maxPhotos?: number;
  modelLabel?: string;
  /** Overrides the two-photo labels. Other templates keep Image 1 / Image 2. */
  photoLabels?: { first: string; second: string };
  photoRolePreviews?: { first: { src: string; description: string }; second: { src: string; description: string } };
  /** Hides a credit quote when the output length is not a measured duration. */
  durationVerified?: boolean;
  /** Server-quoted per-resolution prices for tiered templates. Keeps one pricing source. */
  resolutionPricing?: readonly { id: ResolutionId; label: string; credits: number }[];
  /** Duration-specific tier prices for multi-duration templates; overrides resolutionPricing per selection. */
  resolutionPricingByDuration?: Partial<Record<DurationSeconds, readonly { id: ResolutionId; label: string; credits: number }[]>>;
  /** When set, the One-Time Pass only covers this resolution; other tiers are Credits-only. */
  /** Server-owned display price; the checkout route revalidates remote parity. */
  oneTimeDuration?: number;
  oneTimePrice?: { amountCents: number; currency: string };
  /** Server-computed credit-pack reference for the USD equivalence estimate. */
  creditPackReference?: { packLabel: string; priceUsd: number; packCredits: number };
  examplePreview?: ReactNode;
  uploadGuide?: ReactNode;
  onBusyChange?: (busy: boolean) => void;
}) {
  const t = getDict(lang);
  const authorization = useUploadAuthorization<"credits" | "one_time">(lang);
  const router = useRouter();
  const generatorRoot = useRef<HTMLElement>(null);
  const skipDraftSave = useRef(false);
  const supportedAspects = (supportedAspectRatios ?? [aspectRatio]).map(id => ({ id, enabled: true }));
  const [draftReady, setDraftReady] = useState(false);
  const [draftNotice, setDraftNotice] = useState("");
  const [paymentMode, setPaymentMode] = useState<"credits" | "one_time">("credits");
  const [authState, setAuthState] = useState<"loading" | "in" | "out" | "error">("loading");
  const [file, setFile] = useState<File | null>(null);
  const wassupTrio = templateId === "wassup-in-a-minute-ai-v5" || templateId === "jingle-bell-brazil-dance-ai";
  const noScrubs = templateId === "no-scrubs-ai";
  const droppedTruck = templateId === "dropped-truck-gta-6-ai";
  const officeCar = templateId === "careless-whisper-car-ai" || templateId === "the-office-car-ai";
  const lockerRoom = templateId === "manchester-united-locker-room-ai";
  const husband = templateId === "husband-emporium-ai";
  const tinyDesk = templateId === "tiny-desk-ai";
  const hombro = templateId === "dame-hombro-ai";
  const chipmunks = templateId === "chipmunks-dance-ai";
  const [roleFiles, setRoleFiles] = useState<(File | null)[]>([null, null, null, null, null, null]);
  const [additionalFiles, setAdditionalFiles] = useState<File[]>([]);
  const eightLegends = templateId === "eight-legends-ai";
  const [fileUrl, setFileUrl] = useState<string | null>(null);
  const [file2, setFile2] = useState<File | null>(null);
  const visibleAdditionalFiles = eightLegends && file2 ? [file2, ...additionalFiles] : additionalFiles;
  const [fileUrl2, setFileUrl2] = useState<string | null>(null);
  const [aspect, setAspect] = useState<AspectRatio>(aspectRatio);
  const [selectedDuration, setSelectedDuration] = useState<DurationSeconds>(duration);
  const [selectedResolution, setSelectedResolution] = useState<ResolutionId>(resolution);
  const passWallet=useOneTimePasses();
  const usablePass = passWallet.orders.find(pass => pass.available && pass.deliveryMode === "browser" && pass.uploadAfterPayment);
  const [activePassId,setActivePassId]=useState<string|null>(null);
  const passSubmitting = useRef(false);
  const [paymentPending,setPaymentPending]=useState(false);
  const [phase, setPhase] = useState<Phase>("idle");
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<ResultPayload | null>(null);
  const [balance, setBalance] = useState<number | null>(null);
  const [devUnlimited, setDevUnlimited] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const inputRef2 = useRef<HTMLInputElement>(null);
  const pollTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  const animTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  const pollFailureCount = useRef(0);

  const [speedTransport, setSpeedTransport] = useState<SpeedTransport>("photo");
  const [fishCaption, setFishCaption] = useFishCaption(templateId === "fish-cutting-meme-ai");
  const secondPhotoOptional = maxPhotos === 2 && minPhotos < maxPhotos;
  const secondPhotoLabel = `${photoLabels?.second ?? "Image 2"}${secondPhotoOptional ? " (optional)" : ""}`;
  const durationOptions = supportedDurations?.length ? supportedDurations : [duration];
  const resolutionOptions = supportedResolutions?.length ? supportedResolutions : [resolution];
  const passDuration = oneTimeDuration ?? Math.min(...durationOptions);
  const passSpecSupported = resolutionOptions.includes("720P") && durationOptions.includes(passDuration);
  const activePricing = resolutionPricingByDuration?.[selectedDuration] ?? resolutionPricing;
  const tierCost = activePricing?.find((item) => item.id === selectedResolution)?.credits;
  const cost = tierCost ?? getGenerationCredits(selectedDuration);
  const oneTimePriceLabel = oneTimePrice
    ? new Intl.NumberFormat("en-US", { style: "currency", currency: oneTimePrice.currency }).format(oneTimePrice.amountCents / 100)
    : null;
  const creditPackEstimate = creditPackReference
    ? new Intl.NumberFormat("en-US", { style: "currency", currency: CHECKOUT_CURRENCY }).format(
        (creditPackReference.priceUsd / creditPackReference.packCredits) * cost
      )
    : null;
  const storagePrefix = `faceontrend:${templateId}`;

  const roleBased = wassupTrio || husband || chipmunks || hombro || tinyDesk || lockerRoom || officeCar || noScrubs;
  useEffect(() => {
    let alive = true;
    if (new URLSearchParams(window.location.search).has("one_time_order")) {
      queueMicrotask(() => { if (alive) setDraftReady(true); });
    } else void loadCreationDraft(templateId).then(draft => {
      if (!alive) return;
      if (draft) {
        if (roleBased) setRoleFiles(draft.files);
        else { if (draft.files[0]) { setFile(draft.files[0]); setFileUrl(URL.createObjectURL(draft.files[0])); } if (draft.files[1]) { setFile2(draft.files[1]); setFileUrl2(URL.createObjectURL(draft.files[1])); } setAdditionalFiles(draft.files.slice(2).filter((f): f is File => Boolean(f))); }
        if (durationOptions.includes(draft.duration)) setSelectedDuration(draft.duration);
        if (resolutionOptions.includes(draft.resolution as ResolutionId)) setSelectedResolution(draft.resolution as ResolutionId);
        if (supportedAspects.some(a => a.id === draft.aspect)) setAspect(draft.aspect as AspectRatio);
        setPaymentMode(draft.mode === "one_time" ? "one_time" : "credits");
        if (draft.speedTransport) setSpeedTransport(draft.speedTransport as SpeedTransport);
        setDraftNotice("Your photos and settings were restored on this device.");
      }
      setDraftReady(true);
    });
    return () => { alive = false; };
    // The generator is keyed by template/version; restore once before saving edits.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [templateId]);
  useEffect(() => {
    if (!draftReady) return;
    if (skipDraftSave.current) { skipDraftSave.current = false; return; }
    void saveCreationDraft({ templateId, files: roleBased ? roleFiles : [file, file2, ...additionalFiles], duration: selectedDuration, resolution: selectedResolution, aspect, mode: paymentMode, speedTransport, savedAt: Date.now() }).then(saved => { if (!saved) setDraftNotice("Draft storage is unavailable or full. Keep this page open to retain your photos."); });
  }, [draftReady, templateId, roleBased, roleFiles, file, file2, additionalFiles, selectedDuration, selectedResolution, aspect, paymentMode, speedTransport]);
  useEffect(() => {
    let alive = true;
    const check = async () => {
      try { const r = await fetch("/api/auth/me", { cache: "no-store" }); const data = await r.json(); if (alive) setAuthState(data.error || !r.ok ? "error" : data.loggedIn ? "in" : "out"); }
      catch { if (alive) setAuthState("error"); }
    };
    void check(); window.addEventListener("focus", check);
    return () => { alive = false; window.removeEventListener("focus", check); };
  }, []);
  function openNextPhoto() {
    const inputs = Array.from(generatorRoot.current?.querySelectorAll<HTMLInputElement>('.generator-uploads input[type="file"]') ?? []);
    const input = inputs.find(i => !i.files?.length) ?? inputs[0];
    input?.click();
  }
  useEffect(()=>{
    const orderId=new URLSearchParams(window.location.search).get("one_time_order");
    if(!orderId || !/^[a-f0-9-]{36}$/i.test(orderId))return;
    let alive=true,timer:ReturnType<typeof setTimeout>|undefined,attempt=0;
    queueMicrotask(() => {
    if (!alive) return;
    setPaymentMode("one_time");
    setPaymentPending(true);
    try {
      const saved = JSON.parse(sessionStorage.getItem(`faceontrend:checkout:${orderId}`) ?? "null");
      if (saved?.templateId === templateId) {
        if (durationOptions.includes(saved.duration)) setSelectedDuration(saved.duration);
        if (resolutionOptions.includes(saved.resolution)) setSelectedResolution(saved.resolution);
        if (supportedAspects.some(item => item.id === saved.aspect)) setAspect(saved.aspect);
        if (typeof saved.speedTransport === "string") setSpeedTransport(saved.speedTransport);
      }
    } catch { /* Storage may be disabled; the purchased pass remains accessible. */ }
    });
    void loadPhotoDraft(orderId,templateId).then(draft=>{
      if(!alive||!draft)return;
      if(draft.mode==='roles')setRoleFiles(current=>current.map((_,i)=>draft.files[i]??null));
      else if(draft.mode==='dancers'){if(draft.files[0])pickFile(draft.files[0]);if(draft.files[1])pickFile2(draft.files[1]);}
      else {const [first,...rest]=draft.files.filter((f):f is File=>Boolean(f));if(first)pickFile(first);if(templateId === "babydoll-dance-ai-group"){if(rest[0])pickFile2(rest[0]);setAdditionalFiles(rest.slice(1));}else setAdditionalFiles(rest);}
    });
    const poll=async()=>{try{const r=await fetch(`/api/one-time/orders/${orderId}`,{cache:'no-store'});if(!r.ok)throw Error();const order=await r.json();if(!alive)return;if(order.paymentStatus==='paid'){setPaymentPending(false);refreshOneTimePasses();return;}if(order.paymentStatus!=='pending'){setPaymentPending(false);setErrorMsg('Payment was not completed. Your passes have not changed.');return;}setPaymentPending(true);}catch{if(alive)setPaymentPending(true);}if(alive&&++attempt<45)timer=setTimeout(poll,2000);else if(alive){setPaymentPending(true);setErrorMsg('Payment confirmation is still pending. Check your pass records before buying again.');}};
    void poll();return()=>{alive=false;if(timer)clearTimeout(timer);};
  // Restore only once per template; file helpers intentionally use the initial empty state.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  },[templateId]);

  function pickFile(f: File | null) {
    if (!f) return;
    authorization.reset();
    if (fileUrl) URL.revokeObjectURL(fileUrl);
    setFile(f);
    setFileUrl(URL.createObjectURL(f));
    setPhase("idle");
    setErrorMsg(null);
  }

  function pickFile2(f: File | null) {
    if (!f) return;
    authorization.reset();
    if (fileUrl2) URL.revokeObjectURL(fileUrl2);
    setFile2(f);
    setFileUrl2(URL.createObjectURL(f));
    setPhase("idle");
    setErrorMsg(null);
  }

  function pickFiles(list: FileList | null) {
    const selected = Array.from(list ?? []).slice(0, maxPhotos);
    if (!selected.length) return;
    pickFile(selected[0]);
    if (selected.length > 1) {
      pickFile2(selected[1]);
    } else if (eightLegends || templateId === "babydoll-dance-ai-group" || templateId === "toc-toc-dance-ai" || templateId === "burning-bridges-ai") {
      // A new one-photo selection must not retain a dancer from a previous batch.
      if (fileUrl2) URL.revokeObjectURL(fileUrl2);
      setFile2(null);
      setFileUrl2(null);
    }
    setAdditionalFiles(selected.slice(2));
  }

  function reset() {
    skipDraftSave.current = true;
    authorization.reset();
    for (const input of generatorRoot.current?.querySelectorAll<HTMLInputElement>('input[type="file"]') ?? []) {
      input.value = "";
    }
    if (fileUrl) URL.revokeObjectURL(fileUrl);
    if (fileUrl2) URL.revokeObjectURL(fileUrl2);
    setRoleFiles([null, null, null, null, null, null]);
    setDraftNotice("");
    void clearCreationDraft(templateId);
    const checkoutOrder = new URLSearchParams(window.location.search).get("one_time_order");
    if (checkoutOrder) void deletePhotoDraft(checkoutOrder);
    setFile(null);
    setFile2(null);
    setAdditionalFiles([]);
    setFileUrl(null);
    setFileUrl2(null);
    setPhase("idle");
    setProgress(0);
    setResult(null);
    setErrorMsg(null);
  }

  function mapError(code: string): string {
    if (code === "INVALID_CAPTION") return "Enter a subject of up to 40 letters, numbers, spaces, hyphens or apostrophes and choose he or she.";
    if (code === "TEMPLATE_NOT_READY" || code === "REFERENCE_UNAVAILABLE") return "This template is not available for purchase right now. Please choose another template.";
    if (code === "NO_FILE") return t.toolErrorNoFile;
    if (code === "NOT_ENOUGH_PHOTOS") return `Please upload ${minPhotos} photos in subject order.`;
    if (code === "NO_CONSENT") return t.toolErrorNoConsent;
    if (code === "INSUFFICIENT_CREDITS") return t.toolErrorInsufficient;
    if (code === "AUTH_REQUIRED") return "Sign in to generate with Credits. Your draft stays on this device.";
    if (code === "GENERATION_TEMPORARILY_UNAVAILABLE") return "Video generation is temporarily unavailable. Please try again later.";
    if (code === "VIDEO_PROVIDER_NOT_CONFIGURED") return "Video generation is temporarily unavailable. Please try again later or contact support.";
    if (code === "PROVIDER_CREATE_FAILED") return "The video provider could not accept this request. No generation task was started, and your credits were refunded.";
    if (code === "GENERATION_STATE_UNCERTAIN" || code === "PROVIDER_CREATE_OUTCOME_UNKNOWN") return "The provider may have accepted the request, but its tracking state could not be confirmed. Do not submit again. Your credits remain reserved while support checks the task.";
    if (code === "NETWORK_ERROR") return "The network request did not reach the site reliably. Please check your connection and try again.";
    if (code === "INVALID_SERVER_RESPONSE") return "The server returned an invalid response. No new request should be submitted until you check your Account page.";
    if (code.startsWith("SEEAPI_") || code === "PROVIDER_SPEC_NOT_SUPPORTED") return "This template specification is not supported by the selected video provider.";
    if (code === "GENERATION_NOT_AVAILABLE") return t.toolComingSoonNote;
    if (code === "SPEC_NOT_AVAILABLE") return t.toolSpecUnavailable;
    if (code === "IMAGE_NOT_ALLOWED") return t.toolErrorNsfw;
    if (code === "IMAGE_MODERATION_UNAVAILABLE") return t.toolErrorModeration;
    if (code === "MODERATION_UNAVAILABLE") return t.toolErrorPromptModeration;
    if (code === "PROMPT_NOT_ALLOWED") return t.toolErrorPrompt;
    if (code === "PROMPT_REVIEW_REQUIRED") return t.toolErrorPromptReview;
    return t.toolErrorGeneric;
  }

  function startProgressAnimation() {
    setProgress(8);
    animTimer.current = setInterval(() => {
      setProgress((p) => (p < 90 ? p + 1 : p));
    }, 500);
  }

  function stopTimers() {
    if (pollTimer.current) clearInterval(pollTimer.current);
    if (animTimer.current) clearInterval(animTimer.current);
    pollTimer.current = null;
    animTimer.current = null;
  }

  function handlePollError(code: "AUTH_REQUIRED" | "NETWORK_ERROR") {
    pollFailureCount.current += 1;
    // A single auth or network failure can be transient. Keep polling the
    // existing task and only surface an actionable message after repeats.
    if (pollFailureCount.current < 3) return;
    stopTimers();
    setPhase("error");
    setErrorMsg(mapError(code));
  }

  function clearJobKeys() {
    globalThis.sessionStorage?.removeItem(`${storagePrefix}:idem`);
    globalThis.sessionStorage?.removeItem(`${storagePrefix}:job`);
  }

  function updateBalance(next: unknown) {
    if (typeof next !== "number") return;
    setBalance(next);
    notifyAccountState({ type: "CREDITS_CHANGED", source: "generator" });
  }

  function startPolling(jobId: string) {
    pollFailureCount.current = 0;
    pollTimer.current = setInterval(async () => {
      try {
        const r = await fetch(`/api/jobs/${jobId}`, { cache: "no-store" });
        if (r.status === 401) return handlePollError("AUTH_REQUIRED");
        // 503 (AUTH_TEMPORARY_FAILURE) is a transient Neon Auth service error,
        // not a real session expiry. Treat it as a network error so polling continues.
        if (r.status === 503) return handlePollError("NETWORK_ERROR");
        if (!r.ok) return handlePollError("NETWORK_ERROR");
        pollFailureCount.current = 0;
        const s = await r.json();
        if (typeof s.progress === "number") setProgress((p) => Math.max(p, s.progress));
        updateBalance(s.balance);
        if (generationEnabled && s.mock) {
          stopTimers();
          clearJobKeys();
          setPhase("error");
          setErrorMsg(t.toolErrorGeneric);
          return;
        }
        if (s.errorCode === "PROVIDER_CREATE_OUTCOME_UNKNOWN") {
          stopTimers();
          setPhase("error");
          setErrorMsg(mapError(s.errorCode));
          return;
        }
        if (s.status === "succeeded") {
          stopTimers();
          clearJobKeys();
          setProgress(100);
          trackEventOnce("generation_completed", jobId, { template: templateId, purchase_mode: "credits" });
          setResult(s.result);
          setPhase("done");
        } else if (s.status === "failed") {
          trackEventOnce("generation_failed", jobId, { template: templateId, purchase_mode: "credits" });
          stopTimers();
          clearJobKeys();
          setPhase("error");
          setErrorMsg(s.refunded ? t.toolErrorFailed : t.toolErrorGeneric);
        }
      } catch {
        handlePollError("NETWORK_ERROR");
      }
    }, 1500);
  }

  async function resumeJob(jobId: string, fallbackToLatest = true) {
    try {
      const r = await fetch(`/api/jobs/${jobId}`, { cache: "no-store" });
      if (r.status === 404) {
        clearJobKeys();
        if (fallbackToLatest) void resumeLatestRealJob();
        return;
      }
      if (!r.ok) return;
      const s = await r.json();
      if (s.templateId && s.templateId !== templateId) {
        clearJobKeys();
        return;
      }
      if (durationOptions.includes(s.durationSeconds)) setSelectedDuration(s.durationSeconds);
      if (resolutionOptions.includes(s.resolution)) setSelectedResolution(s.resolution);
      updateBalance(s.balance);
      if (generationEnabled && s.mock) {
        clearJobKeys();
        return;
      }
      if (s.errorCode === "PROVIDER_CREATE_OUTCOME_UNKNOWN") {
        setPhase("error");
        setErrorMsg(mapError(s.errorCode));
        return;
      }
      if (s.status === "succeeded") {
        clearJobKeys();
        setProgress(100);
        trackEventOnce("generation_completed", jobId, { template: templateId, purchase_mode: "credits" });
        setResult(s.result);
        setPhase("done");
      } else if (s.status === "failed") {
        trackEventOnce("generation_failed", jobId, { template: templateId, purchase_mode: "credits" });
        clearJobKeys();
        setPhase("error");
        setErrorMsg(s.refunded ? t.toolErrorFailed : t.toolErrorGeneric);
      } else if (s.status === "queued" || s.status === "processing") {
        setPhase("running");
        startProgressAnimation();
        startPolling(jobId);
      }
    } catch {
      /* 网络异常:等待下次刷新再试 */
    }
  }

  async function resumeLatestRealJob() {
    try {
      const response = await fetch("/api/jobs/latest", { cache: "no-store" });
      if (!response.ok) return;
      const latest = await response.json();
      if (!latest?.jobId) return;
      if (latest.templateId && latest.templateId !== templateId) return;
      globalThis.sessionStorage?.setItem(`${storagePrefix}:job`, latest.jobId);
      await resumeJob(latest.jobId, false);
    } catch {
      /* 登录恢复失败不阻塞页面；用户可刷新重试。 */
    }
  }

  useEffect(() => {
    // 本地开发测试身份(仅 DEV_UNLIMITED_CREDITS=1 且 development 时服务端放行)
    fetch("/api/dev/session", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.unlimited) setDevUnlimited(true);
      })
      .catch(() => {});
    fetch("/api/account/credits", { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => {
        if (typeof data?.credits === "number") setBalance(data.credits);
      })
      .catch(() => {});
    // 刷新恢复:sessionStorage 中有进行中的任务则续接轮询,避免刷新丢任务
    const jobId = globalThis.sessionStorage?.getItem(`${storagePrefix}:job`);
    // resumeJob 首次状态更新发生在 await fetch 之后，不是 effect 内同步 setState。
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (jobId) void resumeJob(jobId);
    else void resumeLatestRealJob();
    return () => {
      if (pollTimer.current) clearInterval(pollTimer.current);
      if (animTimer.current) clearInterval(animTimer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function generate(mode: "credits" | "one_time", confirmed = false) {
    const usePass = mode === "one_time";
    function reportBlock(reason: GenerationBlockReason, message?: string) {
      trackTemplateEvent("generation_blocked", {
        template: templateId,
        purchase_mode: mode,
        duration: usePass ? passDuration : selectedDuration,
        resolution: usePass ? "720P" : selectedResolution,
        reason,
      });
      if (message) setErrorMsg(message);
    }
    if (!usePass && authState !== "in" && !devUnlimited) {
      reportBlock("sign_in_required");
      router.push(`/account?next=${encodeURIComponent(window.location.pathname)}`);
      return;
    }
    if (usePass && passSubmitting.current) return;
    if (usePass && !usablePass) return reportBlock("pass_unavailable", "No pass is available for this generation.");
    if (!generationEnabled) {
      reportBlock("template_unavailable", t.toolComingSoonNote);
      return;
    }
    if (busy) {
      setErrorMsg(t.toolBusy);
      return;
    }
    if (templateId === "waiting-on-my-fries-ai" && !file) return reportBlock("missing_photos", "Upload the counter dancer photo first.");
    if (husband || wassupTrio) {
      if (!roleFiles.some(Boolean)) return reportBlock("missing_photos", "Upload at least one role photo.");
    } else if (lockerRoom || officeCar || noScrubs) {
      if (roleFiles.slice(0, 3).some(item => !item)) return reportBlock("missing_photos", noScrubs ? "Upload the Center, Left and Right photos." : officeCar ? "Upload the driver, front passenger and back-seat passenger photos." : "Upload the seated, standing and entering person photos.");
    } else if (tinyDesk) {
      if (!roleFiles[0]) return reportBlock("missing_photos", "Please upload the Lead photo. All four band seats are optional.");
    } else if (hombro) {
      if (!roleFiles[0]) return reportBlock("missing_photos", "Please upload Image 1. Image 2 and Image 3 are optional.");
    } else if (chipmunks) {
      if (roleFiles.slice(0, 3).some((item) => !item)) return reportBlock("missing_photos", "Upload the Center, Left and Right photos. Background is optional.");
    } else {
      if (!file && !file2) return reportBlock("missing_photos", t.toolErrorNoFile);
      if (maxPhotos === 2 && !secondPhotoOptional && !file2) return reportBlock("missing_photos", `Please upload ${photoLabels?.second ?? "Image 2"}.`);
      const uploadedCount = (file ? 1 : 0) + (file2 ? 1 : 0) + additionalFiles.length;
      if (uploadedCount < minPhotos) return reportBlock("missing_photos", `Please upload ${minPhotos} photos in subject order.`);
    }

    if (!authorization.accepted && !confirmed) {
      reportBlock("confirmation_required");
      authorization.requestConfirmation(mode);
      return;
    }
    setErrorMsg(null);
    setPhase("submitting");
    if (usePass) passSubmitting.current = true;
    try {
      const fd = new FormData();
      if (templateId === "need-for-speed-ai") fd.set("speedTransport", speedTransport);
      if (templateId === "fish-cutting-meme-ai") appendFishCaption(fd, fishCaption);
      const primaryFile = (husband || wassupTrio) ? roleFiles.find(Boolean) : (wassupTrio || husband || chipmunks || hombro || tinyDesk || lockerRoom || officeCar || noScrubs) ? roleFiles[0] : file ?? file2;
      if (!primaryFile) {
        setPhase("error");
        return reportBlock("missing_photos", t.toolErrorNoFile);
      }
      fd.set("photo", primaryFile);
      if (wassupTrio || husband || chipmunks || hombro || tinyDesk || lockerRoom || officeCar || noScrubs) {
        ((husband || wassupTrio) ? roleFiles.filter(Boolean).slice(1) : roleFiles.slice(1, tinyDesk ? 5 : (hombro || lockerRoom || officeCar || noScrubs) ? 3 : 4)).forEach((item) => { if (item) fd.append("additionalPhotos", item); });
        fd.set("photoSlots", (hombro ? roleFiles.slice(0, 3).filter(Boolean).map((_, i) => i + 1) : roleFiles.flatMap((item, index) => item ? [index + 1] : [])).join(","));
      } else {
      if (file && file2) fd.append("additionalPhotos", file2);
      additionalFiles.forEach((item) => fd.append("additionalPhotos", item));
      if (maxPhotos === 2) {
        fd.set("photoSlots", file && file2 ? "1,2" : file ? "1" : "2");
      }
      }
      fd.set("templateId", templateId);
      fd.set("duration", String(selectedDuration));
      fd.set("resolution", selectedResolution);
      fd.set("aspectRatio", aspect);
      fd.set("consent", "true");

      if (usePass && usablePass) {
        const passId = usablePass.orderId;
        const photoBytes = [primaryFile, ...fd.getAll("additionalPhotos")].reduce(
          (total, entry) => total + (entry instanceof File ? entry.size : 0), 0,
        );
        if (photoBytes > MAX_GUEST_UPLOAD_BYTES) {
          setPhase("error");
          return reportBlock("file_too_large", submissionFailure("FILE_TOO_LARGE"));
        }
        fd.set("duration", String(passDuration));
        fd.set("resolution", "720P");
        trackTemplateEvent("generate_click", { template: templateId, purchase_mode: "one_time", duration: passDuration, resolution: "720P" });
        const submission = await fetch(`/api/one-time/orders/${passId}`, { method: "POST", body: fd }).catch(() => null);
        if (submission && !submission.ok) {
          const rejected = await submission.json().catch(() => null);
          const code = typeof rejected?.error === "string" ? rejected.error : undefined;
          const checkOrder = !code ? submission.status >= 500
            : ["INTERNAL_ERROR", "ENTITLEMENT_NOT_AVAILABLE", "GENERATION_STATE_UNCERTAIN", "PROVIDER_CREATE_OUTCOME_UNKNOWN", "SEEAPI_CREATE_OUTCOME_UNKNOWN"].includes(code);
          if (!checkOrder) {
            refreshOneTimePasses();
            setPhase("error");
            return setErrorMsg(submissionFailure(submission.status === 413 ? "FILE_TOO_LARGE" : code));
          }
        }
        // Recover a lost response by checking this order on the current page.
        refreshOneTimePasses();
        setActivePassId(passId);
        setPhase("idle");
        return;
      }
      const idem = globalThis.sessionStorage?.getItem(`${storagePrefix}:idem`) || createClientRequestId();
      globalThis.sessionStorage?.setItem(`${storagePrefix}:idem`, idem);
      const res = await fetch("/api/generate", {
        method: "POST",
        body: fd,
        headers: { "Idempotency-Key": idem },
      });
      const responseText = await res.text();
      let data: Record<string, unknown> = {};
      if (responseText) {
        try {
          data = JSON.parse(responseText) as Record<string, unknown>;
        } catch {
          data = {};
        }
      }
      if (!res.ok) {
        const code = typeof data.error === "string"
          ? data.error
          : "INVALID_SERVER_RESPONSE";
        // An uncertain response can follow an accepted paid provider task.
        // Retain the idempotency key and direct the user away from resubmission.
        if (code !== "GENERATION_STATE_UNCERTAIN") {
          globalThis.sessionStorage?.removeItem(`${storagePrefix}:idem`);
        }
        setPhase("error");
        if (code === "INSUFFICIENT_CREDITS") reportBlock("insufficient_credits");
        if (code === "AUTH_REQUIRED") reportBlock("sign_in_required");
        setErrorMsg(mapError(code));
        return;
      }
      if (typeof data.jobId !== "string" || !data.jobId) {
        setPhase("error");
        setErrorMsg(mapError("INVALID_SERVER_RESPONSE"));
        return;
      }
      if (data.unlimited === true) setDevUnlimited(true);
      trackEventOnce("generation_started", String(data.jobId), { template: templateId, purchase_mode: "credits", resolution: selectedResolution, duration: selectedDuration });
      updateBalance(data.balance);
      globalThis.sessionStorage?.setItem(`${storagePrefix}:job`, data.jobId);
      setPhase("running");
      startProgressAnimation();
      startPolling(data.jobId);
    } catch {
      setPhase("error");
      setErrorMsg(mapError("NETWORK_ERROR"));
    } finally {
      if (usePass) passSubmitting.current = false;
    }
  }

  async function checkoutOneTime() {
    if (!oneTimePurchaseAvailable) return setErrorMsg("One-time purchase is temporarily unavailable.");
    if (busy) return setErrorMsg(t.toolBusy);
    setErrorMsg(null); setPhase("checkout");
    try {
      const response = await fetch("/api/one-time/checkout", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ templateId, duration: oneTimeDuration ?? Math.min(...durationOptions), resolution: "720P", aspectRatio: aspect, returnPath: window.location.pathname }),
      });
      const body = await response.json().catch(() => ({}));
      if (response.ok && typeof body.url === "string") {
        if (typeof body.orderId === "string") {
          const roles = wassupTrio || husband || chipmunks || hombro || tinyDesk || lockerRoom || officeCar || noScrubs;
          const dancers = maxPhotos === 2;
          try { sessionStorage.setItem(`faceontrend:checkout:${body.orderId}`, JSON.stringify({ templateId, duration: selectedDuration, resolution: selectedResolution, aspect, speedTransport })); } catch { /* Optional local draft. */ }
          const files = roles ? roleFiles : dancers ? [file, file2] : eightLegends || templateId === "babydoll-dance-ai-group" ? [file, file2, ...additionalFiles] : [file, ...additionalFiles];
          await savePhotoDraft(body.orderId, { templateId, mode: roles ? "roles" : dancers ? "dancers" : "files", files });
        }
        trackTemplateEvent("checkout_created", { template: templateId, product: "generate-once", purchase_mode: "one_time", resolution: "720P", duration: oneTimeDuration ?? Math.min(...durationOptions) }); window.location.href = body.url; return; }
      setPhase("error"); setErrorMsg(mapError(String(body.error || "UNKNOWN")));
    } catch { setPhase("error"); setErrorMsg(t.toolErrorGeneric); }
  }

  const generationInProgress = phase === "submitting" || phase === "running";
  const busy = generationInProgress || phase === "checkout";
  let passActionLabel = "Unavailable";
  if (paymentPending) passActionLabel = "Confirming payment…";
  else if (passWallet.loading) passActionLabel = "Checking passes…";
  else if (passWallet.error) passActionLabel = "Pass status unavailable";
  else if (busy) passActionLabel = t.toolGenerating;
  else if (passSpecSupported && usablePass && generationEnabled) passActionLabel = "Generate with pass";
  else if (passSpecSupported && !usablePass && oneTimePurchaseAvailable) {
    passActionLabel = `Buy One-Time Pass${oneTimePriceLabel ? ` · ${oneTimePriceLabel}` : ""}`;
  }
  const passActionDisabled = passWallet.loading || passWallet.error || paymentPending || busy ||
    !passSpecSupported || (usablePass ? !generationEnabled : !oneTimePurchaseAvailable);
  const availablePassPrice = oneTimePurchaseAvailable && passSpecSupported ? oneTimePriceLabel : null;
  const passQuote = usablePass ? t.toolOnePass : availablePassPrice ?? t.toolQuoteUnavailable;
  useEffect(() => { onBusyChange?.(busy); }, [busy, onBusyChange]);

  return (
    <section ref={generatorRoot} className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4 sm:p-6" data-payment-mode={paymentMode} data-template-generator={templateId} data-duration={selectedDuration} data-resolution={selectedResolution} data-credits={cost} aria-label={t.toolGenerate}>
      {draftNotice && <p className="creation-draft-notice" role="status">{draftNotice}</p>}
      {!activePassId && phase !== "done" && !busy && <div className="creation-draft-controls">
        <p>Photos and settings stay on this device for up to 24 hours. Clear the draft on shared devices.</p>
        <button type="button" className="creation-clear-draft" onClick={reset}>Clear photos and draft</button>
      </div>}
      {activePassId ? <div className="space-y-4"><h3 className="text-lg font-bold">Your One-Time Pass video</h3><OneTimeClaim orderId={activePassId} templates={[]} inline /><button type="button" onClick={()=>{setActivePassId(null);refreshOneTimePasses();}} className="text-sm underline">Back to generator</button></div> : phase === "done" && result ? (
        <div className="flex flex-col items-center gap-4">
          <h3 className="text-lg font-bold text-lime-400">{t.toolProgressDone}</h3>
          <video
            className="w-full max-w-[270px] rounded-xl border border-zinc-800"
            src={result.audioUrl}
            poster={result.posterUrl || undefined}
            controls
            playsInline
            loop
          />
          <div className="flex w-full max-w-xs flex-col gap-2">
            <a
              href={result.audioUrl}
              download
              className="rounded-xl bg-lime-400 px-4 py-3 text-center font-bold text-zinc-950 hover:bg-lime-300"
            >
              ⬇ {t.toolDownloadAudio}
            </a>
            {result.silentUrl && (
              <a
                href={result.silentUrl}
                download
                className="rounded-xl border border-zinc-600 px-4 py-3 text-center font-semibold text-zinc-200 hover:border-lime-400 hover:text-lime-400"
              >
                ⬇ {t.toolDownloadSilent}
              </a>
            )}
          </div>
          <p className="text-center text-xs text-zinc-500">{t.toolResultNote}</p>
          {devUnlimited ? (
            <p className="text-center text-xs font-semibold text-amber-300">{t.toolDevUnlimited}</p>
          ) : (
            balance != null && (
              <p className="text-center text-xs text-zinc-500">
                {t.toolBalance}: <span className="font-bold text-lime-400">{balance}</span>{" "}
                {t.toolCredits}
              </p>
            )
          )}
          <button onClick={reset} className="text-sm text-zinc-400 underline hover:text-lime-400">
            {t.toolStartOver}
          </button>
        </div>
      ) : (
        <div className="generator-form flex flex-col gap-5">
          {examplePreview}
          <div aria-live="polite" className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-lg border border-zinc-700 bg-zinc-950/40 px-4 py-3 text-sm text-zinc-300">
            <span>{t.toolPhotosRequired}: <strong className="text-zinc-100">{minPhotos}</strong></span>
            {paymentMode === "one_time" ? (
              <span><strong className="text-lime-400">{passQuote}</strong> · {passDuration}s · 720P</span>
            ) : devUnlimited ? (
              <span className="text-amber-300">{t.toolDevUnlimited}</span>
            ) : durationVerified ? (
              <>
                <span>{t.toolCostLabel} <strong className="text-lime-400">{cost} {t.toolCredits}</strong> · {selectedDuration}s · {selectedResolution}</span>
                {balance != null && (
                  <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span>{t.toolBalance}: {balance}</span>
                    {balance < cost && <Link href="/pricing#credit-packs" className="font-semibold text-amber-300 underline underline-offset-2">{t.toolBuyCredits}</Link>}
                  </span>
                )}
              </>
            ) : (
              <span>{t.toolQuoteUnavailable}</span>
            )}
          </div>
          <div className="generator-uploads" tabIndex={-1}>
          {(wassupTrio || husband || chipmunks || hombro || tinyDesk || lockerRoom || officeCar || noScrubs) ? <RolePhotoUploads roles={wassupTrio ? WASSUP_TRIO_ROLES : husband ? HUSBAND_PHOTO_ROLES : noScrubs ? NO_SCRUBS_PHOTO_ROLES : officeCar ? [{ label: "Driver", description: "Image 1 · at the steering wheel", optional: false }, { label: "Front passenger", description: "Image 2 · beside the driver", optional: false }, { label: "Back-seat passenger", description: "Image 3 · in the rear seat", optional: false }] : lockerRoom ? [{ label: "Seated person", description: "Image 1 · on the bench", optional: false }, { label: "Standing person", description: "Image 2 · already in the room", optional: false }, { label: "Entering person", description: "Image 3 · comes through the door", optional: false }] : tinyDesk ? TINY_DESK_PHOTO_ROLES : hombro ? [{ label: "Image 1", description: "Lead performer", optional: false }, { label: "Image 2", description: "Additional performer", optional: true }, { label: "Image 3", description: "Additional performer", optional: true }] : undefined} files={roleFiles} disabled={busy} onChange={(index, next) => {
            authorization.reset();
            setRoleFiles((current) => current.map((item, i) => i === index ? next : item));
            setPhase("idle"); setErrorMsg(null);
          }} /> : maxPhotos === 2 ? (
            <div className="generator-photo-pair">
              <div>
                <label className="mb-1 block text-sm font-semibold text-zinc-200">
                  <span className="upload-role-label">
                    {photoRolePreviews && <Image src={photoRolePreviews.first.src} alt="Image 1 reference role" width={40} height={40} className="upload-role-avatar" />}
                    <span>{photoLabels?.first ?? "Image 1"}{photoRolePreviews && <span className="upload-role-description">{photoRolePreviews.first.description}</span>}</span>
                  </span>
                </label>
                <input
                  ref={inputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => pickFile(e.target.files?.[0] ?? null)}
                />
                {fileUrl ? (
                  <div className="flex items-center gap-3 rounded-xl border border-zinc-700 bg-zinc-950 p-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={fileUrl} alt={photoLabels?.first ?? "Image 1"} className="h-16 w-16 rounded-lg object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm text-zinc-300">{file?.name}</p>
                      <button
                        data-template-event="template_upload_click" data-slot="1" onClick={() => inputRef.current?.click()}
                        className="text-xs text-lime-400 underline"
                      >
                        {t.toolUploadReplace}
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    data-template-event="template_upload_click" data-slot="1" onClick={() => inputRef.current?.click()}
                    className="flex min-h-36 w-full flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-zinc-700 px-2 py-4 text-zinc-400 hover:border-lime-400 hover:text-lime-400"
                  >
                    <span className="text-2xl">＋</span>
                    <span className="text-sm font-semibold">{photoLabels ? `Upload ${photoLabels.first}` : "Upload Image 1"}</span>
                    <span className="px-6 text-center text-[11px] leading-snug">{templateId === "need-for-speed-ai" ? "JPG, PNG or WebP, up to 5 MB. Show the full vehicle, object or runner clearly, with good lighting and minimal obstruction." : t.toolUploadHint}</span>
                  </button>
                )}
              </div>

              <div>
                <label className="mb-1 block text-sm font-semibold text-zinc-200">
                  <span className="upload-role-label">
                    {photoRolePreviews && <Image src={photoRolePreviews.second.src} alt="Image 2 reference role" width={40} height={40} className="upload-role-avatar" />}
                    <span>{secondPhotoLabel}{photoRolePreviews && <span className="upload-role-description">{photoRolePreviews.second.description}</span>}</span>
                  </span>
                </label>
                <input
                  ref={inputRef2}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => pickFile2(e.target.files?.[0] ?? null)}
                />
                {fileUrl2 ? (
                  <div className="flex items-center gap-3 rounded-xl border border-zinc-700 bg-zinc-950 p-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={fileUrl2} alt={secondPhotoLabel} className="h-16 w-16 rounded-lg object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm text-zinc-300">{file2?.name}</p>
                      <button
                        data-template-event="template_upload_click" data-slot="2" onClick={() => inputRef2.current?.click()}
                        className="text-xs text-lime-400 underline"
                      >
                        {t.toolUploadReplace}
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    data-template-event="template_upload_click" data-slot="2" onClick={() => inputRef2.current?.click()}
                    className="flex min-h-36 w-full flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-zinc-700 px-2 py-4 text-zinc-400 hover:border-lime-400 hover:text-lime-400"
                  >
                    <span className="text-2xl">＋</span>
                    <span className="text-sm font-semibold">{`Upload ${secondPhotoLabel}`}</span>
                    <span className="px-6 text-center text-[11px] leading-snug">{templateId === "need-for-speed-ai" ? "JPG, PNG or WebP, up to 5 MB. Show the full vehicle, object or runner clearly, with good lighting and minimal obstruction." : t.toolUploadHint}</span>
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="generator-upload-single">
              <label className="mb-1 block text-sm font-semibold text-zinc-200">{droppedTruck ? "Upload your vehicle photo" : templateId === "need-for-speed-ai" ? "Upload your vehicle, object or runner" : t.toolUploadLabel}</label>
              <input
                ref={inputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple={maxPhotos > 1}
                className="hidden"
                onChange={(e) => pickFiles(e.target.files)}
              />
              {fileUrl ? (
                <div className="flex items-center gap-3 rounded-xl border border-zinc-700 bg-zinc-950 p-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={fileUrl} alt="" className="h-16 w-16 rounded-lg object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm text-zinc-300">{file?.name}</p>
                    {visibleAdditionalFiles.length > 0 && (
                      <p className="mt-1 truncate text-[11px] text-zinc-500">
                        + {visibleAdditionalFiles.map((item) => item.name).join(", ")}
                      </p>
                    )}
                    <button
                      data-template-event="template_upload_click" data-slot="1" onClick={() => inputRef.current?.click()}
                      className="text-xs text-lime-400 underline"
                    >
                      {t.toolUploadReplace}
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  data-template-event="template_upload_click" data-slot="1" onClick={() => inputRef.current?.click()}
                  className="flex min-h-36 w-full flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-zinc-700 px-2 py-4 text-zinc-400 hover:border-lime-400 hover:text-lime-400"
                >
                  <span className="text-2xl">＋</span>
                  <span className="text-sm font-semibold">{droppedTruck ? "Choose vehicle photo" : t.toolUploadButton}</span>
                  <span className="px-6 text-center text-[11px] leading-snug">{droppedTruck ? "JPG, PNG or WebP, up to 5 MB. Show the whole vehicle from a front corner, with its wheels visible." : templateId === "need-for-speed-ai" ? "JPG, PNG or WebP, up to 5 MB. Show the full vehicle, object or runner clearly, with good lighting and minimal obstruction." : t.toolUploadHint}</span>
                  {maxPhotos > 1 && <span className="text-[11px] text-lime-400">Upload {minPhotos === maxPhotos ? minPhotos : `${minPhotos}–${maxPhotos}`} photos in subject order</span>}
                </button>
              )}
            </div>
          )}

          </div>
          <div className="generator-settings">
          <div className="grid gap-3 rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 sm:grid-cols-2">
            <label className="text-sm font-semibold text-zinc-200">
              {t.toolDurationLabel}
              <select data-template-change="template_duration_change" value={paymentMode === "one_time" ? passDuration : selectedDuration} disabled={busy || paymentMode === "one_time"} onChange={(event) => setSelectedDuration(Number(event.target.value))} className="mt-2 block w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-zinc-100">
                {durationOptions.map((item) => <option key={item} value={item}>{durationVerified ? (resolutionPricing ? `${item}s` : `${item}s · ${getGenerationCredits(item)} ${t.toolCredits}`) : "Pending verification"}</option>)}
              </select>
            </label>
            <label className="text-sm font-semibold text-zinc-200">
              Resolution
              <select data-template-change="template_resolution_change" value={paymentMode === "one_time" ? "720P" : selectedResolution} disabled={busy || paymentMode === "one_time"} onChange={(event) => setSelectedResolution(event.target.value as ResolutionId)} className="mt-2 block w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-zinc-100">
                {resolutionOptions.map((item) => {
                  const priced = activePricing?.find((entry) => entry.id === item);
                  return <option key={item} value={item}>{priced && paymentMode === "credits" ? `${priced.label} — ${priced.credits} ${t.toolCredits}` : item}</option>;
                })}
              </select>
            </label>
            <p className="text-xs text-zinc-400 sm:col-span-2">
              {durationVerified ? paymentMode === "one_time" ? <>{passDuration}s · 720P · {usablePass ? "1 pass" : oneTimePriceLabel}</> : <>{selectedDuration}s · <strong className="text-lime-400">{cost} {t.toolCredits}</strong></> : "Output duration pending verification"}
            </p>
          </div>

          <div>
            <p className="mb-2 text-sm font-semibold text-zinc-200">{t.toolAspectLabel}</p>
            <div className="generator-aspect-options grid grid-cols-2 gap-2" role="group" aria-label="Output aspect ratio">
              {supportedAspects.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  aria-pressed={aspect === a.id}
                  data-template-change="template_aspect_change"
                  onClick={() => a.enabled && setAspect(a.id)}
                  disabled={busy || !a.enabled}
                  title={a.enabled ? undefined : t.toolAspectUnsupportedReason}
                  className={`rounded-xl border px-3 py-3 text-center transition ${
                    aspect === a.id
                      ? "border-lime-400 bg-lime-400/10"
                      : "border-zinc-700 hover:border-zinc-500"
                  } ${!a.enabled ? "cursor-not-allowed opacity-40" : ""}`}
                >
                  <span className="block text-sm font-bold">{hombro && a.id === "9:16" ? "Source portrait" : a.id}</span>
                </button>
              ))}
            </div>
            <p className="mt-2 text-[11px] leading-snug text-zinc-500">
              {supportedAspects.length > 1 ? "Choose your output frame. Aspect ratio does not change the credit cost." : hombro ? "Output follows the original 560×752 portrait reference frame." : aspectRatio === "16:9" ? "This template follows the horizontal reference video (16:9). Vertical output is not offered for this scene." : t.toolAspectUnsupportedReason}
            </p>
            {supportedAspects.length > 1 && <p className="mt-2 text-xs text-zinc-400" role="status">{(nativeAspectRatios ?? [aspectRatio]).includes(aspect) ? "Generated directly in your selected frame." : "The complete video is fitted inside your selected frame with black padding. No cropping or extra generation charge."}</p>}
          </div>

          {errorMsg && (
            <p data-generator-error tabIndex={-1} role="alert" className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-300">
              {errorMsg}
              {phase === "error" && !busy && file && (
                <button onClick={() => setPhase("idle")} className="ml-2 underline">
                  {t.toolRetry}
                </button>
              )}
            </p>
          )}

          {busy && (
            <div data-generator-progress tabIndex={-1} className="space-y-3">
              <div className="h-2 overflow-hidden rounded-full bg-zinc-800">
                <div
                  className="h-full rounded-full bg-lime-400 transition-all duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p className="text-center text-xs text-zinc-400">
                {progress < 25
                  ? t.toolProgressQueued
                  : progress < 90
                    ? t.toolProgressProcessing
                    : t.toolProgressFinishing}
              </p>
              {generationInProgress && <GenerationPixelTrail />}
            </div>
          )}

          {devUnlimited ? (
            <p className="text-center text-xs font-semibold text-amber-300">{t.toolDevUnlimited}</p>
          ) : (
            <>
              <p className="text-center text-xs text-zinc-400">
                {durationVerified ? (
                  <>
                    {t.toolCostLabel}: <span className="font-bold text-lime-400">{cost}</span>{" "}
                    {t.toolCredits}
                    {creditPackEstimate && creditPackReference && (
                      <span className="mt-1 block text-zinc-500">
                        Equivalent credit value based on the {creditPackReference.packLabel} pack: approximately {creditPackEstimate}
                      </span>
                    )}
                    <span className="mt-1 block text-zinc-600">
                      Credits are returned if generation fails.{" "}
                      <Link href="/pricing" className="underline hover:text-lime-400">
                        View credit pack prices
                      </Link>
                    </span>
                  </>
                ) : (
                  "Output duration pending verification"
                )}
              </p>
            </>
          )}

          {templateId === "need-for-speed-ai" && <SpeedTransportOptions value={speedTransport} onChange={setSpeedTransport} disabled={busy} />}
          {templateId === "fish-cutting-meme-ai" && <FishCaptionOptions value={fishCaption} onChange={setFishCaption} disabled={busy} />}
          <UploadAuthorizationNotice lang={lang} authorization={authorization} disabled={busy || !generationEnabled} onConfirm={(mode) => void generate(mode, true)} />
          <div data-generator-purchase-options data-payment-mode={paymentMode} tabIndex={-1} className="flex flex-col gap-3 rounded-xl border border-zinc-700 bg-zinc-950 p-3">
            {!busy && <div role="group" aria-label="Payment method" className="creation-payment-method flex flex-wrap gap-2">
              <button type="button" aria-pressed={paymentMode === "credits"} onClick={() => setPaymentMode("credits")}>Use Credits</button>
              <button type="button" aria-pressed={paymentMode === "one_time"} onClick={() => setPaymentMode("one_time")}>One-Time Pass</button>
            </div>}
            {paymentMode === "one_time" ? <>
              <p className="font-bold text-zinc-100">Generate Once</p>
              <p className="mt-1 text-[11px] leading-relaxed text-zinc-500">720P · Shortest available duration ({passDuration}s) · {usablePass ? "Use one pass with the photos above" : "Buy a pass to generate once"} · Preview and download on this page</p>
              <p className="text-[11px] leading-relaxed text-zinc-500">Your other settings are kept for Credits mode.</p>
              <p className="mt-1 text-[11px] leading-relaxed text-zinc-500">
                Failed generations may be retried. Payment refunds are subject to our{" "}
                <Link href="/refund" className="text-lime-400 underline">
                  Refund Policy
                </Link>
                .
              </p>
              <button
                data-template-event="template_one_time_click"
                type="button"
                onClick={() => usablePass ? void generate("one_time") : void checkoutOneTime()}
                disabled={passActionDisabled}
                className="mt-3 w-full rounded-lg bg-lime-400 px-3 py-3 text-sm font-bold text-zinc-950 disabled:cursor-not-allowed disabled:bg-zinc-700 disabled:text-zinc-500"
              >
                {passActionLabel}
              </button>

            </> : <>
              <p className="font-bold text-zinc-100">Generate with Credits</p>
              <p className="mt-1 text-[11px] leading-relaxed text-zinc-500">Sign in required · Use your credit balance · Access videos from account history</p>
              <button data-template-event="template_generate_click" type="button" onClick={() => void generate("credits")} disabled={!generationEnabled || busy || authState === "loading"} className="mt-3 w-full rounded-lg border border-lime-400 px-3 py-3 text-sm font-bold text-lime-400 disabled:cursor-not-allowed disabled:border-zinc-700 disabled:text-zinc-500">{!generationEnabled ? t.toolComingSoon : busy ? t.toolGenerating : authState === "in" || devUnlimited ? `⚡ ${t.toolGenerate}` : authState === "loading" ? "Checking sign-in…" : "Sign in to generate"}</button>
            </>}
          </div>

          {!generationEnabled && (
            <p className="text-center text-xs text-zinc-400">{t.toolComingSoonNote}</p>
          )}

          {generationEnabled && (
            <>
              {lang === "en" ? (
                <p className="text-center text-[11px] text-zinc-600">
                  Need more credits?{" "}
                  <Link href="/pricing" className="underline hover:text-lime-400">
                    See pricing
                  </Link>
                </p>
              ) : (
                <p className="text-center text-[11px] text-zinc-600">
                  ¿Necesitas más créditos?{" "}
                  <Link href="/pricing" className="underline hover:text-lime-400">
                    Ver precios
                  </Link>
                </p>
              )}
            </>
          )}
          {lang === "en" ? (
            <p className="text-center text-[11px] text-zinc-600">
              Powered by {modelLabel} ·{" "}
              <Link href="/ai-models" className="underline hover:text-lime-400">
                Model info
              </Link>
            </p>
          ) : (
            <p className="text-center text-[11px] text-zinc-600">
              Funciona con {modelLabel} ·{" "}
              <Link href="/ai-models" className="underline hover:text-lime-400">
                Info del modelo
              </Link>
            </p>
          )}
          </div>
          {uploadGuide}
        </div>
      )}
      {!activePassId && <MobileGeneratorBar root={generatorRoot} phase={phase === "checkout" ? "submitting" : phase} cost={cost} duration={paymentMode === "one_time" ? passDuration : selectedDuration} resolution={paymentMode === "one_time" ? "720P" : selectedResolution} aspect={aspect}
        photoCount={wassupTrio || husband || chipmunks || hombro || tinyDesk || lockerRoom || officeCar || noScrubs ? roleFiles.filter(Boolean).length : Number(Boolean(file)) + Number(Boolean(file2)) + additionalFiles.length}
        minPhotos={minPhotos} passCount={usablePass && !passWallet.error && passSpecSupported && generationEnabled ? passWallet.availableCount : 0} oneTimeLabel={availablePassPrice} oneTimeDuration={passDuration} available={generationEnabled || oneTimePurchaseAvailable}
        onAddPhoto={openNextPhoto} actionLabel={paymentMode === "one_time" ? passActionLabel : authState === "in" || devUnlimited ? "Generate video" : "Sign in to generate"}
        quoteLabel={paymentMode === "one_time" ? passQuote : durationVerified ? `${cost} ${t.toolCredits}` : t.toolQuoteUnavailable}
        onAction={() => { if (paymentMode === "one_time") { if (usablePass) void generate("one_time"); else void checkoutOneTime(); } else void generate("credits"); }}
        actionDisabled={paymentMode === "one_time" ? passActionDisabled : !generationEnabled || authState === "loading"}
        error={errorMsg} resultUrl={result?.audioUrl} />}
    </section>
  );
}
