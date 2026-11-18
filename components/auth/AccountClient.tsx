"use client";
import { PassWallet } from "@/components/one-time/PassWallet";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { Lang } from "@/lib/i18n/dictionaries";
import { getDict } from "@/lib/i18n/dictionaries";
import { notifyAccountState } from "@/lib/client/accountEvents";

interface SummaryUser {
  id: string;
  email: string | null;
  displayName: string | null;
  avatarUrl: string | null;
  lastLoginAt: string | null;
  provider: string | null;
}
interface OrderRow {
  id: string;
  planId: string;
  amountCents: number;
  credits: number;
  status: string;
  createdAt: string;
}
interface Summary {
  user: SummaryUser;
  credits: number;
  orders: OrderRow[];
}

export function AccountClient({ lang, passPriceLabel = "" }: { lang: Lang; passPriceLabel?: string }) {
  const t = getDict(lang);
  const params = useSearchParams();

  const [reloadToken, setReloadToken] = useState(0);
  const [phase, setPhase] = useState<"loading" | "anon" | "auth">("loading");
  const [summary, setSummary] = useState<Summary | null>(null);
  const [authUnavailable, setAuthUnavailable] = useState(false);

  // --- 登录表单状态 ---
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [linkSent, setLinkSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const paramError = params.get("error");
  const notice = paramError
    ? paramError === "AUTH_UNAVAILABLE"
      ? t.acctErrorAuthUnavailable
      : paramError === "AUTH_LINK_INVALID"
        ? t.acctErrorLinkInvalid
        : paramError === "RATE_LIMIT"
          ? t.acctErrorRateLimit
          : paramError === "INVALID_EMAIL"
            ? t.acctErrorInvalidEmail
            : t.acctErrorParam
    : null;

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const res = await fetch("/api/account/summary");
        if (!alive) return;
        if (res.status === 401) {
          const me = await fetch("/api/auth/me").then((r) => r.json());
          if (!alive) return;
          setAuthUnavailable(me?.authConfigured === false);
          setSummary(null);
          setPhase("anon");
          return;
        }
        if (!res.ok) {
          setFormError(t.acctErrorGeneric);
          setPhase("anon");
          return;
        }
        setSummary(await res.json());
        setPhase("auth");
      } catch {
        if (alive) {
          setFormError(t.acctErrorGeneric);
          setPhase("anon");
        }
      }
    })();
    return () => {
      alive = false;
    };
  }, [reloadToken, t]);

  async function sendMagicLink() {
    if (busy) return;
    setBusy(true);
    setFormError(null);
    try {
      const res = await fetch("/api/auth/otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setLinkSent(true);
      } else if (data.error === "RATE_LIMIT") {
        setFormError(t.acctErrorRateLimit);
      } else if (data.error === "INVALID_EMAIL") {
        setFormError(t.acctErrorInvalidEmail);
      } else {
        setFormError(
          data.error === "AUTH_UNAVAILABLE" ? t.acctErrorAuthUnavailable : t.acctErrorOtpSend
        );
      }
    } catch {
      setFormError(t.acctErrorOtpSend);
    } finally {
      setBusy(false);
    }
  }

  async function verifyOtp() {
    if (busy || !/^\d{6}$/.test(otp)) return;
    setBusy(true);
    setFormError(null);
    try {
      const res = await fetch("/api/auth/otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp }),
      });
      if (res.ok) {
        setReloadToken((value) => value + 1);
        setLinkSent(false);
        setOtp("");
      } else setFormError(t.acctErrorOtpSend);
    } catch { setFormError(t.acctErrorOtpSend); }
    finally { setBusy(false); }
  }

  async function logout() {
    if (busy) return;
    setBusy(true);
    setFormError(null);
    try {
      const res = await fetch("/api/auth/logout", { method: "POST" });
      if (!res.ok) {
        setFormError(t.acctLogoutFailed);
        return;
      }
      notifyAccountState({ type: "SIGNED_OUT", source: "account-client" });
      setSummary(null);
      setReloadToken((x) => x + 1);
    } catch {
      setFormError(t.acctLogoutFailed);
    } finally {
      setBusy(false);
    }
  }

  if (phase === "loading") {
    return <p className="text-sm text-zinc-400">{t.acctLoading}</p>;
  }

  if (phase === "anon") {
    return (
      <div className="mx-auto max-w-md">
        <h1 className="text-2xl font-black tracking-tight">{t.acctTitle}</h1>
        <p className="mt-2 text-sm text-zinc-400">{t.acctSubtitle}</p>
        {notice && <p className="mt-3 text-xs text-red-400">{notice}</p>}
        {formError && <p className="mt-3 text-xs text-red-400">{formError}</p>}
        {authUnavailable ? (
          <p className="mt-6 rounded-xl border border-zinc-800 bg-zinc-900 p-4 text-sm text-zinc-400">
            {t.acctErrorAuthUnavailable}
          </p>
        ) : (
          <div className="mt-6 space-y-4">
            <a
              href={`/api/auth/google${window.location.search}`}
              className="flex w-full items-center justify-center gap-3 rounded-xl bg-white px-5 py-3 text-sm font-bold text-zinc-900 transition hover:bg-zinc-200"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.5 12.3c0-.9-.1-1.5-.3-2.2H12v4.1h6.5c-.1 1.1-.8 2.7-2.4 3.8l3.7 2.9c2.3-2.1 3.7-5.2 3.7-8.6z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.2 0 5.9-1.1 7.9-2.9l-3.7-2.9c-1 .7-2.4 1.2-4.2 1.2-3.2 0-5.9-2.1-6.8-5.1L1.3 17.2C3.3 21.2 7.3 24 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.2 14.3c-.2-.7-.4-1.5-.4-2.3s.2-1.6.4-2.3L1.3 6.8C.5 8.4 0 10.1 0 12s.5 3.6 1.3 5.2l3.9-2.9z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.7c1.8 0 3 .8 3.7 1.4l3.3-3.2C17.9 1.1 15.2 0 12 0 7.3 0 3.3 2.8 1.3 6.8l3.9 2.9c.9-3 3.6-5 6.8-5z"
                />
              </svg>
              {t.acctGoogle}
            </a>
            <p className="text-center text-xs text-zinc-500">{t.acctOrEmail}</p>
            {!linkSent ? (
              <div className="space-y-3">
                <label className="block text-xs font-semibold text-zinc-300" htmlFor="acct-email">
                  {t.acctEmailLabel}
                </label>
                <input
                  id="acct-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-3 text-sm text-zinc-100 outline-none focus:border-lime-400"
                  placeholder="Enter your email"
                />
                <button
                  type="button"
                  onClick={sendMagicLink}
                  disabled={busy || !email}
                  className="w-full rounded-xl bg-lime-400 px-5 py-3 text-sm font-bold text-zinc-950 transition hover:bg-lime-300 disabled:opacity-60"
                >
                  {busy ? t.acctOtpSending : t.acctOtpSend}
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-xs text-zinc-400">
                  {t.acctOtpSent}{" "}
                  <span className="font-semibold text-zinc-200">{email}</span>
                </p>
                <input
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  value={otp}
                  onChange={(event) => setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))}
                  className="w-full rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-3 text-center text-lg tracking-[0.35em] text-zinc-100 outline-none focus:border-lime-400"
                  placeholder="000000"
                  aria-label="Email verification code"
                />
                <button type="button" onClick={verifyOtp} disabled={busy || otp.length !== 6} className="w-full rounded-xl bg-lime-400 px-5 py-3 text-sm font-bold text-zinc-950 transition hover:bg-lime-300 disabled:opacity-60">
                  {busy ? "Verifying…" : "Verify code"}
                </button>
                <div className="flex justify-between text-xs text-zinc-500">
                  <button
                    type="button"
                    className="hover:text-lime-400"
                    onClick={sendMagicLink}
                    disabled={busy}
                  >
                    {t.acctOtpResend}
                  </button>
                  <button
                    type="button"
                    className="hover:text-lime-400"
                    onClick={() => {
                      setLinkSent(false);
                      setEmail("");
                      setOtp("");
                    }}
                  >
                    {t.acctUseDifferentEmail}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  const s = summary;
  if (!s) {
    return <p className="text-sm text-zinc-400">{t.acctLoading}</p>;
  }
  const loginMethodText = s.user.provider === "google" ? t.acctMethodGoogle : t.acctMethodEmail;

  return (
    <div className="mx-auto max-w-2xl">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-4">
          {s.user.avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={s.user.avatarUrl} alt="" className="h-12 w-12 rounded-full object-cover" />
          ) : (
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-lime-400 text-lg font-black text-zinc-950">
              {(s.user.displayName || s.user.email || "?").slice(0, 1).toUpperCase()}
            </span>
          )}
          <div>
            <h1 className="text-xl font-black tracking-tight">
              {s.user.displayName || t.acctTitle}
            </h1>
            {s.user.email && <p className="text-sm text-zinc-400">{s.user.email}</p>}
          </div>
        </div>
        <button
          type="button"
          onClick={logout}
          disabled={busy}
          className="rounded-full border border-zinc-700 px-4 py-2 text-xs text-zinc-300 hover:border-lime-400 hover:text-lime-400 disabled:opacity-60"
        >
          {busy ? t.acctLoggingOut : t.acctLogout}
        </button>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
            {t.acctCredits}
          </p>
          <p className="mt-2 text-3xl font-black text-lime-400">{s.credits}</p>
          <Link
            href="/pricing"
            className="mt-3 inline-block rounded-full bg-lime-400 px-4 py-2 text-xs font-bold text-zinc-950 hover:bg-lime-300"
          >
            {t.acctBuyMore}
          </Link>
          <Link
            href="/history"
            className="ml-2 mt-3 inline-block rounded-full border border-zinc-700 px-4 py-2 text-xs font-bold text-zinc-200 hover:border-lime-400 hover:text-lime-400"
          >
            {t.acctMyVideos}
          </Link>
        </div>
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
            {t.acctSignedIn}
          </p>
          <dl className="mt-2 space-y-1 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-zinc-500">{t.acctLoginMethod}</dt>
              <dd className="text-zinc-200">{loginMethodText}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-zinc-500">{t.acctLastLogin}</dt>
              <dd className="text-zinc-200">
                {s.user.lastLoginAt ? new Date(s.user.lastLoginAt).toLocaleString() : "—"}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      <PassWallet priceLabel={passPriceLabel}/>
      <div className="mt-8">
        <h2 className="text-lg font-black tracking-tight">{t.acctOrders}</h2>
        {s.orders.length === 0 ? (
          <p className="mt-3 text-sm text-zinc-500">{t.acctOrdersEmpty}</p>
        ) : (
          <div className="mt-3 overflow-x-auto rounded-2xl border border-zinc-800">
            <table className="w-full text-left text-sm">
              <thead className="bg-zinc-900 text-xs uppercase tracking-wide text-zinc-500">
                <tr>
                  <th className="px-4 py-3 font-semibold">{t.acctColDate}</th>
                  <th className="px-4 py-3 font-semibold">{t.acctColPlan}</th>
                  <th className="px-4 py-3 font-semibold">{t.acctColAmount}</th>
                  <th className="px-4 py-3 font-semibold">{t.acctColCredits}</th>
                  <th className="px-4 py-3 font-semibold">{t.acctColStatus}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800">
                {s.orders.map((o) => (
                  <tr key={o.id} className="bg-zinc-950">
                    <td className="px-4 py-3 text-zinc-400">
                      {new Date(o.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 capitalize text-zinc-200">{o.planId}</td>
                    <td className="px-4 py-3 text-zinc-200">
                      ${(o.amountCents / 100).toFixed(2)}
                    </td>
                    <td className="px-4 py-3 text-lime-400">{o.credits}</td>
                    <td className="px-4 py-3">
                      <span
                        className={
                          o.status === "paid"
                            ? "text-lime-400"
                            : o.status === "failed"
                              ? "text-red-400"
                              : "text-zinc-400"
                        }
                      >
                        {o.status === "paid"
                          ? t.acctStatusPaid
                          : o.status === "failed"
                            ? t.acctStatusFailed
                            : t.acctStatusPending}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      {formError && <p className="mt-4 text-xs text-red-400">{formError}</p>}
    </div>
  );
}
