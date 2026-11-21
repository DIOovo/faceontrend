import type { JobRecord } from "./store";
import { gtaLoadingScreen } from "../config/gtaLoadingScreen.ts";

export function jobImageUrl(job: JobRecord): string | null {
  return job.status === "succeeded" && job.templateId === gtaLoadingScreen.id && job.posterRef
    ? `/api/download/${encodeURIComponent(job.id)}?v=image`
    : null;
}

export function jobResult(job: JobRecord) {
  const imageUrl = jobImageUrl(job);
  if (imageUrl) return { imageUrl };
  if (job.templateId === gtaLoadingScreen.id) return undefined;
  return {
    audioUrl: `/api/download/${encodeURIComponent(job.id)}?v=audio`,
    silentUrl: job.resultSilentRef ? `/api/download/${encodeURIComponent(job.id)}?v=silent` : null,
    posterUrl: job.posterRef ? `/api/download/${encodeURIComponent(job.id)}?v=poster` : null,
  };
}

/** Only public job metadata may leave the authenticated history endpoint. */
export function historyItem(job: JobRecord) {
  return {
    id: job.id, templateId: job.templateId, status: job.status,
    createdAt: job.createdAt, durationSeconds: job.durationSeconds,
    resolution: job.quality, aspectRatio: job.aspectRatio,
    creditsCharged: job.creditsCharged, creditsRefunded: job.creditsRefunded,
    videoUrl: job.status === "succeeded" && job.resultAudioRef ? `/api/download/${encodeURIComponent(job.id)}?v=audio` : null,
    imageUrl: jobImageUrl(job),
  };
}
export type HistoryItem = ReturnType<typeof historyItem>;
