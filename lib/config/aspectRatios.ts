/** Explicit output frames supported by NanoAPI Seedance 2.5 reference_to_video.
 * https://nanoapi.ai/docs/seedance/reference-to-video
 * Other models must use their own registry allowlist, not this global set.
 */
export const OUTPUT_ASPECT_RATIOS = ["9:16", "16:9", "1:1", "4:3", "3:4", "21:9"] as const;
export type AspectRatio = typeof OUTPUT_ASPECT_RATIOS[number];
export function isAspectRatio(value: unknown): value is AspectRatio {
  return OUTPUT_ASPECT_RATIOS.some(ratio => ratio === value);
}
export function aspectDimensions(ratio: AspectRatio) {
  const [width, height] = ratio.split(":").map(Number);
  const scale = 720 / Math.min(width, height);
  return { width: Math.round(width * scale), height: Math.round(height * scale) };
}

/** Keep generation framing separate from the delivered canvas. */
export function providerAspectRatio(template: { nanoApiModel?: string; width: number; height: number }, output: AspectRatio): AspectRatio {
  return template.nanoApiModel === "seedance-2.5" ? output : template.height >= template.width ? "9:16" : "16:9";
}
export function needsOutputPadding(template: { nanoApiModel?: string; width: number; height: number }, output: AspectRatio) {
  return providerAspectRatio(template, output) !== output;
}
