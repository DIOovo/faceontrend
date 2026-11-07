/** Fixed seat IDs, shared by Credits and paid guest uploads. */
export const TINY_DESK_PHOTO_ROLES = [
  { label: "Lead", description: "Main singer in the solo close-ups", optional: false },
  { label: "Keys", description: "Front-row keyboard player", optional: true },
  { label: "Sax", description: "Saxophone player in the instrument close-up", optional: true },
  { label: "Back left", description: "Back-row singer on your left in the band shot", optional: true },
  { label: "Back right", description: "Back-row singer on your right in the band shot", optional: true },
] as const;
