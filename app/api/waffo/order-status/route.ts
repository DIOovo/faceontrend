import { NextRequest } from "next/server";
import { getVerifiedAuthUser } from "@/lib/auth";
import { databaseConfigured, query, table } from "@/lib/database";
import { privateNoStoreJson } from "@/lib/http/privateNoStoreJson";

/**
 * 支付返回后的真实订单状态查询(GET /api/waffo/order-status?order=<uuid>)。
 * 强登录 + 归属校验:只返回当前登录用户自己的订单。
 * success URL 只是回跳地址,不是支付成功证明 —— 前端以本接口为准。
 */

export async function GET(req: NextRequest) {
  let user;
  try {
    user = await getVerifiedAuthUser();
  } catch (error) {
    console.error("order-status auth error", error instanceof Error ? error.message : "unknown");
    return privateNoStoreJson({ error: "AUTH_SERVICE_UNAVAILABLE" }, { status: 503 });
  }
  if (!user || !databaseConfigured) {
    return privateNoStoreJson({ error: "LOGIN_REQUIRED" }, { status: 401 });
  }

  const orderId = req.nextUrl.searchParams.get("order") || "";
  if (!orderId) return privateNoStoreJson({ error: "BAD_ORDER" }, { status: 400 });

  let order;
  try { order = (await query(`select id,user_id,credits,status from ${table("payment_orders")} where id=$1`, [orderId])).rows[0]; }
  catch (error) {
    console.error("order status query error", error instanceof Error ? error.message : "unknown");
    return privateNoStoreJson({ error: "INTERNAL_ERROR" }, { status: 500 });
  }
  if (!order || order.user_id !== user.id) {
    return privateNoStoreJson({ error: "NOT_FOUND" }, { status: 404 });
  }

  return privateNoStoreJson({
    orderId: order.id,
    status: order.status,
    credits: order.credits,
  });
}
