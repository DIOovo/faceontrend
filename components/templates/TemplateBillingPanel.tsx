"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { calculateCreditsRequired } from "@/lib/config/creditPolicy";

type BalanceState = number | "signed-out" | "unavailable" | "loading";

export function TemplateBillingPanel({
  durationOptions,
}: {
  durationOptions: readonly number[];
}) {
  const [duration, setDuration] = useState(durationOptions[0]);
  const [balance, setBalance] = useState<BalanceState>("loading");
  const creditsRequired = calculateCreditsRequired(duration);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/account/credits", { cache: "no-store", signal: controller.signal })
      .then(async (response) => {
        if (response.status === 401) return "signed-out" as const;
        if (!response.ok) return "unavailable" as const;
        const data = await response.json();
        return typeof data.credits === "number" ? data.credits : ("unavailable" as const);
      })
      .then(setBalance)
      .catch((error: unknown) => {
        if ((error as { name?: string }).name !== "AbortError") setBalance("unavailable");
      });
    return () => controller.abort();
  }, []);

  const insufficient = typeof balance === "number" && balance < creditsRequired;

  return (
    <section className="template-billing" aria-label="Generation credit estimate">
      <div className="template-billing__row">
        <span>Output duration</span>
        {durationOptions.length > 1 ? (
          <select
            aria-label="Output duration"
            value={duration}
            onChange={(event) => setDuration(Number(event.target.value))}
          >
            {durationOptions.map((seconds) => (
              <option key={seconds} value={seconds}>{seconds}s</option>
            ))}
          </select>
        ) : (
          <strong>{duration}s</strong>
        )}
      </div>
      <p className="template-billing__cost">{duration}s · {creditsRequired} Credits</p>
      <div className="template-billing__row">
        <span>Current balance</span>
        {typeof balance === "number" ? (
          <strong>{balance} Credits</strong>
        ) : balance === "signed-out" ? (
          <Link href="/account">Sign in to view</Link>
        ) : balance === "loading" ? (
          <span>Loading</span>
        ) : (
          <span>Unavailable</span>
        )}
      </div>
      {insufficient ? (
        <Link className="template-billing__buy" href="/pricing">Buy credits</Link>
      ) : null}
    </section>
  );
}
