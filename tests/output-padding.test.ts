import test from "node:test";
import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { mkdtemp, readFile, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { OUTPUT_ASPECT_RATIOS, providerAspectRatio, needsOutputPadding } from "../lib/config/aspectRatios.ts";
import { outputCanvas, padOutputVideo } from "../lib/video/reframe.ts";
const exec = promisify(execFile);

test("delivery padding preserves dimensions, duration, audio and both edge subjects", async () => {
  const dir = await mkdtemp(join(tmpdir(), "frame-test-"));
  try {
    const source = join(dir, "source.mp4");
    await exec("ffmpeg", ["-y", "-f", "lavfi", "-i", "color=green:s=320x180:r=15", "-f", "lavfi", "-i", "sine=frequency=440:sample_rate=44100", "-vf", "drawbox=x=0:y=0:w=50:h=180:color=red:t=fill,drawbox=x=270:y=0:w=50:h=180:color=blue:t=fill", "-t", "1", "-c:v", "libx264", "-c:a", "aac", source]);
    const input = await readFile(source);
    for (const ratio of OUTPUT_ASPECT_RATIOS) {
      const output = await padOutputVideo(new Response(input), ratio, "480P");
      const target = join(dir, `${ratio.replace(":", "-")}.mp4`); await writeFile(target, output);
      const { stdout } = await exec("ffprobe", ["-v", "quiet", "-show_streams", "-show_format", "-of", "json", target]);
      const info = JSON.parse(stdout); const video = info.streams.find((s: {codec_type: string}) => s.codec_type === "video");
      const canvas = outputCanvas(ratio, "480P");
      assert.equal(video.width, canvas.width); assert.equal(video.height, canvas.height);
      assert.ok(info.streams.some((s: {codec_type: string}) => s.codec_type === "audio"));
      assert.ok(Math.abs(Number(info.format.duration) - 1) < .2);
      if (ratio === "1:1") {
        const { stdout: pixels } = await exec("ffmpeg", ["-v", "error", "-i", target, "-frames:v", "1", "-f", "rawvideo", "-pix_fmt", "rgb24", "pipe:1"], { encoding: "buffer", maxBuffer: 2_000_000 });
        const pixel = (x: number, y: number) => pixels.subarray((y * 480 + x) * 3, (y * 480 + x) * 3 + 3);
        assert.ok(pixel(240, 10).every(channel => channel < 12), "top padding must be black");
        assert.ok(pixel(10, 240)[0] > 200, "left red subject must remain");
        assert.ok(pixel(470, 240)[2] > 200, "right blue subject must remain");
      }
    }
  } finally { await rm(dir, { recursive: true, force: true }); }
});
test("delivery shape never changes the reference model's generation shape", () => {
  const reference = { width: 1280, height: 720 };
  for (const ratio of OUTPUT_ASPECT_RATIOS) {
    assert.equal(providerAspectRatio(reference, ratio), "16:9");
    assert.equal(needsOutputPadding(reference, ratio), ratio !== "16:9");
    assert.equal(providerAspectRatio({ ...reference, nanoApiModel: "seedance-2.5" }, ratio), ratio);
  }
});
