import { SHAKE_IT_OFF_TEMPLATE_ID } from "../config/shakeItOffPhotoRoles";
import { parseSpeedTransport, withSpeedTransport } from "../generation/speedTransport";
import { parseFishCaption, withFishCaption } from "../generation/fishCaption";
import crypto from "node:crypto";
import { paidUploadRateKey, requireGuestModeration, validateGuestFiles } from "./validation";
import { consumeAnonymousUploadLimit, type OneTimeOrder } from "./store";
import { runNsfwDetection } from "../moderation/falNsfw";
import { sniffImageContentType } from "../moderation/adminTest";
import { getTemplate } from "../config/templates";
import { BUCKETS, contentTypeToExt, deleteObject, putObject } from "../storage";
import { encodePhotoStorageRefsWithSlots } from "../generation/inputPhotos";
import { startUploadedOneTimeGeneration } from "./generation";
import { requirePurchasableTemplate } from "./readiness";
import { isAspectRatio } from "../config/aspectRatios";
import { oneTimeUploadDuration, standardOneTimeSpec } from "./policy";
import { isUnassignedOneTime } from "./universal";

export async function uploadAndStartOneTimeGeneration(order: OneTimeOrder, form: FormData) {
  if (!order.uploadAfterPayment || order.deliveryMode !== "browser") throw new Error("ORDER_NOT_FOUND");
  if (order.paymentStatus !== "paid") throw new Error("PAYMENT_NOT_CONFIRMED");
  if (order.entitlementStatus !== "available") throw new Error("ENTITLEMENT_NOT_AVAILABLE");
  if (order.expiresAt && Date.parse(order.expiresAt) <= Date.now()) throw new Error("ENTITLEMENT_EXPIRED");

  // Claim-page submissions omit the template and use the order's upload spec.
  const requestedTemplate = form.get("templateId");
  let { templateId, aspectRatio } = order;
  let durationSeconds = oneTimeUploadDuration(order);
  if (requestedTemplate !== null) {
    if (typeof requestedTemplate !== "string" || isUnassignedOneTime(requestedTemplate)) throw new Error("SPEC_NOT_AVAILABLE");
    const requestedAspect = form.get("aspectRatio");
    if (!isAspectRatio(requestedAspect)) throw new Error("SPEC_NOT_AVAILABLE");
    templateId = requestedTemplate;
    durationSeconds = standardOneTimeSpec(templateId).duration;
    aspectRatio = requestedAspect;
  } else if (isUnassignedOneTime(templateId)) {
    throw new Error("TEMPLATE_SELECTION_REQUIRED");
  }
  const config = await requirePurchasableTemplate(templateId, durationSeconds, "720P", aspectRatio);
  const caption = parseFishCaption(config.id, form.get("fishCaption"), form.get("fishCaptionSubject"), form.get("fishCaptionPronoun"));
  const transport = parseSpeedTransport(config.id, form.get("speedTransport"));
  const template = withSpeedTransport(withFishCaption(getTemplate(config.id)!, caption), transport);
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
    (template.id === SHAKE_IT_OFF_TEMPLATE_ID && !photoSlots.includes(1)) ||
    (template.id !== SHAKE_IT_OFF_TEMPLATE_ID && template.id !== "babydoll-dance-ai" && template.id !== "ice-ice-baby-dance-ai" && template.id !== "jingle-bell-brazil-dance-ai" && template.id !== "wassup-in-a-minute-ai-v5" && template.id !== "jisoo-addicted-dance-ai" && template.id !== "tiny-desk-ai" && template.id !== "husband-emporium-ai" && photoSlots.some((slot, index) => slot !== index + 1)) ||
    (template.id === "husband-emporium-ai" && photoSlots.some((slot,i) => i > 0 && slot <= photoSlots[i-1])) ||
    (template.id === "tiny-desk-ai" && (photoSlots[0] !== 1 || photoSlots.some((slot, i) => i > 0 && slot <= photoSlots[i - 1])))
  ) {
    throw new Error("PHOTO_SLOT_UNSUPPORTED");
  }
  if (!(await consumeAnonymousUploadLimit(paidUploadRateKey(order.sessionHash)))) throw new Error("RATE_LIMITED");
  const photos = await Promise.all(files.map(async (file) => {
    const data = Buffer.from(await file.arrayBuffer());
    const contentType = sniffImageContentType(data);
    if (!contentType) throw new Error("BAD_FILE_TYPE");
    return { data, contentType };
  }));
  const images = [];
  for (const photo of photos) images.push(await runNsfwDetection(photo));
  requireGuestModeration(images);
  // Every retry gets unique keys. A concurrent losing submission cannot overwrite
  // or delete photos already attached to the winning job.
  const attempt = crypto.randomUUID();
  const refs: string[] = [];
  try {
    for (const [index, photo] of photos.entries()) refs.push(await putObject(BUCKETS.uploads, `one-time/${order.id}/${attempt}-${index}.${contentTypeToExt(photo.contentType)}`, photo.data, photo.contentType));
  } catch (error) {
    await Promise.all(refs.map((ref) => deleteObject(ref).catch(() => {})));
    throw error;
  }
  // Once claimed, provider ambiguity is handled by the existing action-required
  // mechanism. Do not delete an input that may already be in use by the provider.
  return startUploadedOneTimeGeneration(order, { templateId, durationSeconds, aspectRatio }, encodePhotoStorageRefsWithSlots(refs, photoSlots), caption, transport);
}
