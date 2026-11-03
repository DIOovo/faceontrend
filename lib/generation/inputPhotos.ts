const BUNDLE_PREFIX = "photos:";
const SLOTTED_BUNDLE_PREFIX = "photo-slots:";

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

export function encodePhotoStorageRefsWithSlots(refs: readonly string[], slots: readonly number[]): string {
  if (refs.length < 1 || refs.length > 5 || slots.length !== refs.length) {
    throw new Error("PHOTO_COUNT_INVALID");
  }
  refs.forEach(assertStorageRef);
  if (
    slots.some((slot) => !Number.isInteger(slot) || slot < 1 || slot > 5) ||
    new Set(slots).size !== slots.length
  ) {
    throw new Error("PHOTO_SLOT_INVALID");
  }
  return `${SLOTTED_BUNDLE_PREFIX}${JSON.stringify({ refs, slots })}`;
}

export function decodePhotoStorageBundle(value: string | null | undefined): {
  refs: string[];
  slots: number[];
} {
  if (!value?.startsWith(SLOTTED_BUNDLE_PREFIX)) {
    const refs = decodePhotoStorageRefs(value);
    return { refs, slots: refs.map((_, index) => index + 1) };
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(value.slice(SLOTTED_BUNDLE_PREFIX.length));
  } catch {
    throw new Error("PHOTO_STORAGE_REF_INVALID");
  }
  const bundle = parsed as { refs?: unknown; slots?: unknown };
  if (!Array.isArray(bundle.refs) || !Array.isArray(bundle.slots)) {
    throw new Error("PHOTO_STORAGE_REF_INVALID");
  }
  const refs = bundle.refs.map(String);
  const slots = bundle.slots.map(Number);
  if (
    refs.length < 1 || refs.length > 5 || slots.length !== refs.length ||
    slots.some((slot) => !Number.isInteger(slot) || slot < 1 || slot > 5) ||
    new Set(slots).size !== slots.length
  ) {
    throw new Error("PHOTO_STORAGE_REF_INVALID");
  }
  refs.forEach(assertStorageRef);
  return { refs, slots };
}

export function decodePhotoStorageRefs(value: string | null | undefined): string[] {
  if (!value) return [];
  if (value.startsWith(SLOTTED_BUNDLE_PREFIX)) {
    let parsed: unknown;
    try {
      parsed = JSON.parse(value.slice(SLOTTED_BUNDLE_PREFIX.length));
    } catch {
      throw new Error("PHOTO_STORAGE_REF_INVALID");
    }
    const refs = (parsed as { refs?: unknown }).refs;
    if (!Array.isArray(refs) || refs.length < 1 || refs.length > 5) {
      throw new Error("PHOTO_STORAGE_REF_INVALID");
    }
    const normalized = refs.map(String);
    normalized.forEach(assertStorageRef);
    return normalized;
  }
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
