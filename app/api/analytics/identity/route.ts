import { NextRequest, NextResponse } from "next/server";
import { neonAuth, neonAuthConfigured } from "@/lib/auth";
import { readOneTimeSession } from "@/lib/one-time/session";
import { analyticsId, analyticsExcluded, analyticsVisitor, guestAnalyticsId, reportAnalytics } from "@/lib/analytics/pvuv";
const json = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: { "cache-control": "private, no-store" } });
export async function POST(req: NextRequest) {
  if (req.headers.get("origin") !== req.nextUrl.origin) return json({ error: "INVALID_ORIGIN" }, 403);
  if (req.cookies.get("faceontrend_analytics_optout")?.value === "1") return json({ excluded: true });
  try {
    const session = neonAuthConfigured() ? await neonAuth().getSession() : null;
    if (session?.error) return json({ error: "UNAVAILABLE" }, 503);
    const user = session?.data?.user;
    const visitor = analyticsVisitor(req);
    const guest = readOneTimeSession(req);
    const userId = user?.id ? String(user.id) : guest ? guestAnalyticsId(guest) : visitor ? analyticsId("browser", visitor) : null;
    if (!userId) return json({ userId: null, excluded: false });
    if (analyticsExcluded(userId, user?.email)) return json({ excluded: true });
    const now = Date.now();
    const identities = [...new Set([user?.id ? String(user.id) : null, guest ? guestAnalyticsId(guest) : null].filter((x): x is string => Boolean(x)))];
    // Link both the signed-in account and independent guest pass to this visitor.
    const events = identities.map(id => reportAnalytics({ name: "identified", id: analyticsId("identified", id, visitor ?? "", new Date(now).toISOString().slice(0, 10)), user_id: id, visitor_id: visitor }));
    const created = user ? new Date(user.createdAt).getTime() : NaN;
    const since = Date.parse(process.env.PVUV_TRACKING_SINCE ?? "");
    if (user && Number.isFinite(since) && created >= since && created <= now && now - created < 7 * 86400_000) events.push(reportAnalytics({ name: "signup", id: analyticsId("signup", String(user.id)), user_id: String(user.id), visitor_id: visitor, ts: created }));
    await Promise.all(events);
    return json({ userId, excluded: false });
  } catch { return json({ error: "UNAVAILABLE" }, 503); }
}
