// Generated from actual public images by scripts/update-poster-dimensions.mjs.
const posterDimensions: Record<string, { width: number; height: number }> = {
  "/posters/2027-new-year-ai-trend.webp": {
    "width": 480,
    "height": 854
  },
  "/posters/58th-floor-ai.webp": {
    "width": 480,
    "height": 852
  },
  "/posters/ai-arrest-ai.webp": {
    "width": 640,
    "height": 1138
  },
  "/posters/bad-times-ai.webp": {
    "width": 640,
    "height": 1138
  },
  "/posters/bad-times-show.webp": {
    "width": 360,
    "height": 640
  },
  "/posters/bulin-47-ai.webp": {
    "width": 640,
    "height": 1112
  },
  "/posters/bulin-47-show.webp": {
    "width": 720,
    "height": 1280
  },
  "/posters/chipmunks-center.webp": {
    "width": 160,
    "height": 160
  },
  "/posters/chipmunks-dance-ai.webp": {
    "width": 480,
    "height": 854
  },
  "/posters/chipmunks-left.webp": {
    "width": 160,
    "height": 160
  },
  "/posters/chipmunks-right.webp": {
    "width": 160,
    "height": 160
  },
  "/posters/coffee-making-ai.webp": {
    "width": 720,
    "height": 1282
  },
  "/posters/damon-salvatore-portrait.webp": {
    "width": 640,
    "height": 1136
  },
  "/posters/damon-salvatore-show.webp": {
    "width": 720,
    "height": 1280
  },
  "/posters/dime-dime-baby-ai-v2.webp": {
    "width": 640,
    "height": 1138
  },
  "/posters/dime-dime-baby-ai.webp": {
    "width": 640,
    "height": 1138
  },
  "/posters/end-of-watch-ai.webp": {
    "width": 640,
    "height": 360
  },
  "/posters/end-of-watch-role-1.webp": {
    "width": 160,
    "height": 160
  },
  "/posters/end-of-watch-role-2.webp": {
    "width": 160,
    "height": 160
  },
  "/posters/first-time-at-a-fancy-restaurant-ai.webp": {
    "width": 720,
    "height": 1280
  },
  "/posters/first-time-in-a-fancy-cafe-ai.webp": {
    "width": 720,
    "height": 1282
  },
  "/posters/flamingo-float-ai.webp": {
    "width": 640,
    "height": 1138
  },
  "/posters/gemini-rain-couple-ai.webp": {
    "width": 720,
    "height": 1280
  },
  "/posters/halloween-dance-ai.webp": {
    "width": 640,
    "height": 1138
  },
  "/posters/halloween-dance-show.webp": {
    "width": 720,
    "height": 1280
  },
  "/posters/hop-hop-hop-ai.webp": {
    "width": 576,
    "height": 1024
  },
  "/posters/jisoo-addicted-dance-7822c2bc.webp": {
    "width": 640,
    "height": 360
  },
  "/posters/jisoo-addicted-dance-ai.webp": {
    "width": 720,
    "height": 1282
  },
  "/posters/jme-ai-show.webp": {
    "width": 720,
    "height": 1280
  },
  "/posters/jme-ai-video.webp": {
    "width": 640,
    "height": 476
  },
  "/posters/millionaire-ai.webp": {
    "width": 640,
    "height": 1138
  },
  "/posters/money-flex-ai.webp": {
    "width": 576,
    "height": 1024
  },
  "/posters/window-peeper-ai.webp": {
    "width": 640,
    "height": 1138
  },
  "/posters/window-peeper-show.webp": {
    "width": 720,
    "height": 1280
  },
  "/demos/bad-times-ai-poster.webp": {
    "width": 360,
    "height": 640
  },
  "/demos/bulin-47-ai-poster.webp": {
    "width": 640,
    "height": 1138
  },
  "/demos/damon-salvatore-ai-poster.webp": {
    "width": 640,
    "height": 1138
  },
  "/demos/halloween-dance-ai-poster.webp": {
    "width": 640,
    "height": 1138
  },
  "/demos/jme-ai-video-poster.webp": {
    "width": 640,
    "height": 1138
  },
  "/demos/window-peeper-ai-poster.webp": {
    "width": 640,
    "height": 1138
  }
};

export function getPosterDimensions(url: string): { width: number; height: number } {
  const dimensions = posterDimensions[url];
  if (!dimensions) throw new Error(`POSTER_DIMENSIONS_MISSING:${url}; run npm run media:dimensions`);
  return dimensions;
}
