import test from "node:test";
import assert from "node:assert/strict";
import {load} from "./template-harness.mjs";
const {probeMemoEngines}=load("../lib/memo-readiness.ts",{"./meta-memo-review":load("../lib/meta-memo-review.ts")});
const env={OPENAI_API_KEY:"test-writer",LEGAL_MEMO_REVIEW_PROVIDER:"meta",MODEL_API_KEY:"test-reviewer"};
const ok=()=>Response.json({status:"completed",output:[{content:[{text:"OK"}]}]});
test("reject missing, unavailable and incomplete engines before billing",async()=>{
 await assert.rejects(probeMemoEngines({},async()=>assert.fail()));
 await assert.rejects(probeMemoEngines(env,async()=>new Response("",{status:429})));
 await assert.rejects(probeMemoEngines(env,async()=>Response.json({status:"incomplete"})));
 await assert.rejects(probeMemoEngines(env,async url=>url.includes("openai")?ok():new Response("",{status:401})));
});
test("both writer and direct Muse must answer the synthetic challenge",async()=>{
 const urls=[];
 await probeMemoEngines(env,async(url,init)=>{
  urls.push(url);assert.match(init.body,/Readiness test/);
  if(url.includes("openai")) return ok();
  assert.match(init.body,/muse-spark-1.3/);
  return Response.json({choices:[{finish_reason:"stop",message:{content:"OK"}}]});
 });
 assert.equal(urls.length,2);
});
