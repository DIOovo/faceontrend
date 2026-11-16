/** Stable internal generation IDs; only the first ID has a public template page. */
export const WASSUP_REFERENCE_IDS = ["wassup-in-a-minute-ai", "wassup-in-a-minute-ai-v2", "wassup-in-a-minute-ai-v3", "wassup-in-a-minute-ai-v4", "wassup-in-a-minute-ai-v5"] as const;
export function referencePricingId(id: string | null | undefined) {
  if (id === "the-office-car-ai") return "careless-whisper-car-ai";
  if (id === "babydoll-dance-ai-group") return "babydoll-dance-ai";
  if (id === "aint-you-my-gangsta-b-ai-no") return "aint-you-my-gangsta-b-ai";
  if (id === "my-ride-is-here-ai-car") return "my-ride-is-here-ai";
  return WASSUP_REFERENCE_IDS.some(value => value === id) ? WASSUP_REFERENCE_IDS[0] : id;
}
