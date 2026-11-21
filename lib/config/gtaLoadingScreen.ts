export const gtaLoadingScreen = {
  id: "gta-6-loading-screen-ai",
  href: "/templates/gta-6-loading-screen-ai",
  title: "GTA 6 Loading Screen",
  description: "Turn a photo of a person, pet or vehicle into an original loading-screen poster with bold ink outlines and a neon coastal sunset.",
  artwork: "/collections/gta/loading-screen-example.webp",
  demoPhoto: "/collections/gta/loading-screen-source.webp",
  model: "gpt-image-2.6",
  variant: "flare",
  quality: "medium",
  outputFormat: "png",
  resolution: "1k",
  aspectRatio: "9:16",
  width: 752,
  height: 1344,
} as const;

export const gtaLoadingScreenVehicleDemo = {
  source: "/collections/gta/loading-screen-car-source.webp",
  result: "/collections/gta/loading-screen-car-example.webp",
} as const;

export const GTA_LOADING_SCREEN_MAX_PHOTO_BYTES = 4 * 1024 * 1024;
