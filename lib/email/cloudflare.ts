import "server-only";

export interface DeliveryEmail {
  to: string;
  subject: string;
  text: string;
  html: string;
}

export async function sendCloudflareEmail(message: DeliveryEmail): Promise<void> {
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID?.trim();
  const token = process.env.CLOUDFLARE_EMAIL_API_TOKEN?.trim();
  const from = process.env.EMAIL_FROM_ADDRESS?.trim();
  if (process.env.EMAIL_DELIVERY_PROVIDER !== "cloudflare" || !accountId || !token || !from) {
    throw new Error("EMAIL_DELIVERY_NOT_CONFIGURED");
  }
  const response = await fetch(`https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(accountId)}/email/sending/send`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ ...message, from }),
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) throw new Error(`EMAIL_DELIVERY_${response.status}`);
  const payload = await response.json().catch(() => null) as { success?: boolean } | null;
  if (!payload?.success) throw new Error("EMAIL_DELIVERY_REJECTED");
}
