import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../../../sabeq-admin-preview/admin.js',import.meta.url),'utf8');

async function fixture(options={}){
 const nodes=new Map(),events=new Map(),calls=[],timers=[],storage=new Map(Object.entries(options.storage||{}));
 const node=id=>{if(!nodes.has(id))nodes.set(id,{innerHTML:'',textContent:'',open:false,events:new Map(),classList:{toggle(){},remove(){}},addEventListener(key,fn){this.events.set(key,fn);},focus(){},setAttribute(){},removeAttribute(){},replaceChildren(){this.innerHTML='';},close(){this.open=false;},showModal(){this.open=true;}});return nodes.get(id);};
 const document={getElementById:node,addEventListener:(key,fn)=>events.set(key,fn),querySelectorAll:()=>[],hidden:false};
 const href=options.href||'https://preview.invalid/#memos';
 vm.runInNewContext(source,{document,sessionStorage:{getItem:key=>storage.has(key)?storage.get(key):key==='sabeq-management-session'&&options.signedIn!==false?'synthetic-test-session':null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},location:{href,hash:new URL(href).hash,pathname:'/'},history:{replaceState(){}},URL,URLSearchParams,AbortSignal,Intl,Date,console,setTimeout(){},clearTimeout(){},setInterval:(fn,ms)=>{fn.interval=ms;timers.push(fn);},FormData:class{constructor(form){this.values=form.values;}get(key){return this.values[key]||'';}[Symbol.iterator](){return Object.entries(this.values)[Symbol.iterator]();}},fetch:async(url,init)=>{calls.push({url,init});if(options.respond){const response=await options.respond(url,init);if(response)return response;}return Response.json(url.endsWith('/session')?{manager:options.manager||{role:'administrator'}}:url.endsWith('/exchange')?{token:'synthetic-test-session'}:new URL(url).searchParams.has('id')?{memo:{id:'synthetic-memo',client_name:'اسم اختبار',status:'needs_review',input_json:'{}',output_text:'نص مذكرة اصطناعية محفوظة.'}}:{memos:[{id:'synthetic-memo',client_name:'اسم اختبار',status:'needs_review',has_output:1,visitor_type:'guest'}],hasMore:false,officialAvailable:false});}});
 await new Promise(resolve=>setImmediate(resolve));
 return{calls,timers,document,node,storage,event:async key=>{await events.get(key)?.();await new Promise(resolve=>setImmediate(resolve));},click:async dataset=>{await events.get('click')({target:{closest:()=>({dataset,disabled:false,hasAttribute:()=>false})}});await new Promise(resolve=>setImmediate(resolve));},submit:async(values,kind='search',record={})=>{await events.get('submit')({preventDefault(){},target:{dataset:{form:kind,...record},matches:()=>true,values,querySelector:()=>({disabled:false})}});await new Promise(resolve=>setImmediate(resolve));}};
}
test('manual refresh falls back once to the current ledger if the combined list cannot be fetched',async()=>{
 let refresh=false;
 const f=await fixture({respond:url=>{
  const u=new URL(url);if(!refresh||!u.pathname.endsWith('/memos'))return;
  if(u.searchParams.get('source')!=='current')throw new TypeError('Failed to fetch');
  return Response.json({memos:[{id:'current-fallback'}],hasMore:false,officialAvailable:false});
 }});
 refresh=true;const count=f.calls.length;await f.click({action:'refresh'});
 assert.equal(f.calls.length-count,2);
 assert.equal(new URL(f.calls.at(-1).url).searchParams.get('source'),'current');
 assert.match(f.node('workspace').innerHTML,/current-fallback/);
 assert.match(f.node('workspace').innerHTML,/أرشيف الموقع السابق غير متاح/);
});
test('a double outage retains only the already visible view and localizes the error',async()=>{
 let failing=false;
 const f=await fixture({respond:url=>{if(failing&&new URL(url).pathname.endsWith('/memos'))throw new TypeError('Failed to fetch');}});
 failing=true;await f.click({action:'refresh'});
 assert.match(f.node('workspace').innerHTML,/synthetic-memo/);
 assert.match(f.node('last-updated').textContent,/آخر بيانات متاحة/);
 await f.submit({view:'all',q:'بحث اصطناعي مختلف',status:'failed'});
 assert.doesNotMatch(f.node('workspace').innerHTML,/synthetic-memo|Failed to fetch/);
 assert.match(f.node('workspace').innerHTML,/تعذر جلب طلبات المذكرات/);
});
test('manual refresh never falls back or retains rows when access is denied',async()=>{
 let denied=false;
 const f=await fixture({respond:url=>denied&&new URL(url).pathname.endsWith('/memos')?Response.json({error:'غير مصرح بعرض الطلبات.'},{status:403}):null});
 denied=true;const count=f.calls.length;await f.click({action:'refresh'});
 assert.equal(f.calls.length-count,1);
 assert.doesNotMatch(f.node('workspace').innerHTML,/synthetic-memo/);
 assert.match(f.node('workspace').innerHTML,/غير مصرح/);
});
