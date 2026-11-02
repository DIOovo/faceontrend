import { NextRequest, NextResponse } from "next/server";
import { getVerifiedAuthUser } from "@/lib/auth";
import { isAdminUser } from "@/lib/admin";
import { normalizeVideoProviderId } from "@/lib/providers/providerSelection";
import { getPersistedVideoProviderId, getSelectedVideoProviderId, saveVideoProviderId } from "@/lib/providers/settings";
import { providerConfigured } from "@/lib/providers";

async function admin() {
  let user;
  try {
    user = await getVerifiedAuthUser();
  } catch (error) {
    console.error("admin video-provider auth error", error instanceof Error ? error.message : "unknown");
    return null;
  }
  return isAdminUser(user) ? user : null;
}

export async function GET() {
  if (!(await admin())) return NextResponse.json({ error: "ADMIN_REQUIRED" }, { status: 403 });
  const [activeProvider, savedProvider] = await Promise.all([
    getSelectedVideoProviderId(),
    getPersistedVideoProviderId(),
  ]);
  return NextResponse.json({
    activeProvider,
    savedProvider,
    configured: {
      bailian: providerConfigured("bailian"),
      seeapi: providerConfigured("seeapi"),
    },
  });
}

export async function PUT(req: NextRequest) {
  const user = await admin();
  if (!user) return NextResponse.json({ error: "ADMIN_REQUIRED" }, { status: 403 });
  const body = await req.json().catch(() => null) as { provider?: unknown } | null;
  const provider = normalizeVideoProviderId(body?.provider);
  if (!provider) return NextResponse.json({ error: "INVALID_VIDEO_PROVIDER" }, { status: 400 });
  await saveVideoProviderId(provider, user.email);
  return NextResponse.json({ ok: true, provider, activeProvider: await getSelectedVideoProviderId() });
}
