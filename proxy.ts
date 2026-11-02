import { NextRequest, NextResponse } from "next/server";
import { neonAuth, neonAuthConfigured } from "@/lib/auth";

// Official Neon middleware exchanges the OAuth session verifier before our
// callback reads the session. Public pages and guest checkout stay unprotected.
export function proxy(request: NextRequest) {
  if (!neonAuthConfigured()) return NextResponse.next();
  return neonAuth().middleware()(request);
}

export const config = { matcher: ["/api/auth/callback"] };
