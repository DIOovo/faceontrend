import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import sharp from 'sharp';
import { FAL_NSFW_ENDPOINT, moderationConfigured, runNsfwDetection } from '../lib/moderation/falNsfw.ts';
const photo={data:Buffer.from('test-image'),contentType:'image/png'};
async function withKey(fn:()=>Promise<void>){const previous=process.env.FAL_KEY;process.env.FAL_KEY='unit-test-key';try{await fn();}finally{if(previous===undefined)delete process.env.FAL_KEY;else process.env.FAL_KEY=previous;}}
const response=(body:unknown,status=200):typeof fetch=>async()=>new Response(JSON.stringify(body),{status,headers:{'Content-Type':'application/json'}});

test('fal submits private in-memory images and classifies probabilities with the existing 0.5 threshold',()=>withKey(async()=>{
 for(const [probability,verdict] of [[0,'normal'],[0.499,'normal'],[0.5,'nsfw'],[1,'nsfw']] as const){
  const result=await runNsfwDetection(photo,{fetch:async(url,init)=>{
   assert.equal(url,FAL_NSFW_ENDPOINT);assert.equal(init?.method,'POST');assert.equal(init?.redirect,'error');
   const headers=new Headers(init?.headers);assert.equal(headers.get('Authorization'),'Key unit-test-key');assert.equal(headers.get('X-Fal-Store-IO'),'0');
   assert.deepEqual(JSON.parse(String(init?.body)),{image_url:`data:image/png;base64,${photo.data.toString('base64')}`});
   return new Response(JSON.stringify({nsfw_probability:probability}));
  }});
  assert.equal(result.verdict,verdict);
 }
}));
test('malformed, missing and out-of-range probabilities fail closed',()=>withKey(async()=>{
 for(const body of [{},null,[],{nsfw_probability:'0.1'},{nsfw_probability:-0.1},{nsfw_probability:1.1},{nsfw_probability:null}]){
  const result=await runNsfwDetection(photo,{fetch:response(body)});assert.equal(result.verdict,'unavailable');if(result.verdict==='unavailable')assert.equal(result.reason,'INVALID_RESPONSE');
 }
 assert.equal((await runNsfwDetection(photo,{fetch:async()=>new Response('not-json')})).verdict,'unavailable');
}));
test('authentication, rate limits, provider failures and network errors never permit generation',()=>withKey(async()=>{
 for(const [status,reason] of [[401,'AUTH_ERROR'],[403,'AUTH_ERROR'],[429,'RATE_LIMITED'],[422,'API_ERROR'],[500,'API_ERROR']] as const){const result=await runNsfwDetection(photo,{fetch:response({},status)});assert.equal(result.verdict,'unavailable');if(result.verdict==='unavailable'){assert.equal(result.reason,reason);assert.equal(result.httpStatus,status);}}
 const network=await runNsfwDetection(photo,{fetch:async()=>{throw Error('network');}});assert.equal(network.verdict,'unavailable');
 const timeout=await runNsfwDetection(photo,{timeoutMs:5,fetch:async(_,init)=>new Promise((_,reject)=>init?.signal?.addEventListener('abort',()=>reject(Error('aborted'))))});
 assert.equal(timeout.verdict,'unavailable');if(timeout.verdict==='unavailable')assert.equal(timeout.reason,'TIMEOUT');
}));
test('missing fal key stops before any request',async()=>{const previous=process.env.FAL_KEY;delete process.env.FAL_KEY;try{assert.equal(moderationConfigured(),false);const r=await runNsfwDetection(photo,{fetch:async()=>{assert.fail('must not send');}});assert.equal(r.verdict,'unavailable');}finally{if(previous!==undefined)process.env.FAL_KEY=previous;}});
test('WebP is converted only for moderation and invalid image types are rejected',()=>withKey(async()=>{
 const data=await sharp({create:{width:8,height:8,channels:3,background:'#abcdef'}}).webp().toBuffer();
 const r=await runNsfwDetection({data,contentType:'image/webp'},{fetch:async(_,init)=>{assert.match(JSON.parse(String(init?.body)).image_url,/^data:image\/jpeg;base64,/);return new Response('{"nsfw_probability":0.01}');}});assert.equal(r.verdict,'normal');
 assert.equal((await runNsfwDetection({data,contentType:'image/svg+xml'},{fetch:async()=>{assert.fail('must not send');}})).verdict,'unavailable');
}));
test('both purchase flows and checkout readiness use fal; legacy SeeAPI is not a runtime fallback',async()=>{
 for(const file of ['../lib/jobs/service.ts','../lib/one-time/upload.ts','../lib/one-time/readiness.ts']){const source=await readFile(new URL(file,import.meta.url),'utf8');assert.match(source,/moderation\/falNsfw/);assert.doesNotMatch(source,/moderation\/seeapiNsfw/);}
});
