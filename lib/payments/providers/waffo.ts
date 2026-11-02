import {
  WaffoPancake,
  verifyWebhook,
  type WebhookEvent,
  type WebhookEventData,
  type AuthenticatedCheckoutResult,
  type CashierLanguage,
} from "@waffo/pancake-ts";

/**
 * Waffo Pancake 官方 SDK 封装(服务端专用)。
 *
 * - 只从环境变量读取商户凭证,绝不硬编码;任何日志都不输出密钥内容/前缀/后缀或可重建片段。
 * - WAFFO_PRIVATE_KEY 支持完整 PEM、整份 PEM 的 Base64 或 PKCS#8 单行 base64。
 * - 本文件不得被客户端组件导入(Node.js runtime + 私钥)。
 */

const MERCHANT_ID = () => (process.env.WAFFO_MERCHANT_ID || "").trim();

export type WaffoEnv = "test" | "prod";

/** 网关环境:WAFFO_ENV=sandbox → test,其余(含未配置) → prod */
export function waffoEnvironment(): WaffoEnv {
  return process.env.WAFFO_ENV === "sandbox" ? "test" : "prod";
}

/** 归一化为 PEM;支持整份 PEM / 整份 PEM 的 Base64 / 裸 PKCS#8 base64 主体 */
function toPem(raw: string | undefined): string | null {
  if (!raw) return null;
  const value = raw.trim().replace(/\r\n/g, "\n");
  if (!value) return null;
  if (value.includes("-----BEGIN")) return value;

  // 可能是整份 PEM 的 Base64 编码
  const decoded = Buffer.from(value, "base64").toString("utf8").trim();
  if (decoded.includes("-----BEGIN")) return decoded;

  // 裸 PKCS#8 base64 主体:补 PEM 头尾
  const body = value.replace(/\s+/g, "");
  if (!body) return null;
  return `-----BEGIN PRIVATE KEY-----\n${body}\n-----END PRIVATE KEY-----`;
}

/** 解析商户私钥;失败返回 null(不抛错、不泄露内容) */
export function resolveWaffoPrivateKey(): string | null {
  return toPem(process.env.WAFFO_PRIVATE_KEY);
}

/** 商户凭证是否齐备(仅布尔诊断,不暴露任何密钥片段) */
export function waffoConfigured(): boolean {
  return Boolean(MERCHANT_ID() && resolveWaffoPrivateKey());
}

let cached: WaffoPancake | null = null;

/**
 * 构建官方 SDK 客户端。fetchImpl 用于按调用捕获响应头(如 429 的 Retry-After)
 * 或注入超时信号;不传时使用全局 fetch。凭证缺失时抛错,绝不回退手写实现。
 */
export function createWaffoClient(fetchImpl?: typeof fetch): WaffoPancake {
  const privateKey = resolveWaffoPrivateKey();
  const merchantId = MERCHANT_ID();
  if (!merchantId || !privateKey) throw new Error("WAFFO_NOT_CONFIGURED");
  return new WaffoPancake(
    fetchImpl ? { merchantId, privateKey, fetch: fetchImpl } : { merchantId, privateKey }
  );
}

/** 官方 SDK 客户端(懒加载)。凭证缺失时抛错,绝不回退手写实现。 */
export function waffoClient(): WaffoPancake {
  cached ??= createWaffoClient();
  return cached;
}

export interface WaffoCheckoutInput {
  productId: string;
  currency: string;
  /** 商家侧客户身份(绑定到 Neon Auth user id) */
  buyerIdentity: string;
  buyerEmail?: string;
  successUrl: string;
  /** 服务端写入的签名 metadata(user_id / product_key / waffo_product_id) */
  metadata: Record<string, string>;
  /** 本地订单 UUID(≤128 字符),webhook 回传时用于定位订单 */
  orderMerchantExternalId: string;
  language?: CashierLanguage;
  idempotencyKey?: string;
}

/**
 * Waffo 的 X-Idempotency-Key 只允许字母、数字、连字符和下划线。
 * 订单 UUID 本身稳定且唯一；使用连字符前缀，避免冒号被网关判为非法格式。
 */
export function waffoCheckoutIdempotencyKey(orderId: string): string {
  const key = `waffo-checkout-${orderId}`;
  if (!/^[A-Za-z0-9_-]{1,256}$/.test(key)) {
    throw new Error("WAFFO_IDEMPOTENCY_KEY_INVALID");
  }
  return key;
}

/** 创建带身份的托管收银台会话,返回支付跳转地址 */
export async function createWaffoCheckout(
  input: WaffoCheckoutInput
): Promise<AuthenticatedCheckoutResult> {
  return waffoClient().checkout.authenticated.create(
    {
      productId: input.productId,
      currency: input.currency,
      buyerIdentity: input.buyerIdentity,
      buyerEmail: input.buyerEmail,
      successUrl: input.successUrl,
      metadata: input.metadata,
      orderMerchantExternalId: input.orderMerchantExternalId,
      language: input.language,
    },
    input.idempotencyKey ? { idempotencyKey: input.idempotencyKey } : undefined
  );
}

/**
 * 校验并解析 Waffo Webhook(官方公钥内置;仅指定环境)。
 * 验签失败/时间戳过期会抛错 —— 调用方必须在任何业务写入之前完成本调用。
 */
export function verifyWaffoWebhook(
  rawBody: string,
  signatureHeader: string | null
): WebhookEvent<WebhookEventData> {
  return verifyWebhook<WebhookEventData>(rawBody, signatureHeader, {
    environment: waffoEnvironment(),
  });
}
