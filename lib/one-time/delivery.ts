import "server-only";
import crypto from "node:crypto";
import { site } from "../config/site";
import { sendCloudflareEmail } from "../email/cloudflare";
import { createDownloadToken } from "./session";
import { claimDeliveries, finishDelivery, getOneTimeOrder } from "./store";

const RETRY_MS = [60_000, 5 * 60_000, 30 * 60_000, 2 * 60 * 60_000, 6 * 60 * 60_000];

export async function recoverOneTimeDeliveries(limit = 2) {
  const workerToken = crypto.randomUUID();
  const claimed = await claimDeliveries(workerToken, limit);
  let sent = 0;
  let retried = 0;
  for (const item of claimed) {
    const order = await getOneTimeOrder(item.orderId);
    try {
      if (!order || order.currentGenerationJobId !== item.jobId) throw new Error("ORDER_JOB_MISMATCH");
      const token = createDownloadToken(item.orderId, item.jobId);
      const url = new URL(`/api/one-time/download/${item.orderId}`, site.url);
      url.searchParams.set("token", token);
      await sendCloudflareEmail({
        to: item.contactEmail,
        subject: `Your ${site.brand} Video Is Ready`,
        text: `Your ${site.brand} video is ready. This private link expires in 7 days: ${url.toString()}\n\nQuestions: ${site.supportEmail}`,
        html: `<p>Your ${site.brand} video is ready.</p><p><a href="${url.toString()}">Download your private video</a></p><p>This link expires in 7 days.</p><p>Questions: ${site.supportEmail}</p>`,
      });
      await finishDelivery(item.orderId, workerToken, true, null, false);
      sent += 1;
    } catch (error) {
      const attempts = order?.deliveryAttempts ?? 5;
      const exhausted = attempts >= RETRY_MS.length;
      const retryAt = exhausted ? null : new Date(Date.now() + RETRY_MS[Math.max(0, attempts - 1)]);
      await finishDelivery(item.orderId, workerToken, false, retryAt, exhausted).catch(() => {});
      console.error("one-time email delivery failed", error instanceof Error ? error.message.slice(0, 120) : "UNKNOWN");
      retried += exhausted ? 0 : 1;
    }
  }
  return { claimed: claimed.length, sent, retried };
}
