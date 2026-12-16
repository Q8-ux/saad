import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {stripTypeScriptTypes} from 'node:module';
function load(file,names,deps){
 const code=readFileSync(new URL('../lib/'+file+'.ts',import.meta.url),'utf8').replace(/^import .*$/gm,'').replace(/^export /gm,'');
 return vm.runInNewContext(stripTypeScriptTypes(code,{mode:'transform'})+'\n({'+names+'})',{AbortSignal,fetch,...deps});
}
const provider=load('text-providers','textProviderConfig,TextProviderError',{matchesJsonSchema:()=>true});
const candidate={facts:'وقائع اصطناعية',grounds:'دفوع اصطناعية بلا استشهاد',requests:'طلبات اصطناعية'};
async function review(runtime,transport,resolve=async()=>runtime){
 const {reviewMetaMemo}=load('meta-memo-review','reviewMetaMemo',{...provider,env:runtime,legalResearchInstructions:'',resolveTextEnvironment:resolve,
 compatibleTextResponse:transport,parsePleadingContent:JSON.parse,pleadingContentSchema:{}});
 return reviewMetaMemo({primaryInput:'نص أصلي اصطناعي',originalInput:{facts:'الأصل'},openaiDraft:candidate,casePlan:{},sources:''});
}
test('Muse direct credentials reach Meta instead of requiring OpenRouter',async()=>{
 let calls=0;
 const result=await review({META_API_KEY:'synthetic-direct',META_MODEL:'synthetic-muse'},async(request,config)=>{
   calls++;
   assert.equal(config.provider,'meta');
   assert.equal(config.apiKey,'synthetic-direct');
   assert.equal(config.endpoint,'https://api.meta.ai/v1/chat/completions');
   const body=JSON.parse(request.body);
   assert.deepEqual(JSON.parse(body.input).openaiDraft,candidate);
   assert.equal(body.store,false);
   return Response.json({output_text:JSON.stringify(candidate)});
 });
 assert.equal(calls,1);assert.equal(result.model,'synthetic-muse');
});
test('MODEL_API_KEY alias works with the existing Meta adapter',async()=>{
 await review({MODEL_API_KEY:'synthetic-direct'},async(req,config)=>{
 assert.equal(config.provider,'meta');return Response.json({output_text:JSON.stringify(candidate)});
 });
});
test('existing OpenRouter setup is retained if direct Muse is not configured',async()=>{
 await review({OPENROUTER_API_KEY:'synthetic-router',OPENROUTER_MODEL:'meta-llama/synthetic:free'},async(req,config)=>{
 assert.equal(config.provider,'openrouter');return Response.json({output_text:JSON.stringify(candidate)});
 });
});
test('missing credentials fail before any network request',async()=>{
 let count=0;
 await assert.rejects(review({},async()=>{count++}),e=>e.code==='configuration');
 assert.equal(count,0);
});
test('configured direct Muse failure never silently uses a different provider',async()=>{
 let count=0;
 await assert.rejects(review({META_API_KEY:'synthetic-direct',OPENROUTER_API_KEY:'synthetic-router',OPENROUTER_MODEL:'meta-llama/synthetic:free'},async()=>{
 count++;throw new provider.TextProviderError('authentication',401,401);
 }),e=>e.code==='authentication');
 assert.equal(count,1);
});

test('direct Muse is not blocked by unrelated managed OpenRouter configuration',async()=>{
 let resolves=0;
 await review({META_API_KEY:'synthetic-direct'},async(req,config)=>{
 assert.equal(config.provider,'meta');return Response.json({output_text:JSON.stringify(candidate)});
 },async()=>{resolves++;throw new provider.TextProviderError('configuration')});
 assert.equal(resolves,0);
});
