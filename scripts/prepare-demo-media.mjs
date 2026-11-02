import { execFile } from "node:child_process";
import { mkdir, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { localDemoMedia } from "../lib/config/localDemoMedia.ts";

const run = promisify(execFile);
const root = fileURLToPath(new URL("../", import.meta.url));
const output = path.join(root, "public", "demos");
await mkdir(output, { recursive: true });

// Two files at a time, with bounded encoder threads to keep local work responsive.
async function prepare(slug, media) {
  const input = path.join(root, "demovideo", media.sourceFile);
  await stat(input);
  const base = ["-hide_banner", "-loglevel", "error", "-nostdin", "-y"];
  await run("ffmpeg", [...base, "-ss", String(media.posterSeconds), "-i", input,
    "-frames:v", "1", "-vf", "scale=w='min(640,iw)':h=-2", "-c:v", "libwebp", "-quality", "85",
    path.join(output, `${slug}-poster.webp`)]);
  await run("ffmpeg", [...base, "-i", input, "-t", "6", "-map", "0:v:0", "-an",
    "-vf", "scale=w='min(480,iw)':h=-2,fps=24", "-c:v", "libx264", "-preset", "medium", "-crf", "28",
    "-threads", "2", "-pix_fmt", "yuv420p", "-movflags", "+faststart",
    path.join(output, `${slug}-preview.mp4`)]);
  await run("ffmpeg", [...base, "-i", input, "-map", "0:v:0", "-map", "0:a?",
    "-vf", "scale=w='min(720,iw)':h=-2", "-c:v", "libx264", "-preset", "medium", "-crf", "24",
    "-threads", "2", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "96k",
    "-movflags", "+faststart", path.join(output, `${slug}.mp4`)]);
  console.log(`Prepared ${slug}: poster, 6s silent preview, full-length demo`);
}

const requestedSlugs = process.argv.slice(2);
for (const slug of requestedSlugs) {
  if (!Object.hasOwn(localDemoMedia, slug)) throw new Error(`Unknown demo template: ${slug}`);
}
const entries = Object.entries(localDemoMedia).filter(([slug]) =>
  requestedSlugs.length === 0 || requestedSlugs.includes(slug)
);
for (let index = 0; index < entries.length; index += 2) {
  await Promise.all(entries.slice(index, index + 2).map(([slug, media]) => prepare(slug, media)));
}
