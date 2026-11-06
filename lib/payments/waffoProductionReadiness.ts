import { getConfiguredPlans, PLANS } from "../config/pricing.ts";
import { displayAmountToCents, resolveCatalogProduct } from "./catalog.ts";
import {
  createWaffoClient,
  waffoConfigured,
  waffoEnvironment,
} from "./providers/waffo.ts";

const CACHE_TTL_MS = 60_000;
const QUERY_TIMEOUT_MS = 8_000;

type ProductState = {
  id: string;
  status: string;
  hasProdVersion: boolean;
  prices?: Array<{ currency: string; priceInfo?: { amount?: string } }>;
};

type StoreState = {
  id: string;
  status: string;
  prodEnabled: boolean;
  onetimeProducts: ProductState[];
};

type ReadinessReason =
  | "ready"
  | "not_configured"
  | "not_production_environment"
  | "required_product_missing"
  | "store_not_found"
  | "store_not_active"
  | "production_not_enabled"
  | "product_not_active"
  | "product_not_published"
  | "product_price_mismatch"
  | "status_unavailable";

export type WaffoProductionReadiness = {
  ready: boolean;
  reason: ReadinessReason;
};

let cached: { expiresAt: number; value: WaffoProductionReadiness } | null = null;
let inFlight: Promise<WaffoProductionReadiness> | null = null;
let checkoutCached: { expiresAt: number; value: WaffoProductionReadiness } | null = null;
let checkoutInFlight: Promise<WaffoProductionReadiness> | null = null;

export type WaffoCheckoutProduct = {
  id: string;
  currency: string;
  amountCents: number;
};

function requiredProductIds(): string[] | null {
  const names: string[] = getConfiguredPlans().map((plan) => plan.productEnv);
  if (process.env.WAFFO_PRODUCT_ONE_TIME?.trim()) names.push("WAFFO_PRODUCT_ONE_TIME");
  const ids = names.map((name) => process.env[name]?.trim() || "");
  return ids.length > 0 && ids.every(Boolean) && new Set(ids).size === ids.length ? ids : null;
}

function requiredCheckoutProducts(): WaffoCheckoutProduct[] | null {
  const plans = getConfiguredPlans();
  if (plans.length !== PLANS.length) return null;
  const products = plans.map((plan) => resolveCatalogProduct(plan.id, "waffo"));
  if (products.some((product) => !product)) return null;
  const expected = products.map((product) => ({
    id: product!.productId,
    currency: product!.currency,
    amountCents: product!.amountCents,
  }));
  if (process.env.WAFFO_PRODUCT_ONE_TIME?.trim()) {
    const id = process.env.WAFFO_PRODUCT_ONE_TIME.trim();
    const amountCents = Number(process.env.ONE_TIME_PRICE_CENTS);
    const currency = (process.env.ONE_TIME_CURRENCY || "USD").trim().toUpperCase();
    if (!Number.isSafeInteger(amountCents) || amountCents <= 0 || !/^[A-Z]{3}$/.test(currency)) return null;
    expected.push({ id, currency, amountCents });
  }
  return new Set(expected.map((product) => product.id)).size === expected.length ? expected : null;
}

export function evaluateWaffoProductionReadiness(
  stores: StoreState[],
  productIds: string[],
  storeId?: string
): WaffoProductionReadiness {
  const required = new Set(productIds);
  const store = stores.find((candidate) => {
    if (storeId && candidate.id !== storeId) return false;
    const available = new Set(candidate.onetimeProducts.map((product) => product.id));
    return [...required].every((id) => available.has(id));
  });
  if (!store) return { ready: false, reason: "store_not_found" };
  if (store.status !== "active") return { ready: false, reason: "store_not_active" };
  if (!store.prodEnabled) return { ready: false, reason: "production_not_enabled" };

  const products = new Map(store.onetimeProducts.map((product) => [product.id, product]));
  for (const id of required) {
    const product = products.get(id);
    if (!product || product.status !== "active") {
      return { ready: false, reason: "product_not_active" };
    }
    if (!product.hasProdVersion) {
      return { ready: false, reason: "product_not_published" };
    }
  }
  return { ready: true, reason: "ready" };
}

export function evaluateWaffoCheckoutCatalogReadiness(
  stores: StoreState[],
  expectedProducts: WaffoCheckoutProduct[],
  storeId?: string,
): WaffoProductionReadiness {
  const base = evaluateWaffoProductionReadiness(stores, expectedProducts.map((product) => product.id), storeId);
  if (!base.ready) return base;
  const required = new Set(expectedProducts.map((product) => product.id));
  const store = stores.find((candidate) => {
    if (storeId && candidate.id !== storeId) return false;
    const available = new Set(candidate.onetimeProducts.map((product) => product.id));
    return [...required].every((id) => available.has(id));
  });
  if (!store) return { ready: false, reason: "store_not_found" };
  const products = new Map(store.onetimeProducts.map((product) => [product.id, product]));
  for (const expected of expectedProducts) {
    const price = products.get(expected.id)?.prices?.find(
      (item) => item.currency.toUpperCase() === expected.currency,
    );
    if (displayAmountToCents(price?.priceInfo?.amount) !== expected.amountCents) {
      return { ready: false, reason: "product_price_mismatch" };
    }
  }
  return { ready: true, reason: "ready" };
}

async function queryWaffoProductionReadiness(): Promise<WaffoProductionReadiness> {
  if (!waffoConfigured()) return { ready: false, reason: "not_configured" };
  if (waffoEnvironment() !== "prod") {
    return { ready: false, reason: "not_production_environment" };
  }
  const productIds = requiredProductIds();
  if (!productIds) return { ready: false, reason: "required_product_missing" };
  const storeId = process.env.WAFFO_STORE_ID?.trim();
  if (!storeId) return { ready: false, reason: "store_not_found" };

  try {
    const fetchWithTimeout: typeof fetch = (input, init) =>
      fetch(input, { ...init, signal: AbortSignal.timeout(QUERY_TIMEOUT_MS) });
    const response = await createWaffoClient(fetchWithTimeout).graphql.query<{ stores: StoreState[] }>({
      query: `query ProductionGenerationReadiness {
        stores {
          id
          status
          prodEnabled
          onetimeProducts {
            id
            status
            hasProdVersion
          }
        }
      }`,
    });
    if (response.errors?.length || !Array.isArray(response.data?.stores)) {
      return { ready: false, reason: "status_unavailable" };
    }
    return evaluateWaffoProductionReadiness(response.data.stores, productIds, storeId);
  } catch {
    return { ready: false, reason: "status_unavailable" };
  }
}

async function queryWaffoCheckoutCatalogReadiness(): Promise<WaffoProductionReadiness> {
  if (!waffoConfigured()) return { ready: false, reason: "not_configured" };
  if (waffoEnvironment() !== "prod") return { ready: false, reason: "not_production_environment" };
  const expectedProducts = requiredCheckoutProducts();
  if (!expectedProducts) return { ready: false, reason: "required_product_missing" };
  const storeId = process.env.WAFFO_STORE_ID?.trim();
  if (!storeId) return { ready: false, reason: "store_not_found" };
  try {
    const fetchWithTimeout: typeof fetch = (input, init) =>
      fetch(input, { ...init, signal: AbortSignal.timeout(QUERY_TIMEOUT_MS) });
    const response = await createWaffoClient(fetchWithTimeout).graphql.query<{ stores: StoreState[] }>({
      query: `query CheckoutCatalogReadiness {
        stores {
          id
          status
          prodEnabled
          onetimeProducts {
            id
            status
            hasProdVersion
            prices {
              currency
              priceInfo { amount }
            }
          }
        }
      }`,
    });
    if (response.errors?.length || !Array.isArray(response.data?.stores)) {
      return { ready: false, reason: "status_unavailable" };
    }
    return evaluateWaffoCheckoutCatalogReadiness(response.data.stores, expectedProducts, storeId);
  } catch {
    return { ready: false, reason: "status_unavailable" };
  }
}

/**
 * Authenticated Waffo production-readiness check. Both positive and negative
 * results expire quickly, so a newly approved store becomes usable without a
 * deployment while transient failures remain fail-closed.
 */
export async function getWaffoProductionReadiness(): Promise<WaffoProductionReadiness> {
  const now = Date.now();
  if (cached && cached.expiresAt > now) return cached.value;
  if (inFlight) return inFlight;

  inFlight = queryWaffoProductionReadiness()
    .then((value) => {
      cached = { value, expiresAt: Date.now() + CACHE_TTL_MS };
      return value;
    })
    .finally(() => {
      inFlight = null;
    });
  return inFlight;
}

export async function requireWaffoProductionGeneration(): Promise<void> {
  const status = await getWaffoProductionReadiness();
  if (status.ready) return;
  console.warn(JSON.stringify({ event: "waffo_generation_gate", ready: false, reason: status.reason }));
  throw new Error("GENERATION_TEMPORARILY_UNAVAILABLE");
}

/** New checkouts require exact remote/local price parity. Existing paid users
 * and recovery tasks continue to use the production-generation gate above. */
export async function requireWaffoCheckoutCatalogReady(): Promise<void> {
  const now = Date.now();
  if (checkoutCached && checkoutCached.expiresAt > now) {
    if (checkoutCached.value.ready) return;
    throw new Error(`WAFFO_CHECKOUT_NOT_READY:${checkoutCached.value.reason}`);
  }
  checkoutInFlight ??= queryWaffoCheckoutCatalogReadiness()
    .then((value) => {
      checkoutCached = { value, expiresAt: Date.now() + CACHE_TTL_MS };
      return value;
    })
    .finally(() => { checkoutInFlight = null; });
  const status = await checkoutInFlight;
  if (status.ready) return;
  console.warn(JSON.stringify({ event: "waffo_checkout_gate", ready: false, reason: status.reason }));
  throw new Error(`WAFFO_CHECKOUT_NOT_READY:${status.reason}`);
}

export function resetWaffoProductionReadinessCacheForTests() {
  cached = null;
  inFlight = null;
  checkoutCached = null;
  checkoutInFlight = null;
}
