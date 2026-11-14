import { NextResponse } from "next/server";
import { neonAuth, neonAuthConfigured } from "@/lib/auth";

export async function POST() {
  if (neonAuthConfigured()) {
    try {
      const result = await neonAuth().signOut();
      if (result.error) return NextResponse.json({ error: "SIGN_OUT_FAILED" }, { status: 502 });
    } catch (e) {
      console.error("signOut error", e);
      return NextResponse.json({ error: "SIGN_OUT_FAILED" }, { status: 502 });
    }
  }
  const response = NextResponse.json({ ok: true });
  response.cookies.set("_pv_uid", "", { path: "/", maxAge: 0, secure: process.env.NODE_ENV === "production", sameSite: "lax" });
  return response;
}
