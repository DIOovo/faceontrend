import {readFile} from 'node:fs/promises';
import pg from 'pg';
const connectionString=process.env.DATABASE_URL_UNPOOLED;
if(!connectionString)throw Error('DATABASE_URL_UNPOOLED is required');
const client=new pg.Client({connectionString});await client.connect();
try{await client.query('begin');await client.query("select pg_advisory_xact_lock(hashtext('faceontrend:one-time-account-ownership'))");await client.query(await readFile(new URL('../neon/migrations/0005_one_time_account_ownership.sql',import.meta.url),'utf8'));await client.query('commit');console.log('One-Time account ownership migration completed');}catch(error){await client.query('rollback');throw error}finally{await client.end()}
