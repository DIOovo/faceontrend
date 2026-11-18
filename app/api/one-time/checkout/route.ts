import { resolveTemplatePathname } from "@/lib/config/templateRoutes";
import { analyticsCheckoutMetadata, guestAnalyticsId } from "@/lib/analytics/pvuv";
import { STANDARD_ONE_TIME_SPEC } from "@/lib/one-time/universal";
import { getVerifiedAuthUser } from "@/lib/auth";
import { selectedPaymentProvider, paymentProductSnapshot } from "@/lib/payments/paymentProvider";
import { createDodoLiveCheckout, verifyDodoLiveProduct } from "@/lib/payments/providers/dodoLive";
import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { oneTimeCheckoutReady, oneTimeProduct } from "@/lib/config/oneTime";
import { normalizeAspectRatio, normalizeDuration, normalizeResolution } from "@/lib/config/credits";
import { createWaffoCheckout, waffoCheckoutIdempotencyKey } from "@/lib/payments/providers/waffo";
import { site } from "@/lib/config/site";
import { consumeAnonymousUploadLimit, insertOneTimeOrder, linkOneTimeGateway } from "@/lib/one-time/store";
import { getOrCreateOneTimeSession, setOneTimeSessionCookie } from "@/lib/one-time/session";
import { requireWaffoCheckoutCatalogReady } from "@/lib/payments/waffoProductionReadiness";

import { requirePurchasableTemplate } from "@/lib/one-time/readiness";
import { requireStandardOneTimeSpec } from "@/lib/one-time/policy";
const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

export async function POST(req: NextRequest) {
  if (!oneTimeCheckoutReady()) return fail("ONE_TIME_NOT_AVAILABLE", 503);
  const product = oneTimeProduct();
  const session = getOrCreateOneTimeSession(req);
  if (!product || !session) return fail("ONE_TIME_NOT_CONFIGURED", 503);
  const provider = selectedPaymentProvider();
  try {
    if (provider === "waffo") await requireWaffoCheckoutCatalogReady();
    else await verifyDodoLiveProduct(product.productId, product.amountCents);
  } catch {
    return fail("GENERATION_TEMPORARILY_UNAVAILABLE", 503);
  }
  const ip = (req.headers.get("x-forwarded-for") || req.headers.get("x-real-ip") || "unknown").split(",")[0].trim();
  const rateKey = crypto.createHash("sha256").update(`one-time-checkout:${ip}`).digest("hex");
  try {
    if (!(await consumeAnonymousUploadLimit(rateKey))) return fail("RATE_LIMITED", 429);
  } catch {
    return fail("RATE_LIMIT_UNAVAILABLE", 503);
  }

  const body = await req.json().catch(() => null);
  const templateId = typeof body?.templateId === "string" ? body.templateId : "";
  const duration = normalizeDuration(body?.duration);
  const resolution = normalizeResolution(body?.resolution);
  const aspectRatio = normalizeAspectRatio(body?.aspectRatio);
  const universal = body?.universal === true && !templateId && body?.duration == null && body?.resolution == null && body?.aspectRatio == null;
  if (!universal && (!duration || !resolution || !aspectRatio)) return fail("SPEC_NOT_AVAILABLE", 400);
  try { if (!universal) { requireStandardOneTimeSpec(templateId, duration!, resolution!); await requirePurchasableTemplate(templateId, duration!, resolution!, aspectRatio!); } }
  catch (error) {
    const code = error instanceof Error ? error.message : "TEMPLATE_NOT_READY";
    return fail(code, ["VIDEO_PROVIDER_NOT_CONFIGURED", "GENERATION_TEMPORARILY_UNAVAILABLE"].includes(code) ? 503 : 409);
  }
  const authUser = await getVerifiedAuthUser().catch(() => null);
  const returnPath = typeof body?.returnPath === "string" ? body.returnPath : "";
  const returnRoute = resolveTemplatePathname(returnPath);
  const orderId = crypto.randomUUID();
  const returnUrl = returnRoute.kind === "render" ? `${site.url}${returnRoute.canonical.pathname}?one_time_order=${orderId}` : `${site.url}/one-time/claim?order=${orderId}`;
  const buyerIdentity = `one-time-${crypto.randomUUID()}`;
  try {
    await insertOneTimeOrder({ ownerUserId: authUser?.id, id: orderId, sessionHash: session.sessionHash, buyerIdentity, productKey: product.productKey, productId: paymentProductSnapshot(provider, product.productId), amountCents: product.amountCents, currency: product.currency, validDays: product.validDays, ...STANDARD_ONE_TIME_SPEC, photoStorageRef: null });
  } catch (error) {
    console.error("one-time order create failed", error instanceof Error ? error.message.slice(0, 120) : "UNKNOWN");
    return fail("ORDER_CREATE_FAILED", 500);
  }
  try {
    // Email is only a checkout convenience. Guests and auth outages remain allowed;
    // verified accounts own their passes; guests use the purchase browser session.
    const hasAuthCookie = req.cookies.getAll().some(cookie => /^(?:__Secure-)?neon-auth\./.test(cookie.name));
    const buyerEmail = provider === "dodo" && hasAuthCookie ? authUser?.email : undefined;
    const checkout = provider === "dodo" ? await createDodoLiveCheckout({ productId: product.productId, amountCents: product.amountCents, orderId, owner: buyerIdentity, productKey: product.productKey, oneTime: true, analyticsMetadata: analyticsCheckoutMetadata(req, guestAnalyticsId(session.sessionHash)), buyerEmail, returnUrl }) : await createWaffoCheckout({
      productId: product.productId, currency: product.currency, buyerIdentity,
      successUrl: returnUrl,
      metadata: { ...analyticsCheckoutMetadata(req, guestAnalyticsId(session.sessionHash)), purchase_mode: "one_time", product_key: product.productKey, waffo_product_id: product.productId, order_id: orderId, site_id: site.id, waffo_store_id: process.env.WAFFO_STORE_ID?.trim() || "" },
      orderMerchantExternalId: orderId, language: "en", idempotencyKey: waffoCheckoutIdempotencyKey(orderId),
    });
    if (provider === "dodo") await linkOneTimeGateway(orderId, JSON.stringify({ provider, sessionId: checkout.sessionId }));
    else await linkOneTimeGateway(orderId, checkout.sessionId).catch(() => {});
    const response = NextResponse.json({ url: checkout.checkoutUrl, orderId });
    if (session.cookieValue) setOneTimeSessionCookie(response, session.cookieValue);
    return response;
  } catch (error) {
    console.error("one-time checkout failed", provider === "dodo" ? "DODO_CHECKOUT_ERROR" : error instanceof Error ? error.message.slice(0, 120) : "UNKNOWN");
    const response = fail("WAFFO_ERROR", 502);
    if (session.cookieValue) setOneTimeSessionCookie(response, session.cookieValue);
    return response;
  }
}
