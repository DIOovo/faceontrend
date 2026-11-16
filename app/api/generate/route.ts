import { NextRequest, NextResponse } from "next/server";
import { getVerifiedAuthUser } from "@/lib/auth";
import { AppError, createGeneration } from "@/lib/jobs/service";
import { isDevTestUser } from "@/lib/config/dev";
import { generationPublicEnabled } from "@/lib/config/features";
import { InsufficientCreditsError, getBalance } from "@/lib/jobs/credits";
import { getProvider, realGenerationEnabled } from "@/lib/providers";
import { videoConfigurationReady } from "@/lib/config/video";
import { getActiveTemplate, getTemplate } from "@/lib/config/templates";

export async function POST(req: NextRequest) {
  if (!generationPublicEnabled) {
    return NextResponse.json({ error: "GENERATION_NOT_AVAILABLE" }, { status: 503 });
  }
  // 公开生成绝不降级到 Mock。配置不完整时失败关闭，避免模拟结果被当成真实服务。
  if (!realGenerationEnabled) {
    return NextResponse.json({ error: "VIDEO_PROVIDER_NOT_CONFIGURED" }, { status: 503 });
  }
  let user;
  try {
    user = await getVerifiedAuthUser();
  } catch (error) {
    console.error("generate auth error", error instanceof Error ? error.message : "unknown");
    return NextResponse.json({ error: "AUTH_SERVICE_UNAVAILABLE" }, { status: 503 });
  }
  if (!user) {
    return NextResponse.json({ error: "AUTH_REQUIRED" }, { status: 401 });
  }
  const userId = user.id;

  try {
    const form = await req.formData();
    const templateId = (form.get("templateId") as string) || null;
    if (!templateId || !videoConfigurationReady(templateId)) {
      return NextResponse.json({ error: "SITE_NOT_CONFIGURED" }, { status: 503 });
    }
    const file = form.get("photo");
    const photo =
      file instanceof File && file.size > 0
        ? { data: Buffer.from(await file.arrayBuffer()), contentType: file.type || "image/jpeg" }
        : null;
    const additionalPhotos = await Promise.all(
      form.getAll("additionalPhotos").filter((item): item is File => item instanceof File && item.size > 0)
        .map(async (item) => ({ data: Buffer.from(await item.arrayBuffer()), contentType: item.type || "image/jpeg" }))
    );

    const job = await createGeneration({
      userId,
      templateId,
      duration: form.get("duration") as string | null,
      resolution: (form.get("resolution") as string) || null,
      aspectRatio: (form.get("aspectRatio") as string) || null,
      consent: form.get("consent") === "true",
      photo,
      additionalPhotos,
      photoSlots: String(form.get("photoSlots") ?? "")
        .split(",")
        .filter(Boolean)
        .map(Number),
      speedTransport: form.get("speedTransport"),
      fishCaptionEnabled: form.get("fishCaption"),
      fishCaptionSubject: form.get("fishCaptionSubject"),
      fishCaptionPronoun: form.get("fishCaptionPronoun"),
      simulateFail: form.get("simulateFail") === "true",
      idempotencyKey: req.headers.get("Idempotency-Key"),
    });

    return NextResponse.json({
      jobId: job.id,
      status: job.status,
      mock: job.mock,
      unlimited: isDevTestUser(userId),
      creditsRequired: job.creditsCharged,
      balance: await getBalance(userId),
    });
  } catch (e) {
    if (e instanceof AppError) {
      return NextResponse.json({ error: e.code }, { status: e.status });
    }
    if (e instanceof InsufficientCreditsError) {
      return NextResponse.json({ error: "INSUFFICIENT_CREDITS" }, { status: 402 });
    }
    console.error("generate error", e);
    return NextResponse.json({ error: "INTERNAL_ERROR" }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const requestedTemplateId = req.nextUrl.searchParams.get("templateId");
    const template = requestedTemplateId ? getTemplate(requestedTemplateId) : getActiveTemplate();
    if (!template) return NextResponse.json({ error: "TEMPLATE_NOT_FOUND" }, { status: 404 });
    const provider = await getProvider(template.providerOverride);
    return NextResponse.json({ provider: provider.name, mock: provider.mock, templateId: template.id });
  } catch {
    return NextResponse.json({ error: "VIDEO_PROVIDER_NOT_CONFIGURED" }, { status: 503 });
  }
}
