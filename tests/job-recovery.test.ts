import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { isRecoveryRequestAuthorized } from "../lib/jobs/recoveryAuth.ts";
import { runRecoveryBatch, type RecoverableJob } from "../lib/jobs/recoveryBatch.ts";

const job: RecoverableJob = { id: "job-1", status: "processing" };

test("recovery endpoint authorization requires the exact server secret", () => {
  const secret = "0123456789abcdef0123456789abcdef";
  assert.equal(isRecoveryRequestAuthorized(`Bearer ${secret}`, secret), true);
  assert.equal(isRecoveryRequestAuthorized("Bearer wrong-secret-value", secret), false);
  assert.equal(isRecoveryRequestAuthorized(null, secret), false);
  assert.equal(isRecoveryRequestAuthorized(`Bearer ${secret}`, "short"), false);
});

test("concurrent recovery batches only advance a leased job once", async () => {
  let leased = false;
  let advances = 0;
  const claim = async () => {
    if (leased) return [];
    leased = true;
    return [job];
  };
  const release = async () => {
    leased = false;
  };
  const batch = (workerToken: string) =>
    runRecoveryBatch({
      workerToken,
      limit: 2,
      leaseSeconds: 240,
      claim,
      async advance(current) {
        advances += 1;
        return { ...current, status: "succeeded" as const };
      },
      release,
      onError() {},
    });

  const [first, second] = await Promise.all([batch("worker-a"), batch("worker-b")]);
  assert.equal(first.claimed + second.claimed, 1);
  assert.equal(first.succeeded + second.succeeded, 1);
  assert.equal(advances, 1);
});

test("transient recovery errors release the lease and can be retried", async () => {
  let leased = false;
  let attempts = 0;
  const run = (workerToken: string) =>
    runRecoveryBatch({
      workerToken,
      limit: 1,
      leaseSeconds: 240,
      async claim() {
        if (leased) return [];
        leased = true;
        return [job];
      },
      async advance(current) {
        attempts += 1;
        if (attempts === 1) throw new Error("temporary network failure");
        return { ...current, status: "succeeded" as const };
      },
      async release() {
        leased = false;
      },
      onError() {},
    });

  const first = await run("worker-a");
  const second = await run("worker-b");
  assert.equal(first.errors, 1);
  assert.equal(second.succeeded, 1);
  assert.equal(attempts, 2);
});

test("database recovery uses expiring leases and skip-locked claims", async () => {
  const migration = await readFile(
    new URL("../neon/migrations/0001_faceontrend.sql", import.meta.url),
    "utf8"
  );
  assert.match(migration, /for update skip locked/i);
  assert.match(migration, /recovery_lease_until/i);
  assert.match(migration, /provider_task_id is not null/i);
  assert.match(migration, /mock = false/i);
});

test("browser job reads no longer drive provider advancement", async () => {
  const jobRoute = await readFile(
    new URL("../app/api/jobs/[jobId]/route.ts", import.meta.url),
    "utf8"
  );
  const latestRoute = await readFile(
    new URL("../app/api/jobs/latest/route.ts", import.meta.url),
    "utf8"
  );
  assert.doesNotMatch(jobRoute, /advanceJob/);
  assert.doesNotMatch(latestRoute, /advanceJob/);
});

test("Vercel Cron invokes the protected recovery route with a supported method", async () => {
  const route = await readFile(
    new URL("../app/api/internal/jobs/recover/route.ts", import.meta.url),
    "utf8"
  );
  const config = JSON.parse(
    await readFile(new URL("../vercel.json", import.meta.url), "utf8")
  ) as { crons?: Array<{ path: string; schedule: string }> };

  assert.match(route, /export const GET = recover/);
  assert.match(route, /export const POST = recover/);
  assert.deepEqual(config.crons, [
    { path: "/api/internal/jobs/recover", schedule: "* * * * *" },
  ]);
});

test("generator polling distinguishes repeated auth and network failures", async () => {
  const generator = await readFile(
    new URL("../components/generator/GeneratorTool.tsx", import.meta.url),
    "utf8"
  );
  assert.match(generator, /r\.status === 401.*handlePollError\("AUTH_REQUIRED"\)/);
  assert.match(generator, /pollFailureCount\.current < 3/);
  assert.match(generator, /handlePollError\("NETWORK_ERROR"\)/);
});

test("existing provider tasks are recovered without re-checking the purchase gate", async () => {
  const service = await readFile(
    new URL("../lib/jobs/service.ts", import.meta.url),
    "utf8"
  );
  const recoveryStart = service.indexOf("export async function recoverActiveRealJobs");
  const recoveryEnd = service.indexOf("async function persistResults");
  const recoveryPath = service.slice(recoveryStart, recoveryEnd);

  assert.ok(recoveryStart >= 0 && recoveryEnd > recoveryStart);
  assert.doesNotMatch(recoveryPath, /requireWaffoProductionGeneration/);
  assert.doesNotMatch(service.slice(0, recoveryStart), /requireWaffoProductionGeneration/);
});

test("long-running and delivery-pending provider jobs remain recoverable without refunds", async () => {
  const service = await readFile(new URL("../lib/jobs/service.ts", import.meta.url), "utf8");
  const recovery = service.slice(service.indexOf("export async function advanceJob"));
  assert.match(recovery, /PROVIDER_CONFIRMATION_PENDING/);
  assert.doesNotMatch(recovery, /failJob\(job, "JOB_TIMEOUT"\)/);
  assert.match(recovery, /RESULT_DELIVERY_PENDING/);
  assert.match(recovery, /objectExists\(BUCKETS\.results/);
  assert.match(recovery, /putResponseObject\(BUCKETS\.results/);
  assert.doesNotMatch(recovery, /failJob\(job, "RESULT_PERSIST_FAILED"\)/);
  assert.ok(recovery.indexOf("await commitCredits") < recovery.indexOf('status: "succeeded"'));
});

test("history is authenticated and queries only the current user's real jobs", async () => {
  const history = await readFile(new URL("../app/history/page.tsx", import.meta.url), "utf8");
  const store = await readFile(new URL("../lib/jobs/store.ts", import.meta.url), "utf8");
  assert.match(history, /getVerifiedAuthUser/);
  assert.match(history, /listOwnedRealJobs\(user\.id/);
  assert.match(store, /where user_id=\$1 and mock=false/);
});
