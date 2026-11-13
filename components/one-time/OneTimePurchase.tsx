"use client";
import { useRef, useState } from "react";
import { trackTemplateEvent } from "@/lib/analytics/templateEvents";

export function OneTimePurchase({ priceLabel }: { priceLabel: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const submitting = useRef(false);
  async function buy() {
    if (submitting.current) return;
    submitting.current = true; setBusy(true); setError("");
    trackTemplateEvent("purchase_click", { product: "generate-once", purchase_mode: "one_time", source: "pricing" });
    try {
      const response = await fetch("/api/one-time/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ universal: true }) });
      const body = await response.json().catch(() => ({}));
      if (response.ok && typeof body.url === "string") {
        trackTemplateEvent("checkout_created", { product: "generate-once", purchase_mode: "one_time", source: "pricing" });
        window.location.assign(body.url); return;
      }
      setError(body.error === "RATE_LIMITED" ? "Too many checkout attempts. Please try again later." : "Checkout is temporarily unavailable. Please try again.");
    } catch { setError("We could not open checkout. Please check your connection and try again."); }
    submitting.current = false; setBusy(false);
  }
  return <div className="w-full space-y-3"><button type="button" onClick={() => void buy()} disabled={busy} className="w-full rounded-xl bg-lime-400 px-5 py-3 text-sm font-bold text-zinc-950 hover:bg-lime-300 disabled:opacity-50">{busy ? "Opening checkout…" : `Buy One-Time Pass${priceLabel ? ` · ${priceLabel}` : ""}`}</button>{error && <p role="alert" className="text-sm text-amber-300">{error}</p>}</div>;
}
