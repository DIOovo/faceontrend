import type { CheckoutSessionCreateParams } from "dodopayments/resources/checkout-sessions";

/** Shared by live and sandbox so the sandbox exercises the same checkout experience. */
export function dodoCheckoutOptions(buyerEmail?: string) {
  const email = buyerEmail?.trim();
  return {
    feature_flags: {
      single_page: true,
      allow_currency_selection: true,
      allow_discount_code: false,
      allow_phone_number_collection: false,
      require_phone_number: false,
    },
    minimal_address: true,
    ...(email ? { customer: { email } } : {}),
  } satisfies Pick<CheckoutSessionCreateParams, "feature_flags" | "minimal_address" | "customer">;
}
