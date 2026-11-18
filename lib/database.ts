import "server-only";
import { Pool, type PoolClient, type QueryResultRow } from "pg";

export const DATABASE_SCHEMA = "faceontrend";
export const databaseConfigured = Boolean(process.env.DATABASE_URL);

const globalDatabase = globalThis as unknown as { faceOnTrendPool?: Pool };

export function databasePool(): Pool {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_NOT_CONFIGURED");
  return (globalDatabase.faceOnTrendPool ??= new Pool({
    connectionString,
    max: 10,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 10_000,
    ssl: connectionString.includes("sslmode=") ? undefined : { rejectUnauthorized: true },
  }));
}

export async function query<T extends QueryResultRow = QueryResultRow>(text: string, values: readonly unknown[] = [], client?: PoolClient) {
  return (client ?? databasePool()).query<T>(text, [...values]);
}

export async function transaction<T>(work: (client: PoolClient) => Promise<T>): Promise<T> {
  const client = await databasePool().connect();
  try {
    await client.query("begin");
    const result = await work(client);
    await client.query("commit");
    return result;
  } catch (error) {
    await client.query("rollback").catch(() => {});
    throw error;
  } finally { client.release(); }
}

export function table(name: string): string {
  if (!/^[a-z][a-z0-9_]*$/.test(name)) throw new Error("INVALID_DATABASE_IDENTIFIER");
  return `"${DATABASE_SCHEMA}"."${name}"`;
}

export function databaseErrorCode(error: unknown): string | undefined {
  return typeof error === "object" && error !== null && "code" in error
    ? String((error as { code?: unknown }).code ?? "") || undefined : undefined;
}

const DATABASE_FUNCTIONS = new Set([
  "get_balance", "hold_credits", "commit_credits", "refund_credits", "purchase_credits", "reverse_credit_purchase",
  "claim_generation_jobs", "release_generation_job_lease", "consume_one_time_upload_limit",
  "fulfill_one_time_order", "claim_one_time_generation", "claim_browser_one_time_generation",
  "complete_one_time_generation", "release_one_time_generation", "require_one_time_action",
  "claim_expired_one_time_uploads", "release_stalled_one_time_submissions",
  "claim_one_time_deliveries", "finish_one_time_delivery",
  "claim_uploaded_one_time_generation",
]);

export async function callDatabaseFunction<T extends QueryResultRow = QueryResultRow>(name: string, values: readonly unknown[], client?: PoolClient) {
  if (!DATABASE_FUNCTIONS.has(name)) throw new Error("DATABASE_FUNCTION_NOT_ALLOWED");
  const parameters = values.map((_, index) => `$${index + 1}`).join(",");
  return query<T>(`select * from "${DATABASE_SCHEMA}"."${name}"(${parameters})`, values, client);
}
