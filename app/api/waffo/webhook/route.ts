import { reportPurchase, guestAnalyticsId } from "@/lib/analytics/pvuv";
import { orderPaymentProvider } from "@/lib/payments/paymentProvider";
import { NextRequest, NextResponse } from "next/server";
import { databaseConfigured, query, table } from "@/lib/database";
import { purchaseCredits, reverseCreditPurchase } from "@/lib/jobs/credits";
import { displayAmountToCents } from "@/lib/payments/catalog";
import {
  verifyWaffoWebhook,
  waffoConfigured,
  waffoEnvironment,
} from "@/lib/payments/providers/waffo";
import { fulfillOneTimeOrder, getOneTimeOrder, revokeOneTimeOrder } from "@/lib/one-time/store";
import { site } from "@/lib/config/site";

/**
 * Waffo Webhook(POST /api/waffo/webhook)。
 *
 * 顺序不可更改:request.text() → 官方 SDK 验签 → 校验 → 幂等入账。
 * 验签成功之前不写任何订单/积分/支付事件数据。
 *
 * 幂等两层:
 * 1. delivery 层:payment_events(event_id = waffo:<delivery uuid>) 唯一约束;
 * 2. 业务层:purchase_credits 以本地订单 pending→paid 原子认领 + credit_transactions
 *    idempotency_key(waffo:order:<waffo order id>) 唯一约束,重复/并发只入账一次。
 */

const ok = () => NextResponse.json({ message: "success" });

/** 记录审计事件;重复 event_id 静默忽略(23505) */
async function recordEvent(eventId: string, type: string): Promise<void> {
  if (!databaseConfigured) return;
  await query(`insert into ${table("payment_events")} (event_id,type) values ($1,$2) on conflict (event_id) do nothing`, [eventId, type]).catch((error) => console.error("payment_events insert error", error instanceof Error ? error.message : "unknown"));
}

export async function POST(req: NextRequest) {
  if (!waffoConfigured()) {
    // 未配置密钥:无法验签,返回非 2xx 让 Waffo 重试而不是静默吞掉
    console.error("waffo webhook: not configured");
    return NextResponse.json({ message: "failed" }, { status: 503 });
  }

  const raw = await req.text();
  const signature = req.headers.get("x-waffo-signature");

  let event;
  try {
    event = verifyWaffoWebhook(raw, signature);
  } catch (e) {
    console.error("waffo webhook signature verify failed", e instanceof Error ? e.message : "");
    return NextResponse.json({ message: "failed" }, { status: 401 });
  }

  // 环境一致性:仅处理当前配置环境的通知
  if (event.mode !== waffoEnvironment()) {
    console.error(`waffo webhook mode mismatch: got ${event.mode}`);
    return ok();
  }

  const data = event.data;
  const auditId = `waffo:${event.id}`;
  const isCompleted = event.eventType === "order.completed";
  const isRefundSucceeded = event.eventType === "refund.succeeded";
  if (event.eventType === "refund.failed") {
    if (!databaseConfigured) return NextResponse.json({ message: "failed" }, { status: 503 });
    await recordEvent(auditId, event.eventType);
    return ok();
  }
  if (!isCompleted && !isRefundSucceeded) return ok();

  // ---- 防御纵深:签名 metadata 之外的支付确认状态;缺省不拒绝,出现矛盾值才拒绝 ----
  if (isCompleted && data.orderStatus && data.orderStatus !== "completed") {
    await recordEvent(auditId, `${event.eventType}:order_status_${data.orderStatus}`);
    console.error("waffo webhook: unexpected order status", data.orderStatus);
    return ok();
  }
  if (data.paymentStatus && data.paymentStatus !== "succeeded") {
    await recordEvent(auditId, `${event.eventType}:payment_status_${data.paymentStatus}`);
    console.error("waffo webhook: unexpected payment status", data.paymentStatus);
    return ok();
  }

  if (!databaseConfigured) return NextResponse.json({ message: "failed" }, { status: 503 });

  const orderKey = data.orderMerchantExternalId || data.orderMetadata?.order_id || "";
  if (!orderKey) {
    await recordEvent(auditId, `${event.eventType}:no_order_key`);
    console.error("waffo webhook: missing orderMerchantExternalId");
    return ok();
  }
  const expectedStoreId = process.env.WAFFO_STORE_ID?.trim();
  if (
    !expectedStoreId ||
    data.orderMetadata?.site_id !== site.id ||
    data.orderMetadata?.waffo_store_id !== expectedStoreId
  ) {
    await recordEvent(auditId, `${event.eventType}:site_store_mismatch`);
    console.error("waffo webhook: site/store binding mismatch", orderKey);
    return ok();
  }

  // One-Time 与积分订单共用同一验签入口，但权益和身份完全独立。
  if (data.orderMetadata?.purchase_mode === "one_time") {
    const order = await getOneTimeOrder(orderKey);
    if (!order) {
      await recordEvent(auditId, `${event.eventType}:one_time_not_found`);
      return ok();
    }
    if (orderPaymentProvider(order.productId) !== "waffo") return ok();
    const notifiedCents = displayAmountToCents(isRefundSucceeded ? data.refundedAmount ?? data.amount : data.chargedAmount ?? data.listPrice?.total ?? data.amount);
    const valid =
      data.orderMetadata?.product_key === order.productKey &&
      data.orderMetadata?.waffo_product_id === order.productId &&
      data.merchantProvidedBuyerIdentity === order.buyerIdentity &&
      String(data.currency || "").toUpperCase() === order.currency &&
      notifiedCents === order.amountCents;
    if (!valid) {
      await recordEvent(auditId, `${event.eventType}:one_time_mismatch`);
      console.error("waffo webhook: one-time order mismatch", order.id);
      return NextResponse.json({ message: "failed" }, { status: 500 });
    }
    if (isRefundSucceeded) {
      await revokeOneTimeOrder(order.id);
      await reportPurchase({ orderId: order.id, userId: guestAnalyticsId(order.sessionHash), amountCents: order.amountCents, currency: order.currency, productKey: order.productKey, purchaseMode: "one_time", provider: "waffo" }, data.orderMetadata, true);
      await recordEvent(auditId, event.eventType);
      return ok();
    }
    try {
      await fulfillOneTimeOrder(order.id, data.orderId);
      await reportPurchase({ orderId: order.id, userId: guestAnalyticsId(order.sessionHash), amountCents: order.amountCents, currency: order.currency, productKey: order.productKey, purchaseMode: "one_time", provider: "waffo" }, data.orderMetadata);
    } catch (error) {
      await recordEvent(auditId, `${event.eventType}:one_time_fulfillment_error`);
      console.error("waffo webhook: one-time fulfillment error", error instanceof Error ? error.message : "");
      return NextResponse.json({ message: "failed" }, { status: 500 });
    }
    await recordEvent(auditId, event.eventType);
    return ok();
  }

  let order;
  try { order = (await query(`select id,user_id,plan_id,product_id,currency,amount_cents,credits,status from ${table("payment_orders")} where id=$1`, [orderKey])).rows[0]; }
  catch (orderErr) {
    await recordEvent(auditId, `${event.eventType}:order_query_failed`);
    console.error("waffo webhook: order query failed", orderErr instanceof Error ? orderErr.message : "unknown");
    return NextResponse.json({ message: "failed" }, { status: 500 });
  }
  if (!order) {
    await recordEvent(auditId, `${event.eventType}:order_not_found`);
    console.error("waffo webhook: order not found", orderKey);
    return ok();
  }

  if (orderPaymentProvider(String(order.product_id)) !== "waffo") return ok();

  if (isRefundSucceeded) {
    const refundedCents = displayAmountToCents(data.refundedAmount ?? data.amount);
    if (order.status !== "paid" && order.status !== "refunded") {
      await recordEvent(auditId, `${event.eventType}:order_not_paid`);
      return ok();
    }
    if (refundedCents !== Number(order.amount_cents)) {
      await recordEvent(auditId, `${event.eventType}:partial_manual_review`);
      console.error("waffo webhook: partial refund requires manual credit reconciliation", order.id);
      return ok();
    }
    try { await reverseCreditPurchase(order.id, event.id); await reportPurchase({ orderId: String(order.id), userId: String(order.user_id), amountCents: Number(order.amount_cents), currency: String(order.currency), productKey: String(order.plan_id), purchaseMode: "credits", provider: "waffo" }, data.orderMetadata, true); }
    catch (error) {
      console.error("waffo webhook: refund reversal error", error instanceof Error ? error.message : "unknown");
      return NextResponse.json({ message: "failed" }, { status: 500 });
    }
    await recordEvent(auditId, event.eventType);
    return ok();
  }

  // ---- 归属校验:签名 metadata 与本地订单必须同属一个用户 ----
  const metaUserId = data.orderMetadata?.user_id;
  if (
    (data.merchantProvidedBuyerIdentity && data.merchantProvidedBuyerIdentity !== order.user_id) ||
    (metaUserId && metaUserId !== order.user_id)
  ) {
    await recordEvent(auditId, `${event.eventType}:user_mismatch`);
    console.error("waffo webhook: user ownership mismatch", order.id);
    return ok();
  }

  // ---- 商品校验:只信任创建 Checkout 前保存的不可变订单快照 ----
  // 当前目录会随新价格变化，不能拿它重新解释历史订单或延迟 webhook。
  const metaProductId = data.orderMetadata?.waffo_product_id;
  const metaProductKey = data.orderMetadata?.product_key;
  if (
    !order.product_id ||
    (metaProductId && metaProductId !== order.product_id) ||
    (metaProductKey && metaProductKey !== order.plan_id)
  ) {
    await recordEvent(auditId, `${event.eventType}:product_mismatch`);
    console.error("waffo webhook: product mismatch", order.id);
    return NextResponse.json({ message: "failed" }, { status: 500 });
  }

  // ---- 币种校验:同样使用下单时快照，兼容历史商品 ----
  if (String(data.currency || "").toUpperCase() !== order.currency) {
    await recordEvent(auditId, `${event.eventType}:currency_mismatch`);
    console.error("waffo webhook: currency mismatch", order.id);
    return NextResponse.json({ message: "failed" }, { status: 500 });
  }

  // ---- 金额校验:以实际扣款优先,其次标价快照 ----
  const notifiedCents = displayAmountToCents(
    data.chargedAmount ?? data.listPrice?.total ?? data.amount
  );
  if (notifiedCents === null || notifiedCents !== Number(order.amount_cents)) {
    await recordEvent(auditId, `${event.eventType}:amount_mismatch`);
    console.error(
      `waffo webhook: amount mismatch order=${order.id} expected=${order.amount_cents} notified=${notifiedCents}`
    );
    // Non-2xx keeps the signed event recoverable in Waffo. The immutable
    // order snapshot prevents a retry from issuing the wrong entitlement.
    return NextResponse.json({ message: "failed" }, { status: 500 });
  }

  if (order.status === "paid") {
    await reportPurchase({ orderId: String(order.id), userId: String(order.user_id), amountCents: Number(order.amount_cents), currency: String(order.currency), productKey: String(order.plan_id), purchaseMode: "credits", provider: "waffo" }, data.orderMetadata);
    await recordEvent(auditId, event.eventType);
    return ok();
  }

  // ---- 原子入账:积分数量取本地订单行,pending→paid 原子认领 + insert-only 幂等 ----
  try {
    await purchaseCredits(
      order.user_id,
      order.credits,
      order.id,
      `waffo:order:${data.orderId}`
    );
  } catch (e) {
    await recordEvent(auditId, `${event.eventType}:fulfillment_error`);
    console.error("waffo webhook: fulfillment error", e instanceof Error ? e.message : "");
    // 非 2xx:让 Waffo 重试;purchase_credits 幂等,重试安全
    return NextResponse.json({ message: "failed" }, { status: 500 });
  }

  await reportPurchase({ orderId: String(order.id), userId: String(order.user_id), amountCents: Number(order.amount_cents), currency: String(order.currency), productKey: String(order.plan_id), purchaseMode: "credits", provider: "waffo" }, data.orderMetadata);

  // 记录 Waffo 订单号(审计);purchase_credits 已完成 pending→paid
  await query(`update ${table("payment_orders")} set gateway_order_id=$2,updated_at=now() where id=$1`, [order.id,data.orderId]).catch((error) => console.error("waffo webhook: gateway id update error", error instanceof Error ? error.message : "unknown"));

  await recordEvent(auditId, event.eventType);
  return ok();
}
