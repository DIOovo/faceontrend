import crypto from "crypto";
import type { NextRequest } from "next/server";

/**
 * MVP 身份方案：httpOnly 签名 Cookie 匿名会话。
 * - 生成任务/额度/下载均绑定会话,他人无法凭 jobId 越权访问。
 * - 已知限制(待确认项 #7):用户清除 Cookie 后无法找回历史任务与余额,属可接受损失,账号体系二期再做。
 */
const COOKIE_NAME = "ai_video_sid";
const MAX_AGE = 60 * 60 * 24 * 365;

const DEV_FALLBACK_SECRET = "dev-insecure-session-secret";

function secret() {
  if (
    process.env.NODE_ENV === "production" &&
    (!process.env.SESSION_SECRET || process.env.SESSION_SECRET === DEV_FALLBACK_SECRET)
  ) {
    // 生产环境密钥缺失/默认值:拒绝签发与会话相关的任何操作(防伪造会话)
    throw new Error("SESSION_SECRET_MISSING_OR_INSECURE");
  }
  return process.env.SESSION_SECRET || DEV_FALLBACK_SECRET;
}

function sign(value: string) {
  return crypto.createHmac("sha256", secret()).update(value).digest("base64url");
}

export function verifySessionToken(token: string | undefined): string | null {
  if (!token) return null;
  const idx = token.lastIndexOf(".");
  if (idx <= 0) return null;
  const id = token.slice(0, idx);
  const sig = token.slice(idx + 1);
  const expected = sign(id);
  if (sig.length !== expected.length) return null;
  return crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected)) ? id : null;
}

export function getSessionIdFromRequest(req: NextRequest): string | null {
  return verifySessionToken(req.cookies.get(COOKIE_NAME)?.value);
}

export function sessionTokenFor(id: string): string {
  return `${id}.${sign(id)}`;
}

export function newSessionToken(): string {
  return sessionTokenFor(crypto.randomUUID());
}

export const SESSION_COOKIE = {
  name: COOKIE_NAME,
  options: {
    httpOnly: true as const,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    maxAge: MAX_AGE,
    path: "/",
  },
};
