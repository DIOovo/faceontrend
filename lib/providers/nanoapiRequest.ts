import { findReferenceVersion } from "../config/referenceVersions.ts";
import { BANDIT_PHOTO_ROLES, BANDIT_TEMPLATE_ID } from "../config/banditPhotoRoles.ts";
import { SHAKE_IT_OFF_PHOTO_ROLES, SHAKE_IT_OFF_TEMPLATE_ID } from "../config/shakeItOffPhotoRoles.ts";
import type { ProviderPollResult } from "./types";
import { safeProviderResultUrl } from "./resultUrl.ts";

export const GENJUTSU_MODEL = "genjutsu-1.0" as const;
export const GENJUTSU_MODE = "motion_control" as const;

export type NanoApiResolution = "480p" | "720p" | "1080p";

export function nanoApiPromptForTemplate(
  template: { id: string; wan3Prompt?: string; nanoApiModel?: "seedance-2.5" },
  photoSlots: readonly number[],
): string | undefined {
  if (template.id === "365-elevator-ai") {
    if (photoSlots.length !== 2 || photoSlots[0] !== 1 || photoSlots[1] !== 2) {
      throw new Error("NANOAPI_PHOTO_SLOT_UNSUPPORTED");
    }
    return `${template.wan3Prompt?.trim() ?? ""} @Image1 is the sole identity source for the person already waiting on the viewer's right. @Image2 is the sole identity source for the person who enters and stands on the viewer's left. Neither reference performer may appear at any time, including in reflections, the entrance, turns or the final shot.`.trim();
  }
  if (template.id === "waiting-on-my-fries-ai") {
    if (!photoSlots.length || photoSlots.length > 2 || photoSlots.some((slot, index) => slot !== index + 1)) {
      throw new Error("NANOAPI_PHOTO_SLOT_UNSUPPORTED");
    }
    const coworker = photoSlots.length === 2
      ? "@Image2 is only the coworker in the dark shirt."
      : "Create a new fictional coworker unrelated to the source cast or the uploaded subject.";
    return `${template.wan3Prompt?.trim() ?? ""} @Image1 is only the counter dancer in the white shirt. ${coworker}`.trim();
  }
  if (template.id === "the-box-ai") return template.wan3Prompt?.trim() || undefined;
  if (template.id === "eight-legends-ai") {
    const portraits = ["opening", "middle", "closing"];
    if (!photoSlots.length || photoSlots.length > portraits.length || photoSlots.some((slot, index) => slot !== index + 1)) {
      throw new Error("NANOAPI_PHOTO_SLOT_UNSUPPORTED");
    }
    const cast = photoSlots.map((_, index) => `@Image${index + 1} supplies only the ${portraits[index]} portrait.`);
    const empty = portraits.slice(photoSlots.length).map((portrait) => `Use a distinct new fictional person for the ${portrait} portrait.`);
    return [template.wan3Prompt?.trim(), ...cast, ...empty].join(" ").trim();
  }
  if (template.id === BANDIT_TEMPLATE_ID) {
    if (photoSlots.length !== BANDIT_PHOTO_ROLES.length || photoSlots.some((slot, index) => slot !== index + 1)) {
      throw new Error("NANOAPI_PHOTO_SLOT_UNSUPPORTED");
    }
    const cast = BANDIT_PHOTO_ROLES.map(({ source }, index) => `@Image${index + 1} replaces only the ${source} in every shot.`);
    return [template.wan3Prompt?.trim(), ...cast].join(" ");
  }
  if (template.id === SHAKE_IT_OFF_TEMPLATE_ID) {
    if (!photoSlots.includes(1) || new Set(photoSlots).size !== photoSlots.length ||
      photoSlots.some(slot => !Number.isInteger(slot) || slot < 1 || slot > SHAKE_IT_OFF_PHOTO_ROLES.length)) {
      throw new Error("NANOAPI_PHOTO_SLOT_UNSUPPORTED");
    }
    const cast = SHAKE_IT_OFF_PHOTO_ROLES.map(({ label }, index) => {
      const imageIndex = photoSlots.indexOf(index + 1);
      return imageIndex === -1
        ? `Cast a distinct new fictional adult as the ${label.toLowerCase()}, with an original face, hairstyle and outfit. Keep that dancer's appearance consistent in every shot.`
        : `@Image${imageIndex + 1} supplies only the ${label.toLowerCase()}.`;
    });
    return [template.wan3Prompt?.trim(), ...cast].filter(Boolean).join(" ");
  }
  if (template.id === "oh-my-carne-asada-ai" || template.id === "riding-lion-ai") return template.wan3Prompt?.trim() || undefined;
  if (template.id === "ice-ice-baby-dance-ai") {
    const roles = ["viewer-left dancer", "viewer-right dancer"];
    if (!photoSlots.length || photoSlots.length > 2 || new Set(photoSlots).size !== photoSlots.length ||
      photoSlots.some(slot => slot !== 1 && slot !== 2)) {
      throw new Error("NANOAPI_PHOTO_SLOT_UNSUPPORTED");
    }
    const casting = roles.map((role, index) => {
      const imageIndex = photoSlots.indexOf(index + 1);
      return imageIndex >= 0
        ? `@Image${imageIndex + 1} is the sole identity source for the ${role}.`
        : `Cast a distinct fictional adult as the ${role}, with a newly designed face, hair and outfit.`;
    });
    return [template.wan3Prompt?.trim(), ...casting].filter(Boolean).join("\n");
  }
  if (template.id === "pet-taxi-ai") {
    const prompt = template.wan3Prompt?.trim();
    if (!prompt) return undefined;
    return `@Image1 supplies the passenger and @Image2 supplies the taxi. Use the storyboard below for action, staging and giant scale. Preserve the passenger's actual appearance and clothes from @Image1 and the pet or taxi character's actual species, shape and markings from @Image2 in place of the storyboard's sample wardrobe and orange tabby.\n\n${prompt}`;
  }
  if (template.id === "aint-you-my-gangsta-b-ai" || template.id === "aint-you-my-gangsta-b-ai-no") return template.wan3Prompt?.trim() || undefined;
  if (template.id === "jingle-bell-brazil-dance-ai") {
    const roles=["viewer-left dancer","center dancer","viewer-right dancer"];
    if(!photoSlots.length || photoSlots.length>3 || new Set(photoSlots).size!==photoSlots.length || photoSlots.some(slot=>!Number.isInteger(slot)||slot<1||slot>3)) throw new Error("NANOAPI_PHOTO_SLOT_UNSUPPORTED");
    return `${template.wan3Prompt?.trim() ?? ""} ${photoSlots.map((slot,i)=>`@Image${i+1} is only the ${roles[slot-1]}.`).join(" ")} ${roles.filter((_,i)=>!photoSlots.includes(i+1)).map(role=>`The ${role} is a new fictional AI dancer, never the reference person or a duplicate of any uploaded subject.`).join(" ")}`;
  }
  if (template.id === "te-he-perdido-ai") return template.wan3Prompt?.trim() || undefined;
  if (template.id === "skibidi-babidi-boo-freestyle-ai" || template.id === "gta-5-goodbye-ai" || template.id === "james-bond-reveal-ai") return template.wan3Prompt?.trim() || undefined;
  if (template.id === "lil-yachty-walkout-ai") return template.wan3Prompt?.trim() || undefined;
  if (template.id === "never-let-her-pay-ai") return template.wan3Prompt?.trim() || undefined;
  if (template.id === "dancing-with-santa-ai") return template.wan3Prompt?.trim() || undefined;
  if (template.id === "king-jin-ai") return template.wan3Prompt?.trim() || undefined;
  if (template.id === "pretend-drive-ai") return template.wan3Prompt?.trim() || undefined;
  if (template.id === "pimpwalk-entrance-ai") return template.wan3Prompt?.trim() || undefined;
  if (template.id === "no-scrubs-ai") return template.wan3Prompt?.trim() || undefined;
  if (template.id === "dito-ang-tingin-ai") return template.wan3Prompt?.trim() || undefined;
  if (template.id === "drake-hotline-bling-ai") return template.wan3Prompt?.trim() || undefined;
  if (template.id === "christmas-pajama-dance-ai") return template.wan3Prompt?.trim() || undefined;
  if (template.id === "hey-boo-come-slide-with-me-ai") return template.wan3Prompt?.trim() || undefined;
  if (template.id === "babydoll-dance-ai" || template.id === "babydoll-dance-ai-group") {
    const group = template.id.endsWith("-group");
    if (!photoSlots.length || photoSlots.length > (group ? 6 : 2) || new Set(photoSlots).size !== photoSlots.length || photoSlots.some(s => !Number.isInteger(s) || s < 1 || s > (group ? 6 : 2))) throw new Error("NANOAPI_PHOTO_SLOT_UNSUPPORTED");
    return `${template.wan3Prompt?.trim() ?? ""} ${photoSlots.map((slot,i)=>`@Image${i+1} defines ${group ? `distinct lead dancer ${slot} in upload order` : slot === 1 ? "the source suit-and-cap dancer's role" : "the source black-outfit partner's role"}.`).join(" ")} Include all ${photoSlots.length} uploaded subjects. Every other performer is a new fictional AI dancer. Never retain any reference person's face or identity, in any shot. Never duplicate an uploaded subject into another role.`;
  }
  if (template.id === "need-for-speed-ai") return template.wan3Prompt?.trim() || undefined;
  if (template.id === "celebrity-red-carpet-ai") return template.wan3Prompt?.trim() || undefined;
  if (template.id === "dancing-dog-pool-party-ai") return template.wan3Prompt?.trim() || undefined;
  if (template.nanoApiModel === "seedance-2.5") return template.wan3Prompt?.trim() || undefined;
  if (template.id === "wassup-in-a-minute-ai-v5") {
    if (!photoSlots.length || photoSlots.length > 3 || new Set(photoSlots).size !== photoSlots.length || photoSlots.some(s => !Number.isInteger(s) || s < 1 || s > 3)) throw new Error("NANOAPI_PHOTO_SLOT_UNSUPPORTED");
    const roles = ["viewer-left dancer", "center dancer", "viewer-right dancer"];
    return `${template.wan3Prompt?.trim() ?? ""} ${photoSlots.map((slot,i) => `@Image${i+1} is the ${roles[slot-1]}.`).join(" ")} Show exactly ${photoSlots.length} uploaded subject(s). ${roles.filter((_,i)=>!photoSlots.includes(i+1)).map(role=>`The ${role} is absent; do not show the source person or any substitute.`).join(" ")}`;
  }
  if (template.id === "wassup-in-a-minute-ai" || findReferenceVersion(template.id)?.parent.id === "wassup-in-a-minute-ai") return template.wan3Prompt?.trim() || undefined;
  if (template.id === "burning-bridges-ai") {
    const count = photoSlots.length;
    if (count < 1 || count > 5 || photoSlots.some((slot, index) => slot !== index + 1)) throw new Error("NANOAPI_PHOTO_SLOT_UNSUPPORTED");
    const cast = photoSlots.map((_, index) => `@Image${index + 1} defines distinct uploaded cast member ${index + 1}`).join(". ");
    const assignment = count === 1
      ? "The subject from @Image1 performs the foreground lead choreography demonstrated by the red-and-black masked lead (Deadpool) in the source. Transfer only the lead actions, never the source identity, mask or costume. All other visible performers must be new AI-created extras."
      : "Include every uploaded subject as a distinct member of the cast. Choose their stage positions freely, without fixed image-to-position mapping. Keep their identities stable across shots and assign the reference choreography naturally. Add new AI-created extras beyond the uploaded cast to match approximately the source ensemble size.";
    return `${template.wan3Prompt?.trim() ?? ""} ${cast}. ${assignment}`.trim();
  }
  if (template.id === "la-mujer-del-pelotero-ai") return template.wan3Prompt?.trim() || undefined;
  if (template.id === "bigxthaplug-give-it-all-ai") return template.wan3Prompt?.trim() || undefined;
  if (template.id === "dog-grooming-time-ai") return template.wan3Prompt?.trim() || undefined;
  if (template.id === "misanthropy-meme-ai") return template.wan3Prompt?.trim() || undefined;
  if (template.id === "gangstas-paradise-ai") {
    if (photoSlots.length < 1 || photoSlots.length > 2 || photoSlots.some((slot,i) => slot !== i+1)) throw new Error("NANOAPI_PHOTO_SLOT_UNSUPPORTED");
    return `${template.wan3Prompt?.trim() ?? ""} @Image1 is the primary lead throughout. ${photoSlots.length === 2 ? "@Image2 is the distinct second lead throughout. Both uploaded performers may sing together or alternate short phrases. Keep their identities distinct and give both meaningful performance time." : "Show exactly one uploaded lead, the subject of @Image1, performing the solo phrases. Do not add a second featured lead. The new fictional choir joins around 00:24."}`;
  }
  if (template.id === "husband-emporium-ai") {
    const roles = ["shopper in the red dress", "muscular man in the red tank top", "fisherman holding the fish", "leather-jacket man", "man in the white suit", "male salesman"];
    if (!photoSlots.length || photoSlots.length > 6 || photoSlots.some((slot,i) => !Number.isInteger(slot) || slot < 1 || slot > 6 || (i > 0 && slot <= photoSlots[i-1]))) throw new Error("NANOAPI_PHOTO_SLOT_UNSUPPORTED");
    return [template.wan3Prompt?.trim() ?? "", ...photoSlots.map((slot,i) => `@Image${i+1} defines only the ${roles[slot-1]}. Keep that identity in that role in every shot.`), ...roles.filter((_,i) => !photoSlots.includes(i+1)).map(role => `The ${role} is a new fictional AI character unrelated to every source person and uploaded subject.`)].join(" ");
  }
  if (template.id === "tiny-desk-ai") {
    const roles = ["lead singer shown in the solo close-ups", "keys player seated at the keyboard in the front band shot", "sax player shown in the saxophone close-up", "back-left singer as seen by the viewer in the band shot", "back-right singer as seen by the viewer in the band shot"];
    if (photoSlots.length < 1 || photoSlots.length > 5 || photoSlots[0] !== 1 || photoSlots.some((slot, i) => !Number.isInteger(slot) || slot < 1 || slot > 5 || (i > 0 && slot <= photoSlots[i - 1]))) throw new Error("NANOAPI_PHOTO_SLOT_UNSUPPORTED");
    const cast = photoSlots.map((slot, i) => `@Image${i + 1} is the ${roles[slot - 1]}. Keep this subject in that role across all shots.`);
    const empty = roles.filter((_, i) => !photoSlots.includes(i + 1)).map(role => `The ${role} must be a new fictional AI musician unrelated to every original source performer.`);
    return [template.wan3Prompt?.trim() ?? "", ...cast, ...empty].join(" ").trim();
  }
  if (template.id === "dame-hombro-ai") {
    const count = photoSlots.length;
    if (count < 1 || count > 3 || photoSlots.some((slot, index) => slot !== index + 1)) throw new Error("NANOAPI_PHOTO_SLOT_UNSUPPORTED");
    const cast = photoSlots.map((_, i) => `@Image${i + 1} defines distinct performer ${i + 1}`).join(". ");
    return `${template.wan3Prompt?.trim() ?? ""} ${cast}. Show exactly ${count} distinct uploaded subject${count === 1 ? "" : "s"} and no other people. @Image1 follows the foreground lead's movements. ${count > 1 ? "The other uploaded subjects follow the accompanying shoulder choreography." : "Omit both accompanying source performers entirely."} Every unuploaded source role must be absent, not filled by a source performer or an AI extra.`.trim();
  }
  if (template.id === "toc-toc-dance-ai") {
    const count = photoSlots.length;
    if (count < 1 || count > 4 || photoSlots.some((slot, index) => slot !== index + 1)) throw new Error("NANOAPI_PHOTO_SLOT_UNSUPPORTED");
    const cast = photoSlots.map((_, index) => `@Image${index + 1} is Dancer ${index + 1}`).join(". ");
    return `${template.wan3Prompt?.trim() ?? ""} ${cast}. Show exactly ${count} distinct dancer${count === 1 ? "" : "s"}, using only the ${count} uploaded subject${count === 1 ? "" : "s"}. Keep each subject separate and consistent across all shots. Omit every unuploaded reference dancer completely. Do not keep the original reference cast, fill empty roles, duplicate a subject to fill the group, or add background people, crowds, extra faces, silhouettes or additional performer identities. A one-photo video contains only that one dancer; two photos contain only those two dancers, and so on.`.trim();
  }
  if (template.id === "chipmunks-dance-ai") {
    if (photoSlots.length < 3 || photoSlots.length > 4 || photoSlots.some((slot, index) => slot !== index + 1)) {
      throw new Error("NANOAPI_PHOTO_SLOT_UNSUPPORTED");
    }
    return `${template.wan3Prompt?.trim() ?? ""} ${photoSlots.includes(4)
      ? "Use @Image4 only as the background and environment for the new video. Adapt the lighting and ground contact naturally to this setting. It is a scene image, not an additional dancer."
      : "Follow the reference video's background and environment."}`.trim();
  }
  if (template.id === "schooling-seniors-ai") return `${template.wan3Prompt?.trim() ?? ""} ${photoSlots.length === 2 ? "@Image2 is the opening partner who finishes the opening verse and steps aside. Keep this subject in that role." : "The opening partner is a new fictional AI extra unrelated to the source performers."}`;
  if (template.id === "shut-up-stormzy-ai" || template.id === "careless-whisper-car-ai" || template.id === "the-office-car-ai" || template.id === "manchester-united-locker-room-ai" || template.id === "can-i-ride-dance-ai" || template.id === "i-love-the-smiths-ai" || template.id === "shoulder-carry-ai" || template.id === "vossi-bop-ai" || template.id === "fish-cutting-meme-ai" || template.id === "epic-dunk-ai" || template.id === "end-of-watch-ai" || template.id === "flamingo-float-ai" || template.id === "58th-floor-ai" || template.id === "hop-hop-hop-ai" || template.id === "first-time-at-a-fancy-restaurant-ai" || template.id === "money-flex-ai" || template.id === "bicep-heart-ai" || template.id === "closing-door-prank-ai") {
    return template.wan3Prompt?.trim() || undefined;
  }
  if (template.id === "jisoo-addicted-dance-ai") {
    return photoSlots.map((slot, index) => {
      if (slot === 1) {
        return `The subject in @Image${index + 1} is Dancer 1, the black-haired female character in @Video1.`;
      }
      if (slot === 2) {
        return `The subject in @Image${index + 1} is Dancer 2, the blonde-haired female character in @Video1.`;
      }
      throw new Error("NANOAPI_PHOTO_SLOT_UNSUPPORTED");
    }).join(" ");
  }
  if (template.id === "first-time-in-a-fancy-cafe-ai" && photoSlots.length >= 2) {
    return template.wan3Prompt?.trim() || undefined;
  }
  return undefined;
}

/** Genjutsu 1.0 motion_control request. Prompt is optional and capped at 5000 characters. */
export type NanoApiRequestBody = {
  model: typeof GENJUTSU_MODEL;
  mode: typeof GENJUTSU_MODE;
  image_urls: string[];
  video_url: string;
  resolution: NanoApiResolution;
  prompt?: string;
};

export function toNanoApiResolution(value: string): NanoApiResolution {
  const normalized = value.trim().toLowerCase();
  if (normalized !== "480p" && normalized !== "720p" && normalized !== "1080p") {
    throw new Error("NANOAPI_RESOLUTION_UNSUPPORTED");
  }
  return normalized;
}

export function assertPublicMediaUrl(value: string, field: string): string {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error(`NANOAPI_${field}_URL_INVALID`);
  }
  if (url.protocol !== "https:" || url.username || url.password) {
    throw new Error(`NANOAPI_${field}_URL_INVALID`);
  }
  return url.toString();
}

export function buildNanoApiRequestBody(input: {
  imageUrls: readonly string[];
  fixedImageUrls?: readonly string[];
  videoUrl: string;
  resolution: string;
  prompt?: string;
  minImages?: number;
  maxImages?: number;
}): NanoApiRequestBody {
  const maxImages = Math.min(10, input.maxImages ?? 10);
  const minImages = input.minImages ?? 1;
  if (input.imageUrls.length < minImages || input.imageUrls.length > maxImages) {
    throw new Error("NANOAPI_PHOTO_COUNT_UNSUPPORTED");
  }
  const imageUrls = [...input.imageUrls, ...(input.fixedImageUrls ?? [])];
  if (imageUrls.length > 10) throw new Error("NANOAPI_PHOTO_COUNT_UNSUPPORTED");
  if (imageUrls.some((url) => !url)) throw new Error("NANOAPI_IMAGE_URL_MISSING");
  const prompt = input.prompt?.trim();
  if (prompt && prompt.length > 5000) throw new Error("NANOAPI_PROMPT_TOO_LONG");
  return {
    model: GENJUTSU_MODEL,
    mode: GENJUTSU_MODE,
    // @Image indices follow the request order, with template assets after uploads.
    image_urls: imageUrls.map((url) => assertPublicMediaUrl(url, "IMAGE")),
    video_url: assertPublicMediaUrl(input.videoUrl, "VIDEO"),
    resolution: toNanoApiResolution(input.resolution),
    ...(prompt ? { prompt } : {}),
  };
}

type NanoApiBillingNode = {
  frozen?: unknown;
  charged?: unknown;
  refunded?: unknown;
  billed_seconds?: unknown;
};

function moneyOrUndefined(value: unknown): number | undefined {
  if (typeof value === "number") return Number.isFinite(value) ? value : undefined;
  if (typeof value === "string" && value.trim()) {
    const parsed = Number(value.replace(/[$\s]/g, ""));
    return Number.isFinite(parsed) ? parsed : undefined;
  }
  return undefined;
}

function readBilling(task: NanoApiTask | null | undefined, payload: unknown): NanoApiBillingNode {
  const fromTask = task?.billing;
  if (fromTask && typeof fromTask === "object") return fromTask;
  const fromPayload = (payload as { billing?: unknown } | null)?.billing;
  return fromPayload && typeof fromPayload === "object" ? fromPayload as NanoApiBillingNode : {};
}

function billingUsage(billing: NanoApiBillingNode) {
  return {
    frozenUsd: moneyOrUndefined(billing.frozen),
    chargedUsd: moneyOrUndefined(billing.charged),
    refundedUsd: moneyOrUndefined(billing.refunded),
    billedSeconds: moneyOrUndefined(billing.billed_seconds),
  };
}

type NanoApiTask = {
  id?: unknown;
  object?: unknown;
  model?: unknown;
  status?: unknown;
  error?: { type?: unknown; message?: unknown } | null;
  outputs?: Array<{ url?: unknown; type?: unknown }> | null;
  billing?: NanoApiBillingNode | null;
};

function readTask(payload: unknown): NanoApiTask | null {
  const data = (payload as { data?: unknown })?.data;
  return data && typeof data === "object" ? data as NanoApiTask : null;
}

export function getNanoApiTaskId(payload: unknown, expectedModel: string = GENJUTSU_MODEL): string {
  const task = readTask(payload);
  if (!task) throw new Error("NANOAPI_TASK_MISSING");
  if (task.model !== expectedModel) throw new Error("NANOAPI_MODEL_MISMATCH");
  const id = typeof task.id === "string" ? task.id.trim() : "";
  if (!id) throw new Error("NANOAPI_TASK_ID_MISSING");
  return id;
}

export function mapNanoApiTask(payload: unknown, outputType?: "image"): ProviderPollResult {
  const task = readTask(payload);
  if (!task) return { state: "failed", errorCode: "NANOAPI_TASK_MISSING" };
  const usage = { provider: "nanoapi" as const, ...billingUsage(readBilling(task, payload)) };
  const status = String(task.status ?? "").trim().toLowerCase();

  if (status === "succeeded") {
    const asset = task.outputs?.find((item) => typeof item?.url === "string" && (!outputType || item.type === outputType));
    const resultUrl = safeProviderResultUrl(asset?.url);
    if (!resultUrl) {
      // An explicitly succeeded image task may already be billed. Keep it
      // recoverable if the provider temporarily omits its deliverable.
      if (outputType === "image") throw new Error("NANOAPI_IMAGE_RESULT_UNAVAILABLE");
      return { state: "failed", errorCode: "NANOAPI_RESULT_URL_UNAVAILABLE", usage };
    }
    return { state: "succeeded", resultUrl, usage };
  }

  if (status === "failed") {
    const type = typeof task.error?.type === "string" && task.error.type.trim()
      ? task.error.type.trim().toUpperCase()
      : "TASK_FAILED";
    return { state: "failed", errorCode: `NANOAPI_${type}`.slice(0, 200), usage };
  }

  // Only the two documented terminal states above end a task. queued, processing
  // and anything unrecognised stay pending so recovery re-polls instead of refunding.
  return { state: status === "queued" ? "queued" : "processing", usage };
}
