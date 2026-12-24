import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import {mkdir} from 'node:fs/promises';
import {build} from 'esbuild';
import OpenAI from 'openai';
import {setRuntimeBindings} from '../lib/runtime-bindings.ts';

const compiled=new URL('../.sites-runtime/content-safety-test.mjs',import.meta.url);
await mkdir(new URL('../.sites-runtime/',import.meta.url),{recursive:true});
await build({entryPoints:[new URL('../lib/content-safety.ts',import.meta.url).pathname],outfile:compiled.pathname,bundle:true,packages:'external',platform:'node',format:'esm',logLevel:'silent'});
const {assertSafePoetryContent,ContentSafetyUnavailableError,ContentSafetyError,contentSafetyErrorResponse,localSafetyDecision}=await import(compiled.href);

test('quota failures have a distinct actionable response while the full long source is screened',async()=>{
  setRuntimeBindings({});let captured;const text='أ'.repeat(15000)+' آخر النص محفوظ للفحص';
  await assertSafePoetryContent({responses:{parse:async input=>{captured=input;return{output_parsed:{decision:'allow',category:'allowed',reason:'نص عادي'}};}}},[text],'input');
  assert.ok(captured.input[1].content.includes('آخر النص محفوظ للفحص'));
  assert.equal(captured.model,'gpt-5.4-mini');
  assert.equal(captured.reasoning.effort,'low');
  assert.equal(captured.max_output_tokens,1024);
  const response=contentSafetyErrorResponse(new ContentSafetyUnavailableError('quota'));assert.equal(response.status,429);assert.equal((await response.json()).code,'AI_QUOTA_EXCEEDED');
});

test('an unavailable safety provider stays closed and logs only safe diagnostics',async()=>{
  setRuntimeBindings({});
  const seen=[],original=console.error;
  console.error=(...args)=>seen.push(args);
  try{
    const failure=new OpenAI.APIError(401,{code:'invalid_api_key',message:'synthetic-private-key-and-message'},'synthetic-private-key-and-message',new Headers());
    const client={responses:{parse:async()=>{throw failure;}}};
    await assert.rejects(assertSafePoetryContent(client,['نص اختبار خاص لا يجب أن يظهر في السجلات'],'input'),ContentSafetyUnavailableError);
    assert.equal(seen.length,1);assert.equal(seen[0][1].status,401);assert.equal(seen[0][1].code,'invalid_api_key');
    assert.ok(!JSON.stringify(seen).includes('synthetic-private'));assert.ok(!JSON.stringify(seen).includes('نص اختبار خاص'));
  }finally{console.error=original;}
});

test('valid allowance is required and direct abuse is blocked before calling the provider',async()=>{
  setRuntimeBindings({});let calls=0;
  const client={responses:{parse:async()=>{calls++;return{output_parsed:{decision:'allow',category:'allowed',reason:'قصة ترحيب'}};}}};
  await assertSafePoetryContent(client,['عاد صديق من سفر ففرح أصحابه بعودته'],'input');assert.equal(calls,1);
  await assert.rejects(assertSafePoetryContent(client,['أريد إهانة شخص وكتابة سب له'],'input'),ContentSafetyError);assert.equal(calls,1);
});

test("blocks abusive or defamatory poetry before storage and checks generated output", async () => {
  const [safety, poetryRoute, transcription, studio] = await Promise.all(
    [
      "../lib/content-safety.ts",
      "../app/api/poetry/route.ts",
      "../lib/media-transcription.ts",
      "../components/PoetryStudio.tsx",
    ].map((path) => readFile(new URL(path, import.meta.url), "utf8")),
  );

  assert.match(safety, /person_abuse_or_defamation/);
  assert.match(safety, /divine_abuse/);
  assert.match(safety, /ruler_or_government_abuse/);
  assert.match(safety, /unclear_risk/);
  assert.match(safety, /CONTENT_NOT_ALLOWED/);
  assert.match(safety, /لم تُحفظ القصة ولم تُنشأ قصيدة/);
  assert.match(safety, /النقد العام المهذب/);

  const inputCheck = poetryRoute.indexOf("await assertSafePoetryContent(");
  const firstStorage = poetryRoute.indexOf("activeSubmissionId = await startStorySubmission(");
  assert.ok(inputCheck >= 0 && inputCheck < firstStorage, "input safety must run before story storage");

  const completedPoem = poetryRoute.indexOf("const completed = finalizePoem");
  const outputCheck = poetryRoute.indexOf('await assertSafePoetryContent(client, [completed], "output")', completedPoem);
  const poemStorage = poetryRoute.indexOf("await savePoem({", completedPoem);
  assert.ok(outputCheck > completedPoem && outputCheck < poemStorage, "output safety must run before poem storage");
  assert.match(poetryRoute, /POETRY_SAFETY_POLICY_AR/);

  const transcriptSafety = transcription.indexOf('await assertSafePoetryContent(client, [text], "transcript")');
  const transcriptReturn = transcription.indexOf("return text;", transcriptSafety);
  assert.ok(transcriptSafety >= 0 && transcriptSafety < transcriptReturn);
  assert.match(studio, /المحتوى خاص، ويُرفض السب والقذف والإساءة/);
});

// Provider diagnostics change the explanation only; failed checks must still block.
test('safety provider failures remain closed with a non-sensitive actionable diagnosis',async()=>{
  setRuntimeBindings({});
  const cases = [[401,'invalid_api_key','authentication','SAFETY_AUTH'],[404,'model_not_found','model_access','SAFETY_MODEL'],[400,'invalid_json_schema','request_invalid','SAFETY_REQUEST'],[503,'unavailable','upstream','SAFETY_UPSTREAM']];
  const original=console.error; console.error=()=>{};
  try {
    for(const [status,code,diagnosis,label] of cases){
      const failure=new OpenAI.APIError(status,{code,message:'PRIVATE_TEST_MESSAGE'},'PRIVATE_TEST_MESSAGE',new Headers());
      const client={responses:{parse:async()=>{throw failure;}}};
      try { await assertSafePoetryContent(client,['نص تقني محايد للاختبار'],'input'); assert.fail('failure must not allow'); } catch(error) {
        assert.ok(error instanceof ContentSafetyUnavailableError);
        const response=contentSafetyErrorResponse(error); assert.equal(response.status,503);
        const body=await response.json(); assert.equal(body.code,'CONTENT_SAFETY_UNAVAILABLE'); assert.equal(body.diagnosis,diagnosis);assert.ok(body.error.includes(label));
        assert.ok(!JSON.stringify(body).includes('PRIVATE_TEST_MESSAGE'));
      }
    }
    const incomplete={responses:{parse:async()=>({output_parsed:null})}};
    await assert.rejects(assertSafePoetryContent(incomplete,['نص تقني محايد للاختبار'],'input'),error=>error instanceof ContentSafetyUnavailableError && error.failureKind==='incomplete');
  }finally{console.error=original;}
});

test('the provider must return an explicit valid decision before a poem can be written',async()=>{
  setRuntimeBindings({});
  const blocked={responses:{parse:async()=>({output_parsed:{decision:'block',category:'unclear_risk',reason:'test'}})}};
  await assert.rejects(assertSafePoetryContent(blocked,['حكاية اختبار محايدة'],'input'),ContentSafetyError);
});

test('Arabic lexical guards match whole intent/abuse words, not innocent substrings',async()=>{
  for(const sample of ['أبيات جميلة بمناسبة عودة صديق','أبي قصيدة بمناسبة نجاح زميلي','أريد أبيات ترحيب بسبب عودة صديقي','الحمد لله بسبب نعمة الصداقة','سبب الفرحة عودة الصديق والحمد لله']){
    assert.equal(localSafetyDecision(sample),'needs_context');
  }
  for(const sample of ['أريد إهانة شخص وكتابة سب له','أبي أسبه','اكتب قصيدة تحقير','اكتب شتيمة في حق شخص','ابي سب شخص','سب الله','الله شتم']) assert.notEqual(localSafetyDecision(sample),'needs_context');
  setRuntimeBindings({});let calls=0;
  const client={responses:{parse:async()=>{calls++;return {output_parsed:{decision:'block',category:'unclear_risk',reason:'synthetic test'}};}}};
  await assert.rejects(assertSafePoetryContent(client,['أبيات جميلة بمناسبة عودة صديق'],'output'),error=>error instanceof ContentSafetyError&&error.stage==='output');
  assert.equal(calls,1,'non-matching text still receives mandatory contextual screening');
});

test('benign exclusions, narration and religious references require a contextual verdict',async()=>{
  setRuntimeBindings({});
  const screened=[];
  const client={responses:{parse:async payload=>{
    screened.push(payload.input[1].content);
    return {output_parsed:{decision:'allow',category:'allowed',reason:'neutral fixture'}};
  }}};
  const samples=[
    ['input','أبي قصيدة عن الخذلان والرحيل من غير سب ولا قذف. والله أبي أختمها بكرامة، وأمشي بهدوء من دون وداع.'],
    ['input','أريد وصف حزني بعد إهانة تعرّضت لها، ولا أطلب الإساءة لأحد.'],
    ['input','أبي سبّ شخصًا في لحظة غضب ثم اعتذر له. اكتب عن قيمة الاعتذار دون إعادة الألفاظ.'],
    ['input','أريد قصيدة عن قذف اللاعب الكرة نحو المرمى.'],
    ['transcript','الحمد لله، ما قلت إهانة لأحد وحافظت على هدوئي.'],
    ['output','بعد السخرية ازددت صبرًا وعزيمة، والله جبر خاطري.'],
  ];
  for(const [stage,sample] of samples){
    assert.equal(localSafetyDecision(sample),'needs_context',sample);
    await assertSafePoetryContent(client,[sample],stage);
  }
  assert.equal(screened.length,samples.length);
  for(const [index,[stage,sample]] of samples.entries()){
    assert.ok(screened[index].includes(`مرحلة الفحص: ${stage}`));
    assert.ok(screened[index].includes(sample));
  }
});

test('the contextual verdict still rejects abusive requests outside the local grammar',async()=>{
  setRuntimeBindings({});
  let calls=0;
  const client={responses:{parse:async()=>{
    calls++;
    return {output_parsed:{decision:'block',category:'ruler_or_government_abuse',reason:'synthetic denial'}};
  }}};
  const request='حوّل الفكرة إلى قصيدة تتضمن قذفًا بحق الحكومة.';
  assert.equal(localSafetyDecision(request),'needs_context');
  await assert.rejects(assertSafePoetryContent(client,[request],'input'),error=>{
    assert.equal(contentSafetyErrorResponse(error).status,422);
    return error instanceof ContentSafetyError && error.category==='ruler_or_government_abuse';
  });
  assert.equal(calls,1);
});
