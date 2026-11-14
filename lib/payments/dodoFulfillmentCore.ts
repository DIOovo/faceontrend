import { validateDodoPayment, validateDodoSignedMoney, type DodoPayment } from "./dodoValidation.ts";

export type DodoEvent = { type: string; data: unknown; business_id: string };
export type DodoExecutor = (sql: string, values: unknown[]) => Promise<{ rows: Record<string, unknown>[] }>;
export type DodoDependencies = {
  client: { payments: { retrieve: (id: string) => Promise<DodoPayment> }; refunds: { retrieve: (id: string) => Promise<{ status: string; payment_id: string; business_id: string }> } };
  onCommitted?: (order: Record<string, unknown>, payment: DodoPayment, refund: boolean) => Promise<void>;
  transaction: (work: (execute: DodoExecutor) => Promise<void>) => Promise<void>;
};
const table = (name: string) => `"faceontrend"."${name}"`;
export async function fulfillDodoEventUsing(event: DodoEvent, eventId: string, deps: DodoDependencies) {
  if (!["payment.succeeded", "refund.succeeded"].includes(event.type)) return;
  const client = deps.client;
  const data = event.data as { payment_id: string; refund_id?: string };
  if (!data.payment_id) throw new Error("DODO_PAYMENT_ID_MISSING");
  const payment = await client.payments.retrieve(data.payment_id);
  if (event.business_id !== payment.business_id) throw new Error("DODO_BUSINESS_MISMATCH");
  let refund = false;
  if (event.type === "refund.succeeded") {
    if (!data.refund_id) throw new Error("DODO_REFUND_ID_MISSING");
    const remoteRefund = await client.refunds.retrieve(data.refund_id);
    if (remoteRefund.status !== "succeeded" || remoteRefund.payment_id !== payment.payment_id || remoteRefund.business_id !== payment.business_id) throw new Error("DODO_REFUND_MISMATCH");
    if (payment.refund_status !== "full") {
      console.warn("Dodo partial refund requires manual entitlement reconciliation", data.refund_id);
      return;
    }
    refund = true;
  } else {
    validateDodoSignedMoney(event.data as DodoPayment, payment);
    refund = payment.refund_status === "full";
  }
  if (payment.metadata.site_id !== "faceontrend" || payment.metadata.payment_provider !== "dodo") return;
  const orderId = payment.metadata.order_id;
  if (typeof orderId !== "string" || !/^[a-f0-9-]{36}$/i.test(orderId)) throw new Error("DODO_ORDER_ID_INVALID");
  const oneTime = payment.metadata.purchase_mode === "one_time";
  const relation = table(oneTime ? "one_time_orders" : "payment_orders");
  let committedOrder: Record<string, unknown> | undefined;
  await deps.transaction(async query => {
    const order = (await query(`select * from ${relation} where id=$1 for update`, [orderId])).rows[0];
    if (!order) throw new Error("DODO_ORDER_NOT_FOUND");
    const gateway = validateDodoPayment({ id: String(order.id), productId: String(order.product_id), productKey: String(oneTime ? order.product_key : order.plan_id), owner: String(oneTime ? order.waffo_buyer_identity : order.user_id), amountCents: Number(order.amount_cents), currency: String(order.currency), oneTime, gateway: typeof order.gateway_order_id === "string" ? order.gateway_order_id : null }, payment);
    committedOrder = order;
    const status = oneTime ? order.payment_status : order.status;
    if (status !== "refunded") {
      if (status !== "paid" && status !== "pending") throw new Error("DODO_ORDER_NOT_PAYABLE");
      if (status === "pending") {
        if (oneTime) await query('select "faceontrend"."fulfill_one_time_order"($1,$2)', [orderId, JSON.stringify(gateway)]);
        else await query('select "faceontrend"."purchase_credits"($1,$2)', [orderId, `dodo:purchase:${orderId}`]);
      }
      if (refund) {
        if (oneTime) await query(`update ${relation} set payment_status='refunded', entitlement_status=case when entitlement_status in ('available','reserved','action_required') then 'revoked' else entitlement_status end, workflow_status=case when entitlement_status in ('available','reserved','action_required') then 'expired' else workflow_status end, photo_cleanup_pending=case when entitlement_status in ('available','reserved','action_required') then true else photo_cleanup_pending end,updated_at=now() where id=$1`, [orderId]);
        else await query('select "faceontrend"."reverse_credit_purchase"($1,$2)', [orderId, `dodo:refund:${payment.payment_id}`]);
      }
      await query(`update ${relation} set gateway_order_id=$2,updated_at=now() where id=$1`, [orderId, JSON.stringify(gateway)]);
    }
    await query(`insert into ${table("payment_events")} (event_id,type) values ($1,$2) on conflict (event_id) do nothing`, [`dodo:${eventId}`, event.type]);
  });
  if (committedOrder && deps.onCommitted) {
    try { await deps.onCommitted(committedOrder, payment, refund); }
    catch { console.error("[pvuv] committed payment analytics unavailable"); }
  }
}
