"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Coins } from "lucide-react";
import type { Lang } from "@/lib/i18n/dictionaries";
import { getDict } from "@/lib/i18n/dictionaries";
import { ACCOUNT_STATE_EVENT, type AccountStateChange } from "@/lib/client/accountEvents";
import {
  CreditsBadgeController,
  type CreditsBadgeState,
  formatCredits,
} from "@/lib/client/creditsBadgeController";

export function CreditsBadge({ lang }: { lang: Lang }) {
  const t = getDict(lang);
  const pathname = usePathname();
  const [state, setState] = useState<CreditsBadgeState>("hidden");

  useEffect(() => {
    const controller = new CreditsBadgeController(fetch, setState);
    const onAccountState = (event: Event) => {
      const change = (event as CustomEvent<AccountStateChange>).detail;
      if (change?.type === "SIGNED_OUT") {
        controller.signedOut();
      } else if (change?.type === "SIGNED_IN" || change?.type === "CREDITS_CHANGED") {
        void controller.refresh();
      }
    };
    window.addEventListener(ACCOUNT_STATE_EVENT, onAccountState);
    void controller.refresh();
    return () => {
      window.removeEventListener(ACCOUNT_STATE_EVENT, onAccountState);
      controller.dispose();
    };
  }, [pathname]);

  if (state === "hidden") return null;

  const isNumber = typeof state === "number";
  const display = isNumber
    ? formatCredits(state, lang)
    : "—";

  return (
    <Link
      href="/pricing"
      title={t.tooltipCreditsAvailable}
      className="flex items-center gap-1 rounded-full border border-yellow-500/30 bg-yellow-500/10 px-2 py-1 text-yellow-400 transition hover:border-yellow-400 hover:bg-yellow-500/20"
    >
      <Coins className="h-4 w-4" aria-label={t.tooltipCreditsAvailable} />
      <span
        className="min-w-[2ch] text-sm font-semibold tabular-nums"
      >
        {display}
      </span>
    </Link>
  );
}
