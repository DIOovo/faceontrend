import { getVerifiedAuthUser } from "@/lib/auth";
import { databaseConfigured } from "@/lib/database";
import { getBalance } from "@/lib/jobs/credits";
import { privateNoStoreJson } from "@/lib/http/privateNoStoreJson";

/**
 * 当前登录用户积分余额(轻量端点):强登录,服务端按 auth.users.id 查询,
 * 不接收 user_id,不匿名回退。
 */
export async function GET() {
  let user;
  try {
    user = await getVerifiedAuthUser();
  } catch (error) {
    console.error("credits auth error", error instanceof Error ? error.message : "unknown");
    return privateNoStoreJson({ error: "AUTH_SERVICE_UNAVAILABLE" }, { status: 503 });
  }
  if (!user || !databaseConfigured) {
    return privateNoStoreJson({ error: "LOGIN_REQUIRED" }, { status: 401 });
  }
  try {
    const balance = await getBalance(user.id);
    return privateNoStoreJson({ credits: balance });
  } catch (e) {
    console.error("credits fetch error", e);
    return privateNoStoreJson({ error: "INTERNAL_ERROR" }, { status: 500 });
  }
}
