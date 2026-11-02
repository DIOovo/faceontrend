import { NextRequest } from "next/server";
import { privateNoStoreJson } from "@/lib/http/privateNoStoreJson";
import { getJobStore } from "@/lib/jobs/store";
import { readOneTimeSession } from "@/lib/one-time/session";
import { listOwnedOneTimeOrders } from "@/lib/one-time/store";

export async function GET(req: NextRequest) {
  const sessionHash = readOneTimeSession(req);
  if (!sessionHash) return privateNoStoreJson({ orders: [] });
  const orders = await listOwnedOneTimeOrders(sessionHash);
  const store = getJobStore();
  const payload = await Promise.all(orders.map(async (order) => {
    const job = order.currentGenerationJobId ? await store.get(order.currentGenerationJobId) : null;
    return {
      orderId: order.id,
      createdAt: order.createdAt,
      paymentStatus: order.paymentStatus,
      entitlementStatus: order.entitlementStatus,
      workflowStatus: order.workflowStatus,
      deliveryMode: order.deliveryMode,
      jobStatus: job?.status ?? null,
      ready: order.entitlementStatus === "consumed" && job?.status === "succeeded" && Boolean(job.resultAudioRef),
    };
  }));
  return privateNoStoreJson({ orders: payload });
}
