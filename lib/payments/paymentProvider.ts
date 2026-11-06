/** Server-owned selection for NEW orders only; never use this to route webhooks. */
export type PaymentProvider = "waffo" | "dodo";
export function selectedPaymentProvider(env: Record<string, string | undefined> = process.env): PaymentProvider {
  return env.PAYMENT_PROVIDER === "dodo" ? "dodo" : "waffo";
}

export const DODO_LIVE_PRODUCTS = {
  "generate-once": { productId: "pdt_0NrMaHGP7RSmkCsqES6wq", amountCents: 999, currency: "USD", credits: 0 },
  starter: { productId: "pdt_0NrMb3biqunY1cio1dT4i", amountCents: 2990, currency: "USD", credits: 1000 },
  creator: { productId: "pdt_0NrMbHh61WJOv6PAAKVkk", amountCents: 4990, currency: "USD", credits: 1800 },
  pro: { productId: "pdt_0NrMbTCnQesQrNWTgPZ9x", amountCents: 9990, currency: "USD", credits: 3800 },
} as const;

/** Immutable product snapshot encoding; legacy Waffo snapshots stay byte-for-byte unchanged. */
export function paymentProductSnapshot(provider: PaymentProvider, productId: string): string {
  if (!productId || productId.startsWith("dodo:")) throw new Error("INVALID_PAYMENT_PRODUCT_ID");
  return provider === "dodo" ? `dodo:${productId}` : productId;
}
export function orderPaymentProvider(productSnapshot: string): PaymentProvider {
  return productSnapshot.startsWith("dodo:") ? "dodo" : "waffo";
}
