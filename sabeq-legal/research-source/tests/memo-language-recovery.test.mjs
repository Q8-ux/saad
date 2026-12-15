import {test} from 'node:test';
import assert from 'node:assert/strict';
import {arabicMemoInput} from '../lib/memo-language.ts';
test('Arabic incident containing literal digital evidence needs no translation',async()=>{
 const input={facts:'رسالة من @test_user على https://example.org/a12 إلى demo@example.org بتاريخ ١٥/١٢/٢٠٢٦ بالمرجع ABC123.'};
 let calls=0;
 const result=await arabicMemoInput(input,async()=>{calls++;return '{}'});
 assert.equal(calls,0);assert.equal(result.facts,input.facts);
});
test('retry from the original after a changed sum and malformed JSON',async()=>{
 let calls=0;
 const input={facts:'The amount was 42.'};
 const result=await arabicMemoInput(input,async ({input:body})=>{
  assert.equal(JSON.parse(body).fields.facts,input.facts);
  return ['{"facts":"المبلغ 43."}','{','{"facts":"المبلغ 42."}'][calls++];
 });
 assert.equal(result.facts,'المبلغ 42.');assert.equal(calls,3);
});
test('never accept a substituted digital identity or extra protected party',async()=>{
 for(const facts of ['أرسل @test_b الرسالة','أرسل @test_a الرسالة إلى طرف ب']){
  let calls=0;
  await assert.rejects(arabicMemoInput({facts:'Sender @test_a sent the message',otherParty:'طرف ب'},async()=>{calls++;return JSON.stringify({facts})}));
  assert.equal(calls,3);
 }
});
test('provider failures are not retried as translation mismatches',async()=>{
 let calls=0;
 await assert.rejects(arabicMemoInput({facts:'Some English words'},async()=>{calls++;throw Error('cancelled')}),/cancelled/);
 assert.equal(calls,1);
});
