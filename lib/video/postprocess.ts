import { spawn } from "child_process";
import fs from "fs/promises";
import os from "os";
import path from "path";

/**
 * FFmpeg 后处理(仅真实生成模式):
 * 1. 有声版:原字节转存 Provider 输出(wan3.0 audio:true 已含模型合成音轨),
 *    零转码零重同步,原始音轨完整保留
 * 2. 静音版:去除音轨(-an),从同一份成片派生,不重复调用生成模型
 * 3. poster:取首帧 JPEG
 *
 * 授权模板音轨合成:未实现。调用方不得传入 audioOverride(会显式抛错),
 * 待素材与需求确认后再设计混音方案。
 *
 * 部署注意:Vercel Serverless 无系统 ffmpeg;真实生成启用时需改用
 * ffmpeg-static 依赖或 Layer(见 README 部署章节),本地开发用系统 ffmpeg。
 */
export interface PostProcessInput {
  video: Buffer;
  /** 未实现:传入非空值会抛 AUDIO_OVERRIDE_NOT_IMPLEMENTED(防静默忽略授权音轨) */
  audioOverride: string | null;
}

export interface PostProcessResult {
  audio: Buffer;
  silent: Buffer;
  poster: Buffer | null;
}

function run(cmd: string, args: string[]): Promise<void> {
  return new Promise((resolve, reject) => {
    const p = spawn(cmd, args, { stdio: ["ignore", "ignore", "pipe"] });
    let stderr = "";
    p.stderr?.on("data", (d) => (stderr += d.toString()));
    p.on("error", (e) => reject(new Error(`FFMPEG_SPAWN_FAILED:${e.message}`)));
    p.on("close", (code) =>
      code === 0 ? resolve() : reject(new Error(`FFMPEG_EXIT_${code}:${stderr.slice(-300)}`))
    );
  });
}

export async function postProcess(input: PostProcessInput): Promise<PostProcessResult> {
  if (input.audioOverride) {
    // 授权音轨混音从未实现;此前的 -c copy 分支会静默忽略该参数,故显式失败
    throw new Error("AUDIO_OVERRIDE_NOT_IMPLEMENTED");
  }
  const tmp = await fs.mkdtemp(path.join(os.tmpdir(), "b47-"));
  try {
    const src = path.join(tmp, "src.mp4");
    const audioOut = path.join(tmp, "audio.mp4");
    const silentOut = path.join(tmp, "silent.mp4");
    const posterOut = path.join(tmp, "poster.jpg");
    await fs.writeFile(src, input.video);

    // 1) 有声版:直接转存 Provider 原始输出(保留模型合成音轨)
    await fs.copyFile(src, audioOut);

    // 2) 静音版
    await run("ffmpeg", ["-y", "-i", src, "-an", "-c:v", "copy", silentOut]);

    // 3) poster(失败不阻塞交付)
    let poster: Buffer | null = null;
    try {
      await run("ffmpeg", ["-y", "-i", src, "-frames:v", "1", "-q:v", "3", posterOut]);
      poster = await fs.readFile(posterOut);
    } catch {
      poster = null;
    }

    return {
      audio: await fs.readFile(audioOut),
      silent: await fs.readFile(silentOut),
      poster,
    };
  } finally {
    await fs.rm(tmp, { recursive: true, force: true });
  }
}
