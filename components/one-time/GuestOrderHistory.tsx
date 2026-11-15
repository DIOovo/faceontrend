"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

interface GuestOrder {
  orderId: string;
  createdAt: string;
  paymentStatus: string;
  workflowStatus: string;
  jobStatus: string | null;
  ready: boolean;
}

function label(order: GuestOrder) {
  if (["failed", "cancelled", "canceled", "refunded", "expired"].includes(order.paymentStatus)) return `Payment ${order.paymentStatus}`;
  if (order.ready) return "Ready";
  if (order.workflowStatus === "generation_failed") return "Generation failed — retry available";
  if (order.workflowStatus === "action_required") return "Support review required";
  if (order.workflowStatus === "expired") return "Expired";
  if (order.paymentStatus !== "paid") return "Waiting for payment confirmation";
  if (order.jobStatus === "queued") return "Queued — no need to submit again";
  if (order.jobStatus === "processing") return "Generating";
  return "Ready to start";
}

export function GuestOrderHistory() {
  const [orders, setOrders] = useState<GuestOrder[] | null>(null);

  const [error, setError] = useState(false);
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    let active = true;
    let timer: ReturnType<typeof setTimeout>;
    const refresh = () => fetch("/api/one-time/orders", { cache: "no-store", signal: AbortSignal.timeout(15000) })
      .then((response) => { if (!response.ok) throw new Error("Order status unavailable"); return response.json(); })
      .then((body: { orders?: GuestOrder[] }) => { if (active) { setOrders(body.orders ?? []); setError(false); } })
      .catch(() => { if (active) setError(true); })
      .finally(() => { if (active) timer = setTimeout(refresh, 10000); });
    void refresh();
    return () => { active = false; clearTimeout(timer); };
  }, [revision]);

  if (error) return <div role="alert" className="mt-8 space-y-3 text-sm text-amber-200"><p>We couldn’t refresh your orders. Your orders have not been removed. Retrying automatically.</p><button type="button" className="underline" onClick={() => setRevision(value => value + 1)}>Check orders again</button></div>;
  if (orders === null) return <p className="mt-8 text-sm text-zinc-400">Loading guest orders…</p>;
  if (orders.length === 0) return <div className="mt-8 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-8 text-center"><p className="text-sm text-zinc-400">No orders are available in this browser session.</p><Link href="/" className="mt-4 inline-block text-sm font-semibold text-lime-400">Create a video</Link></div>;

  return <div className="mt-8 grid gap-4">{orders.map((order) => <article key={order.orderId} className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5"><div className="flex flex-wrap items-center justify-between gap-3"><div><p className={`text-sm font-bold ${order.ready ? "text-lime-400" : "text-zinc-200"}`}>{label(order)}</p><time className="mt-1 block text-xs text-zinc-500" dateTime={order.createdAt}>{new Date(order.createdAt).toLocaleString()}</time></div><Link href={`/one-time/claim?order=${encodeURIComponent(order.orderId)}`} className="rounded-xl border border-zinc-700 px-4 py-2 text-sm font-semibold text-zinc-200 hover:border-lime-400 hover:text-lime-400">Open order</Link></div></article>)}</div>;
}
