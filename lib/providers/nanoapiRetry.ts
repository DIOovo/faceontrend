export type NanoApiRequestStage = "create" | "poll";

/**
 * NanoAPI permits one create resend after an uncertain result only when the
 * caller reuses the exact request body and Idempotency-Key. The caller closes
 * over one immutable RequestInit, so this helper never rebuilds signed URLs.
 */
export async function fetchNanoApiWithRetry(
  fetchOnce: () => Promise<Response>,
  stage: NanoApiRequestStage,
  sleep: (milliseconds: number) => Promise<unknown>,
): Promise<Response> {
  const attempts = stage === "create" ? 2 : 1;
  let lastError: unknown;
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    let response: Response;
    try {
      response = await fetchOnce();
    } catch (error) {
      lastError = error;
      if (stage === "create" && attempt + 1 < attempts) {
        await sleep(250);
        continue;
      }
      throw error;
    }
    if (stage === "create" && (response.status === 429 || response.status >= 500) && attempt + 1 < attempts) {
      const retryAfter = Number(response.headers.get("retry-after"));
      await sleep(Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter * 1000 : 250);
      continue;
    }
    return response;
  }
  throw lastError;
}
