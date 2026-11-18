import { attachBrowserOrdersSql, availablePassSql } from "./ownership";
import { normalizeOneTimeResolutionSql, bindUniversalPassSql, selectUploadedPassSql, UNASSIGNED_ONE_TIME_TEMPLATE } from "./universal";
import "server-only";
import crypto from "node:crypto";
import { callDatabaseFunction, query, table, transaction } from "../database";

export interface OneTimeOrder {
  id: string;
  ownerUserId: string | null;
  expiresAt: string | null;
  sessionHash: string;
  productKey: string;
  productId: string;
  amountCents: number;
  currency: string;
  validDays: number;
  buyerIdentity: string;
  paymentStatus: string;
  entitlementStatus: string;
  workflowStatus: string;
  templateId: string;
  durationSeconds: number;
  resolution: string;
  aspectRatio: string;
  photoStorageRef: string | null;
  uploadAfterPayment: boolean;
  deliveryMode: "browser" | "email";
  contactEmail: string | null;
  currentGenerationJobId: string | null;
  deliveryStatus: string;
  deliveryAttempts: number;
  createdAt: string;
}

type Row = Record<string, unknown>;
function mapOrder(row: Row): OneTimeOrder {
  return {
    expiresAt: row.entitlement_expires_at == null ? null : new Date(String(row.entitlement_expires_at)).toISOString(), id: String(row.id), ownerUserId: row.owner_user_id == null ? null : String(row.owner_user_id), sessionHash: String(row.anonymous_session_hash),
    productKey: String(row.product_key), productId: String(row.product_id),
    amountCents: Number(row.amount_cents), currency: String(row.currency), validDays: Number(row.valid_days),
    buyerIdentity: String(row.waffo_buyer_identity),
    paymentStatus: String(row.payment_status), entitlementStatus: String(row.entitlement_status),
    workflowStatus: String(row.workflow_status), templateId: String(row.template_id),
    durationSeconds: Number(row.duration_seconds), resolution: String(row.resolution),
    aspectRatio: String(row.aspect_ratio), photoStorageRef: row.photo_storage_ref == null ? null : String(row.photo_storage_ref),
    uploadAfterPayment: row.upload_after_payment === true,
    deliveryMode: row.delivery_mode === "browser" ? "browser" : "email",
    contactEmail: (row.contact_email as string) ?? null,
    currentGenerationJobId: (row.current_generation_job_id as string) ?? null,
    deliveryStatus: String(row.delivery_status), deliveryAttempts: Number(row.delivery_attempts ?? 0),
    createdAt: String(row.created_at),
  };
}

export async function consumeAnonymousUploadLimit(rateKey: string): Promise<boolean> {
  const result = await callDatabaseFunction<{ consume_one_time_upload_limit: boolean }>("consume_one_time_upload_limit", [rateKey, 5, 3600]);
  return result.rows[0]?.consume_one_time_upload_limit === true;
}
export async function insertOneTimeOrder(input: {
  ownerUserId?: string | null;
  id: string; sessionHash: string; buyerIdentity: string; productKey: string; productId: string;
  amountCents: number; currency: string; templateId: string; durationSeconds: number;
  resolution: string; aspectRatio: string; photoStorageRef: string | null; validDays: number;
}) {
  const row = {
    owner_user_id: input.ownerUserId ?? null,
    id: input.id, anonymous_session_hash: input.sessionHash, waffo_buyer_identity: input.buyerIdentity,
    product_key: input.productKey, product_id: input.productId, amount_cents: input.amountCents,
    currency: input.currency, template_id: input.templateId, duration_seconds: input.durationSeconds,
    resolution: input.resolution, aspect_ratio: input.aspectRatio, photo_storage_ref: input.photoStorageRef, valid_days: input.validDays,
    delivery_mode: "browser",
    upload_after_payment: true,
    checkout_expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
  };
  const columns = Object.keys(row);
  await query(`insert into ${table("one_time_orders")} (${columns.join(",")}) values (${columns.map((_, i) => `$${i + 1}`).join(",")})`, Object.values(row));
}
export async function linkOneTimeGateway(orderId: string, gatewayOrderId: string) {
  await query(`update ${table("one_time_orders")} set gateway_order_id=$2,updated_at=now() where id=$1`, [orderId, gatewayOrderId]);
}
export async function getOneTimeOrder(orderId: string): Promise<OneTimeOrder | null> {
  const result = await query(`select * from ${table("one_time_orders")} where id=$1`, [orderId]);
  return result.rows[0] ? mapOrder(result.rows[0]) : null;
}
export async function getOwnedOneTimeOrder(orderId: string, sessionHash: string): Promise<OneTimeOrder | null> {
  const order = await getOneTimeOrder(orderId);
  return order?.sessionHash === sessionHash ? order : null;
}
export async function listOwnedOneTimeOrders(sessionHash: string, limit = 50): Promise<OneTimeOrder[]> {
  const safeLimit = Math.min(100, Math.max(1, Math.floor(limit)));
  const result = await query(`select * from ${table("one_time_orders")} where anonymous_session_hash=$1 order by created_at desc limit $2`, [sessionHash, safeLimit]);
  return result.rows.map(mapOrder);
}
export async function fulfillOneTimeOrder(orderId: string, gatewayOrderId: string) {
  const result = await callDatabaseFunction<{ fulfill_one_time_order: string }>("fulfill_one_time_order", [orderId, gatewayOrderId]);
  return String(result.rows[0]?.fulfill_one_time_order);
}
export async function revokeOneTimeOrder(orderId: string) {
  await query(`update ${table("one_time_orders")} set payment_status='refunded', entitlement_status=case when entitlement_status in ('available','reserved','action_required') then 'revoked' else entitlement_status end, workflow_status=case when entitlement_status in ('available','reserved','action_required') then 'expired' else workflow_status end, photo_cleanup_pending=case when entitlement_status in ('available','reserved','action_required') then true else photo_cleanup_pending end, updated_at=now() where id=$1 and payment_status='paid'`, [orderId]);
}
export async function claimOneTimeGeneration(orderId: string, sessionHash: string, email: string) {
  await query(normalizeOneTimeResolutionSql(table("one_time_orders")), [orderId, sessionHash]);
  const jobId = crypto.randomUUID();
  const result = await callDatabaseFunction<{ job_id: string; created: boolean }>("claim_one_time_generation", [orderId, sessionHash, email, jobId]);
  const row = result.rows[0];
  if (!row) throw new Error("ONE_TIME_CLAIM_FAILED");
  return { jobId: row.job_id, created: row.created };
}
export async function claimBrowserOneTimeGeneration(orderId: string, sessionHash: string) {
  await query(normalizeOneTimeResolutionSql(table("one_time_orders")), [orderId, sessionHash]);
  const jobId = crypto.randomUUID();
  const result = await callDatabaseFunction<{ job_id: string; created: boolean }>("claim_browser_one_time_generation", [orderId, sessionHash, jobId]);
  const row = result.rows[0];
  if (!row) throw new Error("ONE_TIME_CLAIM_FAILED");
  return { jobId: row.job_id, created: row.created };
}

export async function claimUploadedOneTimeGeneration(
  order: OneTimeOrder,
  spec: Pick<OneTimeOrder, "templateId" | "durationSeconds" | "aspectRatio">,
  photoStorageRef: string,
) {
  return transaction(async (client) => {
    const selected = await query(selectUploadedPassSql(table("one_time_orders"), table("generation_jobs")), [
      order.id, order.sessionHash, order.ownerUserId,
      spec.templateId, spec.durationSeconds, spec.aspectRatio,
      order.templateId, order.durationSeconds, order.aspectRatio, order.currentGenerationJobId,
    ], client);
    if (!selected.rows.length) throw new Error("ENTITLEMENT_NOT_AVAILABLE");
    const { rows: [claim] } = await callDatabaseFunction<{ job_id: string; created: boolean }>(
      "claim_uploaded_one_time_generation", [order.id, order.sessionHash, crypto.randomUUID(), photoStorageRef], client,
    );
    if (!claim?.created) throw new Error("ENTITLEMENT_NOT_AVAILABLE");
    return claim.job_id;
  });
}
export async function completeOneTimeGeneration(jobId: string) {
  const result = await callDatabaseFunction<{ complete_one_time_generation: boolean }>("complete_one_time_generation", [jobId]);
  if (result.rows[0]?.complete_one_time_generation !== true) throw new Error("ONE_TIME_COMMIT_FAILED");
}
export async function releaseOneTimeGeneration(jobId: string) {
  await callDatabaseFunction("release_one_time_generation", [jobId]);
}
export async function requireOneTimeAction(jobId: string) {
  const result = await callDatabaseFunction<{ require_one_time_action: boolean }>("require_one_time_action", [jobId]);
  if (result.rows[0]?.require_one_time_action !== true) throw new Error("ONE_TIME_ACTION_REQUIRED_FAILED");
}
export async function markOneTimeWorkflow(orderId: string, workflowStatus: "queued" | "processing") {
  await query(`update ${table("one_time_orders")} set workflow_status=$2,updated_at=now() where id=$1 and entitlement_status='reserved'`, [orderId, workflowStatus]);
}
export async function claimExpiredOneTimeUploads(limit = 20): Promise<{ orderId: string; photoStorageRef: string | null }[]> {
  const result = await callDatabaseFunction<{ order_id: string; photo_storage_ref: string | null }>("claim_expired_one_time_uploads", [limit]);
  return result.rows.map((row) => ({ orderId: row.order_id, photoStorageRef: row.photo_storage_ref }));
}
export async function markOneTimePhotoCleaned(orderId: string) {
  await query(`update ${table("one_time_orders")} set photo_cleanup_pending=false,updated_at=now() where id=$1`, [orderId]);
}
export async function releaseStalledOneTimeSubmissions(limit = 20): Promise<number> {
  const result = await callDatabaseFunction<{ release_stalled_one_time_submissions: number }>("release_stalled_one_time_submissions", [limit]);
  return Number(result.rows[0]?.release_stalled_one_time_submissions ?? 0);
}
export interface ClaimedDelivery { orderId: string; jobId: string; contactEmail: string; }
export async function claimDeliveries(workerToken: string, limit = 2): Promise<ClaimedDelivery[]> {
  const result = await callDatabaseFunction<{ order_id: string; job_id: string; contact_email: string }>("claim_one_time_deliveries", [workerToken, limit, 240, 5]);
  return result.rows.map((row) => ({ orderId: row.order_id, jobId: row.job_id, contactEmail: row.contact_email }));
}
export async function finishDelivery(orderId: string, workerToken: string, success: boolean, retryAt: Date | null, exhausted: boolean) {
  const result = await callDatabaseFunction<{ finish_one_time_delivery: boolean }>("finish_one_time_delivery", [orderId, workerToken, success, retryAt?.toISOString() ?? null, exhausted]);
  if (result.rows[0]?.finish_one_time_delivery !== true) throw new Error("DELIVERY_LEASE_LOST");
}

export async function bindUniversalPass(orderId: string, sessionHash: string, spec: { templateId: string; duration: number; resolution: string; aspectRatio: string }, pendingTemplate = UNASSIGNED_ONE_TIME_TEMPLATE) {
  const result = await query(bindUniversalPassSql(table("one_time_orders")), [orderId, sessionHash, spec.templateId, spec.duration, spec.resolution, spec.aspectRatio, pendingTemplate]);
  return result.rows.length === 1;
}

export async function attachBrowserOrders(userId: string, sessionHash: string) {
  await query(attachBrowserOrdersSql(table("one_time_orders")),[userId,sessionHash]);
}
export async function listAccessibleOneTimeOrders(userId:string|null,sessionHash:string|null) {
  const result=await query(`select * from ${table("one_time_orders")} where (owner_user_id=$1 or (owner_user_id is null and anonymous_session_hash=$2)) order by case when payment_status='paid' and entitlement_status='available' and (entitlement_expires_at is null or entitlement_expires_at>now()) then 0 else 1 end, created_at desc limit 100`,[userId,sessionHash]);
  return result.rows.map(mapOrder);
}
export async function accountPassCount(userId:string) {
  const result=await query(`select count(*)::int as count from ${table("one_time_orders")} where owner_user_id=$1 and ${availablePassSql()}`,[userId]);
  return result.rows[0].count as number;
}

export async function accessiblePassCount(userId:string|null,sessionHash:string|null) {
  const result=await query(`select count(*)::int as count from ${table("one_time_orders")} where (owner_user_id=$1 or (owner_user_id is null and anonymous_session_hash=$2)) and ${availablePassSql()}`,[userId,sessionHash]);
  return result.rows[0].count as number;
}
