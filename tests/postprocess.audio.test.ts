import assert from "node:assert/strict";
import test from "node:test";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { postProcess } from "../lib/video/postprocess.ts";

const execFileAsync = promisify(execFile);

/**
 * 零成本回归:不调用任何生成模型。
 * 用 ffmpeg 合成一段带音轨的输入(模拟 Wan3.0 audio:true 输出),
 * 验证 postProcess 保留原始音轨、静音版无音轨、poster 可用、时长一致。
 */

interface StreamInfo {
  codec_type: string;
  codec_name: string;
}

async function makeTestVideo(path: string, seconds = 2): Promise<void> {
  await execFileAsync("ffmpeg", [
    "-y",
    "-f",
    "lavfi",
    "-i",
    `testsrc=duration=${seconds}:size=320x568:rate=30`,
    "-f",
    "lavfi",
    "-i",
    `sine=frequency=440:duration=${seconds}`,
    "-c:v",
    "libx264",
    "-pix_fmt",
    "yuv420p",
    "-c:a",
    "aac",
    "-shortest",
    path,
  ]);
}

async function probe(path: string): Promise<{ streams: StreamInfo[]; duration: number }> {
  const { stdout } = await execFileAsync("ffprobe", [
    "-v",
    "error",
    "-print_format",
    "json",
    "-show_streams",
    "-show_entries",
    "format=duration",
    path,
  ]);
  const parsed = JSON.parse(stdout);
  return {
    streams: parsed.streams ?? [],
    duration: Number(parsed.format?.duration ?? 0),
  };
}

test("postProcess 保留原始音轨(有声版零转码)", async () => {
  const src = "/tmp/ai-video-postproc-src.mp4";
  await makeTestVideo(src);
  const { readFile } = await import("node:fs/promises");
  const video = await readFile(src);

  const result = await postProcess({ video, audioOverride: null });

  const srcInfo = await probe(src);
  const audioInfo = await probeBuffer(result.audio, "audio.mp4");
  const audioStreams = audioInfo.streams.filter((s) => s.codec_type === "audio");
  assert.equal(audioStreams.length, 1, "有声版必须保留 1 条音轨");
  assert.equal(audioStreams[0].codec_name, "aac", "音轨编解码保持 aac");
  assert.ok(audioInfo.streams.some((s) => s.codec_type === "video"), "有声版保留视频流");
  // 时长与源一致(±0.2s),音画无漂移
  assert.ok(
    Math.abs(audioInfo.duration - srcInfo.duration) < 0.2,
    `有声版时长应与源一致: ${audioInfo.duration} vs ${srcInfo.duration}`
  );

  const silentInfo = await probeBuffer(result.silent, "silent.mp4");
  assert.equal(
    silentInfo.streams.filter((s) => s.codec_type === "audio").length,
    0,
    "静音版不得含音轨"
  );
  assert.ok(silentInfo.streams.some((s) => s.codec_type === "video"), "静音版保留视频流");

  assert.ok(result.poster && result.poster.length > 0, "poster 首帧可用");
});

async function probeBuffer(buf: Buffer, name: string) {
  const { writeFile, rm } = await import("node:fs/promises");
  const path = `/tmp/ai-video-postproc-${name}-${Date.now()}`;
  await writeFile(path, buf);
  try {
    return await probe(path);
  } finally {
    await rm(path, { force: true });
  }
}

test("audioOverride 未实现:传入必须显式失败而非静默忽略", async () => {
  await assert.rejects(
    () => postProcess({ video: Buffer.alloc(0), audioOverride: "storage:bucket/x.mp3" }),
    /AUDIO_OVERRIDE_NOT_IMPLEMENTED/
  );
});
