import test from 'node:test';
import assert from 'node:assert/strict';
import { PGlite } from '@electric-sql/pglite';
import { normalizeOneTimeResolutionSql } from '../lib/one-time/universal.ts';

test('old passes normalize to 720P without changing duration, payment or completed/inflight records',async()=>{
 const db=new PGlite();
 try {
  await db.exec(`create table orders(id text primary key,anonymous_session_hash text default 'owner',resolution text default '1080P',duration_seconds int default 22,payment_status text default 'paid',entitlement_status text default 'available',entitlement_expires_at timestamptz,updated_at timestamptz default now(),amount_cents int default 999);`);
  const normalize=(id:string,owner='owner')=>db.query(normalizeOneTimeResolutionSql('orders'),[id,owner]);
  await db.exec("insert into orders(id) values('valid'),('wrongowner'),('reserved'),('consumed'),('refunded'),('expired'),('unassigned')");
  await db.exec("update orders set entitlement_status='reserved' where id='reserved'; update orders set entitlement_status='consumed' where id='consumed'; update orders set payment_status='refunded' where id='refunded'; update orders set entitlement_expires_at=now()-interval '1 hour' where id='expired'; update orders set duration_seconds=0 where id='unassigned'");
  await normalize('valid');await normalize('valid');
  assert.deepEqual((await db.query("select resolution,duration_seconds,amount_cents from orders where id='valid'")).rows[0],{resolution:'720P',duration_seconds:22,amount_cents:999});
  for (const id of ['reserved','consumed','refunded','expired','unassigned']) await normalize(id);
  await normalize('wrongowner','other');
  assert.equal((await db.query<{n:number}>("select count(*)::int as n from orders where resolution='720P'")).rows[0].n,1);
 } finally { await db.close(); }
});
