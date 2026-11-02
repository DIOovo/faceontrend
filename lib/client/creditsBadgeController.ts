import type { Lang } from "@/lib/i18n/dictionaries";

export type CreditsBadgeState = "hidden" | "error" | number;

type CreditsResponse = Pick<Response, "status" | "ok" | "json">;
export type CreditsFetcher = (
  input: string,
  init: { cache: "no-store"; signal: AbortSignal }
) => Promise<CreditsResponse>;

export function formatCredits(value: number, lang: Lang): string {
  return value.toLocaleString(lang === "en" ? "en" : lang);
}

export function requestCredits(fetcher: CreditsFetcher, signal: AbortSignal) {
  return fetcher("/api/account/credits", { cache: "no-store", signal });
}

/**
 * Keeps account-scoped balance requests isolated. Starting a refresh hides any
 * previous balance; abort + sequence checks prevent a stale account response
 * from winning after logout or account switching.
 */
export class CreditsBadgeController {
  private requestSequence = 0;
  private abortController: AbortController | null = null;
  private disposed = false;
  private readonly fetcher: CreditsFetcher;
  private readonly update: (state: CreditsBadgeState) => void;

  constructor(
    fetcher: CreditsFetcher,
    update: (state: CreditsBadgeState) => void
  ) {
    this.fetcher = fetcher;
    this.update = update;
  }

  async refresh(): Promise<void> {
    if (this.disposed) return;
    const sequence = ++this.requestSequence;
    this.abortController?.abort();
    const abortController = new AbortController();
    this.abortController = abortController;
    this.update("hidden");

    try {
      const response = await requestCredits(this.fetcher, abortController.signal);
      if (!this.isCurrent(sequence, abortController)) return;
      if (response.status === 401) {
        this.update("hidden");
        return;
      }
      if (!response.ok) {
        this.update("error");
        return;
      }
      const data = await response.json().catch(() => ({}));
      if (!this.isCurrent(sequence, abortController)) return;
      const credits =
        typeof (data as { credits?: unknown })?.credits === "number"
          ? (data as { credits: number }).credits
          : NaN;
      this.update(Number.isFinite(credits) ? credits : "error");
    } catch {
      if (this.isCurrent(sequence, abortController) && !abortController.signal.aborted) {
        this.update("error");
      }
    }
  }

  signedOut(): void {
    if (this.disposed) return;
    this.requestSequence += 1;
    this.abortController?.abort();
    this.abortController = null;
    this.update("hidden");
  }

  dispose(): void {
    this.disposed = true;
    this.requestSequence += 1;
    this.abortController?.abort();
    this.abortController = null;
  }

  private isCurrent(sequence: number, abortController: AbortController): boolean {
    return (
      !this.disposed &&
      !abortController.signal.aborted &&
      sequence === this.requestSequence &&
      abortController === this.abortController
    );
  }
}
