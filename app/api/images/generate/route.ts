import { NextRequest, NextResponse } from "next/server";
import { getVerifiedAuthUser } from "@/lib/auth";
import { nanoBanana } from "@/lib/config/nanoBanana";
import { getBalance, InsufficientCreditsError } from "@/lib/jobs/credits";
import { AppError, createGeneration, nanoBananaGenerationReady } from "@/lib/jobs/service";

export async function GET() {
  if (!nanoBananaGenerationReady()) {
    return NextResponse.json({ error: "IMAGE_GENERATION_NOT_CONFIGURED" }, { status: 503 });
  }
  return NextResponse.json({ provider: "replicate", templateId: nanoBanana.id });
}

export async function POST(req: NextRequest) {
  if (!nanoBananaGenerationReady()) {
    return NextResponse.json({ error: "IMAGE_GENERATION_NOT_CONFIGURED" }, { status: 503 });
  }

  let user;
  try {
    user = await getVerifiedAuthUser();
  } catch {
    return NextResponse.json({ error: "AUTH_SERVICE_UNAVAILABLE" }, { status: 503 });
  }
  if (!user) {
    return NextResponse.json({ error: "AUTH_REQUIRED" }, { status: 401 });
  }

  try {
    const form = await req.formData();
    if (form.get("templateId") !== nanoBanana.id) {
      return NextResponse.json({ error: "TEMPLATE_INACTIVE" }, { status: 400 });
    }
    if (form.has("additionalPhotos") || form.getAll("photo").length > 1) {
      return NextResponse.json({ error: "TOO_MANY_PHOTOS" }, { status: 400 });
    }
    const file = form.get("photo");
    if (file !== null && !(file instanceof File && file.size > 0)) {
      return NextResponse.json({ error: "BAD_FILE_TYPE" }, { status: 400 });
    }
    if (file && file.size > nanoBanana.maxPhotoBytes) {
      return NextResponse.json({ error: "FILE_TOO_LARGE" }, { status: 400 });
    }

    const resolution = form.get("resolution");
    const aspectRatio = form.get("aspectRatio");
    const job = await createGeneration({
      userId: user.id,
      templateId: nanoBanana.id,
      imagePrompt: form.get("prompt"),
      duration: null,
      resolution: typeof resolution === "string" ? resolution : null,
      aspectRatio: typeof aspectRatio === "string" ? aspectRatio : null,
      consent: form.get("consent") === "true",
      photo: file ? { data: Buffer.from(await file.arrayBuffer()), contentType: file.type } : null,
      simulateFail: false,
      idempotencyKey: req.headers.get("Idempotency-Key"),
    });
    return NextResponse.json({
      jobId: job.id,
      status: job.status,
      creditsRequired: job.creditsCharged,
      balance: await getBalance(user.id),
    });
  } catch (error) {
    if (error instanceof AppError) {
      return NextResponse.json({ error: error.code }, { status: error.status });
    }
    if (error instanceof InsufficientCreditsError) {
      return NextResponse.json({ error: "INSUFFICIENT_CREDITS" }, { status: 402 });
    }
    console.error("image generation request failed", error instanceof Error ? error.name : "UNKNOWN");
    return NextResponse.json({ error: "INTERNAL_ERROR" }, { status: 500 });
  }
}
