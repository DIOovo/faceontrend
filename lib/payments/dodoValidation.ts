import { orderPaymentProvider } from "./paymentProvider.ts";

export type DodoOrderSnapshot = { id: string; productId: string; productKey: string; owner: string; amountCents: number; currency: string; oneTime: boolean; gateway: string | null };
export type DodoPayment = {
  payment_id: string; checkout_session_id?: string | null; business_id: string; status?: string | null;
  metadata: Record<string, string | number | boolean>; product_cart?: Array<{ product_id: string; quantity: number }> | null;
  currency: string; total_amount: number; tax?: number | null;
  settlement_currency: string; settlement_amount: number; settlement_tax?: number | null;
  refund_status?: string | null;
};
export type DodoGatewaySnapshot = { provider: "dodo"; sessionId: string; paymentId?: string; currency?: string; totalAmount?: number; tax?: number; settlementCurrency?: string; settlementAmount?: number; settlementTax?: number };
export function parseDodoGateway(value: string | null): DodoGatewaySnapshot {
  const parsed = JSON.parse(value ?? "null");
  if (!parsed || parsed.provider !== "dodo" || typeof parsed.sessionId !== "string" || !parsed.sessionId) throw new Error("DODO_SESSION_BINDING_MISSING");
  return parsed;
}
const validMoney = (amount: number) => Number.isSafeInteger(amount) && amount > 0;
/** USD is the immutable catalog baseline. Customer/settlement money is validated separately. */
export function validateDodoPayment(order: DodoOrderSnapshot, payment: DodoPayment): DodoGatewaySnapshot {
  if (orderPaymentProvider(order.productId) !== "dodo" || order.currency !== "USD") throw new Error("DODO_ORDER_PROVIDER_MISMATCH");
  const m = payment.metadata;
  if (payment.status !== "succeeded" || !payment.business_id || m.site_id !== "faceontrend" || m.payment_provider !== "dodo" || m.order_id !== order.id || m.owner_id !== order.owner || m.product_key !== order.productKey || m.purchase_mode !== (order.oneTime ? "one_time" : "credits") || m.base_currency !== order.currency || m.base_amount_cents !== String(order.amountCents)) throw new Error("DODO_ORDER_MISMATCH");
  if (payment.product_cart?.length !== 1 || payment.product_cart[0].quantity !== 1 || `dodo:${payment.product_cart[0].product_id}` !== order.productId) throw new Error("DODO_CART_MISMATCH");
  if (!/^[A-Z]{3}$/.test(payment.currency) || !/^[A-Z]{3}$/.test(payment.settlement_currency) || !validMoney(payment.total_amount) || !validMoney(payment.settlement_amount)) throw new Error("DODO_MONEY_INVALID");
  for (const [tax, total] of [[payment.tax ?? 0, payment.total_amount], [payment.settlement_tax ?? 0, payment.settlement_amount]]) if (!Number.isSafeInteger(tax) || tax < 0 || tax > total) throw new Error("DODO_TAX_INVALID");
  const old = parseDodoGateway(order.gateway);
  if (old.sessionId !== payment.checkout_session_id || (old.paymentId && old.paymentId !== payment.payment_id)) throw new Error("DODO_SESSION_MISMATCH");
  const next: DodoGatewaySnapshot = { provider: "dodo", sessionId: old.sessionId, paymentId: payment.payment_id, currency: payment.currency, totalAmount: payment.total_amount, tax: payment.tax ?? 0, settlementCurrency: payment.settlement_currency, settlementAmount: payment.settlement_amount, settlementTax: payment.settlement_tax ?? 0 };
  if (old.paymentId && JSON.stringify(old) !== JSON.stringify(next)) throw new Error("DODO_FINANCIAL_SNAPSHOT_MISMATCH");
  return next;
}
export function validateDodoSignedMoney(signed: DodoPayment, remote: DodoPayment) {
  for (const key of ["payment_id", "business_id", "currency", "total_amount", "settlement_currency", "settlement_amount"] as const) if (signed[key] !== remote[key]) throw new Error("DODO_SIGNED_PAYMENT_MISMATCH");
  if ((signed.tax ?? 0) !== (remote.tax ?? 0) || (signed.settlement_tax ?? 0) !== (remote.settlement_tax ?? 0)) throw new Error("DODO_SIGNED_TAX_MISMATCH");
}
