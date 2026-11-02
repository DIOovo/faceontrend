import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { PGlite } from "@electric-sql/pglite";

async function fixture() {
  const database = new PGlite();
  await database.exec(await readFile(new URL("../neon/migrations/0001_pioneertemplate.sql", import.meta.url), "utf8"));
  return database;
}

test("Neon migration creates the unified ten-table business schema", async () => {
  const database = await fixture();
  const result = await database.query<{ name: string }>("select table_name as name from information_schema.tables where table_schema='pioneertemplate' order by table_name");
  assert.deepEqual(result.rows.map((row) => row.name), ["credit_transactions","deletion_requests","generation_jobs","one_time_orders","one_time_upload_limits","payment_events","payment_orders","user_sessions","users","wallets"]);
  await database.close();
});

test("credit hold, commit and release are server-side and idempotent", async () => {
  const database = await fixture();
  await database.query("insert into pioneertemplate.wallets(user_id,balance) values ('user-1',200)");
  const job = "00000000-0000-0000-0000-000000000001";
  const hold = "select pioneertemplate.hold_credits($1,$2,$3,$4) as balance";
  assert.equal((await database.query<{ balance: number }>(hold,["user-1",100,job,"hold:job-1"])).rows[0].balance,100);
  assert.equal((await database.query<{ balance: number }>(hold,["user-1",100,job,"hold:job-1"])).rows[0].balance,100);
  await database.query("select pioneertemplate.commit_credits($1,$2,$3,$4)",["user-1",100,job,"commit:job-1"]);
  await assert.rejects(database.query("select pioneertemplate.refund_credits($1,$2,$3,$4)",["user-1",100,job,"refund:job-1"]),/REFUND_AFTER_COMMIT/);
  await database.close();
});

test("failed generations release at most the reserved amount", async () => {
  const database = await fixture();
  await database.query("insert into pioneertemplate.wallets(user_id,balance) values ('user-2',130)");
  const job = "00000000-0000-0000-0000-000000000002";
  await database.query("select pioneertemplate.hold_credits($1,$2,$3,$4)",["user-2",130,job,"hold:job-2"]);
  assert.equal((await database.query<{ balance: number }>("select pioneertemplate.refund_credits($1,$2,$3,$4) as balance",["user-2",130,job,"refund:job-2"])).rows[0].balance,130);
  assert.equal((await database.query<{ balance: number }>("select pioneertemplate.refund_credits($1,$2,$3,$4) as balance",["user-2",130,job,"refund:job-2"])).rows[0].balance,130);
  await assert.rejects(database.query("select pioneertemplate.refund_credits($1,$2,$3,$4)",["user-2",1,job,"refund:extra"]),/REFUND_EXCEEDS_HOLD/);
  await database.close();
});

test("credit purchases use immutable local order values and pay once", async () => {
  const database = await fixture();
  const order = "00000000-0000-0000-0000-000000000010";
  await database.query("insert into pioneertemplate.payment_orders(id,user_id,plan_id,product_id,currency,amount_cents,credits,status) values($1,'user-3','starter','product-1','USD',900,500,'pending')",[order]);
  const purchase = "select pioneertemplate.purchase_credits($1,$2) as balance";
  assert.equal((await database.query<{ balance: number }>(purchase,[order,"waffo:paid-1"])).rows[0].balance,500);
  assert.equal((await database.query<{ balance: number }>(purchase,[order,"waffo:paid-1"])).rows[0].balance,500);
  assert.equal((await database.query<{ balance: number }>("select pioneertemplate.get_balance($1) as balance",["user-3"])).rows[0].balance,500);
  await database.close();
});

test("a full Waffo refund reverses remaining purchased credits once", async () => {
  const database = await fixture();
  const order = "00000000-0000-0000-0000-000000000011";
  await database.query("insert into pioneertemplate.payment_orders(id,user_id,plan_id,product_id,currency,amount_cents,credits,status) values($1,'user-4','starter','product-1','USD',900,500,'pending')",[order]);
  await database.query("select pioneertemplate.purchase_credits($1,$2)",[order,"waffo:paid-2"]);
  assert.equal((await database.query<{ balance: number }>("select pioneertemplate.reverse_credit_purchase($1,$2) as balance",[order,"waffo:refund-1"])).rows[0].balance,0);
  assert.equal((await database.query<{ balance: number }>("select pioneertemplate.reverse_credit_purchase($1,$2) as balance",[order,"waffo:refund-1"])).rows[0].balance,0);
  assert.equal((await database.query<{ status: string }>("select status from pioneertemplate.payment_orders where id=$1",[order])).rows[0].status,"refunded");
  await database.close();
});
