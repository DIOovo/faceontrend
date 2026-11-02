const BUNDLE_PREFIX = "photos:";

function assertStorageRef(value: string) {
  if (!value.startsWith("r2:") && !value.startsWith("mock:")) {
    throw new Error("PHOTO_STORAGE_REF_INVALID");
  }
}

export function encodePhotoStorageRefs(refs: readonly string[]): string {
  if (refs.length < 1 || refs.length > 5) throw new Error("PHOTO_COUNT_INVALID");
  refs.forEach(assertStorageRef);
  return refs.length === 1 ? refs[0] : `${BUNDLE_PREFIX}${JSON.stringify(refs)}`;
}

export function decodePhotoStorageRefs(value: string | null | undefined): string[] {
  if (!value) return [];
  if (!value.startsWith(BUNDLE_PREFIX)) {
    assertStorageRef(value);
    return [value];
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(value.slice(BUNDLE_PREFIX.length));
  } catch {
    throw new Error("PHOTO_STORAGE_REF_INVALID");
  }
  if (!Array.isArray(parsed) || parsed.length < 1 || parsed.length > 5) {
    throw new Error("PHOTO_STORAGE_REF_INVALID");
  }
  const refs = parsed.map(String);
  refs.forEach(assertStorageRef);
  return refs;
}
