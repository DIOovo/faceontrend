import { NextRequest, NextResponse } from "next/server";
import { getOneTimeOrder, getOwnedOneTimeOrder } from "@/lib/one-time/store";
import { readOneTimeSession, verifyDownloadToken } from "@/lib/one-time/session";
import { getJobStore } from "@/lib/jobs/store";
import { createDownloadRedirect, getObject } from "@/lib/storage";
import { site } from "@/lib/config/site";
import { canAccessOneTimeResult } from "@/lib/one-time/downloadPolicy";

export async function GET(req: NextRequest, { params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params;
  const order = await getOneTimeOrder(orderId);
  const jobId = order?.currentGenerationJobId;
  const sessionHash = readOneTimeSession(req);
  const sessionOwned = sessionHash ? Boolean(await getOwnedOneTimeOrder(orderId, sessionHash)) : false;
  const legacyTokenValid = order?.deliveryMode === "email" && jobId ? verifyDownloadToken(orderId, jobId, req.nextUrl.searchParams.get("token")) : false;
  if (!order || !jobId || !canAccessOneTimeResult(order, sessionOwned, legacyTokenValid)) {
    return new NextResponse("Not found", { status: 404 });
  }
  const job = await getJobStore().get(jobId);
  if (!job || job.oneTimeOrderId !== order.id || job.status !== "succeeded" || !job.resultAudioRef) return new NextResponse("Not found", { status: 404 });
  const downloadName = `${site.downloadFilePrefix}-${job.id.slice(0,8)}.mp4`;
  const forceDownload = req.nextUrl.searchParams.get("download") === "1";
  if (job.resultAudioRef.startsWith("r2:")) {
    const signed = await createDownloadRedirect(job.resultAudioRef, 600, forceDownload ? downloadName : undefined);
    if (!signed) return new NextResponse("Sign failed", { status: 500 });
    const response = NextResponse.redirect(signed, 302);
    response.headers.set("Cache-Control", "private, no-store");
    return response;
  }
  // Never buffer a remote or historical result through a Vercel function.
  if (!job.resultAudioRef.startsWith("mock:") || process.env.NODE_ENV === "production") return new NextResponse("Not found", { status: 404 });
  const object = await getObject(job.resultAudioRef);
  if (!object) return new NextResponse("Not found", { status: 404 });
  return new NextResponse(new Uint8Array(object.data), { headers: { "Content-Type": object.contentType, "Content-Disposition": `${forceDownload ? "attachment" : "inline"}; filename="${downloadName}"`, "Cache-Control": "private, no-store" } });
}
