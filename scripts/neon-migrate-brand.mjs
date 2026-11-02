import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import pg from "pg";

const connectionString = process.env.DATABASE_URL_UNPOOLED;
if (!connectionString) throw new Error("DATABASE_URL_UNPOOLED is required");
if (process.env.CONFIRM_FACEONTREND_SCHEMA_RENAME !== "faceontrend") {
  throw new Error("CONFIRM_FACEONTREND_SCHEMA_RENAME=faceontrend is required");
}

const name = "0004_faceontrend_schema_rename.sql";
const sql = await readFile(new URL(`../neon/migrations/${name}`, import.meta.url), "utf8");
const hash = createHash("sha256").update(sql).digest("hex");
const client = new pg.Client({
  connectionString,
  ssl: connectionString.includes("sslmode=") ? undefined : { rejectUnauthorized: true },
});

await client.connect();
try {
  await client.query("begin");
  // Keep the original lock key so old and new migration runners serialize.
  await client.query("select pg_advisory_xact_lock(hashtext('pioneertemplate:neon:migrations'))");

  const state = await client.query(`
    select
      to_regnamespace('pioneertemplate') is not null as source_exists,
      to_regnamespace('faceontrend') is not null as target_exists
  `);
  const { source_exists: sourceExists, target_exists: targetExists } = state.rows[0];
  if (sourceExists && targetExists) throw new Error("SOURCE_AND_TARGET_SCHEMAS_BOTH_EXIST");
  if (!sourceExists && !targetExists) throw new Error("BUSINESS_SCHEMA_NOT_FOUND");

  const schema = targetExists ? "faceontrend" : "pioneertemplate";
  const prior = await client.query(
    `select sha256 from "${schema}".schema_migrations where name=$1`,
    [name],
  );
  if (prior.rows[0] && prior.rows[0].sha256 !== hash) throw new Error("APPLIED_MIGRATION_CHANGED");

  if (!prior.rows.length) {
    const activeSessions = await client.query(`
      select count(*)::int as count
      from pg_stat_activity
      where pid <> pg_backend_pid()
        and state = 'active'
    `);
    if (activeSessions.rows[0].count !== 0) throw new Error("ACTIVE_DATABASE_SESSIONS_DETECTED");

    await client.query("set local lock_timeout = '5s'");
    await client.query(sql);
    await client.query(
      "insert into faceontrend.schema_migrations(name,sha256) values ($1,$2)",
      [name, hash],
    );
  }

  const verification = await client.query(`
    select
      to_regnamespace('pioneertemplate') is null as old_schema_removed,
      count(*) filter (where c.relkind = 'r')::int as table_count,
      (select count(*)::int
         from pg_proc p join pg_namespace pn on pn.oid=p.pronamespace
        where pn.nspname='faceontrend') as function_count,
      (select count(*)::int
         from pg_proc p join pg_namespace pn on pn.oid=p.pronamespace
        where pn.nspname='faceontrend' and p.prosrc like '%pioneertemplate.%') as old_function_refs
    from pg_class c
    join pg_namespace n on n.oid=c.relnamespace
    where n.nspname='faceontrend'
  `);
  const result = verification.rows[0];
  if (!result.old_schema_removed || result.table_count !== 12 || result.function_count !== 20 || result.old_function_refs !== 0) {
    throw new Error("POST_MIGRATION_VERIFICATION_FAILED");
  }

  await client.query("commit");
  console.log(prior.rows.length ? "FaceOnTrend schema migration already applied" : "FaceOnTrend schema migration applied and verified");
} catch (error) {
  await client.query("rollback").catch(() => {});
  console.error("FaceOnTrend schema migration failed:", /^[A-Z0-9_]+$/.test(error?.message ?? "") ? error.message : "MIGRATION_ERROR");
  process.exitCode = 1;
} finally {
  await client.end();
}
