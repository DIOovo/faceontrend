import { NextRequest, NextResponse } from "next/server";
import { neonAuth, neonAuthConfigured, recordLogin } from "@/lib/auth";
import { getSessionIdFromRequest } from "@/lib/session";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: NextRequest) {
  if (!neonAuthConfigured()) return NextResponse.json({ error: "AUTH_UNAVAILABLE" }, { status: 503 });
  const body = await req.json().catch(() => ({}));
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const otp = typeof body?.otp === "string" ? body.otp.trim() : "";
  if (!EMAIL_RE.test(email) || email.length > 254) return NextResponse.json({ error: "INVALID_EMAIL" }, { status: 400 });
  try {
    if (!otp) {
      const result = await neonAuth().emailOtp.sendVerificationOtp({ email, type: "sign-in" });
      if (result.error) throw result.error;
      return NextResponse.json({ ok: true, requiresOtp: true });
    }
    if (!/^\d{6}$/.test(otp)) return NextResponse.json({ error: "INVALID_OTP" }, { status: 400 });
    const result = await neonAuth().signIn.emailOtp({ email, otp });
    if (result.error || !result.data?.user) return NextResponse.json({ error: "INVALID_OTP" }, { status: 401 });
    await recordLogin(result.data.user, getSessionIdFromRequest(req));
    return NextResponse.json({ ok: true, authenticated: true });
  } catch (error) {
    console.error("email OTP error", error instanceof Error ? error.message : "unknown");
    return NextResponse.json({ error: "OTP_FAILED" }, { status: 502 });
  }
}
