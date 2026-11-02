import { NextRequest, NextResponse } from "next/server";
import { neonAuth, neonAuthConfigured } from "@/lib/auth";
import { safeInternalPath } from "@/lib/authRedirect";
import { site } from "@/lib/config/site";

/** 发起 Google OAuth(PKCE)。?next= 仅接受站内路径,登录成功后回跳。 */
export async function GET(req: NextRequest) {
  if (!neonAuthConfigured()) {
    return NextResponse.redirect(new URL("/account?error=AUTH_UNAVAILABLE", req.nextUrl.origin));
  }
  const next = safeInternalPath(req.nextUrl.searchParams.get("next"));
  // 回调地址只用显式配置的 site.url,不取请求 Host/Origin(防伪造 Host 污染 redirect_to);
  // Neon Auth 侧 callback allow-list 兜底校验。站内错误回跳仍用请求 origin(相对跳转,无令牌经手)。
  const redirectTo = new URL("/api/auth/callback", site.url);
  if (next) redirectTo.searchParams.set("next", next);
  const { data, error } = await neonAuth().signIn.social({ provider: "google", callbackURL: redirectTo.toString() });
  if (error || !data.url) {
    console.error("oauth start error", error?.message);
    return NextResponse.redirect(new URL("/account?error=AUTH_START_FAILED", req.nextUrl.origin));
  }
  return NextResponse.redirect(data.url);
}
