"use client";
import Script from "next/script";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { ACCOUNT_STATE_EVENT } from "@/lib/client/accountEvents";
import { setPvuvExcluded, trackTemplateEvent } from "@/lib/analytics/templateEvents";

export function PvuvIdentity({ release }: { release?: string }) {
  const path = usePathname();
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!ready) return;
    let active = true, sequence = 0;
    async function refresh() {
      const current = ++sequence;
      try {
        const response = await fetch("/api/analytics/identity", { method: "POST", cache: "no-store" });
        if (!response.ok) return;
        const body = await response.json();
        if (!active || current !== sequence) return;
        setPvuvExcluded(body.excluded === true);
        if (body.userId && !body.excluded) (window as unknown as { pvuv?: (...args: unknown[]) => void }).pvuv?.("identify", body.userId);
      } catch { /* Analytics must not affect checkout or authentication. */ }
    }
    void refresh();
    window.addEventListener(ACCOUNT_STATE_EVENT, refresh);
    return () => { active = false; sequence++; window.removeEventListener(ACCOUNT_STATE_EVENT, refresh); };
  }, [ready, path]);
  useEffect(() => {
    if (path === "/pricing") trackTemplateEvent("pricing_view", { location: path });
    if (path === "/refund") trackTemplateEvent("refund_view", { location: path });
  }, [path]);
  return <Script src="https://www.pvuv.ai/f.js" data-site="aeRZ76C4" data-api="https://in.pvuv.ai" data-release={release} data-exclude="/admin/*,/preview/*" strategy="afterInteractive" onReady={() => setReady(true)} />;
}
