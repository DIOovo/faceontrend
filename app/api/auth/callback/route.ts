import { NextRequest, NextResponse } from "next/server";
import { getVerifiedAuthUser, neonAuthConfigured, recordLogin } from "@/lib/auth";
import { safeInternalPath } from "@/lib/authRedirect";
import { site } from "@/lib/config/site";
import { getSessionIdFromRequest } from "@/lib/session";

export async function GET(req: NextRequest) {
  if (!neonAuthConfigured()) return NextResponse.redirect(new URL("/account?error=AUTH_UNAVAILABLE", site.url));
  let user;
  try {
    user = await getVerifiedAuthUser();
  } catch (error) {
    console.error("auth callback error", error instanceof Error ? error.message : "unknown");
    return NextResponse.redirect(new URL("/account?error=AUTH_SERVICE_UNAVAILABLE", site.url));
  }
  if (!user) return NextResponse.redirect(new URL("/account?error=AUTH_EXCHANGE_FAILED", site.url));
  await recordLogin(user, getSessionIdFromRequest(req));
  const next = safeInternalPath(req.nextUrl.searchParams.get("next"), "/account");
  return NextResponse.redirect(new URL(next, site.url));
}
