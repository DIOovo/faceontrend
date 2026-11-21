import { gtaLoadingScreen } from "../config/gtaLoadingScreen";
import { createDownloadRedirect } from "../storage";
import { buildLoadingScreenRequest } from "./nanoapiImageRequest";
import { getNanoApiTaskId, mapNanoApiTask } from "./nanoapiRequest";
import { nanoApiRequest } from "./nanoapiVideo.provider";
import { PROVIDER_CREATE_OUTCOME_UNKNOWN } from "./types";

export async function createLoadingScreenJob(jobId: string, photoRef: string): Promise<string> {
  const imageUrl = await createDownloadRedirect(photoRef, 24 * 60 * 60);
  if (!imageUrl) throw new Error("SIGN_INPUT_URL_FAILED");
  const body = buildLoadingScreenRequest(imageUrl);
  const payload = await nanoApiRequest("/tasks", {
    method: "POST",
    headers: { "Idempotency-Key": `pioneertemplate:${jobId}` },
    body: JSON.stringify(body),
  }, { jobId, templateId: gtaLoadingScreen.id, stage: "create" });
  try {
    return getNanoApiTaskId(payload, gtaLoadingScreen.model);
  } catch (error) {
    throw new Error(PROVIDER_CREATE_OUTCOME_UNKNOWN, { cause: error });
  }
}

export async function pollLoadingScreenJob(providerTaskId: string) {
  const payload = await nanoApiRequest(`/tasks/${encodeURIComponent(providerTaskId)}`, { method: "GET" }, {
    providerTaskId,
    templateId: gtaLoadingScreen.id,
    stage: "poll",
  });
  // The creation response binds the task ID to its model. Existing image
  // tasks still belong to this template after switching the default model.
  if (payload?.data?.id !== providerTaskId) throw new Error("NANOAPI_TASK_ID_MISMATCH");
  return mapNanoApiTask(payload, "image");
}
