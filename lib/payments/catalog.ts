import { selectedPaymentProvider, type PaymentProvider } from "./paymentProvider.ts";
import { dodoProductFor } from "./providers/dodoLive.ts";
import { CHECKOUT_CURRENCY, PLANS, getConfiguredPlan, type PlanId } from "../config/pricing.ts";
export { CHECKOUT_CURRENCY } from "../config/pricing.ts";

/**
 * 服务端唯一商品目录:productKey(planId) → Waffo Product ID / 价格 / 积分。
 * 浏览器只能提交 productKey;金额、币种、积分与 Product ID 全部在服务端解析。
 * Product ID 不是密钥,允许在代码中作为兜底默认值;可在 Vercel 用同名环境变量覆盖。
 */

const PRODUCT_ID_ENV: Record<PlanId, string> = Object.fromEntries(
  PLANS.map((plan) => [plan.id, plan.productEnv])
) as Record<PlanId, string>;

const HISTORICAL_PRODUCTS: Record<string, CatalogProduct> = {};

/** 仅历史订单校验用(webhook);resolveCatalogProduct 才是可购买目录 */
export function resolveHistoricalProduct(planId: string): CatalogProduct | null {
  return Object.hasOwn(HISTORICAL_PRODUCTS, planId) ? HISTORICAL_PRODUCTS[planId] : null;
}

export interface CatalogProduct {
  planId: string;
  productId: string;
  amountCents: number;
  credits: number;
  currency: string;
}

function productIdFor(planId: PlanId): string {
  return (process.env[PRODUCT_ID_ENV[planId]] || "").trim();
}

/** 按 productKey 解析商品;非法 key 返回 null */
export function resolveCatalogProduct(productKey: string, provider: PaymentProvider = selectedPaymentProvider()): CatalogProduct | null {
  if (provider === "dodo") {
    const p = dodoProductFor(productKey);
    return p && productKey !== "generate-once" ? { planId: productKey, ...p } : null;
  }
  const basePlan = PLANS.find((p) => p.id === productKey);
  if (!basePlan) return null;
  const plan = getConfiguredPlan(basePlan.id);
  if (!plan) return null;
  const productId = productIdFor(basePlan.id);
  if (!productId) return null;
  return {
    planId: plan.id,
    productId,
    amountCents: Math.round(plan.priceUsd * 100),
    credits: plan.credits,
    currency: CHECKOUT_CURRENCY,
  };
}

/** 反向映射:Waffo Product ID → 目录条目(webhook 校验商品一致性) */
export function resolveCatalogProductById(productId: string): CatalogProduct | null {
  if (!productId) return null;
  for (const plan of PLANS) {
    if (productIdFor(plan.id) === productId) return resolveCatalogProduct(plan.id, "waffo");
  }
  return null;
}

/** 展示金额字符串(如 "9.99")→ 最小货币单位(分)。非法值返回 null。 */
export function displayAmountToCents(amount: string | undefined | null): number | null {
  if (amount == null) return null;
  const match = String(amount).trim().match(/^(?:[A-Z]{3}\s*|[$€£¥]\s*)?([+-]?\d+(?:\.\d{1,2})?)$/i);
  if (!match) return null;
  const value = Number(match[1]);
  if (!Number.isFinite(value)) return null;
  return Math.round(value * 100);
}
