const INTERNAL_ORIGIN = "https://internal.invalid";

/**
 * 只接受同源站内路径。URL 解析同时拦截 //、反斜杠和控制字符等
 * 会被浏览器规范化为外部 origin 的输入。
 */
export function safeInternalPath(raw: string | null, fallback = ""): string {
  if (!raw || !raw.startsWith("/")) return fallback;
  try {
    const url = new URL(raw, INTERNAL_ORIGIN);
    if (url.origin !== INTERNAL_ORIGIN) return fallback;
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return fallback;
  }
}
