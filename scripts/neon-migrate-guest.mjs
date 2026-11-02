import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import pg from "pg";

// An existing production schema is required. NEVER replay the initialization file.
const connectionString = process.env.DATABASE_URL_UNPOOLED;
if (!connectionString) throw new Error("DATABASE_URL_UNPOOLED is required");
const client = new pg.Client({ connectionString });
await client.connect();
try {
  await client.query("begin");
  await client.query("select pg_advisory_xact_lock(hashtext('pioneertemplate:neon:migrations'))");
  const present = await client.query("select to_regclass('pioneertemplate.one_time_orders') as orders");
  if (!present.rows[0]?.orders) throw new Error("EXISTING_BUSINESS_SCHEMA_REQUIRED");
  await client.query("create table if not exists pioneertemplate.schema_migrations (name text primary key, sha256 text not null, applied_at timestamptz not null default now())");
  const name = "0002_guest_checkout_upload.sql";
  const sql = await readFile(new URL(`../neon/migrations/${name}`, import.meta.url), "utf8");
  const hash = createHash("sha256").update(sql).digest("hex");
  const prior = await client.query("select sha256 from pioneertemplate.schema_migrations where name=$1", [name]);
  if (prior.rows[0] && prior.rows[0].sha256 !== hash) throw new Error("APPLIED_MIGRATION_CHANGED");
  if (!prior.rows.length) {
    const baseline = await readFile(new URL("../neon/migrations/0001_pioneertemplate.sql", import.meta.url), "utf8");
    for (const functionName of ["fulfill_one_time_order", "claim_browser_one_time_generation"]) {
      const at = baseline.lastIndexOf(`create or replace function pioneertemplate.${functionName}(`);
      const start = baseline.indexOf("as $$", at) + 5;
      const expectedBody = baseline.slice(start, baseline.indexOf("$$;", start)).trim();
      const actual = await client.query("select p.prosrc from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='pioneertemplate' and p.proname=$1", [functionName]);
      if (actual.rows.length !== 1 || actual.rows[0].prosrc.trim() !== expectedBody) throw new Error("EXISTING_FUNCTION_CHANGED_REVIEW_REQUIRED");
    }
    await client.query(sql);
    await client.query("insert into pioneertemplate.schema_migrations(name,sha256) values ($1,$2)", [name,hash]);
  }
  await client.query("commit");
  console.log(prior.rows.length ? "Guest migration already applied" : "Guest migration applied");
} catch (error) {
  await client.query("rollback").catch(() => {});
  console.error("Guest migration failed:", error?.code || (/^[A-Z_]+$/.test(error?.message ?? "") ? error.message : "MIGRATION_ERROR"));
  process.exitCode = 1;
} finally { await client.end(); }
