import { NextRequest, NextResponse } from "next/server";
import { neonAuth, neonAuthConfigured } from "@/lib/auth";
import { resolveTemplatePathname } from "@/lib/config/templateRoutes";

// Official Neon middleware exchanges the OAuth session verifier before our
// callback reads the session. Public pages and guest checkout stay unprotected.
export function proxy(request: NextRequest) {
  if (request.nextUrl.pathname.startsWith("/templates/")) {
    const route = resolveTemplatePathname(request.nextUrl.pathname);
    if (route.kind === "not-found") {
      return new NextResponse("Not Found", {
        status: 404,
        headers: { "Content-Type": "text/plain; charset=utf-8", "X-Robots-Tag": "noindex" },
      });
    }
    if (route.kind === "redirect") {
      // A cloned NextURL retains the request's trailingSlash formatting flag.
      const destination = new URL(request.url);
      destination.pathname = route.canonical.pathname;
      return NextResponse.redirect(destination, 301);
    }
    return NextResponse.next();
  }
  if (!neonAuthConfigured()) return NextResponse.next();
  return neonAuth().middleware()(request);
}

export const config = { matcher: ["/api/auth/callback", "/templates/:slug"] };
