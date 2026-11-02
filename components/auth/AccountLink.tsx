"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Lang } from "@/lib/i18n/dictionaries";
import { getDict } from "@/lib/i18n/dictionaries";
import {
  ACCOUNT_STATE_EVENT,
  notifyAccountState,
  type AccountStateChange,
} from "@/lib/client/accountEvents";

interface MeState {
  loggedIn: boolean;
  user?: {
    id: string;
    displayName?: string | null;
    avatarUrl?: string | null;
  };
}

/**
 * Header 登录态入口(纯客户端):SEO 页面保持静态预渲染,
 * 登录状态挂载后经 /api/auth/me 获取,不参与服务端渲染。
 */
export function AccountLink({ lang }: { lang: Lang }) {
  const t = getDict(lang);
  const [state, setState] = useState<MeState | null>(null);
  const pathname = usePathname();
  const userIdRef = useRef<string | null | undefined>(undefined);

  useEffect(() => {
    let alive = true;
    let requestSequence = 0;
    let abortController: AbortController | null = null;

    async function refresh() {
      const sequence = ++requestSequence;
      abortController?.abort();
      abortController = new AbortController();
      try {
        const response = await fetch("/api/auth/me", {
          cache: "no-store",
          signal: abortController.signal,
        });
        const data = (await response.json()) as MeState;
        if (!alive || sequence !== requestSequence || abortController.signal.aborted) return;
        const nextUserId = data.loggedIn ? data.user?.id ?? null : null;
        const previousUserId = userIdRef.current;
        userIdRef.current = nextUserId;
        setState(data);
        if (previousUserId !== nextUserId) {
          notifyAccountState({
            type: nextUserId ? "SIGNED_IN" : "SIGNED_OUT",
            source: "account-link",
          });
        }
      } catch {
        if (!alive || sequence !== requestSequence || abortController.signal.aborted) return;
        userIdRef.current = null;
        setState({ loggedIn: false });
        notifyAccountState({ type: "SIGNED_OUT", source: "account-link" });
      }
    }

    const onAccountState = (event: Event) => {
      const change = (event as CustomEvent<AccountStateChange>).detail;
      if (!change || change.source === "account-link" || change.type === "CREDITS_CHANGED") return;
      if (change.type === "SIGNED_OUT") {
        requestSequence += 1;
        abortController?.abort();
        userIdRef.current = null;
        setState({ loggedIn: false });
      } else {
        void refresh();
      }
    };
    const onFocus = () => void refresh();
    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") void refresh();
    };

    window.addEventListener(ACCOUNT_STATE_EVENT, onAccountState);
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisibilityChange);
    void refresh();
    return () => {
      alive = false;
      requestSequence += 1;
      abortController?.abort();
      window.removeEventListener(ACCOUNT_STATE_EVENT, onAccountState);
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [pathname]);

  if (!state) return null;
  if (state.loggedIn) {
    return (
      <>
        <Link href="/history" className="hidden text-zinc-300 hover:text-lime-400 sm:inline">
          {t.navVideos}
        </Link>
        <Link
          href="/account"
          className="flex items-center gap-2 rounded-full border border-zinc-700 px-3 py-1 text-zinc-300 hover:border-lime-400 hover:text-lime-400"
        >
          {state.user?.avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={state.user.avatarUrl} alt="" className="h-5 w-5 rounded-full object-cover" />
          ) : null}
          {t.navAccount}
        </Link>
      </>
    );
  }
  const next = pathname && pathname !== "/account" ? `?next=${encodeURIComponent(pathname)}` : "";
  return (
    <Link
      href={`/account${next}`}
      className="rounded-full border border-zinc-700 px-3 py-1 text-zinc-300 hover:border-lime-400 hover:text-lime-400"
    >
      {t.navLogin}
    </Link>
  );
}
