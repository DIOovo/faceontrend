import { NextResponse } from "next/server";
import { getVerifiedAuthUser } from "@/lib/auth";
import { getLatestOwnedRealJob } from "@/lib/jobs/service";
import { getBalance } from "@/lib/jobs/credits";

export const maxDuration = 300;

export async function GET() {
  let user;
  try {
    user = await getVerifiedAuthUser();
  } catch (error) {
    console.error("jobs latest auth error", error instanceof Error ? error.message : "unknown");
    return NextResponse.json({ error: "AUTH_SERVICE_UNAVAILABLE" }, { status: 503 });
  }
  if (!user) return NextResponse.json({ error: "AUTH_REQUIRED" }, { status: 401 });

  const owned = await getLatestOwnedRealJob(user.id);
  if (!owned) return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
  // 查询接口只读数据库；关闭浏览器不会影响后台回收。
  const job = owned;

  return NextResponse.json({
    jobId: job.id,
    status: job.status,
    mock: job.mock,
    refunded: job.creditsRefunded > 0,
    errorCode: job.errorCode,
    templateId: job.templateId,
    durationSeconds: job.durationSeconds,
    resolution: job.quality,
    balance:
      job.status === "succeeded" || job.status === "failed"
        ? await getBalance(user.id)
        : undefined,
    result:
      job.status === "succeeded"
        ? {
            audioUrl: `/api/download/${job.id}?v=audio`,
            silentUrl: job.resultSilentRef ? `/api/download/${job.id}?v=silent` : null,
            posterUrl: job.posterRef ? `/api/download/${job.id}?v=poster` : null,
          }
        : undefined,
  });
}
