import test from 'node:test';
import assert from 'node:assert/strict';
import {PGlite} from '@electric-sql/pglite';
import {STANDARD_ONE_TIME_TEMPLATE,bindUniversalPassSql,UNASSIGNED_ONE_TIME_SPEC,UNASSIGNED_ONE_TIME_TEMPLATE} from '../lib/one-time/universal.ts';

test('a universal entitlement binds exactly once, with ownership, payment, expiry and unused checks, retaining its purchase snapshot',async()=>{
 const db=new PGlite();
 try{
  await db.exec(`create table orders(id text primary key,anonymous_session_hash text,template_id text,duration_seconds int,resolution text,aspect_ratio text,payment_status text default 'paid',entitlement_status text default 'available',upload_after_payment boolean default true,delivery_mode text default 'browser',photo_storage_ref text,current_generation_job_id text,entitlement_expires_at timestamptz,updated_at timestamptz default now(),amount_cents int default 999,product_id text default 'original-product',gateway_order_id text default 'original-payment');`);
  async function insert(id:string,extra='') {await db.query(`insert into orders(id,anonymous_session_hash,template_id,duration_seconds,resolution,aspect_ratio) values($1,'owner',$2,0,'','')`,[id,UNASSIGNED_ONE_TIME_TEMPLATE]);if(extra)await db.exec(`update orders set ${extra} where id='${id}'`);}
  const bind=(id:string,owner='owner',template='no-scrubs-ai')=>db.query(bindUniversalPassSql('orders'),[id,owner,template,22,'1080P','16:9',UNASSIGNED_ONE_TIME_TEMPLATE]);
  assert.equal(UNASSIGNED_ONE_TIME_SPEC.templateId,UNASSIGNED_ONE_TIME_TEMPLATE);
  await insert('valid');
  const responses=await Promise.all([bind('valid'),bind('valid','owner','tiny-desk-ai')]);
  assert.equal(responses.reduce((n,r)=>n+r.rows.length,0),1);
  const r=await db.query<{amount_cents:number;product_id:string;gateway_order_id:string;resolution:string}>(`select amount_cents,product_id,gateway_order_id,resolution from orders where id='valid'`);
  assert.deepEqual(r.rows[0],{amount_cents:999,product_id:'original-product',gateway_order_id:'original-payment',resolution:'1080P'});
  for(const [id,extra] of [['unpaid',"payment_status='pending'"],['refunded',"payment_status='refunded'"],['consumed',"entitlement_status='consumed'"],['reserved',"entitlement_status='reserved'"],['expired',"entitlement_expires_at=now()-interval '1 hour'"],['photos',"photo_storage_ref='mock:photo'"],['job',"current_generation_job_id='existing'"],['legacy',"template_id='no-scrubs-ai'"],['email',"delivery_mode='email'"],['oldflow',"upload_after_payment=false"]]){
   await insert(id,extra);assert.equal((await bind(id)).rows.length,0,id);
  }
  await insert('standard');
  await db.query("update orders set template_id=$1 where id='standard'",[STANDARD_ONE_TIME_TEMPLATE]);
  assert.equal((await bind('standard')).rows.length,0,'old marker cannot claim a new pass');
  assert.equal((await db.query(bindUniversalPassSql('orders'),['standard','owner','no-scrubs-ai',22,'720P','16:9',STANDARD_ONE_TIME_TEMPLATE])).rows.length,1);
  assert.equal((await db.query(bindUniversalPassSql('orders'),['standard','owner','tiny-desk-ai',22,'720P','16:9',STANDARD_ONE_TIME_TEMPLATE])).rows.length,0);
  await insert('wrongowner');assert.equal((await bind('wrongowner','other-session')).rows.length,0);
 }finally{await db.close();}
});
