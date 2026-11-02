import "server-only";
import { createNeonAuth } from "@neondatabase/auth/next/server";
import type { NextRequest } from "next/server";
import { databaseConfigured, query, table } from "@/lib/database";
import { getSessionIdFromRequest } from "@/lib/session";

export interface AuthUser {
  id: string;
  email: string;
  name?: string | null;
  image?: string | null;
  emailVerified?: boolean;
}

export function neonAuthConfigured() {
  return Boolean(process.env.NEON_AUTH_BASE_URL && (process.env.NEON_AUTH_COOKIE_SECRET?.length ?? 0) >= 32);
}

let cachedAuth: ReturnType<typeof createNeonAuth> | null = null;
export function neonAuth() {
  if (!neonAuthConfigured()) throw new Error("NEON_AUTH_NOT_CONFIGURED");
  return (cachedAuth ??= createNeonAuth({
    baseUrl: process.env.NEON_AUTH_BASE_URL!,
    cookies: { secret: process.env.NEON_AUTH_COOKIE_SECRET!, sessionDataTtl: 300, sameSite: "lax" },
    logLevel: "warn",
  }));
}

export async function getVerifiedAuthUser(): Promise<AuthUser | null> {
  if (!neonAuthConfigured()) return null;
  try {
    const result = await neonAuth().getSession();
    const user = result.data?.user;
    if (!user?.id || !user.email) return null;
    return { id: user.id, email: user.email, name: user.name, image: user.image, emailVerified: user.emailVerified };
  } catch (error) {
    // Re-throw so callers can distinguish between "no session" (null) and "service error" (throw)
    throw error;
  }
}

function requestHasAuthCookies(req: NextRequest): boolean {
  return req.cookies.getAll().some((cookie) => cookie.name.startsWith("__Secure-neon-auth."));
}

export interface RequestIdentity {
  userId: string | null;
  authUserId: string | null;
  sessionId: string | null;
  authRequired: boolean;
  authTemporaryFailure?: boolean;
}

export async function resolveRequestIdentity(req: NextRequest): Promise<RequestIdentity> {
  const sessionId = getSessionIdFromRequest(req);
  if (!neonAuthConfigured()) return { userId: sessionId, authUserId: null, sessionId, authRequired: false };
  const hasCookies = requestHasAuthCookies(req);
  if (!hasCookies) return { userId: sessionId, authUserId: null, sessionId, authRequired: false };
  try {
    const user = await getVerifiedAuthUser();
    if (!user) return { userId: null, authUserId: null, sessionId, authRequired: true };
    return { userId: user.id, authUserId: user.id, sessionId, authRequired: false };
  } catch {
    // Neon Auth service temporarily unavailable; cookies present but verification failed.
    return { userId: null, authUserId: null, sessionId, authRequired: true, authTemporaryFailure: true };
  }
}

export async function requireAuthUserId(): Promise<string | null> {
  return (await getVerifiedAuthUser())?.id ?? null;
}

export async function recordLogin(user: AuthUser, sessionId: string | null): Promise<void> {
  if (!databaseConfigured) return;
  const email = user.email.toLowerCase();
  const displayName = user.name?.trim() || email.split("@")[0];
  await query(
    `insert into ${table("users")} (id,email,display_name,avatar_url,last_login_at,updated_at)
     values ($1,$2,$3,$4,now(),now())
     on conflict (id) do update set email=excluded.email,display_name=excluded.display_name,
       avatar_url=excluded.avatar_url,last_login_at=now(),updated_at=now()`,
    [user.id, email, displayName, user.image ?? null],
  );
  if (sessionId) {
    await query(`insert into ${table("user_sessions")} (user_id,session_id,last_seen_at) values ($1,$2,now()) on conflict (user_id,session_id) do update set last_seen_at=now()`, [user.id, sessionId]);
  }
}
