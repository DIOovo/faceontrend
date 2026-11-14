import { analyticsCheckoutMetadata } from "@/lib/analytics/pvuv";
import { selectedPaymentProvider, paymentProductSnapshot } from "@/lib/payments/paymentProvider";
import { createDodoLiveCheckout, dodoLiveConfigured, verifyDodoLiveProduct } from "@/lib/payments/providers/dodoLive";
import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { getVerifiedAuthUser } from "@/lib/auth";
import { databaseConfigured, query, table } from "@/lib/database";
import { creditPurchasesEnabled } from "@/lib/config/features";
import { site } from "@/lib/config/site";
import { resolveCatalogProduct } from "@/lib/payments/catalog";
import {
  createWaffoCheckout,
  waffoCheckoutIdempotencyKey,
  waffoConfigured,
} from "@/lib/payments/providers/waffo";
import { requireWaffoCheckoutCatalogReady } from "@/lib/payments/waffoProductionReadiness";

/**
 * Waffo 托管收银台会话创建(POST /api/waffo/checkout)。
 *
 * 信任边界:浏览器只提交 productKey;金额/币种/积分/Product ID 由服务端目录决定,
 * 用户身份只取经服务端验证的 Neon Auth user id。
 * 先落本地 pending 订单并把订单 UUID 作为 orderMerchantExternalId 交给 Waffo,
 * 这样即使后续保存会话关联失败,webhook 仍能凭订单 UUID 定位并入账(可恢复)。
 */

export async function POST(req: NextRequest) {
  // 公开购买开关:关闭时在鉴权/订单/收银台之前拦截
  if (!creditPurchasesEnabled) {
    return NextResponse.json({ error: "PURCHASES_NOT_AVAILABLE" }, { status: 503 });
  }

  const body = await req.json().catch(() => ({}));
  const product = resolveCatalogProduct(String(body?.productKey || ""));
  if (!product) return NextResponse.json({ error: "BAD_PRODUCT" }, { status: 400 });

  // 强制登录:积分购买只绑定经验证的登录身份,绝不回退匿名
  let user;
  try {
    user = await getVerifiedAuthUser();
  } catch (error) {
    console.error("waffo checkout auth error", error instanceof Error ? error.message : "unknown");
    return NextResponse.json({ error: "AUTH_SERVICE_UNAVAILABLE" }, { status: 503 });
  }
  if (!user) return NextResponse.json({ error: "LOGIN_REQUIRED" }, { status: 401 });

  if (!databaseConfigured) {
    return NextResponse.json({ error: "CHECKOUT_UNAVAILABLE" }, { status: 503 });
  }
  const provider = selectedPaymentProvider();
  if (provider === "waffo" ? !waffoConfigured() : !dodoLiveConfigured()) {
    return NextResponse.json({ error: "WAFFO_NOT_CONFIGURED" }, { status: 503 });
  }
  try {
    if (provider === "waffo") await requireWaffoCheckoutCatalogReady();
    else await verifyDodoLiveProduct(product.productId, product.amountCents);
  } catch {
    return NextResponse.json({ error: "CHECKOUT_NOT_ALLOWED" }, { status: 503 });
  }

  // 本地 pending 订单:金额/积分取自服务端目录,不信任前端
  const orderId = crypto.randomUUID();
  try {
    await query(`insert into ${table("payment_orders")} (id,user_id,plan_id,product_id,currency,amount_cents,credits,status) values ($1,$2,$3,$4,$5,$6,$7,'pending')`, [orderId,user.id,product.planId,paymentProductSnapshot(provider, product.productId),product.currency,product.amountCents,product.credits]);
  } catch (error) {
    console.error("waffo checkout order insert error", error instanceof Error ? error.message : "unknown");
    return NextResponse.json({ error: "ORDER_CREATE_FAILED" }, { status: 500 });
  }

  const base = site.url.replace(/\/$/, "");
  try {
    const result = provider === "dodo" ? await createDodoLiveCheckout({ productId: product.productId, amountCents: product.amountCents, orderId, owner: user.id, productKey: product.planId, oneTime: false, analyticsMetadata: analyticsCheckoutMetadata(req, user.id, user.email), buyerEmail: user.email, returnUrl: `${base}/pricing?checkout=success&order=${orderId}` }) : await createWaffoCheckout({
      productId: product.productId,
      currency: product.currency,
      buyerIdentity: user.id,
      buyerEmail: user.email ?? undefined,
      successUrl: `${base}/pricing?checkout=success&order=${orderId}`,
      metadata: {
        ...analyticsCheckoutMetadata(req, user.id, user.email),
        user_id: user.id,
        product_key: product.planId,
        waffo_product_id: product.productId,
        order_id: orderId,
        site_id: site.id,
        waffo_store_id: process.env.WAFFO_STORE_ID?.trim() || "",
      },
      orderMerchantExternalId: orderId,
      language: "en",
      idempotencyKey: waffoCheckoutIdempotencyKey(orderId),
    });

    // 保存会话关联:失败不影响支付(webhook 仍凭 order_id 定位);仅记录,不阻断返回
    const saveGateway = query(`update ${table("payment_orders")} set gateway_order_id=$2,updated_at=now() where id=$1`, [orderId,provider === "dodo" ? JSON.stringify({ provider, sessionId: result.sessionId }) : result.sessionId]);
    if (provider === "dodo") await saveGateway;
    else await saveGateway.catch((error) => console.error("waffo checkout link error", error instanceof Error ? error.message : "unknown"));

    return NextResponse.json({ url: result.checkoutUrl });
  } catch (e) {
    // 不把订单标记为 failed:无法确认网关侧是否已创建会话,保持 pending 避免已付款订单无法入账
    console.error("payment checkout unavailable", provider === "dodo" ? "DODO_CHECKOUT_ERROR" : e instanceof Error ? e.message : "unknown");
    return NextResponse.json({ error: "WAFFO_ERROR" }, { status: 502 });
  }
}
