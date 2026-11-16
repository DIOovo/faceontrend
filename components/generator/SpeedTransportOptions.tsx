"use client";
import { SPEED_TRANSPORTS, type SpeedTransport } from "@/lib/generation/speedTransport";
export function SpeedTransportOptions({value,onChange,disabled}: {value:SpeedTransport;onChange:(value:SpeedTransport)=>void;disabled:boolean}) {
  return <label className="block text-sm font-semibold">Transport or movement
    <select aria-label="Transport or movement" value={value} disabled={disabled} onChange={event=>onChange(event.target.value as SpeedTransport)} className="mt-2 w-full rounded-xl border border-zinc-600 bg-transparent p-3">
      {SPEED_TRANSPORTS.map(([id,label])=><option key={id} value={id}>{label}</option>)}
    </select>
    <span className="mt-2 block text-xs font-normal leading-relaxed">Upload one clear photo of your vehicle, object or runner. Your subject replaces the black Mustang throughout the chase. Choose Running on foot for a person photo.</span>
  </label>;
}
