import { callDatabaseFunction, databaseConfigured } from "../database";
import { isDevTestUser } from "../config/dev";

export class InsufficientCreditsError extends Error { constructor() { super("INSUFFICIENT_CREDITS"); } }

const SANDBOX_STARTING_CREDITS = 100;
type MemWallet = { balances: Map<string, number>; idem: Set<string> };
const globals = globalThis as unknown as { __aiVideoWallets?: MemWallet };
const mem = (globals.__aiVideoWallets ??= { balances: new Map(), idem: new Set() });
function memEnsure(userId: string) { if (!mem.balances.has(userId)) mem.balances.set(userId, SANDBOX_STARTING_CREDITS); return mem.balances.get(userId)!; }

export async function getBalance(userId: string) {
  if (!databaseConfigured) return memEnsure(userId);
  const result = await callDatabaseFunction<{ get_balance: number }>("get_balance", [userId]);
  return Number(result.rows[0]?.get_balance ?? 0);
}

export async function holdCredits(userId: string, amount: number, jobId: string) {
  if (isDevTestUser(userId)) return 0;
  const idem = `hold:${jobId}`;
  if (!databaseConfigured) {
    if (process.env.NODE_ENV === "production") throw new Error("DATABASE_NOT_CONFIGURED");
    if (mem.idem.has(idem)) return memEnsure(userId);
    const balance = memEnsure(userId); if (balance < amount) throw new InsufficientCreditsError();
    mem.balances.set(userId, balance - amount); mem.idem.add(idem); return balance - amount;
  }
  try {
    const result = await callDatabaseFunction<{ hold_credits: number }>("hold_credits", [userId, amount, jobId, idem]);
    return Number(result.rows[0]?.hold_credits ?? 0);
  } catch (error) { if (String(error).includes("INSUFFICIENT_CREDITS")) throw new InsufficientCreditsError(); throw error; }
}

export async function commitCredits(userId: string, amount: number, jobId: string) {
  if (isDevTestUser(userId) || amount === 0) return;
  if (!databaseConfigured) { if (process.env.NODE_ENV === "production") throw new Error("DATABASE_NOT_CONFIGURED"); return; }
  await callDatabaseFunction("commit_credits", [userId, amount, jobId, `commit:${jobId}`]);
}

export async function refundCredits(userId: string, amount: number, jobId: string) {
  if (isDevTestUser(userId)) return 0;
  const idem = `refund:${jobId}`;
  if (!databaseConfigured) {
    if (process.env.NODE_ENV === "production") throw new Error("DATABASE_NOT_CONFIGURED");
    if (mem.idem.has(idem)) return memEnsure(userId);
    const balance = memEnsure(userId) + amount; mem.balances.set(userId, balance); mem.idem.add(idem); return balance;
  }
  const result = await callDatabaseFunction<{ refund_credits: number }>("refund_credits", [userId, amount, jobId, idem]);
  return Number(result.rows[0]?.refund_credits ?? 0);
}

export async function purchaseCredits(userId: string, amount: number, orderId: string, idem: string) {
  if (!databaseConfigured) {
    if (process.env.NODE_ENV === "production") throw new Error("DATABASE_NOT_CONFIGURED");
    if (mem.idem.has(idem)) return memEnsure(userId);
    const balance = memEnsure(userId) + amount; mem.balances.set(userId, balance); mem.idem.add(idem); return balance;
  }
  const result = await callDatabaseFunction<{ purchase_credits: number }>("purchase_credits", [orderId, idem]);
  return Number(result.rows[0]?.purchase_credits ?? 0);
}

export async function reverseCreditPurchase(orderId: string, gatewayRefundId: string) {
  if (!databaseConfigured) throw new Error("DATABASE_NOT_CONFIGURED");
  const result = await callDatabaseFunction<{ reverse_credit_purchase: number }>("reverse_credit_purchase", [orderId, `waffo:refund:${gatewayRefundId}`]);
  return Number(result.rows[0]?.reverse_credit_purchase ?? 0);
}
