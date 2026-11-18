import { accessibleOneTimeOrder } from "@/lib/one-time/access";
import { NextRequest } from "next/server";
import { bindUniversalPass } from "@/lib/one-time/store";
import { isUnassignedOneTime, STANDARD_ONE_TIME_TEMPLATE } from "@/lib/one-time/universal";
import { requirePurchasableTemplate } from "@/lib/one-time/readiness";
import { normalizeDuration, normalizeResolution, normalizeAspectRatio } from "@/lib/config/credits";
import { privateNoStoreJson } from "@/lib/http/privateNoStoreJson";
import { requireStandardOneTimeSpec } from "@/lib/one-time/policy";
export async function POST(req: NextRequest, { params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params;
  const accessible = await accessibleOneTimeOrder(req, orderId);
  const order = accessible?.order;
  const session = accessible?.sessionHash;
  if (!order || !session) return privateNoStoreJson({error: "NOT_FOUND"}, {status: 404});
  if (order.paymentStatus !== "paid" || order.entitlementStatus !== "available" || !isUnassignedOneTime(order.templateId)) return privateNoStoreJson({error: "SELECTION_NOT_AVAILABLE"}, {status: 409});
  const body = await req.json().catch(() => null);
  const templateId = typeof body?.templateId === "string" ? body.templateId : "";
  const duration = normalizeDuration(body?.duration), resolution = normalizeResolution(body?.resolution), aspectRatio = normalizeAspectRatio(body?.aspectRatio);
  if (!duration || resolution !== "720P" || !aspectRatio) return privateNoStoreJson({error: "SPEC_NOT_AVAILABLE"}, {status: 400});
  try {
    if (order.templateId === STANDARD_ONE_TIME_TEMPLATE) requireStandardOneTimeSpec(templateId, duration, resolution);
    await requirePurchasableTemplate(templateId, duration, resolution, aspectRatio);
    if (!await bindUniversalPass(orderId, session, {templateId, duration, resolution, aspectRatio}, order.templateId)) return privateNoStoreJson({error: "SELECTION_NOT_AVAILABLE"}, {status: 409});
    return privateNoStoreJson({ok: true});
  } catch { return privateNoStoreJson({error: "TEMPLATE_TEMPORARILY_UNAVAILABLE"}, {status: 409}); }
}
