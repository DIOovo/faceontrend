export const SHAKE_IT_OFF_TEMPLATE_ID = "shake-it-off-dance-ai";

// The lead is slot 1 so a single upload always maps to the center.
export const SHAKE_IT_OFF_PHOTO_ROLES = [
  { label: "Center dancer", description: "The lead in the opening close-up", optional: false },
  { label: "Left dancer", description: "The viewer’s left in the trio", optional: true },
  { label: "Right dancer", description: "The viewer’s right in the trio", optional: true },
] as const;
