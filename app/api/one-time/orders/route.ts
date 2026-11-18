import { listAccessibleOneTimeOrders, accessiblePassCount } from "@/lib/one-time/store";
import { oneTimeIdentity } from "@/lib/one-time/access";
import { NextRequest } from "next/server";
import { privateNoStoreJson } from "@/lib/http/privateNoStoreJson";
import { getJobStore } from "@/lib/jobs/store";

export async function GET(req: NextRequest) {
  const identity=await oneTimeIdentity(req);
  const [orders,availableCount] = await Promise.all([listAccessibleOneTimeOrders(identity.userId,identity.sessionHash),accessiblePassCount(identity.userId,identity.sessionHash)]);
  const store = getJobStore();
  const payload = await Promise.all(orders.map(async (order) => {
    const job = req.nextUrl.searchParams.get("summary") !== "1" && order.currentGenerationJobId ? await store.get(order.currentGenerationJobId) : null;
    return {
      orderId: order.id,
      createdAt: order.createdAt,
      paymentStatus: order.paymentStatus,
      templateId: order.templateId,
      available: order.paymentStatus === "paid" && order.entitlementStatus === "available" && (!order.expiresAt || Date.parse(order.expiresAt)>Date.now()),
      entitlementStatus: order.expiresAt && Date.parse(order.expiresAt)<=Date.now() && order.entitlementStatus === "available" ? "expired" : order.entitlementStatus,
      workflowStatus: order.workflowStatus,
      deliveryMode: order.deliveryMode,
      uploadAfterPayment: order.uploadAfterPayment,
      jobStatus: job?.status ?? null,
      ready: order.entitlementStatus === "consumed" && job?.status === "succeeded" && Boolean(job.resultAudioRef),
    };
  }));
  return privateNoStoreJson({ orders: payload, availableCount, signedIn: Boolean(identity.userId) });
}
