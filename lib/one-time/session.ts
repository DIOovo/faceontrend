import "server-only";
import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import type { NextRequest, NextResponse } from "next/server";

export const ONE_TIME_SESSION_COOKIE = "ai_video_one_time";
const TOKEN_RE = /^[A-Za-z0-9_-]{40,60}$/;
const DOWNLOAD_TOKEN_TTL_SECONDS = 7 * 24 * 60 * 60;

function secret(): string | null {
  const value = process.env.ONE_TIME_SESSION_SECRET?.trim();
  return value && value.length >= 32 ? value : null;
}
function sign(value: string, key: string) { return createHmac("sha256", key).update(value).digest("base64url"); }
export function hashSessionToken(value: string) { return createHash("sha256").update(value).digest("hex"); }
function verified(value: string | undefined): string | null {
  const key = secret();
  if (!key || !value) return null;
  const [token, signature, extra] = value.split(".");
  if (extra || !token || !signature || !TOKEN_RE.test(token)) return null;
  const expected = Buffer.from(sign(token, key));
  const actual = Buffer.from(signature);
  return expected.length === actual.length && timingSafeEqual(expected, actual) ? token : null;
}
export function readOneTimeSession(req: NextRequest): string | null {
  const token = verified(req.cookies.get(ONE_TIME_SESSION_COOKIE)?.value);
  return token ? hashSessionToken(token) : null;
}
export function getOrCreateOneTimeSession(req: NextRequest) {
  const current = verified(req.cookies.get(ONE_TIME_SESSION_COOKIE)?.value);
  if (current) return { sessionHash: hashSessionToken(current), cookieValue: null as string | null };
  const key = secret();
  if (!key) return null;
  const token = randomBytes(32).toString("base64url");
  return { sessionHash: hashSessionToken(token), cookieValue: `${token}.${sign(token, key)}` };
}
export function setOneTimeSessionCookie(res: NextResponse, value: string) {
  res.cookies.set(ONE_TIME_SESSION_COOKIE, value, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 3650 });
}
export function createDownloadToken(orderId: string, jobId: string): string {
  const key = secret();
  if (!key) throw new Error("ONE_TIME_SESSION_NOT_CONFIGURED");
  const expiresAt = Math.floor(Date.now() / 1000) + DOWNLOAD_TOKEN_TTL_SECONDS;
  return `${expiresAt}.${sign(`download:${orderId}:${jobId}:${expiresAt}`, key)}`;
}
export function verifyDownloadToken(orderId: string, jobId: string, token: string | null): boolean {
  if (!token) return false;
  const key = secret();
  const [expiresRaw, signature, extra] = token.split(".");
  const expiresAt = Number(expiresRaw);
  if (!key || extra || !signature || !Number.isSafeInteger(expiresAt) || expiresAt <= Math.floor(Date.now() / 1000)) return false;
  const expected = Buffer.from(sign(`download:${orderId}:${jobId}:${expiresAt}`, key));
  const actual = Buffer.from(signature);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}
