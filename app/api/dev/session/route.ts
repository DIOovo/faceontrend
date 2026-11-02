import { NextResponse } from "next/server";
import { SESSION_COOKIE, sessionTokenFor } from "@/lib/session";
import {
  DEV_TEST_USER_ID,
  devUnlimitedCreditsEnabled,
  registerDevTestSession,
} from "@/lib/config/dev";

/**
 * 仅本地开发:为固定测试身份签发会话 Cookie,配合 DEV_UNLIMITED_CREDITS=1 实现无限测试积分。
 * 生产环境(NODE_ENV=production)恒 404,即使误设环境变量也不可用。
 */
export async function GET() {
  if (!devUnlimitedCreditsEnabled()) {
    return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
  }
  registerDevTestSession();
  const res = NextResponse.json({ unlimited: true });
  res.cookies.set(SESSION_COOKIE.name, sessionTokenFor(DEV_TEST_USER_ID), SESSION_COOKIE.options);
  return res;
}
