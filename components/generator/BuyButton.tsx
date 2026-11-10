"use client";
import { trackTemplateEvent } from "@/lib/analytics/templateEvents";

import { useState } from "react";
import Link from "next/link";
import type { Lang } from "@/lib/i18n/dictionaries";
import { getDict } from "@/lib/i18n/dictionaries";

interface Props {
  productKey: string;
  label: string;
  purchasesEnabled: boolean;
  lang: Lang;
}

export function BuyButton({ productKey, label, purchasesEnabled, lang }: Props) {
  const t = getDict(lang);
  const [state, setState] = useState<"idle" | "loading" | "error" | "login">("idle");
  const [message, setMessage] = useState("");

  async function buy() {
    if (!purchasesEnabled) return;
    if (state === "loading") return;
    trackTemplateEvent("purchase_click", { product: productKey, purchase_mode: "credits", location: "/pricing" });
    setState("loading");
    setMessage("");
    try {
      // 浏览器只提交 productKey;金额/积分/Product ID 由服务端目录决定
      const res = await fetch("/api/payments/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productKey }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && typeof data.url === "string") {
        trackTemplateEvent("checkout_created", { product: productKey, purchase_mode: "credits", location: "/pricing" });
        window.location.href = data.url;
        return;
      }
      if (data.error === "LOGIN_REQUIRED") {
        setState("login");
        setMessage(t.buyLoginRequired);
        return;
      }
      setState("error");
      if (data.error === "CHECKOUT_NOT_ALLOWED") {
        setMessage(t.buyNotAllowed);
      } else if (data.error === "PURCHASES_NOT_AVAILABLE") {
        setMessage(t.buyNotAvailable);
      } else {
        setMessage(t.buyErrorGeneric);
      }
    } catch {
      setState("error");
      setMessage(t.buyErrorGeneric);
    }
  }

  if (!purchasesEnabled) {
    return (
      <div>
        <button
          type="button"
          disabled
          className="w-full cursor-not-allowed rounded-xl bg-zinc-700 px-5 py-3 text-sm font-bold text-zinc-500"
        >
          {t.buyComingSoon}
        </button>
        <p className="mt-2 text-xs leading-relaxed text-zinc-400">{t.buyComingSoonNote}</p>
      </div>
    );
  }

  return (
    <div>
      <button
        type="button"
        onClick={buy}
        disabled={state === "loading"}
        className="w-full rounded-xl bg-lime-400 px-5 py-3 text-sm font-bold text-zinc-950 transition hover:bg-lime-300 disabled:opacity-60"
      >
        {state === "loading" ? t.buyLoading : label}
      </button>
      {message && (
        <p
          className={`mt-2 text-xs leading-relaxed ${
            state === "error" ? "text-red-400" : "text-lime-400"
          }`}
        >
          {message}{" "}
          {state === "login" && (
            <Link href="/account" className="font-semibold text-lime-400 underline">
              {t.buyLoginCta}
            </Link>
          )}
        </p>
      )}
    </div>
  );
}
