import { constants } from "node:fs";
import { spawn } from "node:child_process";
import { mkdtemp, writeFile, readFile, rm, stat, access } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import ffmpegPath from "ffmpeg-static";
import type { AspectRatio } from "../config/aspectRatios.ts";

const MAX_BYTES = 128 * 1024 * 1024;
export function outputCanvas(ratio: AspectRatio, resolution: string) {
  const shortEdge = { "480P": 480, "720P": 720, "1080P": 1080 }[resolution];
  if (!shortEdge) throw new Error("OUTPUT_RESOLUTION_INVALID");
  const [w, h] = ratio.split(":").map(Number);
  if (!w || !h) throw new Error("OUTPUT_RATIO_INVALID");
  // Multiples of two are required for yuv420p/H.264.
  return { width: Math.round(shortEdge * w / Math.min(w, h) / 2) * 2, height: Math.round(shortEdge * h / Math.min(w, h) / 2) * 2 };
}
async function readBounded(response: Response) {
  if (!response.body || Number(response.headers.get("content-length")) > MAX_BYTES) throw new Error("OUTPUT_VIDEO_TOO_LARGE");
  const reader = response.body.getReader();
  const chunks: Buffer[] = []; let total = 0;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > MAX_BYTES) throw new Error("OUTPUT_VIDEO_TOO_LARGE");
      chunks.push(Buffer.from(value));
    }
    return Buffer.concat(chunks);
  } finally { await reader.cancel().catch(() => {}); reader.releaseLock(); }
}
export async function assertVideoEncoderAvailable() {
  if (!ffmpegPath) throw new Error("VIDEO_ENCODER_UNAVAILABLE");
  await access(ffmpegPath, constants.X_OK).catch(() => { throw new Error("VIDEO_ENCODER_UNAVAILABLE"); });
}

/** Deterministic local padding. No extra model task, cropping or audio replacement. */
export async function padOutputVideo(response: Response, ratio: AspectRatio, resolution: string): Promise<Buffer> {
  const encoder = ffmpegPath;
  if (!encoder) throw new Error("VIDEO_ENCODER_UNAVAILABLE");
  const { width, height } = outputCanvas(ratio, resolution);
  const dir = await mkdtemp(join(tmpdir(), "faceontrend-frame-"));
  try {
    const source = join(dir, "source.mp4"); const target = join(dir, "output.mp4");
    await writeFile(source, await readBounded(response));
    await new Promise<void>((resolve, reject) => {
      const process = spawn(encoder, ["-nostdin", "-y", "-hide_banner", "-loglevel", "error", "-protocol_whitelist", "file,pipe", "-threads", "2", "-i", source, "-map", "0:v:0", "-map", "0:a?", "-vf", `scale=${width}:${height}:force_original_aspect_ratio=decrease:force_divisible_by=2,pad=${width}:${height}:(ow-iw)/2:(oh-ih)/2:color=black,setsar=1`, "-c:v", "libx264", "-threads", "2", "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p", "-c:a", "copy", "-movflags", "+faststart", target], { stdio: "ignore" });
      const timer = setTimeout(() => { process.kill("SIGKILL"); reject(new Error("VIDEO_FRAME_TIMEOUT")); }, 90_000);
      process.once("error", () => { clearTimeout(timer); reject(new Error("VIDEO_ENCODER_UNAVAILABLE")); });
      process.once("close", code => { clearTimeout(timer); if (code === 0) resolve(); else reject(new Error("VIDEO_FRAME_FAILED")); });
    });
    if ((await stat(target)).size >= MAX_BYTES) throw new Error("OUTPUT_VIDEO_TOO_LARGE");
    const result = await readFile(target);
    if (result.byteLength >= MAX_BYTES) throw new Error("OUTPUT_VIDEO_TOO_LARGE");
    return result;
  } finally { await rm(dir, { recursive: true, force: true }); }
}
