import pg from "pg";

const connectionString = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL or DATABASE_URL_UNPOOLED is required");
const client = new pg.Client({ connectionString, ssl: connectionString.includes("sslmode=") ? undefined : { rejectUnauthorized: true } });
await client.connect();
try {
  await client.query("begin read only");
  const tables = await client.query("select table_name from information_schema.tables where table_schema='pioneertemplate' order by table_name");
  const functions = await client.query("select routine_name from information_schema.routines where routine_schema='pioneertemplate' order by routine_name");
  await client.query("rollback");
  console.log(JSON.stringify({ database: "reachable", schema: "pioneertemplate", tables: tables.rows.map((row) => row.table_name), functions: functions.rows.map((row) => row.routine_name) }, null, 2));
} finally { await client.end(); }
