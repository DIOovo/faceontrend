import { gtaLoadingScreen } from "../config/gtaLoadingScreen.ts";
import { assertPublicMediaUrl } from "./nanoapiRequest.ts";

const LOADING_SCREEN_PROMPT = [
  "Draw an original, single vertical editorial poster using @Image1 for the subject.",
  "Keep the number of subjects, their recognizable faces or markings, hair, skin tone, outfits and accessories. A pet remains the same animal, with believable anatomy. Preserve the people together if two appear in the photo.",
  "Stage the subject beside a fictional unbranded vintage sports car on a subtropical waterfront at sunset. Use palms, a fictional Art Deco motel, a coral and violet sky and cool teal shadows.",
  "Use bold ink contours, graphic cel shading and a few screen-print textures. Frame the subject as the focus, with space around the head for phone wallpaper crop. Draw one complete composition.",
  "Use original compositions, backgrounds and props. Do not reproduce existing game artwork, recognizable game characters, interface elements, titles, logos, watermarks or typography. No weapons, nudity or extra people.",
].join(" ");

export function buildLoadingScreenRequest(imageUrl: string) {
  return {
    model: gtaLoadingScreen.model,
    prompt: LOADING_SCREEN_PROMPT,
    image_urls: [assertPublicMediaUrl(imageUrl, "IMAGE")],
    resolution: gtaLoadingScreen.resolution,
    aspect_ratio: gtaLoadingScreen.aspectRatio,
    variant: gtaLoadingScreen.variant,
    quality: gtaLoadingScreen.quality,
    output_format: gtaLoadingScreen.outputFormat,
    num_outputs: 1,
  } as const;
}
