import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
import ts from "typescript";
function load(relative,dependencies){const exports={};vm.runInNewContext(ts.transpileModule(readFileSync(new URL(relative,import.meta.url),"utf8"),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,{exports,require:name=>name.endsWith("/legal-drafting-routes")?load("../lib/legal-drafting-routes.ts",{}):dependencies[name],Response,Request,console:{warn:()=>{}},Object,String});return exports;}
const procedure=load("../lib/procedural-position.ts",{});
const preparation=load("../lib/memo-preparation.ts",{"./procedural-position":procedure});
class RequestError extends Error {constructor(message,status){super(message);this.status=status;}}
function endpoint(extract){return load("../app/api/legal/prepare-memo/route.ts",{"@/lib/openai":{analyzeMemoDictation:extract},"@/lib/memo-dictation":{dictationFields:data=>data},"@/lib/memo-preparation":preparation,"@/lib/public-auth":{requireMemoUserOrGuest:async()=>({})},"@/lib/service-settings":{requireServiceEnabled:async()=>{}},"@/lib/request-security":{assertSameOrigin:()=>{},cleanLanguage:value=>value||"ar",corsPreflight:()=>{},enforceRateLimit:async()=>{},errorResponse:error=>Response.json({error:error.message},{status:error.status||500}),privateJson:data=>Response.json(data),readJsonObject:request=>request.json(),RequestError}}).POST;}
function request(body){return new Request("https://sabeq.example/api/legal/prepare-memo",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});}
test("provider extraction failure still returns available facts and reviewable formal gaps",async()=>{
 const facts="وصف اصطناعي كاف للقضية والمستندات المتاحة من دون أسماء محددة.";
 const response=await endpoint(async()=>{throw Error("synthetic outage");})(request({facts}));
 assert.equal(response.status,200);const result=await response.json();assert.equal(result.input.facts,facts);assert.equal(result.input.draftMode,"available_evidence");assert.match(result.input.clientName,/غير مذكور/);assert.ok(result.notes.length);
});
test("a long narrative reaches extraction intact alongside independent document details",async()=>{
 const facts="وقائع اختبارية مستقلة وملخص سابق. ".repeat(470).trim();
 const tail="في ختام الوصف أضيف الطلب الاصطناعي: فحص إيصال التسليم المتأخر.";
 const caseStory=("تفاصيل اصطناعية متتابعة عن التعامل دون أسماء حقيقية. ".repeat(800)).slice(0, 28_500)+"\n"+tail;
 const receipt="مرفق اصطناعي مستقل يثبت وجود إيصال.";
 let seen="";
 const response=await endpoint(async context=>{seen=context;return {requests:"فحص إيصال التسليم المتأخر"};})(request({facts,caseStory,documentContext:receipt}));
 assert.equal(response.status,200);
 assert.ok(seen.includes(caseStory));
 assert.ok(seen.includes(receipt));
 assert.equal((await response.json()).input.requests,"فحص إيصال التسليم المتأخر");
});
test("oversized narratives return a length error before any extraction",async()=>{
 const response=await endpoint(async()=>assert.fail("unexpected model request"))(request({caseStory:"س".repeat(30_001)}));
 assert.equal(response.status,422);
 assert.match((await response.json()).error,/30,000/);
});
test("dictation display preserves the original narrative independently of the extracted summary",async()=>{
 const {understandMemoStory}=load("../lib/memo-dictation.ts",{"./pleading-document":{pleadingFields:{}}});
 const transcript="وقائع اصطناعية مفصلة للتجربة.\nفي النهاية المرجع اختبار-123 والطلب فحص الإيصال.";
 const result=await understandMemoStory(async()=>Response.json({analysis:{facts:"ملخص",correctedTranscript:"نص أقصر",requests:"فحص الإيصال"}}),transcript,"ar");
 assert.equal(result.text,transcript);
 assert.equal(result.fields.requests,"فحص الإيصال");
});
test("attachments supplement missing names and requests while reviewed facts survive",async()=>{
 const facts="وقائع اصطناعية سبق أن راجعها المستخدم دون تغيير.";
 const response=await endpoint(async()=>({facts:"إعادة صياغة غير مطلوبة",clientName:"طرف تجريبي",otherParty:"اسم مخترع",requests:"رفض المطالبة الاصطناعية"}))(request({facts,documentContext:"مستند اصطناعي مقدم من طرف تجريبي"}));
 assert.equal(response.status,200);const result=await response.json();assert.equal(result.input.facts,facts);assert.equal(result.input.clientName,"طرف تجريبي");assert.match(result.input.otherParty,/غير مذكور/);assert.equal(result.input.requests,"رفض المطالبة الاصطناعية");
});
test("long Arabic narrative is sent in ordered batches without losing the last request",async()=>{
 const {understandMemoStory}=load("../lib/memo-dictation.ts",{"./pleading-document":{pleadingFields:{}}});
 const end="\nالطلب الختامي الاصطناعي: مراجعة الإيصال الأخير.";
 const transcript="واقعة اختبارية ١٢٣ 💬\n".repeat(2600)+end;
 const sent=[];
 const result=await understandMemoStory(async(_path,init)=>{
  const section=JSON.parse(init.body).transcript;sent.push(section);
  return Response.json({analysis:{facts:"ملخص القسم "+sent.length,requests:section.includes(end.trim())?"مراجعة الإيصال الأخير":""}});
 },transcript,"ar");
 assert.ok(sent.length>1);
 assert.equal(sent.join(""),transcript);
 assert.ok(sent.every(section=>!/[\uD800-\uDBFF]$/.test(section)));
 assert.equal(result.text,transcript);
 assert.equal(result.fields.requests,"مراجعة الإيصال الأخير");
});
test("a failed section cannot yield a partially analyzed memo",async()=>{
 const {understandMemoStory}=load("../lib/memo-dictation.ts",{"./pleading-document":{pleadingFields:{}}});
 let calls=0;
 await assert.rejects(understandMemoStory(async()=>{
  if(++calls===2)return Response.json({error:"synthetic interruption"},{status:503});
  return Response.json({analysis:{facts:"وقائع اختبارية"}});
 },"وصف اصطناعي ".repeat(6000),"ar"),/synthetic interruption/);
 assert.equal(calls,2);
});

