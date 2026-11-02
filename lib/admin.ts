import "server-only";
import type { AuthUser } from "./auth";

export function adminEmails(): Set<string> {
  return new Set(
    (process.env.ADMIN_EMAILS ?? "")
      .split(",")
      .map((email) => email.trim().toLowerCase())
      .filter(Boolean),
  );
}

export function isAdminUser(user: AuthUser | null): user is AuthUser {
  return Boolean(user?.email && adminEmails().has(user.email.trim().toLowerCase()));
}
