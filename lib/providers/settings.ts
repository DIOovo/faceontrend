import "server-only";
import { databaseConfigured, databaseErrorCode, query, table } from "../database";
import { normalizeVideoProviderId, resolveVideoProviderId } from "./providerSelection";
import type { GlobalVideoProviderId } from "./types";

export const VIDEO_PROVIDER_SETTING_KEY = "video_api_provider";

export async function getPersistedVideoProviderId(): Promise<GlobalVideoProviderId | null> {
  if (!databaseConfigured) return null;
  try {
    const result = await query<{ value: string }>(
      `select value from ${table("app_settings")} where key=$1`,
      [VIDEO_PROVIDER_SETTING_KEY],
    );
    return normalizeVideoProviderId(result.rows[0]?.value);
  } catch (error) {
    // Deploying the code before its additive migration must retain the env fallback.
    if (databaseErrorCode(error) === "42P01") return null;
    throw error;
  }
}

export async function getSelectedVideoProviderId(): Promise<GlobalVideoProviderId> {
  const production = process.env.NODE_ENV === "production";
  const persisted = production ? await getPersistedVideoProviderId() : null;
  return resolveVideoProviderId({
    production,
    persisted,
    environment: process.env.VIDEO_API_PROVIDER,
  });
}

export async function saveVideoProviderId(provider: GlobalVideoProviderId, adminEmail: string) {
  if (!databaseConfigured) throw new Error("DATABASE_NOT_CONFIGURED");
  await query(
    `insert into ${table("app_settings")} (key,value,updated_by,updated_at)
     values ($1,$2,$3,now())
     on conflict (key) do update set value=excluded.value,updated_by=excluded.updated_by,updated_at=now()`,
    [VIDEO_PROVIDER_SETTING_KEY, provider, adminEmail.trim().toLowerCase()],
  );
}
