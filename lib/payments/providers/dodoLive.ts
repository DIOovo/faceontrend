import { dodoCheckoutOptions } from "./dodoCheckoutOptions.ts";
import DodoPayments from "dodopayments";
import { DODO_LIVE_PRODUCTS } from "../paymentProvider.ts";

export function dodoLiveConfigured(env = process.env) {
  return Boolean(env.DODO_LIVE_API_KEY?.trim() && env.DODO_LIVE_WEBHOOK_SECRET?.trim());
}
export function dodoLiveClient(env = process.env) {
  if (!env.DODO_LIVE_API_KEY?.trim()) throw new Error("DODO_LIVE_NOT_CONFIGURED");
  return new DodoPayments({ bearerToken: env.DODO_LIVE_API_KEY.trim(), environment: "live_mode", webhookKey: env.DODO_LIVE_WEBHOOK_SECRET?.trim(), maxRetries: 0, timeout: 20_000 });
}
export async function verifyDodoLiveProduct(productId: string, amountCents: number, client = dodoLiveClient()) {
  const p = await client.products.retrieve(productId);
  if (p.product_id !== productId || p.is_recurring || p.price.type !== "one_time_price" || p.price.currency !== "USD" || p.price.price !== amountCents || p.price.pay_what_you_want || p.price.discount || p.price.discount_bps) throw new Error("DODO_PRODUCT_MISMATCH");
}
export async function createDodoLiveCheckout(input: { productId: string; amountCents: number; orderId: string; owner: string; productKey: string; oneTime: boolean; returnUrl: string; buyerEmail?: string; analyticsMetadata?: Record<string, string> }, client = dodoLiveClient()) {
  await verifyDodoLiveProduct(input.productId, input.amountCents, client);
  const result = await client.checkoutSessions.create({
    product_cart: [{ product_id: input.productId, quantity: 1 }],
    return_url: input.returnUrl,
    ...dodoCheckoutOptions(input.buyerEmail),
    metadata: { ...input.analyticsMetadata, site_id: "faceontrend", payment_provider: "dodo", order_id: input.orderId, owner_id: input.owner, product_key: input.productKey, purchase_mode: input.oneTime ? "one_time" : "credits", base_currency: "USD", base_amount_cents: String(input.amountCents) },
  }, { headers: { "idempotency-key": `faceontrend:dodo:checkout:${input.orderId}` } });
  const url = new URL(result.checkout_url ?? "");
  if (url.protocol !== "https:" || url.hostname !== "checkout.dodopayments.com" || url.username || url.password) throw new Error("DODO_CHECKOUT_URL_INVALID");
  return { checkoutUrl: url.href, sessionId: result.session_id };
}
export function verifyDodoLiveWebhook(raw: string, headers: Headers) {
  if (!dodoLiveConfigured()) throw new Error("DODO_LIVE_NOT_CONFIGURED");
  return dodoLiveClient().webhooks.unwrap(raw, { headers: { "webhook-id": headers.get("webhook-id") ?? "", "webhook-signature": headers.get("webhook-signature") ?? "", "webhook-timestamp": headers.get("webhook-timestamp") ?? "" } });
}
export function dodoProductFor(key: string) {
  return Object.hasOwn(DODO_LIVE_PRODUCTS, key) ? DODO_LIVE_PRODUCTS[key as keyof typeof DODO_LIVE_PRODUCTS] : null;
}
