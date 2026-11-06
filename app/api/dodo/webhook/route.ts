import { NextRequest, NextResponse } from "next/server";
import { dodoLiveConfigured, verifyDodoLiveWebhook } from "@/lib/payments/providers/dodoLive";
import { fulfillDodoEvent } from "@/lib/payments/dodoFulfillment";
export async function POST(req: NextRequest) {
  if (!dodoLiveConfigured()) return NextResponse.json({ error: "DODO_LIVE_NOT_CONFIGURED" }, { status: 503 });
  const raw = await req.text();
  let event;
  try { event = verifyDodoLiveWebhook(raw, req.headers); }
  catch { return NextResponse.json({ error: "INVALID_WEBHOOK" }, { status: 401 }); }
  try { await fulfillDodoEvent(event, req.headers.get("webhook-id")!); }
  catch { console.error("Dodo fulfillment validation or storage failed; delivery must retry"); return NextResponse.json({ error: "FULFILLMENT_FAILED" }, { status: 500 }); }
  return NextResponse.json({ received: true });
}
