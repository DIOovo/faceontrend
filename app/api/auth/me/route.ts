import { NextResponse } from "next/server";
import { getVerifiedAuthUser, neonAuthConfigured, type AuthUser } from "@/lib/auth";

/**
 * 导航登录状态(仅展示用):失败一律 loggedIn:false,不抛 401。
 * 付费数据绝不经此接口读取 —— 账户数据走 /api/account/summary(强登录)。
 */
export async function GET() {
  if (!neonAuthConfigured()) {
    return NextResponse.json({ loggedIn: false, authConfigured: false });
  }
  let user: AuthUser | null;
  try {
    user = await getVerifiedAuthUser();
  } catch (error) {
    console.error("auth me error", error instanceof Error ? error.message : "unknown");
    return NextResponse.json({ loggedIn: false, authConfigured: true, authError: "SERVICE_UNAVAILABLE" });
  }
  if (!user) {
    return NextResponse.json({ loggedIn: false, authConfigured: true });
  }
  const email = user.email ?? null;
  const displayName = user.name || (email ? email.split("@")[0] : null);
  const avatarUrl = user.image || null;
  return NextResponse.json({
    loggedIn: true,
    authConfigured: true,
    user: { id: user.id, email, displayName, avatarUrl },
  });
}
