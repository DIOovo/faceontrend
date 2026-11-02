export * from "./pricing";
import type { DurationSeconds, ResolutionId } from "./pricing";

export function isRealSpecSupported(
  template: {
    supportedDurationSeconds?: readonly number[];
    supportedResolutions?: readonly string[];
  },
  duration: DurationSeconds,
  resolution: ResolutionId
): boolean {
  return (
    Boolean(template.supportedDurationSeconds?.includes(duration)) &&
    Boolean(template.supportedResolutions?.includes(resolution))
  );
}
