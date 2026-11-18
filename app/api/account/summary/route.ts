import { readOneTimeSession } from "@/lib/one-time/session";
import { attachBrowserOrders } from "@/lib/one-time/store";
import type { NextRequest } from "next/server";
import { privateNoStoreJson } from "@/lib/http/privateNoStoreJson";
import { getVerifiedAuthUser } from "@/lib/auth";
import { databaseConfigured, query, table } from "@/lib/database";
import { getBalance } from "@/lib/jobs/credits";

export async function GET(req: NextRequest) {
  let user;
  try {
    user = await getVerifiedAuthUser();
  } catch (error) {
    console.error("account summary auth error", error instanceof Error ? error.message : "unknown");
    return privateNoStoreJson({ error: "AUTH_SERVICE_UNAVAILABLE" }, { status: 503 });
  }
  if (!user || !databaseConfigured) return privateNoStoreJson({ error: "LOGIN_REQUIRED" }, { status: 401 });
  try {
    const sessionHash=readOneTimeSession(req);
    if(sessionHash) await attachBrowserOrders(user.id,sessionHash);
    const [profileResult, balance, ordersResult] = await Promise.all([
      query(`select email,display_name,avatar_url,last_login_at from ${table("users")} where id=$1`, [user.id]),
      getBalance(user.id),
      query(`select id,plan_id,amount_cents,credits,status,created_at from ${table("payment_orders")} where user_id=$1 order by created_at desc limit 20`, [user.id]),
    ]);
    const profile = profileResult.rows[0];
    const email = user.email.toLowerCase();
    return privateNoStoreJson({
      user: {
        id: user.id,
        email: profile?.email ?? email,
        displayName: profile?.display_name ?? user.name ?? email.split("@")[0],
        avatarUrl: profile?.avatar_url ?? user.image ?? null,
        lastLoginAt: profile?.last_login_at ?? null,
        provider: null,
      },
      credits: balance,
      orders: ordersResult.rows.map((order) => ({ id: order.id, planId: order.plan_id, amountCents: order.amount_cents, credits: order.credits, status: order.status, createdAt: order.created_at })),
    });
  } catch (error) {
    console.error("account summary error", error instanceof Error ? error.message : "unknown");
    return privateNoStoreJson({ error: "INTERNAL_ERROR" }, { status: 500 });
  }
}
