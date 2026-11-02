"use client";

import { getDict } from "@/lib/i18n/dictionaries";

export default function AccountError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = getDict("en");
  return (
    <div className="mx-auto max-w-md text-center">
      <h1 className="text-2xl font-black tracking-tight">{t.acctTitle}</h1>
      <p className="mt-3 text-sm text-zinc-400">{t.acctErrorGeneric}</p>
      <button
        type="button"
        onClick={reset}
        className="mt-6 rounded-xl bg-lime-400 px-5 py-3 text-sm font-bold text-zinc-950 transition hover:bg-lime-300"
      >
        {t.acctRetry}
      </button>
    </div>
  );
}
