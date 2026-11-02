export interface RecoverableJob {
  id: string;
  status: "queued" | "processing" | "succeeded" | "failed";
}

export interface RecoveryBatchSummary {
  claimed: number;
  succeeded: number;
  failed: number;
  pending: number;
  errors: number;
}

export interface RecoveryBatchDependencies<T extends RecoverableJob> {
  workerToken: string;
  limit: number;
  leaseSeconds: number;
  claim(token: string, limit: number, leaseSeconds: number): Promise<T[]>;
  advance(job: T): Promise<T>;
  release(jobId: string, token: string): Promise<void>;
  onError(error: unknown, phase: "advance" | "release"): void;
}

export async function runRecoveryBatch<T extends RecoverableJob>(
  dependencies: RecoveryBatchDependencies<T>
): Promise<RecoveryBatchSummary> {
  const jobs = await dependencies.claim(
    dependencies.workerToken,
    dependencies.limit,
    dependencies.leaseSeconds
  );
  const summary: RecoveryBatchSummary = {
    claimed: jobs.length,
    succeeded: 0,
    failed: 0,
    pending: 0,
    errors: 0,
  };

  for (const job of jobs) {
    try {
      const next = await dependencies.advance(job);
      if (next.status === "succeeded") summary.succeeded += 1;
      else if (next.status === "failed") summary.failed += 1;
      else summary.pending += 1;
    } catch (error) {
      summary.errors += 1;
      dependencies.onError(error, "advance");
    } finally {
      try {
        await dependencies.release(job.id, dependencies.workerToken);
      } catch (error) {
        dependencies.onError(error, "release");
      }
    }
  }
  return summary;
}
