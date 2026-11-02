import crypto from "node:crypto";
import { requireGuestModeration, validateGuestFiles } from "./validation";
import { getOwnedOneTimeOrder, consumeAnonymousUploadLimit } from "./store";
import { runNsfwDetection } from "../moderation/seeapiNsfw";
import { runWaffoPromptScan } from "../moderation/waffoPromptScan";
import { sniffImageContentType } from "../moderation/adminTest";
import { getFinalWan3Prompt } from "../providers/wan3Request";
import { getTemplate } from "../config/templates";
import { BUCKETS, contentTypeToExt, deleteObject, putObject } from "../storage";
import { encodePhotoStorageRefs } from "../generation/inputPhotos";
import { startOneTimeGeneration } from "./generation";
import { requireWaffoProductionGeneration } from "../payments/waffoProductionReadiness";
import { requirePurchasableTemplate } from "./readiness";

export async function uploadAndStartOneTimeGeneration(orderId: string, sessionHash: string, form: FormData) {
  const order = await getOwnedOneTimeOrder(orderId, sessionHash);
  if (!order || !order.uploadAfterPayment || order.deliveryMode !== "browser") throw new Error("ORDER_NOT_FOUND");
  if (order.paymentStatus !== "paid") throw new Error("PAYMENT_NOT_CONFIRMED");
  if (order.entitlementStatus !== "available") throw new Error("ENTITLEMENT_NOT_AVAILABLE");
  const config = await requirePurchasableTemplate(order.templateId, order.durationSeconds, order.resolution, order.aspectRatio);
  const template = getTemplate(config.id)!;
  const values = [form.get("photo"), ...form.getAll("additionalPhotos")];
  if (values.some((value) => !(value instanceof File))) throw new Error("NO_FILE");
  const files = values as File[];
  validateGuestFiles(files, template.minPhotos, template.maxPhotos, form.get("consent") === "true");
  if (!(await consumeAnonymousUploadLimit(`paid-upload:${sessionHash}`))) throw new Error("RATE_LIMITED");
  await requireWaffoProductionGeneration();
  const photos = await Promise.all(files.map(async (file) => {
    const data = Buffer.from(await file.arrayBuffer());
    const contentType = sniffImageContentType(data);
    if (!contentType) throw new Error("BAD_FILE_TYPE");
    return { data, contentType };
  }));
  const imageModeration = async () => {
    const results = [];
    for (const photo of photos) results.push(await runNsfwDetection(photo));
    return results;
  };
  const [images, prompt] = await Promise.all([
    imageModeration(),
    runWaffoPromptScan(getFinalWan3Prompt(template, photos.length)),
  ]);
  requireGuestModeration(images, prompt);
  // Every retry gets unique keys. A concurrent losing submission cannot overwrite
  // or delete photos already attached to the winning job.
  const attempt = crypto.randomUUID();
  const refs: string[] = [];
  try {
    for (const [index, photo] of photos.entries()) refs.push(await putObject(BUCKETS.uploads, `one-time/${orderId}/${attempt}-${index}.${contentTypeToExt(photo.contentType)}`, photo.data, photo.contentType));
  } catch (error) {
    await Promise.all(refs.map((ref) => deleteObject(ref).catch(() => {})));
    throw error;
  }
  // Once claimed, provider ambiguity is handled by the existing action-required
  // mechanism. Do not delete an input that may already be in use by the provider.
  return startOneTimeGeneration(orderId, sessionHash, encodePhotoStorageRefs(refs));
}
