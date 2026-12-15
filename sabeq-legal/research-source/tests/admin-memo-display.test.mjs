import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../public/management/admin.js',import.meta.url),'utf8');
function fixture(record,status=200,role=null) {
  const events=new Map(),calls=[],nodes=new Map();let listHTML='';
  function node(id) {
    if(!nodes.has(id)) {const classes=new Set(),attributes=new Map();nodes.set(id,{innerHTML:'',textContent:'',hidden:true,open:false,scrollTop:0,
      classList:{toggle(name,on){if(on)classes.add(name);else classes.delete(name);},contains:name=>classes.has(name)},
      setAttribute:(key,value)=>attributes.set(key,value),removeAttribute:key=>attributes.delete(key),getAttribute:key=>attributes.get(key),
      addEventListener(){},showModal(){this.open=true;},close(){this.open=false;},replaceChildren(){this.innerHTML='';}});}
    return nodes.get(id);
  }
  const document={getElementById:node,addEventListener:(name,handler)=>events.set(name,handler),querySelector:()=>null,querySelectorAll:()=>[],hidden:false};
  vm.runInNewContext(role?source.replace('void boot();',`manager={role:${JSON.stringify(role)}};rows=[${JSON.stringify(record)}];inspectMemoList(memoListHTML());`):source,{document,inspectMemoList:html=>{listHTML=html;},sessionStorage:{getItem:()=>null,setItem(){},removeItem(){}},location:{href:'https://preview.example.invalid/management/',pathname:'/management/'},history:{replaceState(){}},URL,URLSearchParams,AbortSignal,Intl,Date,console,setInterval(){},setTimeout(){},clearTimeout(){},fetch:async(url,init)=>{calls.push({url,init});return Response.json(status===200?{memo:{...record,id:record?.id||new URL(url).searchParams.get('id')}}:{error:'غير مصرح.'},{status});}});
  const click=async dataset=>{events.get('click')({target:{closest:()=>({dataset,disabled:false,hasAttribute:()=>false})}});await new Promise(resolve=>setImmediate(resolve));};
  return {open:async(id=record?.id||'synthetic-record')=>{await click({memo:id});return node('detail-content').innerHTML;},list:()=>listHTML,close:()=>click({action:'close-dialog'}),node,calls};
}
const base={client_name:'طلب اصطناعي',case_type:'مدني',status:'needs_review',created_at:'2026-10-29 01:00:00'};
test('a recovery checkpoint is separate, unverified and escaped, with no approval action',async()=>{
 const record={...base,id:'synthetic-checkpoint',has_checkpoint:1,has_output:0,output_text:'',error_code:'source_review',generationCheckpoint:{verified:false,savedAt:'2026-12-07T10:00:00Z',content:{facts:'وقائع اصطناعية <img src=x onerror=alert(1)>',grounds:'نص أولي اصطناعي غير معتمد',requests:'طلب اصطناعي'}}};
 const f=fixture(record,200,'administrator');assert.match(f.list(),/lawyer-review">بانتظار اعتماد المحامي/);assert.doesNotMatch(f.list(),/محفوظ بلا مسودة/);
 const html=await f.open();assert.match(html,/مسودة للمراجعة/);assert.doesNotMatch(html,/سبب عدم حفظ المسودة|لم ينتج هذا الطلب مذكرة محفوظة بعد/);assert.match(html,/نص أولي اصطناعي غير معتمد/);assert.match(html,/&lt;img/);assert.doesNotMatch(html,/<img|data-memo-reviewed/);assert.equal(record.output_text,'');assert.ok(f.calls.every(call=>!call.init?.method||call.init.method==='GET'));
});
test('billing failures show the saved cause in the list and actionable detail without changing a request',async()=>{
 const record={...base,id:'synthetic-billing-request',status:'failed',error_code:'openai_billing',input_json:'{}',output_text:''},f=fixture(record,200,'administrator');
 assert.match(f.list(),/رصيد OpenAI أو حد الإنفاق/);
 const html=await f.open();assert.match(html,/سبب تعذر التنفيذ/);assert.match(html,/رصيد OpenAI أو حد الإنفاق/);assert.match(html,/لن تفيد إعادة المحاولة/);
 assert.match(html,/href="https:\/\/platform.openai.com\/settings\/organization\/billing"/);assert.match(html,/href="https:\/\/platform.openai.com\/settings\/organization\/limits"/);
 assert.equal(record.status,'failed');assert.equal(record.output_text,'');assert.ok(f.calls.every(call=>!call.init?.method||call.init.method==='GET'));
 const supervisor=await fixture(record,200,'memo_supervisor').open();assert.match(supervisor,/رصيد OpenAI أو حد الإنفاق/);assert.doesNotMatch(supervisor,/href="https:\/\/platform.openai.com/);
});
test('temporary throttling and unknown failures do not claim billing; review records retain their normal state',async()=>{
 const throttle=await fixture({...base,status:'failed',error_code:'openai_rate_limit'},200,'administrator').open();assert.match(throttle,/كثرة الطلبات/);assert.doesNotMatch(throttle,/رصيد OpenAI|organization\/billing/);
 const unknown=await fixture({...base,status:'failed',error_code:'<script>private-provider-body</script>'},200,'administrator').open();assert.match(unknown,/يلزم فحص فني/);assert.doesNotMatch(unknown,/<script>|private-provider-body|organization\/billing/);
 const review=await fixture({...base,error_code:'source_review',has_output:true,output_text:'مسودة اصطناعية محفوظة'},200,'administrator').open();assert.doesNotMatch(review,/سبب تعذر التنفيذ|organization\/billing/);
 const missingSource=await fixture({...base,error_code:'source_review',has_output:false,output_text:''},200,'administrator').open();assert.match(missingSource,/الأسانيد غير مكتملة — لا توجد مسودة/);assert.match(missingSource,/محفوظ بلا مسودة/);assert.doesNotMatch(missingSource,/بانتظار المراجعة|organization\/billing/);
});
test('a saved request without a draft has the same precise state in list and detail',async()=>{
 for(const [error_code,reason] of [['defense_review',/لم يكتمل فحص الدفوع/],['document_review',/لم يجتز النص فحص اكتمال المستند/],['legal_route_review',/لم يجتز الطلب فحص مسار القضية/],['private-unknown-code',/لم يُسجّل سبب محدد/]]) {
  const record={...base,id:'synthetic-no-draft',error_code,has_output:0,output_text:' \t\n',edit:{editable:true}};
  const f=fixture(record,200,'administrator');
  for(const html of [f.list(),await f.open(record.id)]) {
   assert.match(html,/محفوظ بلا مسودة/);assert.match(html,reason);
   assert.doesNotMatch(html,/بانتظار المراجعة|data-memo-reviewed|private-unknown-code/);
  }
  assert.equal(record.status,'needs_review');assert.ok(f.calls.every(call=>!call.init?.method||call.init.method==='GET'));
 }
});
test('review still appears for stored text and for a list row with only its output flag',async()=>{
 for(const output of [{has_output:1},{output_text:'مسودة اصطناعية محفوظة'}]) {
  const record={...base,id:'synthetic-has-draft',error_code:'defense_review',...output};
  const f=fixture(record,200,'administrator');
  for(const html of [f.list(),await f.open(record.id)]) {
   assert.match(html,/بانتظار اعتماد المحامي/);assert.doesNotMatch(html,/محفوظ بلا مسودة|لم يكتمل فحص الدفوع/);
  }
 }
});
test('request fields use Arabic labels, omit empty/technical values and keep long identifiers',async()=>{
  const f=fixture({...base,input_json:JSON.stringify({clientName:'اسم اصطناعي',civilId:'123456789012',clientAddress:'',court:'محكمة اختبار',requests:'رفض المطالبة الاصطناعية',draftMode:'internal-marker',paymentToken:'synthetic-secret-must-not-display'}),output_text:'نص محفوظ اصطناعي'});
  const html=await f.open();assert.match(html,/<dt>الرقم المدني<\/dt>/);assert.match(html,/123456789012/);assert.match(html,/محكمة اختبار/);assert.doesNotMatch(html,/civilId|clientAddress|عنوان مقدم المذكرة|draftMode|internal-marker|paymentToken|synthetic-secret|<pre>/);assert.equal(f.node('detail').getAttribute('aria-labelledby'),'memo-detail-title');assert.equal(f.node('detail').classList.contains('memo-detail'),true);
});
test('legacy escaped line breaks become paragraphs and headings without changing stored text',async()=>{
  const original='أولاً: الوقائع\\n\\nنص اصطناعي مع رقم 123 واسم «طرف اختباري».\\nثانياً: الطلبات\\nرفض المطالبة.';
  const record={...base,input_json:'وصف طلب اصطناعي قديم',output_text:original};const html=await fixture(record).open();
  assert.match(html,/<h4>أولاً: الوقائع<\/h4>/);assert.match(html,/<p>نص اصطناعي مع رقم 123 واسم «طرف اختباري»\.<\/p>/);assert.match(html,/<h4>ثانياً: الطلبات<\/h4>/);assert.doesNotMatch(html,/\\n/);assert.equal(record.output_text,original);
});
test('double-encoded historical JSON is decoded into readable fields and a memo body',async()=>{
 const html=await fixture({...base,input_json:JSON.stringify(JSON.stringify({fields:{facts:'وقائع اصطناعية',requests:'طلب اصطناعي'}})),output_text:JSON.stringify(JSON.stringify({memo:'## مذكرة اختبار\\nفقرة أولى\\nفقرة ثانية'}))}).open();assert.match(html,/وقائع اصطناعية/);assert.match(html,/<h4>مذكرة اختبار<\/h4>/);assert.match(html,/<p>فقرة ثانية<\/p>/);assert.doesNotMatch(html,/"memo"|"fields"|\\n/);
});
test('structured saved pleadings retain facts, legal prose and requested relief',async()=>{
 const html=await fixture({...base,input_json:'وقائع محفوظة',output_text:JSON.stringify({facts:'وقائع اختبار كاملة',grounds:'دفاع اختبار كامل',requests:'طلبات اختبار كاملة'})}).open();for(const value of ['وقائع اختبار كاملة','دفاع اختبار كامل','طلبات اختبار كاملة'])assert.ok(html.includes(value));assert.match(html,/<h4>الدفاع والأسانيد<\/h4>/);
});
test('HTML in names, request fields and memo text remains text',async()=>{
 const attack='<img src=x onerror=alert(1)>';const html=await fixture({...base,client_name:attack,input_json:JSON.stringify({facts:attack}),output_text:'## عنوان اختبار\n'+attack,error_code:'private-internal-code'}).open();assert.doesNotMatch(html,/<img|<script|private-internal-code/);assert.equal((html.match(/&lt;img/g)||[]).length,3);
});
test('empty and corrupt records have readable Arabic states rather than raw objects',async()=>{
 const empty=await fixture({...base,input_json:null,output_text:null}).open();assert.match(empty,/لا توجد بيانات طلب/);assert.match(empty,/لم ينتج هذا الطلب/);assert.doesNotMatch(empty,/undefined|\[object Object\]/);
 const corrupt=await fixture({...base,input_json:'{"civilId":broken',output_text:'{"memo":broken'}).open();assert.match(corrupt,/تعذرت قراءة/);assert.doesNotMatch(corrupt,/civilId|broken/);
});
test('hosted, official and legacy records use the same safe viewer and closing clears case content',async()=>{
 for(const id of ['synthetic-hosted','official:synthetic','legacy:synthetic']) {const f=fixture({...base,input_json:JSON.stringify({facts:'وقائع اختبار'}),output_text:'مذكرة اختبار'});await f.open(id);assert.equal(f.node('detail').open,true);assert.equal(f.calls[0].url,'https://sabeq-legal-public.centrino.chatgpt.site/api/management/memos?id='+encodeURIComponent(id));await f.close();assert.equal(f.node('detail').open,false);assert.equal(f.node('detail-content').innerHTML,'');}
});
test('a denied detail response does not open a record or bypass server permissions',async()=>{
 const f=fixture(null,403);await f.open();assert.equal(f.node('detail').open,false);assert.equal(f.node('detail-content').innerHTML,'');assert.equal(f.node('notice').textContent,'غير مصرح.');
});

test('the memo customer-contact list links the submitted reply details and omits unsafe or absent contacts',async()=>{
 const html=await fixture({...base,input_json:JSON.stringify({contactEmail:'reply@example.test',contactPhone:'+96580000000'})}).open();
 assert.match(html,/الاتصال بالعميل/);assert.match(html,/href="tel:\+96580000000"/);assert.match(html,/href="mailto:reply%40example.test"/);
 const phoneOnly=await fixture({...base,input_json:JSON.stringify({contactPhone:'+96580000000'})}).open();assert.match(phoneOnly,/الاتصال بالعميل/);assert.match(phoneOnly,/href="tel:\+96580000000"/);assert.doesNotMatch(phoneOnly,/href="mailto:/);
 const invalid=await fixture({...base,input_json:JSON.stringify({contactEmail:'<script>@example.test',contactPhone:'javascript:bad'})}).open();
 assert.doesNotMatch(invalid,/record-contact-title|href="tel:|href="mailto:/);
 const old=await fixture({...base,input_json:'{}'}).open();assert.doesNotMatch(old,/record-contact-title/);
});

test('memo list and detail show the classified form and flag ambiguity without altering the saved record',async()=>{
 const record={...base,documentClassification:{label:'مذكرة دفاع',needsReview:true}};
 const f=fixture(record,200,'administrator');
 assert.match(f.list(),/صيغة المستند/);assert.match(f.list(),/مذكرة دفاع/);
 const html=await f.open();assert.match(html,/صيغة المستند/);assert.match(html,/تعارض مع الصيغة المطلوبة — يحتاج مراجعة/);
 assert.equal(record.case_type,'مدني');assert.ok(f.calls.every(call=>!call.init?.method||call.init.method==='GET'));
});


test('office completion gaps appear beside their own original case and are escaped',async()=>{
 const record={...base,id:'synthetic-office-request',status:'needs_information',input_json:JSON.stringify({caseStory:'الرواية الأصلية الاصطناعية للقضية ألف',officeReviewNeeds:[{key:'clientName',question:'استكمل اسم الموكل <img src=x>'},{key:'partyRole',question:'راجع صفة مقدم هذه القضية'}]}),output_text:''};
 const f=fixture(record,200,'administrator');const html=await f.open();assert.match(html,/مطلوب استكماله من المكتب/);assert.match(html,/استكمل اسم الموكل &lt;img/);assert.doesNotMatch(html,/<img/);assert.match(html,/استكمال بيانات هذه القضية/);assert.match(html,/الرواية الأصلية الاصطناعية للقضية ألف/);assert.ok(f.calls.every(c=>!c.init?.method||c.init.method==='GET'));
});

test('language review never claims an empty record is a draft',async()=>{
 const f=fixture({...base,status:'failed',error_code:'input_language_review',output_text:''},200,'administrator');
 const html=await f.open();
 for(const view of [html,f.list()]){
   assert.match(view,/بانتظار مراجعة بيانات الطلب/);
   assert.doesNotMatch(view,/بانتظار اعتماد المحامي|تعذر التنفيذ|تعذر التحقق من لغة المدخلات/);
 }
 assert.doesNotMatch(html,/banner error|data-memo-reviewed/);
});
