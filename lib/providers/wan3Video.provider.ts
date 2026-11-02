import type {
  CreateProviderJobInput,
  ProviderPollResult,
  VideoProvider,
} from "./types";
import { r2Configured } from "../r2";
import { BUCKETS, createDownloadRedirect, privateObjectRef } from "../storage";
import { requiresReferenceVideo, resolveReferenceVideoSource } from "../config/video";
import { buildWan3RequestBody, getFinalWan3Prompt } from "./wan3Request";

/**
 * wan3.0-video (阿里云百炼) 真实适配器 —— 2026-10-11 3 秒样本端到端验证通过
 * (任务 5305ef8a-debe-4922-98a7-f266fe522633:人物完整替换,费用与预估分毫不差)。
 *
 * 已验证事实(官方文档 + 真实任务):
 * - 域名:通用 https://dashscope.aliyuncs.com/api/v1(Workspace 专用域名对当前
 *   工作空间返回 BadRequest.IllegalEndpoint,勿改);异步头 X-DashScope-Async: enable
 * - 创建:POST /services/aigc/video-generation/video-synthesis
 *   body: model + input{prompt, media:[{type:"reference_image"|"reference_video", url}]}
 *   + parameters{resolution, ratio, duration, prompt_extend, audio}
 * - 查询:GET /tasks/{task_id};SUCCEEDED 时 output.video_url(24h 有效)
 *   + usage.duration(计费秒数=输入参考视频时长+输出时长)
 * - 创建时参数校验宽松(空 input 也返回 200 并建任务)→ 绝不做探测调用,
 *   参数合法性全部在服务端提交前自行校验
 * - 计费:北京 480P 0.3 元/秒、720P 0.6 元/秒;成功才计费(失败计费未在文档确认)
 * - 百炼服务端输入使用短时 R2 签名 URL
 */
const PROVIDER_NAME = "bailian";

function endpointBase() {
  // 通用域名经真实任务验证可用;北京/新加坡账号体系互不通用,地域变量仅选平台
  const region = process.env.BAILIAN_REGION || "cn-beijing";
  const intl = region === "ap-southeast-1" || region === "singapore";
  return intl
    ? "https://dashscope-intl.aliyuncs.com/api/v1"
    : "https://dashscope.aliyuncs.com/api/v1";
}

async function signedInputUrl(ref: string): Promise<string> {
  const url = await createDownloadRedirect(ref, 7200);
  if (!url) throw new Error("SIGN_INPUT_URL_FAILED");
  return url;
}

async function callBailian(path: string, init: RequestInit) {
  const res = await fetch(`${endpointBase()}${path}`, {
    ...init,
    signal: init.signal ?? AbortSignal.timeout(20_000),
    headers: {
      Authorization: `Bearer ${process.env.BAILIAN_API_KEY}`,
      "Content-Type": "application/json",
      ...init.headers,
    },
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(`BAILIAN_HTTP_${res.status}:${JSON.stringify(body).slice(0, 500)}`);
  }
  return body as Record<string, unknown>;
}

export const wan3VideoProvider: VideoProvider = {
  name: PROVIDER_NAME,
  mock: false,

  async createJob(input: CreateProviderJobInput) {
    if (!r2Configured) throw new Error("REAL_PROVIDER_REQUIRES_R2_PRIVATE_STORAGE");
    const duration = input.durationSeconds;
    if (!Number.isInteger(duration) || !duration || duration < 1 || duration > 30) {
      throw new Error("WAN3_DURATION_INVALID");
    }
    const resolution = input.resolution;
    if (resolution !== "480P" && resolution !== "720P") {
      throw new Error("WAN3_RESOLUTION_INVALID");
    }
    if (input.aspectRatio !== "9:16") throw new Error("WAN3_ASPECT_RATIO_INVALID");
    const photoRefs = [input.photoStorageRef, ...(input.additionalPhotoStorageRefs ?? [])];
    if (photoRefs.some((ref) => !ref)) throw new Error("IMAGE_STORAGE_REF_INVALID");
    const minPhotos = input.template.minPhotos ?? 1;
    const maxPhotos = input.template.maxPhotos ?? 1;
    if (photoRefs.length < minPhotos || photoRefs.length > maxPhotos) throw new Error("WAN3_PHOTO_COUNT_INVALID");
    const prompt = getFinalWan3Prompt(input.template, photoRefs.length);

    const refPath = input.template.wan3ReferenceByDuration?.[duration];
    const reference = refPath
      ? resolveReferenceVideoSource(refPath, input.template.wan3TrustedReferenceUrlPrefixes ?? [])
      : null;
    if (requiresReferenceVideo(input.template.generationMode) && !reference) {
      throw new Error("WAN3_REFERENCE_MISSING");
    }

    // 参考素材已在模板接入时验证为不超过 15 秒；Provider 返回的实际 usage
    // 用于成本记录，站内积分仍只按服务端确认的输出 duration 计算。
    const [imageUrls, videoUrl] = await Promise.all([
      Promise.all(photoRefs.map((ref) => signedInputUrl(ref!))),
      !reference ? Promise.resolve(undefined) : reference.type === "https"
        ? Promise.resolve(reference.url)
        : signedInputUrl(privateObjectRef(BUCKETS.templates, reference.path)),
    ]);

    const body = buildWan3RequestBody({
      template: input.template,
      prompt,
      imageUrls,
      videoUrl,
      duration,
      resolution,
      aspectRatio: input.aspectRatio,
    });
    const res = await callBailian("/services/aigc/video-generation/video-synthesis", {
      method: "POST",
      headers: { "X-DashScope-Async": "enable" },
      body: JSON.stringify(body),
    });
    const taskId = (res as { output?: { task_id?: string } })?.output?.task_id;
    if (!taskId) throw new Error("BAILIAN_TASK_ID_MISSING");
    return { providerTaskId: taskId, runMode: `wan3:${resolution}:${duration}s` };
  },

  async pollTask(providerTaskId: string): Promise<ProviderPollResult> {
    const res = await callBailian(`/tasks/${providerTaskId}`, { method: "GET" });
    const output = (res as { output?: Record<string, unknown> }).output ?? {};
    const status = String(output.task_status ?? "UNKNOWN");
    switch (status) {
      case "PENDING":
        return { state: "queued" };
      case "RUNNING":
      case "UNKNOWN":
        return { state: "processing" };
      case "SUCCEEDED": {
        const videoUrl = output.video_url as string | undefined;
        if (!videoUrl) return { state: "failed", errorCode: "BAILIAN_RESULT_URL_MISSING" };
        const usage = (res as { usage?: Record<string, unknown> }).usage ?? {};
        return {
          state: "succeeded",
          resultUrl: videoUrl,
          usage: {
            provider: "bailian",
            duration: typeof usage.duration === "number" ? usage.duration : undefined,
            fps: typeof usage.fps === "number" ? usage.fps : undefined,
            sr: typeof usage.sr === "number" ? usage.sr : undefined,
          },
        };
      }
      case "FAILED":
      case "CANCELED":
        return {
          state: "failed",
          errorCode: `BAILIAN_${status}:${String(output.message ?? "").slice(0, 200)}`,
        };
      default:
        return { state: "processing" };
    }
  },
};
