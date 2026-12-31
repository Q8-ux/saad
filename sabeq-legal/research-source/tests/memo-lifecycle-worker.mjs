// Run explicitly against an authorized local Sabeq Worker source checkout.
// No Worker source, private config, stored cases or live bindings in this repo.
import test from 'node:test';
import assert from 'node:assert/strict';
import {sandbox, sample} from './lifecycle-harness.mjs';

const worker = process.env.SABEQ_NATIVE_ROOT;
if (!worker) throw Error('Set SABEQ_NATIVE_ROOT to the Worker source directory');
const actor = 'reviewer@example.test';
const origin = 'https://office.example.test';
const output = ['مسودة اختبار اصطناعية', sample.facts, 'الدفوع وأوجه الدفاع', 'فحص السداد الجزئي', sample.requests].join('\n');

function office(t) {
  const h = sandbox(t,worker);
  const notices = [];
  for (const name of ['0006_sadad_payments.sql','0010_special_scalphunter.sql',
    '0013_redundant_captain_midlands.sql','0014_independent_memo_repair.sql']) h.migrate(name);
  const notify = async id => notices.push(h.row(id));
  Object.assign(h.deps, {
    'cloudflare:workers':{env:{AUTH_SECRET:crypto.randomUUID()}},
    '@/lib/notification-email':{notifyMemoEvent:notify},
    '@/lib/gmail':{sendSavedDraft:notify},
    '@/lib/memo-review-reminders':{notifyAutomaticMemoReview:notify},
    '@/lib/memo-extraction':{prepareMemoWithExtraction:async input=>({input})},
    '@/lib/openai':{}, '@/lib/memo-dictation':{}, '@/lib/pleading-document':{pleadingFields:{}},
    '@/lib/memo-case-context':{reviewMemoCaseContext:()=>({conflictingFields:[]})},
    '@/lib/memo-input':{validateMemoInput(){}},
    '@/lib/memo-preparation':{availableEvidenceMode:'available_evidence'},
  });
  const records = h.load('@/lib/memo-requests');
  const start = () => records.startMemoRequest({...sample, automaticOfficeFlow:'v1'},null,origin);
  return {...h,notices,records,start};
}

test('office readiness suppresses a nonempty defense checkpoint until completion', async t => {
  const h = office(t);
  const id = await h.start();
  await h.records.finishMemoRequest(id,'needs_review',output,'defense_review');
  assert.equal(h.row(id).output_text,output);
  assert.equal(h.notices.length,0);
  await h.records.finishMemoRequest(id,'needs_review',output,'draft_generated',{officeOnly:true});
  assert.deepEqual(h.notices,[h.row(id)]);
  assert.equal(h.row(id).error_code,'draft_generated');
});

async function job(t) {
  const h = office(t);
  const id = await h.start();
  await h.records.finishMemoRequest(id,'failed','','timeout');
  const original = h.row(id);
  const jobs = () => h.load('@/lib/management-memo-repair-jobs');
  const {jobId} = await jobs().startRepairJob({id},actor);
  const advance = engine => jobs().advanceRepairJob({id,jobId,action:'advance'},actor,
    new Request(origin+'/worker',{method:'POST'}),engine);
  const count = table => h.sqlite.prepare('SELECT count(*) n FROM '+table).get().n;
  const expireDelay = () => h.sqlite.prepare('UPDATE management_memo_repair_jobs SET updated_at=0 WHERE request_id=?').run(id);
  return {...h,id,jobId,original,jobs,advance,count,expireDelay};
}

test('restart reuses encrypted work after a timeout and recovers a lost final receipt exactly once', async t => {
  const h = await job(t);
  const {id, jobId, sqlite} = h;
  const calls = [];
  let first = true;
  const engine = async request => {
    const {repair} = h.load('@/lib/management-generation-context').managementGenerationContext(request);
    const input = await request.json();
    const draft = await repair.steps.run('openai_draft',input,async()=>{
      calls.push('draft');
      return output;
    });
    await repair.steps.run('defense_review',{draft},async()=>{
      calls.push('audit');
      if (first) {
        first = false;
        throw Object.assign(Error('synthetic interruption'),{kind:'timeout'});
      }
      return {ok:true};
    });
    repair.input = input;
    repair.result = {status:'needs_review',output:draft,code:'draft_generated'};
    return Response.json({requestId:id,memo:draft});
  };
  const queued = await h.advance(engine);
  assert.equal(queued.status,'queued');
  assert.equal(queued.completedSteps,1);
  const checkpoint = sqlite.prepare('SELECT sealed FROM management_memo_repair_steps').get();
  assert.ok(checkpoint.sealed && !checkpoint.sealed.includes(sample.facts));
  assert.equal(await h.load('@/lib/management-vault').openConfig(checkpoint.sealed),output);
  h.restart();
  const retry = await h.advance(engine);
  assert.equal(retry.status,'retry');
  assert.equal(retry.code,'timeout');
  assert.equal(retry.stage,'defense_review');
  assert.deepEqual(h.row(id),h.original);
  assert.equal(h.notices.length,0);
  assert.equal(h.count('management_memo_revisions'),0);
  h.expireDelay();
  h.restart();
  assert.equal((await h.jobs().startRepairJob({id},actor)).jobId,jobId);
  const done = await h.advance(engine);
  assert.equal(done.status,'completed');
  assert.equal(done.completedSteps,2);
  assert.equal(h.row(id).output_text,output);
  assert.equal(JSON.parse(h.row(id).input_json).automaticRepair.id,jobId);
  assert.equal(h.row(id).status,'needs_review');
  assert.equal(h.row(id).error_code,'automatic_repair');
  assert.deepEqual(h.notices,[h.row(id)]);
  assert.equal(sqlite.prepare("SELECT count(*) n FROM management_memo_repair_steps WHERE sealed<>''").get().n,0);

  // Simulate loss of the worker receipt after the draft transaction committed.
  sqlite.prepare("UPDATE management_memo_repair_jobs SET status='running',lease_until=0 WHERE request_id=?").run(id);
  h.restart();
  assert.equal((await h.advance(engine)).status,'completed');
  assert.deepEqual(calls,['draft','audit','audit']);
  assert.deepEqual(h.notices,[h.row(id)]);
  assert.equal(h.count('management_memo_requests'),1);
  assert.equal(h.count('management_memo_revisions'),1);
  assert.equal(h.count('sadad_payments'),0);
});

test('a concurrent edit requeues input review before any stale generation', async t => {
  const h = await job(t);
  h.sqlite.prepare('UPDATE management_memo_requests SET input_json=? WHERE id=?')
    .run(JSON.stringify({...sample,caseNumber:'NEW-١٢٣'}),h.id);
  const changed = h.row(h.id);
  const result = await h.advance(()=>h.deny('stale generation'));
  assert.equal(result.status,'retry');
  assert.equal(result.stage,'input_review');
  assert.equal(result.code,'concurrent_change_requeued');
  assert.deepEqual(h.row(h.id),changed);
  assert.equal(h.count('management_memo_revisions'),0);
  assert.equal(h.notices.length,0);
});

test('office save reports a lost write and leaves the manual revision untouched', async t => {
  const h = office(t);
  const id = await h.start();
  h.sqlite.prepare("UPDATE management_memo_requests SET output_text=?,status='needs_review',error_code='manual_revision' WHERE id=?")
    .run('تعديل المشرف الاصطناعي',id);
  const before = h.row(id);
  assert.equal(await h.records.finishMemoRequest(id,'needs_review',output,'draft_generated'),false);
  assert.deepEqual(h.row(id),before);
  assert.equal(h.notices.length,0);
});
