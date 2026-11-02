import crypto from "crypto";

export function isRecoveryRequestAuthorized(
  authorization: string | null,
  secret: string | undefined
): boolean {
  if (!secret || secret.length < 16 || !authorization?.startsWith("Bearer ")) return false;
  const supplied = Buffer.from(authorization.slice("Bearer ".length), "utf8");
  const expected = Buffer.from(secret, "utf8");
  return supplied.length === expected.length && crypto.timingSafeEqual(supplied, expected);
}
