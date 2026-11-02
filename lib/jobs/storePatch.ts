import type { ProviderUsage } from "./store";

export interface JobStorePatch {
  status?: string;
  provider?: string;
  providerTaskId?: string | null;
  errorCode?: string | null;
  providerUsage?: ProviderUsage | null;
  creditsRefunded?: number;
  photoStorageRef?: string | null;
  resultAudioRef?: string | null;
  resultSilentRef?: string | null;
  posterRef?: string | null;
}

export function jobPatchToRow(patch: JobStorePatch) {
  const row: Record<string, unknown> = {};
  if (patch.status !== undefined) row.status = patch.status;
  if (patch.provider !== undefined) row.provider = patch.provider;
  if (patch.providerTaskId !== undefined) row.provider_task_id = patch.providerTaskId;
  if (patch.errorCode !== undefined) row.error_code = patch.errorCode;
  if (patch.providerUsage !== undefined) row.provider_usage = patch.providerUsage;
  if (patch.creditsRefunded !== undefined) row.credits_refunded = patch.creditsRefunded;
  if (patch.photoStorageRef !== undefined) row.photo_storage_ref = patch.photoStorageRef;
  if (patch.resultAudioRef !== undefined) row.result_audio_ref = patch.resultAudioRef;
  if (patch.resultSilentRef !== undefined) row.result_silent_ref = patch.resultSilentRef;
  if (patch.posterRef !== undefined) row.poster_ref = patch.posterRef;
  return row;
}
