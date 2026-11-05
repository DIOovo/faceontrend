import { readdir, writeFile } from "node:fs/promises";
import sharp from "sharp";

const dimensions = {};
for (const directory of ["posters", "demos"]) {
  for (const file of (await readdir(new URL(`../public/${directory}/`, import.meta.url))).filter(file => /\.(webp|png|jpe?g)$/.test(file)).sort()) {
    const { width, height } = await sharp(new URL(`../public/${directory}/${file}`, import.meta.url).pathname).metadata();
    if (!width || !height) throw new Error(`Missing dimensions: ${file}`);
    dimensions[`/${directory}/${file}`] = { width, height };
  }
}
await writeFile(new URL("../lib/config/posterDimensions.ts", import.meta.url), `// Generated from actual public images by scripts/update-poster-dimensions.mjs.\nconst posterDimensions: Record<string, { width: number; height: number }> = ${JSON.stringify(dimensions, null, 2)};\n\nexport function getPosterDimensions(url: string): { width: number; height: number } {\n  const dimensions = posterDimensions[url];\n  if (!dimensions) throw new Error(\`POSTER_DIMENSIONS_MISSING:\${url}; run npm run media:dimensions\`);\n  return dimensions;\n}\n`);
