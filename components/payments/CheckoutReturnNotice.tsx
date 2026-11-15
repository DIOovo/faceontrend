"use client";
import { trackEventOnce } from "@/lib/analytics/templateEvents";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { Lang } from "@/lib/i18n/dictionaries";
import { getDict } from "@/lib/i18n/dictionaries";
import { notifyAccountState } from "@/lib/client/accountEvents";

type Phase = "idle" | "confirming" | "paid" | "pending" | "failed";

const POLL_INTERVAL_MS = 2000;
const MAX_ATTEMPTS = 30; // ~60s

/**
 * 支付返回提示:回跳地址不是支付成功证明。
 * 以服务端订单状态为准轮询,确认 paid 后通知余额刷新;超时则提示稍后自动到账。
 */
export function CheckoutReturnNotice({ lang }: { lang: Lang }) {
  const t = getDict(lang);
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  // 只取一次初始参数:清理 URL 后不影响本次提示
  const [initial] = useState(() => ({
    checkout: params.get("checkout"),
    order: params.get("order"),
  }));
  const [revision, setRevision] = useState(0);
  const [phase, setPhase] = useState<Phase>(() =>
    initial.checkout === "success" && initial.order ? "confirming" : "idle"
  );

  useEffect(() => {
    const orderId = initial.order;
    if (initial.checkout !== "success" || !orderId) return;
    let alive = true;
    let timer: ReturnType<typeof setTimeout> | null = null;
    let attempts = 0;

    const poll = async () => {
      if (!alive) return;
      attempts += 1;
      try {
        const res = await fetch(
          `/api/payments/order-status?order=${encodeURIComponent(orderId)}`,
          { cache: "no-store" }
        );
        if (!alive) return;
        if (res.ok) {
          const data = (await res.json().catch(() => ({}))) as { status?: string };
          if (!alive) return;
          if (["failed", "cancelled", "canceled", "refunded", "expired"].includes(data.status ?? "")) { setPhase("failed"); return; }
          if (data.status === "paid") {
            trackEventOnce("purchase_completed", orderId, { purchase_mode: "credits" });
            setPhase("paid");
            notifyAccountState({ type: "CREDITS_CHANGED", source: "checkout-return" });
            return;
          }
        }
      } catch {
        // 网络抖动:继续重试
      }
      if (attempts >= MAX_ATTEMPTS) {
        setPhase("pending");
        return;
      }
      timer = setTimeout(poll, POLL_INTERVAL_MS);
    };

    void poll();
    return () => {
      alive = false;
      if (timer) clearTimeout(timer);
    };
  }, [initial, revision]);

  // 终态后清理 URL 参数,避免刷新重复提示
  useEffect(() => {
    if (phase === "paid") router.replace(pathname);
  }, [phase, router, pathname]);

  if (phase === "idle") return null;

  const message =
    phase === "failed"
      ? "This payment was not confirmed as paid, or was refunded. Check your orders or contact support with your receipt before purchasing again."
      : phase === "paid"
      ? t.checkoutReturnSuccess
      : phase === "pending"
        ? t.checkoutReturnPending
        : t.checkoutReturnProcessing;
  const tone =
    phase === "failed"
      ? "This payment was not confirmed as paid, or was refunded. Check your orders or contact support with your receipt before purchasing again."
      : phase === "paid"
      ? "border-lime-400/40 bg-lime-400/5 text-lime-400"
      : "border-zinc-700 bg-zinc-900/60 text-zinc-300";

  return (
    <div
      role="status"
      aria-live="polite"
      className={`mb-6 rounded-2xl border px-4 py-3 text-sm ${tone}`}
    >
      {message}
      {phase === "pending" && <button type="button" className="ml-3 underline" onClick={() => { setPhase("confirming"); setRevision(value => value + 1); }}>Check payment again</button>}
    </div>
  );
}
