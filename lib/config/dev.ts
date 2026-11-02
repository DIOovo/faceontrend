/**
 * 本地开发无限测试积分(仅联调用,不涉及真实收款)。
 * 三重服务端判定,缺一不可:
 * 1. NODE_ENV=development —— 生产构建恒为 production,即使误设 DEV_UNLIMITED_CREDITS=1 也不生效;
 * 2. DEV_UNLIMITED_CREDITS=1;
 * 3. 请求身份为固定测试 UUID,且该会话由 /api/dev/session 在本进程内登记签发——
 *    不凭任意客户端 Cookie、请求参数或 localhost Host 头放行。
 */
export const DEV_TEST_USER_ID = "00000000-0000-4000-8000-00000000b47d";

export function devUnlimitedCreditsEnabled(): boolean {
  return (
    process.env.NODE_ENV === "development" &&
    process.env.DEV_UNLIMITED_CREDITS === "1"
  );
}

const g = globalThis as unknown as { __aiVideoDevSessions?: Set<string> };
const issued = (g.__aiVideoDevSessions ??= new Set<string>());

/** 服务端登记:只有经 /api/dev/session 签发的会话才被识别为测试身份 */
export function registerDevTestSession() {
  issued.add(DEV_TEST_USER_ID);
}

export function isDevTestUser(userId: string | null | undefined): boolean {
  return (
    devUnlimitedCreditsEnabled() &&
    userId === DEV_TEST_USER_ID &&
    issued.has(DEV_TEST_USER_ID)
  );
}
