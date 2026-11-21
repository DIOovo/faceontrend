import { gtaLoadingScreen } from "../config/gtaLoadingScreen.ts";
import { assertPublicMediaUrl } from "./nanoapiRequest.ts";

const LOADING_SCREEN_PROMPT = [
  "Draw an original, single vertical editorial poster using @Image1 for the subject.",
  "For a person or pet photo, keep the number of subjects, their recognizable faces or markings, hair, skin tone, outfits and accessories. A pet remains the same animal, with believable anatomy. Preserve the people together if two appear in the photo. Stage them beside a fictional unbranded vintage sports car, with space around their heads for a phone wallpaper crop.",
  "For a vehicle photo, make that vehicle the only subject. Repaint the entire vehicle in the same illustrated style as the scene. Preserve its body silhouette, paint color, grille geometry, headlights, door lines, wheels, proportions and viewpoint. Keep the entire car and both visible wheels inside the vertical composition. Remove any readable license plate and badges. Add no people or extra vehicles.",
  "Set the scene on a subtropical waterfront at sunset, with palms, a fictional Art Deco motel, a coral and violet sky and cool teal shadows. For the vehicle scene, use the wet pavement to reflect the waterfront lights. Use bold ink contours, graphic cel shading and a few screen-print textures. Draw one complete composition.",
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
