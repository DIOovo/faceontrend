"use client";
import Link from "next/link";
import { useOneTimePasses } from "@/lib/client/useOneTimePasses";
import { OneTimePurchase } from "./OneTimePurchase";
export function PassWallet({priceLabel}:{priceLabel:string}){
 const wallet=useOneTimePasses();
 return <section id="one-time-passes" className="mt-8 scroll-mt-8 rounded-2xl border border-zinc-700 p-5">
  <h2 className="text-lg font-bold">One-Time Passes</h2>
  <p className="mt-2 text-3xl font-bold tabular-nums">{wallet.error||wallet.loading?'—':wallet.availableCount}<span className="ml-2 text-sm font-normal">available</span></p>
  <p className="mt-2 text-sm text-zinc-400">Buy as many passes as you need. Each pass covers one video at 720P and the template’s shortest duration.</p>
  <div className="mt-4 flex flex-wrap items-center gap-3"><div className="max-w-xs"><OneTimePurchase priceLabel={priceLabel}/></div><Link href="/templates" className="text-sm underline">Choose a template</Link></div>
  {wallet.error?<p role="alert" className="mt-4 text-sm">We couldn’t load your passes. Please refresh to try again.</p>:wallet.loading?<p className="mt-4 text-sm">Loading passes…</p>:wallet.orders.length===0?<p className="mt-4 text-sm text-zinc-400">No passes yet. Your purchases and usage will appear here.</p>:<ul className="mt-5 divide-y divide-zinc-700">{wallet.orders.map(order=><li key={order.orderId} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"><div><time dateTime={order.createdAt}>{new Date(order.createdAt).toLocaleString()}</time><p className="text-xs text-zinc-400">{order.available?'Available':order.entitlementStatus==='consumed'?'Used':order.entitlementStatus==='reserved'?'Generating':order.paymentStatus==='pending'?'Payment pending':order.entitlementStatus.replaceAll('_',' ')}</p></div><Link className="font-semibold underline" href={`/one-time/claim?order=${order.orderId}`}>{order.available?'Use pass':'View order'}</Link></li>)}</ul>}
 </section>;
}
