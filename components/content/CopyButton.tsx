"use client";

import { useState } from "react";

export function CopyButton({ text, label, copiedLabel }: { text: string; label: string; copiedLabel: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          setTimeout(() => setCopied(false), 1600);
        } catch {
          /* 剪贴板不可用时静默 */
        }
      }}
      className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
        copied ? "bg-zinc-700 text-zinc-300" : "bg-lime-400 text-zinc-950 hover:bg-lime-300"
      }`}
    >
      {copied ? `✓ ${copiedLabel}` : label}
    </button>
  );
}
