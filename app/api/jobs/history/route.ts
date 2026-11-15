import { NextRequest, NextResponse, connection } from "next/server";
import { getVerifiedAuthUser } from "@/lib/auth";
import { listOwnedRealJobs } from "@/lib/jobs/service";
import { historyItem } from "@/lib/jobs/history";

const headers = { "Cache-Control": "private, no-store" };
export async function GET(request: NextRequest) {
  await connection();
  let user;
  try { user = await getVerifiedAuthUser(); }
  catch { return NextResponse.json({ error: "AUTH_SERVICE_UNAVAILABLE" }, { status: 503, headers }); }
  if (!user) return NextResponse.json({ error: "AUTH_REQUIRED" }, { status: 401, headers });
  const value = Number(request.nextUrl.searchParams.get("page") ?? 1);
  const page = Number.isSafeInteger(value) && value > 0 ? Math.min(value, 100_000) : 1;
  try {
    const result = await listOwnedRealJobs(user.id, page, 6);
    return NextResponse.json({ jobs: result.jobs.map(historyItem), total: result.total, page, pageSize: 6 }, { headers });
  } catch {
    return NextResponse.json({ error: "HISTORY_UNAVAILABLE" }, { status: 503, headers });
  }
}
