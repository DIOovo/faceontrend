import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {PGlite} from '@electric-sql/pglite';
import {attachBrowserOrdersSql,ownsOneTimeOrder,availablePassSql} from '../lib/one-time/ownership.ts';
import {paidUploadRateKey} from '../lib/one-time/validation.ts';
import {selectUploadedPassSql} from '../lib/one-time/universal.ts';
test('account ownership takes precedence over a shared browser; guests require exact session proof',()=>{
 assert.equal(ownsOneTimeOrder({ownerUserId:'a',sessionHash:'s'},'a',null),true);
 assert.equal(ownsOneTimeOrder({ownerUserId:'a',sessionHash:'s'},'b','s'),false);
 assert.equal(ownsOneTimeOrder({ownerUserId:'a',sessionHash:'s'},null,'s'),false);
 assert.equal(ownsOneTimeOrder({ownerUserId:null,sessionHash:'s'},null,'s'),true);
 assert.equal(ownsOneTimeOrder({ownerUserId:null,sessionHash:'s'},'a','other'),false);
});
test('migration preserves existing orders; attaching is idempotent and never steals another owner',async()=>{
 const db=new PGlite();try{
 await db.exec(`create schema faceontrend;create table faceontrend.users(id text primary key);insert into faceontrend.users values('a'),('b');create table faceontrend.one_time_orders(id text primary key,anonymous_session_hash text,created_at timestamptz default now(),updated_at timestamptz default now(),payment_status text,entitlement_status text,entitlement_expires_at timestamptz);insert into faceontrend.one_time_orders(id,anonymous_session_hash,payment_status,entitlement_status) values('first','same','paid','available'),('second','same','paid','available'),('pending','same','pending','pending_payment'),('other','other','paid','available');`);
 const sql=await readFile(new URL('../neon/migrations/0005_one_time_account_ownership.sql',import.meta.url),'utf8');await db.exec(sql);await db.exec(sql);
 await db.query(attachBrowserOrdersSql('faceontrend.one_time_orders'),['a','same']);
 await db.query(attachBrowserOrdersSql('faceontrend.one_time_orders'),['b','same']);
 assert.deepEqual((await db.query<{owner_user_id:string}>("select distinct owner_user_id from faceontrend.one_time_orders where anonymous_session_hash='same'")).rows,[{owner_user_id:'a'}]);
 assert.equal((await db.query<{owner_user_id:string|null}>("select owner_user_id from faceontrend.one_time_orders where id='other'")).rows[0].owner_user_id,null);
 assert.equal((await db.query<{n:number}>(`select count(*)::int as n from faceontrend.one_time_orders where owner_user_id='a' and ${availablePassSql()}`)).rows[0].n,2);
 await db.exec("update faceontrend.one_time_orders set entitlement_status='reserved' where id='first'");
 assert.equal((await db.query<{n:number}>(`select count(*)::int as n from faceontrend.one_time_orders where owner_user_id='a' and ${availablePassSql()}`)).rows[0].n,1);
 await db.exec("update faceontrend.one_time_orders set entitlement_expires_at=now()-interval '1 day' where id='second'");
 assert.equal((await db.query<{n:number}>(`select count(*)::int as n from faceontrend.one_time_orders where owner_user_id='a' and ${availablePassSql()}`)).rows[0].n,0);
 }finally{await db.close();}
});
test('real claim RPC reserves separate passes idempotently without touching account credits',async()=>{
 const db=new PGlite();try{
 await db.exec(await readFile(new URL('../neon/migrations/0001_faceontrend.sql',import.meta.url),'utf8'));
 await db.exec(await readFile(new URL('../neon/migrations/0005_one_time_account_ownership.sql',import.meta.url),'utf8'));
 await db.exec("insert into faceontrend.users(id,email) values('pass-owner','pass@example.test')");
 for(const id of ['10000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000002']) await db.query(`insert into faceontrend.one_time_orders(id,owner_user_id,anonymous_session_hash,waffo_buyer_identity,product_key,product_id,amount_cents,currency,valid_days,payment_status,entitlement_status,workflow_status,template_id,duration_seconds,resolution,aspect_ratio,delivery_mode,upload_after_payment,checkout_expires_at) values($1,'pass-owner',$2,'buyer','once','fixture',999,'USD',0,'paid','available','awaiting_upload','no-scrubs-ai',22,'720P','16:9','browser',true,now()+interval '1 day')`,[id,'a'.repeat(64)]);
 const args=['10000000-0000-4000-8000-000000000001','a'.repeat(64),'20000000-0000-4000-8000-000000000001','private/fixture'];
 const first=await db.query<{created:boolean;job_id:string}>('select * from faceontrend.claim_uploaded_one_time_generation($1,$2,$3,$4)',args);
 const duplicate=await db.query<{created:boolean;job_id:string}>('select * from faceontrend.claim_uploaded_one_time_generation($1,$2,$3,$4)',[...args.slice(0,2),'20000000-0000-4000-8000-000000000002',args[3]]);
 assert.equal(first.rows[0].created,true);assert.equal(duplicate.rows[0].created,false);assert.equal(duplicate.rows[0].job_id,first.rows[0].job_id);
 const remaining=await db.query<{n:number}>(`select count(*)::int n from faceontrend.one_time_orders where owner_user_id='pass-owner' and ${availablePassSql()}`);assert.equal(remaining.rows[0].n,1);
 const jobs=await db.query<{purchase_mode:string;credits_charged:number;user_id:string|null}>('select purchase_mode,credits_charged,user_id from faceontrend.generation_jobs');assert.deepEqual(jobs.rows,[{purchase_mode:'one_time',credits_charged:0,user_id:null}]);
 }finally{await db.close();}
});

test('paid uploads use a valid database rate key and still enforce the request limit', async () => {
  const db = new PGlite();
  try {
    await db.exec(await readFile(new URL('../neon/migrations/0001_faceontrend.sql', import.meta.url), 'utf8'));
    const sessionHash = 'a'.repeat(64);
    const sql = 'select faceontrend.consume_one_time_upload_limit($1, 5, 3600) as allowed';
    await assert.rejects(db.query(sql, [`paid-upload:${sessionHash}`]), /INVALID_RATE_LIMIT_INPUT/);
    const key = paidUploadRateKey(sessionHash);
    for (let attempt = 1; attempt <= 6; attempt++) {
      const result = await db.query<{ allowed: boolean }>(sql, [key]);
      assert.equal(result.rows[0].allowed, attempt <= 5);
    }
  } finally {
    await db.close();
  }
});

test('a paid pass changes templates only when its validated upload is claimed', async () => {
  const db = new PGlite();
  try {
    await db.exec(await readFile(new URL('../neon/migrations/0001_faceontrend.sql', import.meta.url), 'utf8'));
    await db.exec(await readFile(new URL('../neon/migrations/0005_one_time_account_ownership.sql', import.meta.url), 'utf8'));
    await db.exec("insert into faceontrend.users(id,email) values('buyer','buyer@example.test')");
    const orderId = '10000000-0000-4000-8000-000000000001';
    const sessionHash = 'a'.repeat(64);
    const firstJobId = '20000000-0000-4000-8000-000000000001';
    const secondJobId = '20000000-0000-4000-8000-000000000002';
    await db.query(`insert into faceontrend.one_time_orders(
      id,owner_user_id,anonymous_session_hash,waffo_buyer_identity,product_key,product_id,
      amount_cents,currency,valid_days,payment_status,entitlement_status,workflow_status,
      template_id,duration_seconds,resolution,aspect_ratio,delivery_mode,upload_after_payment,checkout_expires_at
    ) values($1,'buyer',$2,'fixture','once','fixture',999,'USD',0,'paid','available','awaiting_upload',
      'no-scrubs-ai',22,'720P','16:9','browser',true,now()+interval '1 day')`, [orderId, sessionHash]);

    const selection = selectUploadedPassSql('faceontrend.one_time_orders', 'faceontrend.generation_jobs');
    const args = [orderId, sessionHash, 'buyer', 'gta-5-goodbye-ai', 30, '16:9', 'no-scrubs-ai', 22, '16:9', null];
    const claim = 'select * from faceontrend.claim_uploaded_one_time_generation($1,$2,$3,$4)';
    assert.equal((await db.query(selection, [orderId, sessionHash, null, ...args.slice(3)])).rows.length, 0);

    await assert.rejects(db.transaction(async tx => {
      assert.equal((await tx.query(selection, args)).rows.length, 1);
      await tx.query(claim, [orderId, sessionHash, firstJobId, '']);
    }), /UPLOAD_REQUIRED/);
    const order = 'select template_id,entitlement_status,amount_cents from faceontrend.one_time_orders where id=$1';
    assert.deepEqual((await db.query(order, [orderId])).rows, [
      { template_id: 'no-scrubs-ai', entitlement_status: 'available', amount_cents: 999 },
    ]);

    await db.transaction(async tx => {
      assert.equal((await tx.query(selection, args)).rows.length, 1);
      assert.deepEqual((await tx.query(claim, [orderId, sessionHash, firstJobId, 'private/first'])).rows, [
        { job_id: firstJobId, created: true },
      ]);
    });
    const competing = [orderId, sessionHash, 'buyer', 'gta-5-goodbye-ai', 30, '16:9', 'gta-5-goodbye-ai', 30, '16:9', null];
    assert.equal((await db.query(selection, competing)).rows.length, 0);
    assert.deepEqual((await db.query(`select template_id,quality,duration_seconds,credits_charged
      from faceontrend.generation_jobs where id=$1`, [firstJobId])).rows, [
      { template_id: 'gta-5-goodbye-ai', quality: '720P', duration_seconds: 30, credits_charged: 0 },
    ]);

    await db.query("update faceontrend.generation_jobs set status='failed' where id=$1", [firstJobId]);
    await db.query("select faceontrend.release_one_time_generation($1)", [firstJobId]);
    assert.equal((await db.query(selection, competing)).rows.length, 0);
    await db.transaction(async tx => {
      assert.equal((await tx.query(selection, [orderId, sessionHash, 'buyer', 'misanthropy-meme-ai', 8, '9:16',
        'gta-5-goodbye-ai', 30, '16:9', firstJobId])).rows.length, 1);
      assert.deepEqual((await tx.query(claim, [orderId, sessionHash, secondJobId, 'private/second'])).rows, [
        { job_id: secondJobId, created: true },
      ]);
    });
  } finally {
    await db.close();
  }
});
