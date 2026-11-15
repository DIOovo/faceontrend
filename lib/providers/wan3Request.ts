import type { AspectRatio } from "../config/aspectRatios.ts";
import type { CreateProviderJobInput } from "./types";
import { requiresReferenceVideo } from "../config/video.ts";

type Wan3RequestTemplate = Pick<
  CreateProviderJobInput["template"],
  "model" | "audio" | "promptExtend" | "wan3Prompt" | "generationMode"
>;

const DANCER_ASSIGNMENTS = [
  "Assign the subject from Image 1 to the central main dancer's choreography role from Video 1.",
  "Assign the subject from Image 2 to the front-left striped-sweater dancer's choreography role from Video 1.",
  "Assign the subject from Image 3 to the front-right clown dancer's choreography role from Video 1.",
  "Assign the subject from Image 4 to the far-left masked dancer's choreography role from Video 1.",
  "Assign the subject from Image 5 to the far-right hockey-mask dancer's choreography role from Video 1.",
] as const;

export function buildWan3DanceEditPrompt(basePrompt: string, photoCount: number): string {
  if (!Number.isInteger(photoCount) || photoCount < 1 || photoCount > DANCER_ASSIGNMENTS.length) {
    throw new Error("WAN3_PHOTO_COUNT_INVALID");
  }
  const assignments = DANCER_ASSIGNMENTS.slice(0, photoCount).join(" ");
  const danceMode = photoCount === 1
    ? "Present Image 1 as a solo dancer."
    : `Present Images 1 through ${photoCount} as a synchronized group dance.`;
  return [
    "The uploaded reference images do not have to depict humans. Each subject may be a real person, pet, animal, cartoon character, anime character, game character, toy, fictional character, or another recognizable subject.",
    "Edit Video 1; do not generate an unrelated new dance.",
    `Use Video 1 as the reference for choreography, rhythm, movement timing, Halloween environment, camera framing, and visual atmosphere only. The final video must contain exactly ${photoCount} ${photoCount === 1 ? "subject" : "subjects"}, exclusively represented by Image 1 through Image ${photoCount}. Completely remove all original dancers and background people from Video 1. Every visible dancer must correspond to exactly one uploaded reference image. No additional subjects may appear at any moment.`,
    assignments,
    `Each of Images 1 through ${photoCount} represents one distinct, independent subject. Use every image exactly once for its assigned choreography role; do not merge, blend, duplicate, swap, or ignore any subject.`,
    danceMode,
    "For every uploaded subject, preserve the corresponding Image N subject's exact face (or equivalent distinguishing features), hairstyle (or fur/markings/design), clothing (or costume), body identity, species, and proportions.",
    `Keep exactly ${photoCount} visible ${photoCount === 1 ? "subject" : "subjects"} continuously present and identity-consistent from 0.0 seconds through 12.0 seconds. Never restore any original Video 1 person at 8 seconds or at any other time.`,
    "For the assigned dancers only, follow their corresponding Video 1 choreography, action timing, and movement trajectories as closely as possible. Adapt all movements naturally to each subject's species and anatomy. Omit every removed dancer's role and trajectory instead of filling it with another subject.",
    "Keep the Halloween environment, camera position, and shot composition stable. After removing the original people, reconstruct a natural complete background with no silhouettes, remnants, ghosting, or visual traces.",
    "Use one uninterrupted continuous shot with no cut, no transition, no sudden jump, no reframing, and no camera-angle change. Keep every uploaded subject's full body visible.",
    basePrompt.trim(),
    "Negative constraints: no identity drift, no face morphing, no character fusion, no duplicate use of one subject, no missing referenced subject, no original Video 1 person, no extra dancer, no background person, no bystander, no crowd, no costume change, no distorted limbs, no extra fingers, and no unwanted species transformation.",
  ].join(" ");
}

export function getFinalWan3Prompt(template: Wan3RequestTemplate, photoCount: number) {
  const prompt = template.wan3Prompt?.trim();
  if (!prompt) throw new Error("WAN3_PROMPT_MISSING");
  return template.generationMode === "dance-edit"
    ? buildWan3DanceEditPrompt(prompt, photoCount)
    : prompt;
}

export function buildWan3RequestBody(input: {
  template: Wan3RequestTemplate;
  prompt: string;
  imageUrls: readonly string[];
  videoUrl?: string;
  duration: number;
  resolution: string;
  aspectRatio: AspectRatio;
}) {
  const media = input.imageUrls.map((url) => ({ type: "reference_image", url }));
  if (requiresReferenceVideo(input.template.generationMode)) {
    if (!input.videoUrl) throw new Error("WAN3_REFERENCE_MISSING");
    media.push({ type: "reference_video", url: input.videoUrl });
  }
  return {
    model: input.template.model,
    input: { prompt: input.prompt, media },
    parameters: {
      resolution: input.resolution,
      ratio: input.aspectRatio,
      duration: input.duration,
      prompt_extend: input.template.promptExtend,
      audio: input.template.audio,
    },
  };
}
