import { NextRequest, NextResponse } from "next/server";
import { resolveRequestIdentity } from "@/lib/auth";
import { getOwnedJob } from "@/lib/jobs/service";
import { isDevTestUser } from "@/lib/config/dev";
import { getBalance } from "@/lib/jobs/credits";

export const maxDuration = 300;

function progressOf(status: string, errorCode: string | null): number {
  if (status === "succeeded") return 100;
  if (status === "failed") return 100;
  if (errorCode) return 100;
  if (status === "queued") return 20;
  if (status === "processing") return 55;
  return 10;
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ jobId: string }> }
) {
  const identity = await resolveRequestIdentity(req);
  if (identity.authRequired) {
    // Temporary Neon Auth service failure: return 503 so the frontend keeps polling
    // instead of showing "session expired". Real session expiry (no temporary failure
    // flag) returns 401 as before.
    if (identity.authTemporaryFailure) {
      return NextResponse.json({ error: "AUTH_TEMPORARY_FAILURE" }, { status: 503 });
    }
    return NextResponse.json({ error: "AUTH_REQUIRED" }, { status: 401 });
  }
  const userId = identity.userId;
  if (!userId) return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
  const { jobId } = await params;

  const owned = await getOwnedJob(jobId, userId);
  if (!owned) return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });

  // 查询接口只读数据库；Provider 轮询与结果保存由受保护的后台回收任务负责。
  const job = owned;

  const payload: Record<string, unknown> = {
    jobId: job.id,
    status: job.status,
    progress: progressOf(job.status, job.errorCode),
    mock: job.mock,
    unlimited: isDevTestUser(userId),
    refunded: job.creditsRefunded > 0,
    errorCode: job.errorCode,
    templateId: job.templateId,
    durationSeconds: job.durationSeconds,
    resolution: job.quality,
  };

  if (job.status === "failed" || job.status === "succeeded") {
    payload.balance = await getBalance(userId);
  }
  if (job.status === "succeeded") {
    payload.result = {
      audioUrl: `/api/download/${job.id}?v=audio`,
      silentUrl: job.resultSilentRef ? `/api/download/${job.id}?v=silent` : null,
      posterUrl: job.posterRef ? `/api/download/${job.id}?v=poster` : null,
    };
  }
  return NextResponse.json(payload);
}
