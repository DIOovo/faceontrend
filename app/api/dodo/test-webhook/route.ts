import { NextRequest, NextResponse } from "next/server";
import { dodoTestEnabled, verifyDodoTestWebhook } from "@/lib/payments/providers/dodo";

export async function POST(req: NextRequest) {
  if (!dodoTestEnabled()) return NextResponse.json({ error: "DODO_TEST_DISABLED" }, { status: 503 });
  if (!process.env.DODO_TEST_WEBHOOK_SECRET?.trim() || !process.env.DODO_TEST_API_KEY?.trim()) {
    return NextResponse.json({ error: "DODO_TEST_WEBHOOK_NOT_CONFIGURED" }, { status: 503 });
  }
  const raw = await req.text();
  try {
    verifyDodoTestWebhook(raw, req.headers);
  } catch {
    return NextResponse.json({ error: "INVALID_WEBHOOK" }, { status: 401 });
  }
  // Receipt only: no database import, payment-event claim, order write, or fulfillment.
  // Retries are harmless because this endpoint has no business side effects.
  console.info("Dodo test webhook signature verified; fulfillment disabled");
  return NextResponse.json({ received: true, testMode: true, fulfillmentEnabled: false });
}
