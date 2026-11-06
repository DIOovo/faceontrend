import { NextRequest, NextResponse } from "next/server";
import { normalizeAspectRatio, normalizeDuration, normalizeResolution } from "@/lib/config/credits";
import { requireOneTimeTemplate } from "@/lib/one-time/validation";
import { getOrCreateOneTimeSession, setOneTimeSessionCookie } from "@/lib/one-time/session";
import { createDodoTestCheckout, dodoTestAccessAllowed, dodoTestEnabled } from "@/lib/payments/providers/dodo";

const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

export async function POST(req: NextRequest) {
  if (!dodoTestEnabled()) return fail("DODO_TEST_DISABLED", 503);
  if (!dodoTestAccessAllowed(req.headers.get("x-dodo-test-token"))) return fail("FORBIDDEN", 403);
  if (!req.headers.get("content-type")?.includes("application/json")) return fail("JSON_REQUIRED", 415);
  const body: unknown = await req.json().catch(() => null);
  if (!body || typeof body !== "object" || Array.isArray(body) ||
    Object.keys(body).some((key) => !["templateId", "duration", "resolution", "aspectRatio"].includes(key))) {
    return fail("BAD_REQUEST", 400);
  }
  const input = body as Record<string, unknown>;
  const templateId = typeof input.templateId === "string" ? input.templateId : "";
  const duration = normalizeDuration(typeof input.duration === "number" || typeof input.duration === "string" ? input.duration : null);
  const resolution = normalizeResolution(typeof input.resolution === "string" ? input.resolution : null);
  const aspectRatio = normalizeAspectRatio(typeof input.aspectRatio === "string" ? input.aspectRatio : null);
  if (!duration || !resolution || !aspectRatio) return fail("SPEC_NOT_AVAILABLE", 400);
  try { requireOneTimeTemplate(templateId, duration, resolution, aspectRatio); }
  catch { return fail("TEMPLATE_NOT_READY", 409); }
  const session = getOrCreateOneTimeSession(req);
  if (!session) return fail("ONE_TIME_SESSION_NOT_CONFIGURED", 503);
  try {
    const checkout = await createDodoTestCheckout({ template_id: templateId, duration: String(duration), resolution, aspect_ratio: aspectRatio });
    const response = NextResponse.json(checkout);
    if (session.cookieValue) setOneTimeSessionCookie(response, session.cookieValue);
    return response;
  } catch {
    // SDK errors can contain credentials, customer details, or hosted checkout URLs.
    console.error("Dodo test checkout unavailable");
    return fail("DODO_TEST_CHECKOUT_UNAVAILABLE", 502);
  }
}
