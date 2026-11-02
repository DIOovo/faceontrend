import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import pg from "pg";

const connectionString = process.env.DATABASE_URL_UNPOOLED;
if (!connectionString) throw new Error("DATABASE_URL_UNPOOLED is required");
const client = new pg.Client({ connectionString });
await client.connect();
try {
  await client.query("begin");
  await client.query("select pg_advisory_xact_lock(hashtext('pioneertemplate:neon:migrations'))");
  const present = await client.query("select to_regclass('faceontrend.generation_jobs') as jobs");
  if (!present.rows[0]?.jobs) throw new Error("EXISTING_BUSINESS_SCHEMA_REQUIRED");
  await client.query("create table if not exists faceontrend.schema_migrations (name text primary key, sha256 text not null, applied_at timestamptz not null default now())");
  const name = "0003_video_provider_settings.sql";
  const sql = await readFile(new URL(`../neon/migrations/${name}`, import.meta.url), "utf8");
  const hash = createHash("sha256").update(sql).digest("hex");
  const prior = await client.query("select sha256 from faceontrend.schema_migrations where name=$1", [name]);
  if (prior.rows[0] && prior.rows[0].sha256 !== hash) throw new Error("APPLIED_MIGRATION_CHANGED");
  if (!prior.rows.length) {
    const integrated = await client.query("select to_regclass('faceontrend.app_settings') as settings");
    if (!integrated.rows[0]?.settings) throw new Error("EXISTING_PROVIDER_MIGRATION_REQUIRED");
    // The current baseline already includes this historical migration.
    await client.query("insert into faceontrend.schema_migrations(name,sha256) values ($1,$2)", [name, hash]);
  }
  await client.query("commit");
  console.log(prior.rows.length ? "Provider settings migration already applied" : "Provider settings migration applied");
} catch (error) {
  await client.query("rollback").catch(() => {});
  console.error("Provider settings migration failed:", error?.code || (/^[A-Z_]+$/.test(error?.message ?? "") ? error.message : "MIGRATION_ERROR"));
  process.exitCode = 1;
} finally {
  await client.end();
}
