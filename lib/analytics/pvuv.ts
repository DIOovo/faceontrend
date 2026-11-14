import "server-only";
import type { NextRequest } from "next/server";
import { query, table } from "../database";
import { getOneTimeOrder } from "../one-time/store";
import type { JobRecord } from "../jobs/store";
import { analyticsId, deliverAnalyticsEvent, excludedAnalyticsUser, generationEvent, guestAnalyticsId, purchaseEvent, validVisitorId, type AnalyticsEvent } from "./pvuv-core";
export { analyticsId, guestAnalyticsId };
export function analyticsEnabled() {
  return process.env.PVUV_SITE === "aeRZ76C4" && Boolean(process.env.PVUV_INGEST_TOKEN) && process.env.VERCEL_ENV === "production";
}
export function analyticsExcluded(id: string, email?: string | null) {
  return excludedAnalyticsUser(id, email, { emails: `${process.env.ADMIN_EMAILS ?? ""},${process.env.PVUV_EXCLUDED_EMAILS ?? ""}`, ids: process.env.PVUV_EXCLUDED_USER_IDS });
}
export function analyticsVisitor(req: NextRequest) { return validVisitorId(req.cookies.get("_pv_id")?.value); }
export function analyticsCheckoutMetadata(req: NextRequest, id: string, email?: string | null): Record<string, string> {
  const visitor = analyticsVisitor(req);
  return { ...(visitor ? { pvuv_visitor_id: visitor } : {}), ...(analyticsExcluded(id, email) || req.cookies.get("faceontrend_analytics_optout")?.value === "1" ? { pvuv_excluded: "1" } : {}) };
}
export async function reportAnalytics(event: AnalyticsEvent | null) {
  if (!event || !analyticsEnabled()) return;
  try {
    if (!await deliverAnalyticsEvent(event, { site: process.env.PVUV_SITE!, token: process.env.PVUV_INGEST_TOKEN! })) console.error("[pvuv] delivery failed", event.name, event.id);
  } catch { console.error("[pvuv] unavailable"); }
}
export async function reportPurchase(input: Parameters<typeof purchaseEvent>[0], metadata?: Record<string, unknown>, refund = false) {
  if (!analyticsEnabled() || metadata?.pvuv_excluded === "1" || (input.provider === "waffo" && process.env.WAFFO_ENV === "sandbox")) return;
  try {
    if (input.purchaseMode === "credits") {
      const user = (await query(`select email from ${table("users")} where id=$1`, [input.userId])).rows[0];
      if (analyticsExcluded(input.userId, user?.email)) return;
    } else if (analyticsExcluded(input.userId)) return;
    const event = purchaseEvent({ ...input, visitorId: validVisitorId(metadata?.pvuv_visitor_id) });
    if (event && refund) {
      event.name = "refund";
      event.id = analyticsId("refund", input.provider ?? "waffo", input.orderId);
      // A separate full-refund goal; never add returned money to gross revenue.
      event.props = { ...event.props, refund_amount: event.revenue!, refund_currency: event.currency! };
      delete event.revenue;
      delete event.currency;
    }
    await reportAnalytics(event);
  } catch { console.error("[pvuv] payment analytics unavailable"); }
}
export async function reportGeneration(job: JobRecord, phase: "generation_started" | "generation_succeeded" | "generation_failed", code?: string) {
  if (!analyticsEnabled() || job.mock) return;
  try {
    let userId = job.userId;
    if (job.purchaseMode === "one_time" && job.oneTimeOrderId) {
      const order = await getOneTimeOrder(job.oneTimeOrderId);
      if (!order || analyticsExcluded(guestAnalyticsId(order.sessionHash), order.contactEmail)) return;
      userId = guestAnalyticsId(order.sessionHash);
    } else if (userId) {
      const user = (await query(`select email from ${table("users")} where id=$1`, [userId])).rows[0];
      if (analyticsExcluded(userId, user?.email)) return;
    }
    if (!userId || analyticsExcluded(userId)) return;
    await reportAnalytics(generationEvent({ id: job.id, userId, phase, template: job.templateId, purchaseMode: job.purchaseMode, mock: job.mock, errorCode: code, refundedCredits: job.purchaseMode === "credits" && job.creditsRefunded > 0 }));
  } catch { console.error("[pvuv] generation analytics unavailable"); }
}
