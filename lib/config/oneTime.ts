import { selectedPaymentProvider } from "../payments/paymentProvider";
import { dodoLiveConfigured, dodoProductFor } from "../payments/providers/dodoLive";
import { databaseConfigured } from "../database";
import { r2Configured } from "../r2";
import { generationPublicEnabled, oneTimePurchaseEnabled } from "./features";
import { getTemplate, videoConfig, videoConfigurationReady } from "./video";
import { requireOneTimeTemplate } from "../one-time/validation";
import { realGenerationEnabled } from "../providers";
import { templateProviderReady } from "../providers/providerSelection";
import { waffoConfigured } from "../payments/providers/waffo";

export const ONE_TIME_PRODUCT_KEY = "generate-once";

function positiveInt(name: string, max: number): number | null {
  const value = Number(process.env[name]);
  return Number.isInteger(value) && value > 0 && value <= max ? value : null;
}

function validityDays(): number | null {
  if (process.env.ONE_TIME_PASS_VALID_DAYS?.trim() === "0") return 0;
  return positiveInt("ONE_TIME_PASS_VALID_DAYS", 365);
}

export function oneTimeProduct() {
  const dodo = selectedPaymentProvider() === "dodo" ? dodoProductFor("generate-once") : null;
  const productId = dodo?.productId ?? process.env.WAFFO_PRODUCT_ONE_TIME?.trim();
  const amountCents = dodo?.amountCents ?? positiveInt("ONE_TIME_PRICE_CENTS", 10_000_000);
  const validDays = validityDays();
  const currency = dodo?.currency ?? (process.env.ONE_TIME_CURRENCY || "USD").trim().toUpperCase();
  if (!productId || !amountCents || validDays === null || !/^[A-Z]{3}$/.test(currency)) return null;
  return { productKey: ONE_TIME_PRODUCT_KEY, productId, amountCents, currency, validDays } as const;
}

export function oneTimeSessionConfigured(): boolean {
  return (process.env.ONE_TIME_SESSION_SECRET?.trim().length || 0) >= 32;
}

export function oneTimeCheckoutReady(templateId?: string): boolean {
  const candidates = templateId ? [getTemplate(templateId)] : videoConfig.templates;
  const templateReady = candidates.some((template) =>
    templateProviderReady(template?.provider) &&
    template?.durationSeconds.some((duration) =>
      template.resolutions.some((resolution) => template.aspectRatios.some((aspect) => {
        try { requireOneTimeTemplate(template.id, duration, resolution, aspect); return true; }
        catch { return false; }
      }))
    )
  );
  return Boolean(
    oneTimePurchaseEnabled && generationPublicEnabled && realGenerationEnabled &&
    templateReady && videoConfigurationReady(templateId) && databaseConfigured && r2Configured && (selectedPaymentProvider() === "dodo" ? dodoLiveConfigured() : waffoConfigured()) && oneTimeProduct() &&
    oneTimeSessionConfigured()
  );
}
