import crypto from "crypto";
import type {
  CreateProviderJobInput,
  ProviderPollResult,
  VideoProvider,
} from "./types";

/**
 * MockWanProvider:完整模拟 animate-mix 异步任务节奏(排队→处理→成功/失败),
 * 不做任何真实生成。用于在获得 API Key 与素材授权前验证端到端流程。
 * 时间线确定性推进(基于创建时刻),无后台定时器,兼容 Serverless。
 */
interface MockTask {
  createdAt: number;
  simulateFail: boolean;
}

const globalStore = globalThis as unknown as { __aiVideoMockTasks?: Map<string, MockTask> };
const tasks: Map<string, MockTask> = (globalStore.__aiVideoMockTasks ??= new Map());

const FAIL_AFTER_MS = 5000;
const DONE_AFTER_MS = 9000;

export const mockWanProvider: VideoProvider = {
  name: "mock-wan",
  mock: true,

  async createJob(input: CreateProviderJobInput) {
    const providerTaskId = `mock_${crypto.randomUUID()}`;
    tasks.set(providerTaskId, { createdAt: Date.now(), simulateFail: input.simulateFail });
    return { providerTaskId };
  },

  async pollTask(providerTaskId: string): Promise<ProviderPollResult> {
    const task = tasks.get(providerTaskId);
    if (!task) return { state: "failed", errorCode: "MOCK_TASK_NOT_FOUND" };
    const elapsed = Date.now() - task.createdAt;
    if (task.simulateFail) {
      if (elapsed < FAIL_AFTER_MS) return { state: "processing" };
      return { state: "failed", errorCode: "MOCK_PROVIDER_ERROR" };
    }
    if (elapsed < 1500) return { state: "queued" };
    if (elapsed < DONE_AFTER_MS) return { state: "processing" };
    return {
      state: "succeeded",
      resultUrl: "sample:samples/mock-result.mp4",
    };
  },
};
