import { callDatabaseFunction, databaseConfigured, query, table, transaction } from "../database";
import { jobPatchToRow } from "./storePatch";

export type JobStatus = "queued" | "processing" | "succeeded" | "failed";

export interface JobRecord {
  id: string;
  userId: string | null;
  purchaseMode: "credits" | "one_time";
  oneTimeOrderId: string | null;
  templateId: string;
  quality: string;
  /** wan3.0 输出时长(秒);历史 animate-mix 任务为 null */
  durationSeconds: number | null;
  /** 用户选择的画面比例;历史任务为 null */
  aspectRatio: string | null;
  creditsCharged: number;
  creditsRefunded: number;
  status: JobStatus;
  provider: string;
  providerTaskId: string | null;
  errorCode: string | null;
  /** Provider 真实计费用量+成本估算(利润核算);mock/历史任务为 null */
  providerUsage: ProviderUsage | null;
  photoStorageRef: string | null;
  resultAudioRef: string | null;
  resultSilentRef: string | null;
  posterRef: string | null;
  simulateFail: boolean;
  mock: boolean;
  idempotencyKey: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProviderUsage {
  provider?: "bailian" | "seeapi" | "nanoapi";
  /** 计费秒数 = 输入参考视频时长 + 输出时长 */
  duration?: number;
  fps?: number;
  sr?: number;
  /** usage.duration × 当档每秒成本(元),仅估算 */
  costCnyEstimate?: number;
  /** SeeAPI account units, kept separate from FaceOnTrend user credits. */
  consumedProviderCredits?: number;
  refundedProviderCredits?: number;
  /** NanoAPI USD figures recorded for cost audit; never used to price or bill a job. */
  frozenUsd?: number;
  chargedUsd?: number;
  refundedUsd?: number;
  /** Seconds the source clip was billed for (the longer of its video and audio tracks). */
  billedSeconds?: number;
}

export interface JobStore {
  insert(job: JobRecord): Promise<void>;
  get(id: string): Promise<JobRecord | null>;
  update(id: string, patch: Partial<JobRecord>): Promise<void>;
  findByIdempotencyKey(key: string): Promise<JobRecord | null>;
  findLatestRealByUser(userId: string): Promise<JobRecord | null>;
  findActiveRealByUser(userId: string): Promise<JobRecord | null>;
  listRealByUser(userId: string, offset: number, limit: number): Promise<JobPage>;
  claimActiveRealJobs(workerToken: string, limit: number, leaseSeconds: number): Promise<JobRecord[]>;
  releaseRecoveryLease(jobId: string, workerToken: string): Promise<void>;
}

export interface JobPage {
  jobs: JobRecord[];
  total: number;
}

type Mem = {
  jobs: Map<string, JobRecord>;
  recoveryLeases: Map<string, { token: string; until: number }>;
};
const g = globalThis as unknown as { __aiVideoJobs?: Mem };
const mem: Mem = (g.__aiVideoJobs ??= { jobs: new Map(), recoveryLeases: new Map() });

const memoryStore: JobStore = {
  async insert(job) {
    for (const existing of mem.jobs.values()) {
      if (existing.idempotencyKey === job.idempotencyKey) {
        const error = new Error("DUPLICATE_IDEMPOTENCY_KEY") as Error & { code?: string };
        error.code = "23505";
        throw error;
      }
      if (job.userId && !job.mock && existing.userId === job.userId && !existing.mock && (existing.status === "queued" || existing.status === "processing")) {
        const error = new Error("ACTIVE_JOB_EXISTS") as Error & { code?: string };
        error.code = "23505";
        throw error;
      }
    }
    mem.jobs.set(job.id, { ...job });
  },
  async get(id) {
    return mem.jobs.get(id) ?? null;
  },
  async update(id, patch) {
    const cur = mem.jobs.get(id);
    if (cur) mem.jobs.set(id, { ...cur, ...patch, updatedAt: new Date().toISOString() });
  },
  async findByIdempotencyKey(key) {
    for (const j of mem.jobs.values()) if (j.idempotencyKey === key) return j;
    return null;
  },
  async findLatestRealByUser(userId) {
    return [...mem.jobs.values()]
      .filter((job) => job.userId === userId && !job.mock)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0] ?? null;
  },
  async findActiveRealByUser(userId) {
    return [...mem.jobs.values()]
      .filter(
        (job) =>
          job.userId === userId &&
          !job.mock &&
          (job.status === "queued" || job.status === "processing")
      )
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0] ?? null;
  },
  async listRealByUser(userId, offset, limit) {
    const jobs = [...mem.jobs.values()]
      .filter((job) => job.userId === userId && !job.mock)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return { jobs: jobs.slice(offset, offset + limit), total: jobs.length };
  },
  async claimActiveRealJobs(workerToken, limit, leaseSeconds) {
    const now = Date.now();
    const claimed = [...mem.jobs.values()]
      .filter((job) => {
        const lease = mem.recoveryLeases.get(job.id);
        return (
          !job.mock &&
          Boolean(job.providerTaskId) &&
          (job.status === "queued" || job.status === "processing") &&
          (!lease || lease.until <= now)
        );
      })
      .sort((a, b) => a.updatedAt.localeCompare(b.updatedAt))
      .slice(0, limit);
    for (const job of claimed) {
      mem.recoveryLeases.set(job.id, {
        token: workerToken,
        until: now + leaseSeconds * 1000,
      });
    }
    return claimed.map((job) => ({ ...job }));
  },
  async releaseRecoveryLease(jobId, workerToken) {
    if (mem.recoveryLeases.get(jobId)?.token === workerToken) {
      mem.recoveryLeases.delete(jobId);
    }
  },
};

const databaseUnavailable = async (): Promise<never> => { throw new Error("DATABASE_NOT_CONFIGURED"); };
const unavailableStore: JobStore = {
  insert: databaseUnavailable,
  get: databaseUnavailable,
  update: databaseUnavailable,
  findByIdempotencyKey: databaseUnavailable,
  findLatestRealByUser: databaseUnavailable,
  findActiveRealByUser: databaseUnavailable,
  listRealByUser: databaseUnavailable,
  claimActiveRealJobs: databaseUnavailable,
  releaseRecoveryLease: databaseUnavailable,
};

type Row = Record<string, unknown>;

function toRecord(r: Row): JobRecord {
  return {
    id: String(r.id),
    userId: r.user_id == null ? null : String(r.user_id),
    purchaseMode: r.purchase_mode === "one_time" ? "one_time" : "credits",
    oneTimeOrderId: (r.one_time_order_id as string) ?? null,
    templateId: String(r.template_id),
    quality: String(r.quality),
    durationSeconds: r.duration_seconds == null ? null : Number(r.duration_seconds),
    aspectRatio: (r.aspect_ratio as string) ?? null,
    creditsCharged: Number(r.credits_charged ?? 0),
    creditsRefunded: Number(r.credits_refunded ?? 0),
    status: String(r.status) as JobStatus,
    provider: String(r.provider ?? ""),
    providerTaskId: (r.provider_task_id as string) ?? null,
    errorCode: (r.error_code as string) ?? null,
    providerUsage: (r.provider_usage as ProviderUsage) ?? null,
    photoStorageRef: (r.photo_storage_ref as string) ?? null,
    resultAudioRef: (r.result_audio_ref as string) ?? null,
    resultSilentRef: (r.result_silent_ref as string) ?? null,
    posterRef: (r.poster_ref as string) ?? null,
    simulateFail: Boolean(r.simulate_fail),
    mock: Boolean(r.mock),
    idempotencyKey: String(r.idempotency_key ?? ""),
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at),
  };
}

const postgresStore: JobStore = {
  async insert(job: JobRecord) {
    const row = {
      id: job.id,
      user_id: job.userId,
      purchase_mode: job.purchaseMode,
      one_time_order_id: job.oneTimeOrderId,
      template_id: job.templateId,
      quality: job.quality,
      duration_seconds: job.durationSeconds,
      aspect_ratio: job.aspectRatio,
      credits_charged: job.creditsCharged,
      status: job.status,
      provider: job.provider,
      provider_task_id: job.providerTaskId,
      photo_storage_ref: job.photoStorageRef,
      simulate_fail: job.simulateFail,
      mock: job.mock,
      idempotency_key: job.idempotencyKey,
    };
    const columns = Object.keys(row);
    await transaction(async (client) => {
      if (job.purchaseMode === "credits" && job.userId && job.creditsCharged > 0) {
        await client.query(`select ${table("hold_credits")}($1,$2,$3,$4)`, [job.userId, job.creditsCharged, job.id, `hold:${job.id}`]);
      }
      await client.query(`insert into ${table("generation_jobs")} (${columns.join(",")}) values (${columns.map((_, index) => `$${index + 1}`).join(",")})`, Object.values(row));
    });
  },
  async get(id) {
    const result = await query(`select * from ${table("generation_jobs")} where id=$1`, [id]);
    return result.rows[0] ? toRecord(result.rows[0]) : null;
  },
  async update(id, patch) {
    const p = jobPatchToRow(patch);
    const entries = Object.entries(p);
    if (!entries.length) return;
    await query(`update ${table("generation_jobs")} set ${entries.map(([column], index) => `${column}=$${index + 1}`).join(",")},updated_at=now() where id=$${entries.length + 1}`, [...entries.map(([, value]) => value), id]);
  },
  async findByIdempotencyKey(key) {
    const result = await query(`select * from ${table("generation_jobs")} where idempotency_key=$1`, [key]);
    return result.rows[0] ? toRecord(result.rows[0]) : null;
  },
  async findLatestRealByUser(userId) {
    const result = await query(`select * from ${table("generation_jobs")} where user_id=$1 and mock=false order by created_at desc limit 1`, [userId]);
    return result.rows[0] ? toRecord(result.rows[0]) : null;
  },
  async findActiveRealByUser(userId) {
    const result = await query(`select * from ${table("generation_jobs")} where user_id=$1 and mock=false and status in ('queued','processing') order by created_at desc limit 1`, [userId]);
    return result.rows[0] ? toRecord(result.rows[0]) : null;
  },
  async listRealByUser(userId, offset, limit) {
    const [rows, count] = await Promise.all([
      query(`select * from ${table("generation_jobs")} where user_id=$1 and mock=false order by created_at desc offset $2 limit $3`, [userId, offset, limit]),
      query<{ total: string }>(`select count(*)::text as total from ${table("generation_jobs")} where user_id=$1 and mock=false`, [userId]),
    ]);
    return { jobs: rows.rows.map(toRecord), total: Number(count.rows[0]?.total ?? 0) };
  },
  async claimActiveRealJobs(workerToken, limit, leaseSeconds) {
    const claimed = await callDatabaseFunction<{ job_id: string }>("claim_generation_jobs", [workerToken, limit, leaseSeconds]);
    const ids = claimed.rows.map((row) => row.job_id);
    if (ids.length === 0) return [];
    const rows = await query(`select * from ${table("generation_jobs")} where id=any($1::uuid[])`, [ids]);
    const byId = new Map(rows.rows.map((row) => [String(row.id), toRecord(row)]));
    return ids.map((id) => byId.get(id)).filter((job): job is JobRecord => Boolean(job));
  },
  async releaseRecoveryLease(jobId, workerToken) {
    await callDatabaseFunction("release_generation_job_lease", [jobId, workerToken]);
  },
};

export function getJobStore(): JobStore {
  if (databaseConfigured) return postgresStore;
  return process.env.NODE_ENV === "production" ? unavailableStore : memoryStore;
}
