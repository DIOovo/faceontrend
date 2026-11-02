import { readFile } from "node:fs/promises";
import path from "node:path";
import pg from "pg";

const connectionString = process.env.DATABASE_URL_UNPOOLED;
if (!connectionString) throw new Error("DATABASE_URL_UNPOOLED is required for migrations");
const client = new pg.Client({ connectionString, ssl: connectionString.includes("sslmode=") ? undefined : { rejectUnauthorized: true } });
await client.connect();
try {
  const schemas = await client.query(`
    select
      to_regnamespace('pioneertemplate') is not null as legacy_exists,
      to_regnamespace('faceontrend') is not null as current_exists
  `);
  if (schemas.rows[0].legacy_exists && !schemas.rows[0].current_exists) {
    throw new Error("LEGACY_SCHEMA_REQUIRES_BRAND_MIGRATION");
  }
  if (schemas.rows[0].legacy_exists && schemas.rows[0].current_exists) {
    throw new Error("SOURCE_AND_TARGET_SCHEMAS_BOTH_EXIST");
  }
  await client.query("select pg_advisory_lock(hashtext('pioneertemplate:neon:migrations'))");
  await client.query("begin");
  const sql = await readFile(path.join(process.cwd(), "neon/migrations/0001_faceontrend.sql"), "utf8");
  await client.query(sql);
  await client.query("commit");
  const result = await client.query("select count(*)::int as count from information_schema.tables where table_schema='faceontrend'");
  console.log(`Neon migration verified: ${result.rows[0].count} business tables`);
} catch (error) {
  await client.query("rollback").catch(() => {});
  throw error;
} finally {
  await client.query("select pg_advisory_unlock(hashtext('pioneertemplate:neon:migrations'))").catch(() => {});
  await client.end();
}
