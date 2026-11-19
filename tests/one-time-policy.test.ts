import test from 'node:test';
import assert from 'node:assert/strict';
import { generationTemplates } from '../lib/config/generationTemplates.ts';
import { oneTimeUploadDuration, requireStandardOneTimeSpec, standardOneTimeSpec } from '../lib/one-time/policy.ts';
import { isUnassignedOneTime, STANDARD_ONE_TIME_TEMPLATE, UNASSIGNED_ONE_TIME_TEMPLATE } from '../lib/one-time/universal.ts';

test('new passes cover only 720P and the shortest duration across each template and its variants', () => {
 for (const t of generationTemplates.filter(t => t.display.publicPage !== false)) {
  const min = Math.min(...(t.referenceVersions?.length ? t.referenceVersions.map(v => v.duration) : t.durationSeconds));
  assert.deepEqual(standardOneTimeSpec(t.id), {resolution:'720P', duration:min});
  for (const id of [t.id, ...(t.referenceVersions?.map(v => v.id) ?? [])]) {
   assert.doesNotThrow(() => requireStandardOneTimeSpec(id,min,'720P'));
   for (const resolution of ['480P','1080P']) assert.throws(() => requireStandardOneTimeSpec(id,min,resolution), /ONE_TIME_SPEC_NOT_AVAILABLE/);
   assert.throws(() => requireStandardOneTimeSpec(id,min+1,'720P'), /ONE_TIME_SPEC_NOT_AVAILABLE/);
  }
 }
 assert.throws(() => standardOneTimeSpec('not-a-template'), /TEMPLATE_NOT_READY/);
});
test('new and historical pending entitlements are distinguished without changing old pass policy', () => {
 assert.notEqual(STANDARD_ONE_TIME_TEMPLATE,UNASSIGNED_ONE_TIME_TEMPLATE);
 assert.equal(isUnassignedOneTime(STANDARD_ONE_TIME_TEMPLATE),true);
 assert.equal(isUnassignedOneTime(UNASSIGNED_ONE_TIME_TEMPLATE),true);
 assert.equal(isUnassignedOneTime('jisoo-addicted-dance-ai'),false);
});

test('an available James Bond pass can retry with the 10-second replacement reference', () => {
 const order = {
  templateId: 'james-bond-reveal-ai', durationSeconds: 26, paymentStatus: 'paid',
  entitlementStatus: 'available', deliveryMode: 'browser', uploadAfterPayment: true,
 } as const;
 assert.equal(oneTimeUploadDuration(order), 10);
 assert.equal(oneTimeUploadDuration({ ...order, entitlementStatus: 'reserved' }), 26);
 assert.equal(oneTimeUploadDuration({ ...order, entitlementStatus: 'consumed' }), 26);
 assert.equal(oneTimeUploadDuration({ ...order, paymentStatus: 'refunded' }), 26);
 assert.equal(oneTimeUploadDuration({ ...order, templateId: 'shut-up-stormzy-ai' }), 26);
});
