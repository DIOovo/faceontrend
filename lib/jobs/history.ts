import type { JobRecord } from "./store";

/** Only public job metadata may leave the authenticated history endpoint. */
export function historyItem(job: JobRecord) {
  return {
    id: job.id, templateId: job.templateId, status: job.status,
    createdAt: job.createdAt, durationSeconds: job.durationSeconds,
    resolution: job.quality, aspectRatio: job.aspectRatio,
    creditsCharged: job.creditsCharged, creditsRefunded: job.creditsRefunded,
    videoUrl: job.status === "succeeded" && job.resultAudioRef ? `/api/download/${encodeURIComponent(job.id)}?v=audio` : null,
  };
}
export type HistoryItem = ReturnType<typeof historyItem>;
