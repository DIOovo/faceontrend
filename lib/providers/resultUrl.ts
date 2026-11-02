/** Validate a provider-returned asset URL before the job service fetches it. */
export function safeProviderResultUrl(value: unknown): string | null {
  if (typeof value !== "string") return null;
  try {
    const url = new URL(value);
    const host = url.hostname.toLowerCase();
    if (
      url.protocol !== "https:" || url.username || url.password ||
      host === "localhost" || host.endsWith(".localhost") || host.endsWith(".local") ||
      /^\d{1,3}(?:\.\d{1,3}){3}$/.test(host) || host.includes(":")
    ) return null;
    return url.toString();
  } catch { return null; }
}
