import assert from "node:assert/strict";
import test from "node:test";
import { PGlite } from "@electric-sql/pglite";
import { jobPatchToRow } from "../lib/jobs/storePatch.ts";

test("job patches leave updated_at to the SQL update clause", () => {
  const row = jobPatchToRow({ providerTaskId: "task_123", status: "processing" });

  assert.deepEqual(row, {
    provider_task_id: "task_123",
    status: "processing",
  });
  assert.equal(Object.hasOwn(row, "updated_at"), false);
});

test("generated job update assigns updated_at exactly once", async () => {
  const database = new PGlite();
  await database.exec("create table generation_jobs(id text primary key, provider_task_id text, updated_at timestamptz default now())");
  await database.query("insert into generation_jobs(id) values ($1)", ["job-1"]);

  const row = jobPatchToRow({ providerTaskId: "task_123" });
  const entries = Object.entries(row);
  const statement = `update generation_jobs set ${entries
    .map(([column], index) => `${column}=$${index + 1}`)
    .join(",")},updated_at=now() where id=$${entries.length + 1}`;

  assert.equal((statement.match(/updated_at=/g) ?? []).length, 1);
  await database.query(statement, [...entries.map(([, value]) => value), "job-1"]);
  const result = await database.query<{ provider_task_id: string }>(
    "select provider_task_id from generation_jobs where id=$1",
    ["job-1"],
  );
  assert.equal(result.rows[0]?.provider_task_id, "task_123");
  await database.close();
});
