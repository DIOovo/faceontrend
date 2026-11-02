import { NextResponse } from "next/server";
import { getVerifiedAuthUser } from "@/lib/auth";
import { databaseConfigured, query, table } from "@/lib/database";
import { getBalance } from "@/lib/jobs/credits";

export async function GET() {
  let user;
  try {
    user = await getVerifiedAuthUser();
  } catch (error) {
    console.error("account summary auth error", error instanceof Error ? error.message : "unknown");
    return NextResponse.json({ error: "AUTH_SERVICE_UNAVAILABLE" }, { status: 503 });
  }
  if (!user || !databaseConfigured) return NextResponse.json({ error: "LOGIN_REQUIRED" }, { status: 401 });
  try {
    const [profileResult, balance, ordersResult] = await Promise.all([
      query(`select email,display_name,avatar_url,last_login_at from ${table("users")} where id=$1`, [user.id]),
      getBalance(user.id),
      query(`select id,plan_id,amount_cents,credits,status,created_at from ${table("payment_orders")} where user_id=$1 order by created_at desc limit 20`, [user.id]),
    ]);
    const profile = profileResult.rows[0];
    const email = user.email.toLowerCase();
    return NextResponse.json({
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
    return NextResponse.json({ error: "INTERNAL_ERROR" }, { status: 500 });
  }
}
