/**
 * 管理员 NSFW 测试页的纯辅助逻辑(无 Next/网络依赖,可独立单测)。
 * 该页仅做"上传→审核→展示",不写 Storage/数据库、不建视频任务、不扣积分。
 */

/** 与 lib/jobs/service.ts 的站内图片上限保持一致(5MB) */
export const MODERATION_TEST_MAX_IMAGE_BYTES = 5 * 1024 * 1024;

/** 限流:每管理员每分钟最多 5 次,限制第三方审核成本与误操作。 */
export const MODERATION_TEST_RATE = { max: 5, windowMs: 60_000 } as const;

export type SupportedImageContentType = "image/jpeg" | "image/png" | "image/webp";

/**
 * 真实格式校验:以文件魔数(magic bytes)为准,不信任浏览器声明的 MIME 或扩展名。
 * 仅放行 JPG/PNG/WebP,其余(含伪造后缀、截断文件)一律 null。
 */
export function sniffImageContentType(data: Uint8Array): SupportedImageContentType | null {
  if (data.length >= 8 && data[0] === 0x89 && data[1] === 0x50 && data[2] === 0x4e && data[3] === 0x47 &&
      data[4] === 0x0d && data[5] === 0x0a && data[6] === 0x1a && data[7] === 0x0a) {
    return "image/png";
  }
  if (data.length >= 12 && data[0] === 0x52 && data[1] === 0x49 && data[2] === 0x46 && data[3] === 0x46 &&
      data[8] === 0x57 && data[9] === 0x45 && data[10] === 0x42 && data[11] === 0x50) {
    return "image/webp";
  }
  if (data.length >= 3 && data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff) {
    return "image/jpeg";
  }
  return null;
}

export interface RateLimitVerdict {
  allowed: boolean;
  retryAfterMs: number;
}

/**
 * 进程内滑动窗口限流(Next 单实例生效)。测试页本身低频使用,
 * 目标是不让脚本/误操作快速消耗第三方审核额度;多实例部署时是弱限流,不做分布式实现。
 */
export function createSlidingWindowLimiter(options: { max: number; windowMs: number }) {
  const hits = new Map<string, number[]>();
  return {
    check(key: string, now: number = Date.now()): RateLimitVerdict {
      const recent = (hits.get(key) ?? []).filter((t) => now - t < options.windowMs);
      if (recent.length >= options.max) {
        hits.set(key, recent);
        return { allowed: false, retryAfterMs: options.windowMs - (now - recent[0]) };
      }
      recent.push(now);
      hits.set(key, recent);
      return { allowed: true, retryAfterMs: 0 };
    },
  };
}

export const moderationTestLimiter = createSlidingWindowLimiter(MODERATION_TEST_RATE);
