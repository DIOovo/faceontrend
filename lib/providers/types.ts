import type { AspectRatio } from "../config/aspectRatios.ts";
import type { GenerationMode } from "../config/video";

export type ProviderState = "queued" | "processing" | "succeeded" | "failed";
export type VideoProviderId = "bailian" | "seeapi" | "nanoapi";
/** Site-wide default providers. NanoAPI is only ever bound template-by-template, never as a global default. */
export type GlobalVideoProviderId = "bailian" | "seeapi";

/** Thrown when a paid provider task may exist but its outcome cannot be read. Never refunded automatically. */
export const PROVIDER_CREATE_OUTCOME_UNKNOWN = "PROVIDER_CREATE_OUTCOME_UNKNOWN";

export interface ProviderPollResult {
  state: ProviderState;
  errorCode?: string;
  /** 成功时的结果视频地址(公网 URL 或 sample: 前缀的本地样例) */
  resultUrl?: string;
  /** 成功时的计费用量(wan3.0: duration=输入+输出秒数)，用于成本核算入 provider_usage */
  usage?: {
    provider: VideoProviderId;
    duration?: number;
    fps?: number;
    sr?: number;
    /** Provider-side units only. Never used as FaceOnTrend credits. */
    consumedProviderCredits?: number;
    refundedProviderCredits?: number;
    /** NanoAPI USD figures. Provider-side cost only, never converted into FaceOnTrend credits. */
    frozenUsd?: number;
    chargedUsd?: number;
    refundedUsd?: number;
    billedSeconds?: number;
  };
}

export interface CreateProviderJobInput {
  photo: { data: Buffer; contentType: string };
  photoStorageRef: string | null;
  additionalPhotoStorageRefs?: readonly string[];
  /** Original UI role slots for ordered identity photos (for example Jisoo dancer 1 or dancer 2). */
  photoSlots?: readonly number[];
  template: {
    id: string;
    model: "wan3.0-video";
    audio: boolean;
    promptExtend: false;
    storagePath?: string;
    /** wan3.0-video 编辑指令(人物指定靠文本 prompt) */
    wan3Prompt?: string;
    /** wan3.0 按输出时长选用的参考视频存储路径 */
    wan3ReferenceByDuration?: Partial<Record<number, string>>;
    /** 服务端配置的可信 HTTPS 参考视频 URL 前缀。 */
    wan3TrustedReferenceUrlPrefixes?: readonly string[];
    /** Registry-declared provider binding for this template. Only NanoAPI is bound per-template today. */
    providerOverride?: "nanoapi";
    nanoApiModel?: "seedance-2.5";
    nanoApiFixedReferenceImages?: readonly string[];
    generationMode?: GenerationMode;
    minPhotos?: number;
    maxPhotos?: number;
    durationSeconds: number;
    width: number;
    height: number;
  };
  quality: string;
  /** wan3.0: 输出时长(秒),已由服务端归一化为 5/10/15 */
  durationSeconds?: number;
  /** wan3.0: 输出分辨率(服务端归一化 "480P"|"720P") */
  resolution?: string;
  /** wan3.0: 已由服务端校验的输出画幅。 */
  aspectRatio?: AspectRatio;
  simulateFail: boolean;
  /** Stable logical job ID used for provider-side idempotency. */
  providerIdempotencyKey: string;
}

export interface VideoProvider {
  readonly name: VideoProviderId | "mock-wan";
  readonly mock: boolean;
  validateInput?(input: {
    template: CreateProviderJobInput["template"];
    durationSeconds: number;
    resolution: string;
    aspectRatio: AspectRatio;
    photoCount: number;
    photoSlots?: readonly number[];
  }): void;
  createJob(input: CreateProviderJobInput): Promise<{
    providerTaskId: string;
    runMode?: string;
  }>;
  pollTask(providerTaskId: string): Promise<ProviderPollResult>;
}
