import { NextRequest, NextResponse } from "next/server";
import { resolveRequestIdentity } from "@/lib/auth";
import { getOwnedJob } from "@/lib/jobs/service";
import { createDownloadRedirect, getObject } from "@/lib/storage";
import { site } from "@/lib/config/site";
import { getImageTemplate, nanoBanana } from "@/lib/config/nanoBanana";

const DISPOSITION_EXT: Record<string, string> = { audio: "mp4", silent: "mp4", poster: "jpg" };

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ assetId: string }> }
) {
  const identity = await resolveRequestIdentity(req);
  if (identity.authRequired) return new NextResponse("Unauthorized", { status: 401 });
  const userId = identity.userId;
  if (!userId) return new NextResponse("Not found", { status: 404 });
  const { assetId } = await params;
  const variant = req.nextUrl.searchParams.get("v") || "audio";
  if (!["audio", "silent", "poster", "image"].includes(variant)) {
    return new NextResponse("Bad request", { status: 400 });
  }

  const job = await getOwnedJob(assetId, userId);
  if (!job || job.status !== "succeeded") return new NextResponse("Not found", { status: 404 });

  const imageTemplate = getImageTemplate(job.templateId);
  if (imageTemplate || variant === "image") {
    if (!imageTemplate || variant !== "image" || !job.posterRef) {
      return new NextResponse("Not found", { status: 404 });
    }
    const label = job.templateId === nanoBanana.id ? "nano-banana" : "loading-screen";
    const name = req.nextUrl.searchParams.get("download") === "1" ? `faceontrend-${label}-${job.id.slice(0, 8)}.png` : undefined;
    const signed = await createDownloadRedirect(job.posterRef, 600, name);
    if (!signed) return new NextResponse("Sign failed", { status: 500 });
    const response = NextResponse.redirect(signed, 302);
    response.headers.set("Cache-Control", "private, no-store");
    return response;
  }

  const ref =
    variant === "audio" ? job.resultAudioRef : variant === "silent" ? job.resultSilentRef : job.posterRef;
  if (!ref) return new NextResponse("Not found", { status: 404 });

  // sample: 前缀 → public/ 下的沙盒样例;storage: → 私有桶签发短时 URL;mock: → 内存/磁盘流式返回
  if (ref.startsWith("sample:")) {
    const publicPath = ref.slice("sample:".length);
    const response = NextResponse.redirect(new URL(`/${publicPath}`, req.nextUrl.origin), 302);
    response.headers.set("Cache-Control", "private, no-store");
    return response;
  }
  if (ref.startsWith("storage:")) {
    const signed = await createDownloadRedirect(ref, 600);
    if (signed) {
      const response = NextResponse.redirect(signed, 302);
      response.headers.set("Cache-Control", "private, no-store");
      return response;
    }
    return new NextResponse("Sign failed", { status: 500 });
  }
  const obj = await getObject(ref);
  if (!obj) return new NextResponse("Not found", { status: 404 });
  return new NextResponse(new Uint8Array(obj.data), {
    headers: {
      "Content-Type": obj.contentType,
      "Content-Disposition": `attachment; filename="${site.downloadFilePrefix}-${job.id.slice(0, 8)}-${variant}.${DISPOSITION_EXT[variant]}"`,
      "Cache-Control": "private, no-store",
    },
  });
}
