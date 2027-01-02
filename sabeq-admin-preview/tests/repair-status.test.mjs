import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const src=readFileSync(new URL('../admin.js',import.meta.url),'utf8');
function fixture(){
 const calls=[],notices=[];
 let jobs=[];
 const env={token:'session',manager:{role:'administrator'},section:'memos',refreshLive(){},toast:t=>notices.push(t),
  api:async(path,body)=>{calls.push([path,body]);if(body)throw Object.assign(Error('stale'),{status:404});return {jobs}}};
 const code=src.slice(src.indexOf('const smartMemoRepairs='),src.indexOf('function memoActionControls('));
 const poll=vm.runInNewContext(code+'; async()=>{repairDiscovery=0;await repairPump();return smartMemoRepairs}',env);
 return {calls,notices,read:async list=>{jobs=list;return poll()}};
}
const job=(requestId,status='queued',extra={})=>({requestId,jobId:'job-'+requestId,status,stage:'retrieval',...extra});
test('polling never advances a background job and observes all rows',async()=>{
 const h=fixture();
 await h.read([job('public'),job('own')]);
 const rows=await h.read([job('public'),job('own','running',{stage:'openai_draft'})]);
 assert.equal(rows.get('own').stage,'openai_draft');
 assert.deepEqual(h.calls,[['memo-repair',undefined],['memo-repair',undefined]]);
});
test('a preserved draft is not a new save; stale jobs disappear without repeat notices',async()=>{
 const h=fixture();
 await h.read([job('old'),job('own')]);
 const list=[job('own','completed',{code:'defense_review_pending',saved:true})];
 const rows=await h.read(list);await h.read(list);
 assert.equal(rows.has('old'),false);
 assert.equal(h.notices.length,1);
 assert.match(h.notices[0],/الدفوع/);
 assert.doesNotMatch(h.notices[0],/حُفظ التصحيح/);
});