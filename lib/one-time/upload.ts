import { parseFishCaption, withFishCaption } from "../generation/fishCaption";
import crypto from "node:crypto";
import { requireGuestModeration, validateGuestFiles } from "./validation";
import { getOwnedOneTimeOrder, consumeAnonymousUploadLimit } from "./store";
import { runNsfwDetection } from "../moderation/seeapiNsfw";
import { runWaffoPromptScan } from "../moderation/waffoPromptScan";
import { sniffImageContentType } from "../moderation/adminTest";
import { getFinalWan3Prompt } from "../providers/wan3Request";
import { getTemplate } from "../config/templates";
import { BUCKETS, contentTypeToExt, deleteObject, putObject } from "../storage";
import { encodePhotoStorageRefsWithSlots } from "../generation/inputPhotos";
import { nanoApiPromptForTemplate } from "../providers/nanoapiRequest";
import { startOneTimeGeneration } from "./generation";
import { requireWaffoProductionGeneration } from "../payments/waffoProductionReadiness";
import { requirePurchasableTemplate } from "./readiness";

export async function uploadAndStartOneTimeGeneration(orderId: string, sessionHash: string, form: FormData) {
  const order = await getOwnedOneTimeOrder(orderId, sessionHash);
  if (!order || !order.uploadAfterPayment || order.deliveryMode !== "browser") throw new Error("ORDER_NOT_FOUND");
  if (order.paymentStatus !== "paid") throw new Error("PAYMENT_NOT_CONFIRMED");
  if (order.entitlementStatus !== "available") throw new Error("ENTITLEMENT_NOT_AVAILABLE");
  const config = await requirePurchasableTemplate(order.templateId, order.durationSeconds, order.resolution, order.aspectRatio);
  const caption = parseFishCaption(config.id, form.get("fishCaption"), form.get("fishCaptionSubject"), form.get("fishCaptionPronoun"));
  const template = withFishCaption(getTemplate(config.id)!, caption);
  const values = [form.get("photo"), ...form.getAll("additionalPhotos")];
  if (values.some((value) => !(value instanceof File))) throw new Error("NO_FILE");
  const files = values as File[];
  validateGuestFiles(files, template.minPhotos, template.maxPhotos, form.get("consent") === "true");
  const submittedSlots = String(form.get("photoSlots") ?? "")
    .split(",")
    .filter(Boolean)
    .map(Number);
  const photoSlots = submittedSlots.length ? submittedSlots : files.map((_, index) => index + 1);
  if (
    photoSlots.length !== files.length ||
    photoSlots.some((slot) => !Number.isInteger(slot) || slot < 1 || slot > template.maxPhotos) ||
    new Set(photoSlots).size !== photoSlots.length ||
    (template.id !== "jisoo-addicted-dance-ai" && template.id !== "tiny-desk-ai" && template.id !== "husband-emporium-ai" && photoSlots.some((slot, index) => slot !== index + 1)) ||
    (template.id === "husband-emporium-ai" && photoSlots.some((slot,i) => i > 0 && slot <= photoSlots[i-1])) ||
    (template.id === "tiny-desk-ai" && (photoSlots[0] !== 1 || photoSlots.some((slot, i) => i > 0 && slot <= photoSlots[i - 1])))
  ) {
    throw new Error("PHOTO_SLOT_UNSUPPORTED");
  }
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
  const promptToScan = template.providerOverride === "nanoapi"
    ? nanoApiPromptForTemplate(template, photoSlots) ?? getFinalWan3Prompt(template, photos.length)
    : getFinalWan3Prompt(template, photos.length);
  const [images, prompt] = await Promise.all([
    imageModeration(),
    runWaffoPromptScan(promptToScan),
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
  return startOneTimeGeneration(orderId, sessionHash, encodePhotoStorageRefsWithSlots(refs, photoSlots), caption);
}
