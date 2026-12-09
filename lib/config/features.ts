// 公开功能开关是紧急停用门控。生产模板默认开启；只有显式 false 才关闭。
// 与 REAL_GENERATION_ENABLED(真实模型调用权限)相互独立,不得互相替代。
export const generationPublicEnabled =
  process.env.GENERATION_PUBLIC_ENABLED !== "false";
export const nanoBananaImageGenerationEnabled =
  process.env.NANO_BANANA_IMAGE_GENERATION_ENABLED === "true";
export const creditPurchasesEnabled =
  process.env.CREDIT_PURCHASES_ENABLED !== "false";
export const oneTimePurchaseEnabled =
  process.env.ONE_TIME_PURCHASE_ENABLED !== "false";
