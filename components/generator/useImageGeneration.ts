"use client";

import { useEffect, useRef, useState } from "react";
import { createClientRequestId } from "@/lib/client/requestId";
import { notifyAccountState } from "@/lib/client/accountEvents";

export function imageRequestError(code?: string): string {
  switch (code) {
    case "AUTH_REQUIRED": return "Sign in to generate your image.";
    case "INSUFFICIENT_CREDITS": return "You need more credits for this image.";
    case "GENERATION_ALREADY_IN_PROGRESS": return "A creation is already running. Check your history before starting another.";
    case "IMAGE_NOT_ALLOWED": return "This photo did not pass the safety check. Choose another authorized photo.";
    case "IMAGE_MODERATION_UNAVAILABLE": return "The photo check is temporarily unavailable. Try again later.";
    case "FILE_TOO_LARGE": return "Choose a photo up to 4 MiB.";
    case "BAD_FILE_TYPE": return "Choose a JPG, PNG, or WebP photo.";
    case "BAD_IMAGE_PROMPT": return "Enter a prompt within the character limit.";
    case "SITE_NOT_CONFIGURED":
    case "IMAGE_GENERATION_NOT_CONFIGURED":
    case "GENERATION_NOT_AVAILABLE": return "Image generation is temporarily unavailable.";
    case "NO_CONSENT": return "Confirm all four declarations before generating.";
    case "PROVIDER_CREATE_FAILED": return "The image provider could not start processing. Reserved credits were returned.";
    case "GENERATION_STATE_UNCERTAIN":
    case "PROVIDER_CREATE_OUTCOME_UNKNOWN": return "The request may have started. Check your history for its status before creating another image.";
    default: return "We couldn’t start the image. Check your connection and try again.";
  }
}

export function useImageGeneration(templateId: string, credits: number, enabled: boolean, endpoint = "/api/generate") {
  const jobKey = `faceontrend:${templateId}:job`;
  const requestKey = `faceontrend:${templateId}:request`;
  const [auth, setAuth] = useState<"loading" | "in" | "out" | "error">("loading");
  const [balance, setBalance] = useState<number | null>(null);
  const [jobId, setJobId] = useState<string | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [uncertain, setUncertain] = useState(false);
  const [error, setError] = useState("");
  const submittingRef = useRef(false);
  const pending = submitting || Boolean(jobId);
  const insufficient = balance !== null && balance < credits;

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
        if (latest.status === "fulfilled" && latest.value?.templateId === templateId) {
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
  }, [jobKey, requestKey, templateId]);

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
          setError(response.status === 401 ? imageRequestError("AUTH_REQUIRED") : "This image could not be found in your history.");
          finish();
          return;
        }
        if (!response.ok) throw Error();
        const job = await response.json();
        if (controller.signal.aborted) return;
        if (job.templateId !== templateId) { finish(); return; }
        failures = 0;
        if (typeof job.balance === "number") setBalance(job.balance);
        if (job.errorCode === "PROVIDER_CREATE_OUTCOME_UNKNOWN") {
          setError(imageRequestError(job.errorCode));
          setUncertain(true);
          return;
        }
        if (job.status === "succeeded" && job.result?.imageUrl) {
          setImageUrl(job.result.imageUrl);
          setError("");
          finish();
          return;
        }
        if (job.status === "failed") {
          setError(job.refunded
            ? "The image could not be generated. Your credits were returned."
            : "The image could not be generated. Try another authorized photo.");
          finish();
          return;
        }
        setError(job.errorCode === "RESULT_DELIVERY_PENDING" ? "Your image is ready at the provider. We’re saving it to your account." : "");
      } catch {
        if (!controller.signal.aborted && ++failures >= 3) setError("The status check is temporarily unavailable. We’ll keep checking.");
      }
      if (!controller.signal.aborted) timer = setTimeout(poll, 3500);
    }
    void poll();
    return () => { controller.abort(); clearTimeout(timer); };
  }, [jobId, jobKey, requestKey, templateId]);

  async function submit(form: FormData) {
    if (!enabled || auth !== "in" || pending || submittingRef.current || (insufficient && !uncertain)) return;
    submittingRef.current = true;
    setSubmitting(true);
    setError("");
    setImageUrl(null);
    try {
      const key = sessionStorage.getItem(requestKey) ?? createClientRequestId();
      sessionStorage.setItem(requestKey, key);
      form.set("templateId", templateId);
      form.set("consent", "true");
      const response = await fetch(endpoint, { method: "POST", body: form, headers: { "Idempotency-Key": key } });
      const job = await response.json();
      if (!response.ok) {
        if (job.error === "AUTH_REQUIRED") setAuth("out");
        const unknown = job.error === "GENERATION_STATE_UNCERTAIN" || job.error === "INTERNAL_ERROR";
        setUncertain(unknown);
        if (!unknown) sessionStorage.removeItem(requestKey);
        setError(imageRequestError(unknown ? "GENERATION_STATE_UNCERTAIN" : job.error));
        return;
      }
      if (typeof job.jobId !== "string") throw Error();
      if (typeof job.balance === "number") setBalance(job.balance);
      sessionStorage.setItem(jobKey, job.jobId);
      setJobId(job.jobId);
      notifyAccountState({ type: "CREDITS_CHANGED" });
    } catch {
      setUncertain(true);
      setError(imageRequestError("GENERATION_STATE_UNCERTAIN"));
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  }

  function resetInputResult() {
    setImageUrl(null);
    setError("");
    sessionStorage.removeItem(requestKey);
  }

  return { auth, balance, imageUrl, pending, uncertain, insufficient, error, setError, resetInputResult, submit };
}
