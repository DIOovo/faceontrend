"use client";
import Link from "next/link";
import { Ticket } from "lucide-react";
import { useOneTimePasses } from "@/lib/client/useOneTimePasses";
export function OneTimePassBadge(){const wallet=useOneTimePasses();return <Link href={wallet.signedIn ? "/account#one-time-passes" : "/one-time/orders"} aria-label={`One-Time Passes: ${wallet.error?'unavailable':wallet.loading?'loading':wallet.availableCount} available`} title="One-Time Passes" className="flex shrink-0 items-center gap-1 rounded-full border border-zinc-600 px-2 py-1 text-zinc-200"><Ticket className="h-4 w-4" aria-hidden="true"/><span className="tabular-nums">{wallet.loading||wallet.error?'—':wallet.availableCount}</span></Link>;}
