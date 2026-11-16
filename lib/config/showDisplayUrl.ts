/** Cropped display copies only; model reference files are deliberately unchanged. */
export function showDisplayUrl(filename: string): string {
  const pretend = /^PretendDriveshow([123])\.mp4$/.exec(filename);
  if (pretend) return `/demos/pretend-drive-${pretend[1]}.mp4`;
  const outdoor = /^WassupinaMinute([567])\.mp4$/.exec(filename);
  return outdoor ? `/demos/wassup-outdoor-${outdoor[1]}.mp4` : `/api/show/${filename}`;
}
