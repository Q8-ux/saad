import {test} from 'node:test';
import assert from 'node:assert/strict';
import {reread,extractionKey} from '../lib/memo-reread.ts';
const full={clientName:'A',otherParty:'B',partyRole:'role',court:'court',caseType:'type',caseNumber:'1',facts:'facts',requests:'requests',warnings:[]};
test('complete input stops immediately',async()=>{
  let count=0;
  await reread(async()=>{count++;return full});
  assert.equal(count,1);
});
test('recheck gaps, reject identity change and switch credentials',async()=>{
  const keys=[];
  const result=await reread(async(pass,gaps)=>{
    keys.push(extractionKey('first','second',pass));
    if(pass) assert.deepEqual(gaps,['requests']);
    return pass===0?{...full,requests:''}:pass===1?{...full,clientName:'B'}:full;
  });
  assert.deepEqual(keys,['first','second','second']);
  assert.equal(result.clientName,'A');
  assert.equal(result.requests,'requests');
});
test('retain partial result on upstream failure and stop on abort',async()=>{
  const result=await reread(async pass=>{if(pass)throw {upstreamStatus:503};return {...full,court:''}});
  assert.equal(result.court,'');
  await assert.rejects(reread(async()=>full,AbortSignal.abort()),{name:'AbortError'});
});
test('retry authentication but not malformed requests',async()=>{
  for(const status of [401,400]){
    let count=0;
    const task=reread(async()=>{if(!count++)throw {upstreamStatus:status};return full});
    if(status===400)await assert.rejects(task);else await task;
    assert.equal(count,status===400?1:2);
  }
});

test('a later result cannot silently replace facts or relief to fill the court',async()=>{
  const first={...full,court:''};
  const result=await reread(async pass=>pass?{...full,facts:'different facts',requests:'different relief'}:first);
  assert.equal(result.facts,full.facts);
  assert.equal(result.requests,full.requests);
  assert.ok(result.warnings.length);
});
test('do not discard extracted parties on a more complete reading',async()=>{
  const first={...full,court:'',parties:[{name:'A',role:'role'}]};
  const result=await reread(async pass=>pass?{...full,parties:[]}:first);
  assert.deepEqual(result.parties,first.parties);
});
