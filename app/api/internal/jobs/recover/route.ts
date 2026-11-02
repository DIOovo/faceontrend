import { NextRequest, NextResponse } from "next/server";
import { recoverActiveRealJobs } from "@/lib/jobs/service";
import { isRecoveryRequestAuthorized } from "@/lib/jobs/recoveryAuth";
import { recoverOneTimeDeliveries } from "@/lib/one-time/delivery";
import { claimExpiredOneTimeUploads, markOneTimePhotoCleaned, releaseStalledOneTimeSubmissions } from "@/lib/one-time/store";
import { deleteObject } from "@/lib/storage";
import { decodePhotoStorageRefs } from "@/lib/generation/inputPhotos";

export const maxDuration = 120;

function json(body: Record<string, unknown>, status = 200) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
}

async function recover(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || secret.length < 16) {
    return json({ error: "JOB_RECOVERY_NOT_CONFIGURED" }, 503);
  }
  if (!isRecoveryRequestAuthorized(req.headers.get("authorization"), secret)) {
    return json({ error: "UNAUTHORIZED" }, 401);
  }

  try {
    const summary = await recoverActiveRealJobs();
    const oneTimeDelivery = await recoverOneTimeDeliveries();
    const stalledOneTimeReleased = await releaseStalledOneTimeSubmissions();
    const expiredOneTime = await claimExpiredOneTimeUploads();
    let expiredOneTimeDeleted = 0;
    for (const item of expiredOneTime) {
      await Promise.all(decodePhotoStorageRefs(item.photoStorageRef).map((ref) => deleteObject(ref))).then(async () => { await markOneTimePhotoCleaned(item.orderId); expiredOneTimeDeleted += 1; }).catch(() => {});
    }
    return json({ ok: true, ...summary, oneTimeDelivery, stalledOneTimeReleased, expiredOneTimeDeleted });
  } catch (error) {
    console.error(
      "job recovery batch failed",
      error instanceof Error ? error.message.slice(0, 200) : "UNKNOWN"
    );
    return json({ error: "JOB_RECOVERY_FAILED" }, 500);
  }
}

// Vercel Cron invokes configured paths with GET. Keep POST for the existing
// external/manual scheduler contract; both methods use the same auth checks.
export const GET = recover;
export const POST = recover;
