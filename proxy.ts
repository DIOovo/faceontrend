import { NextRequest, NextResponse } from "next/server";
import { neonAuth, neonAuthConfigured } from "@/lib/auth";
import { generationTemplates } from "@/lib/config/generationTemplates";

const publicTemplateSlugs = new Set(
  generationTemplates
    .filter((template) => template.isActive || template.display.publicPage === true)
    .flatMap((template) => [template.id, ...(template.display.legacySlugs ?? [])]),
);

// Official Neon middleware exchanges the OAuth session verifier before our
// callback reads the session. Public pages and guest checkout stay unprotected.
export function proxy(request: NextRequest) {
  if (request.nextUrl.pathname.startsWith("/templates/")) {
    const slug = request.nextUrl.pathname.slice("/templates/".length);
    if (!publicTemplateSlugs.has(slug)) {
      return new NextResponse("Not Found", {
        status: 404,
        headers: { "Content-Type": "text/plain; charset=utf-8", "X-Robots-Tag": "noindex" },
      });
    }
    return NextResponse.next();
  }
  if (!neonAuthConfigured()) return NextResponse.next();
  return neonAuth().middleware()(request);
}

export const config = { matcher: ["/api/auth/callback", "/templates/:slug"] };
