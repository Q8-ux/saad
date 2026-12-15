import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {stripTypeScriptTypes} from 'node:module';
import vm from 'node:vm';
// Pass SABEQ_NATIVE_ROOT to exercise an already patched checkout instead of the historical fixture.
function patchedFixture(){
  const baseline=readFileSync(new URL('../native-pipeline-recovery-20261207.patch',import.meta.url),'utf8');
  const marker='diff --git a/lib/memo-pipeline-recovery.ts';
  assert.ok(baseline.includes(marker));
  const source=baseline.slice(baseline.indexOf(marker)).split('\ndiff --git')[0].split('\n')
    .filter(line=>line.startsWith('+')&&!line.startsWith('+++')).map(line=>line.slice(1)).join('\n');
  const delta=readFileSync(new URL('./native-source.patch',import.meta.url),'utf8');
  const before=delta.match(/^-const stages = .+$/m)[0].slice(1);
  const after=delta.match(/^\+const stages = .+$/m)[0].slice(1);
  assert.ok(source.includes(before));
  return source.replace(before,after);
}
const source=process.env.SABEQ_NATIVE_ROOT
  ? readFileSync(process.env.SABEQ_NATIVE_ROOT+'/lib/memo-pipeline-recovery.ts','utf8') : patchedFixture();
const writes=[];
class RequestError extends Error {constructor(message,status){super(message);this.status=status;}}
const db={prepare(sql){return {bind(...args){return {run(){writes.push({sql,args});}}}}}};
const scope=vm.createContext({RequestError,getD1:()=>db});
vm.runInContext(stripTypeScriptTypes(source.replace(/^import .*$/gm,'').replace(/^export /gm,'')),scope);
for(const stage of ['openai_planning','checkpoint_save','openai_revision','meta_review','saving']){
  test(stage+' records progress without changing the draft',async()=>{
    await scope.markMemoStage('synthetic',stage);
    const {sql,args}=writes.at(-1);
    assert.deepEqual(args,['stage_'+stage,'synthetic']);
    assert.match(sql,/status='running'/);
    assert.match(sql,/manual_revision/);
  });
}
test('unknown stages never reach storage',async()=>{
  const before=writes.length;
  await assert.rejects(scope.markMemoStage('synthetic','invalid'),{status:400});
  assert.equal(writes.length,before);
});
