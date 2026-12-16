import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';

const source=readFileSync(new URL('../admin.js',import.meta.url),'utf8');
const documents=readFileSync(new URL('../memo-documents.js',import.meta.url),'utf8');
const sample=id=>({id,client_name:'طرف اصطناعي '+id,case_number:id==='case-A'?'101/2026':'202/2026',status:'needs_review',has_output:1,input_json:JSON.stringify({facts:'مدخلات خاصة '+id}),output_text:'الوقائع\n\n'+id+' وقائع اصطناعية مستقلة\n\nالدفوع\nنص اصطناعي «اقتباس الاختبار» 42/2014\n\nالطلبات\nطلب مستقل '+id,edit:{editable:true,hash:id+'-hash',revision:2},documentClassification:{label:'مذكرة دفاع'}});

function fixture(options={}){
  const nodes=new Map(),events=new Map(),calls=[],downloads=[],blobs=[],shared=[],copied=[],frames=[];
  const memos=Object.fromEntries(['case-A','case-B'].map(id=>[id,sample(id)]));
  const node=id=>{
    if(!nodes.has(id))nodes.set(id,{innerHTML:'',textContent:'',open:false,classList:{toggle(){},remove(){}},setAttribute(){},removeAttribute(){},addEventListener(name,fn){this[name]=fn;},showModal(){this.open=true;},close(){this.open=false;this.closeEvent?.();},replaceChildren(){this.innerHTML='';},querySelector(){return null;}});
    return nodes.get(id);
  };
  class FileURL extends URL{static createObjectURL(blob){blobs.push(blob);return 'blob:synthetic';}static revokeObjectURL(){}}
  const context=vm.createContext({
    document:{getElementById:node,addEventListener:(name,fn)=>events.set(name,fn),createElement:tag=>tag==='iframe'?{setAttribute(){},remove(){this.removed=true;},contentDocument:{fonts:{ready:Promise.resolve()}},contentWindow:{addEventListener(name,fn){this[name]=fn;},focus(){},print(){this.printed=true;}}}:{click(){downloads.push(this.download);}},body:{append(frame){frames.push(frame);frame.onload();}},querySelectorAll:()=>[],hidden:false},
    location:{href:'https://test.invalid/admin/#memos',pathname:'/admin/'},history:{replaceState(){}},
    sessionStorage:{getItem:()=>null,removeItem(){},setItem(){}},
    URL:FileURL,URLSearchParams,AbortSignal,Blob,TextEncoder,Intl,Date,console,setTimeout(){},clearTimeout(){},setInterval(){},
    navigator:{share:async value=>{shared.push(value);if(options.shareError)throw options.shareError;},clipboard:{writeText:async text=>copied.push(text)}},
    FormData:class{constructor(form){this.values=form.values;}[Symbol.iterator](){return Object.entries(this.values)[Symbol.iterator]();}},
    fetch:async(url,init)=>{
      calls.push({url,init});const u=new URL(url),id=u.searchParams.get('id');
      const response=await options.respond?.(url,init);if(response)return response;
      if(u.pathname.endsWith('/memo-revision'))return Response.json(init.method==='POST'?{unchanged:false}:{revisions:[]});
      if(id)return Response.json({memo:memos[id]});
      return Response.json({memos:Object.values(memos),hasMore:false,officialAvailable:false});
    }
  });
  vm.runInContext(documents,context);
  vm.runInContext(source.replace('void boot();',`manager={role:'administrator'};token='synthetic-session';section='memos';globalThis.actions={openMemo,handleMemoRowAction,memoActionControls,memoRowControls,memoSavedPaper,sharePreparedMemo,editMemo,handleClick,setRole:role=>manager={role},logout:()=>{token='';manager=null;},getCurrent:()=>currentMemo};`),context);
  const button=(id,action)=>({dataset:{memoRowId:id,memoRowAction:action}});
  const form=(id,text)=>({dataset:{form:'memo-revision',memoId:id,memoHash:id+'-hash',memoRevision:'2'},values:{text},matches:()=>true,querySelector:()=>({disabled:false})});
  return {api:context.actions,context,memos,node,calls,downloads,blobs,shared,copied,frames,
    action:(id,action)=>context.actions.handleMemoRowAction(button(id,action)),
    submit:(id,text)=>events.get('submit')({target:form(id,text),preventDefault(){}})};
}

test('every row has an ID-bound accessible actions button and supervisor controls',()=>{
  const f=fixture();assert.match(f.api.memoRowControls(f.memos['case-A']),/data-memo-actions="case-A"/);
  assert.match(f.api.memoRowControls(f.memos['case-B']),/aria-label="إجراءات مذكرة طرف اصطناعي case-B"/);
  f.api.setRole('memo_supervisor');const html=f.api.memoActionControls(f.memos['case-A']);
  for(const name of ['edit','text','word','print','share','history','file'])assert.match(html,new RegExp('data-memo-row-action="'+name+'"'));
  assert.doesNotMatch(html,/case-B/);
});
test('exports use selected A despite B being open, preserve quotes, and never include private inputs',async()=>{
  const f=fixture();await f.api.openMemo('case-B');
  await f.action('case-A','text');await f.action('case-A','word');
  assert.deepEqual(f.downloads,['sabeq-memo-case-A.txt','sabeq-memo-case-A.docx']);
  assert.equal((await f.blobs[0].text()).replace(/^\ufeff/,''),f.memos['case-A'].output_text);
  const binary=Buffer.from(await f.blobs[1].arrayBuffer());assert.equal(binary.readUInt32LE(),0x04034b50);
  const xml=binary.toString('utf8');assert.match(xml,/word\/document.xml/);assert.match(xml,/w:bidi/);assert.match(xml,/«اقتباس الاختبار» 42\/2014/);
  assert.match(xml,/case-A/);assert.doesNotMatch(xml,/case-B|مدخلات خاصة|synthetic-session/);
  assert.equal(f.api.getCurrent().id,'case-B');assert.ok(f.calls.every(c=>c.init.method==='GET'));
});
test('no text operations are allowed for running, empty or checkpoint-only requests',async()=>{
  const f=fixture();for(const memo of [
    {...sample('case-A'),status:'running'},
    {...sample('case-A'),has_output:0,output_text:''},
    {...sample('case-A'),has_output:0,output_text:'',generationCheckpoint:{content:{facts:'نسخة استرداد فقط'}}}
  ]){
    f.memos['case-A']=memo;
    assert.match(f.api.memoActionControls(memo),/data-memo-row-action="word" disabled/);
    for(const action of ['text','word','print','share'])await assert.rejects(f.action('case-A',action),/انتظر اكتمال/);
  }
  assert.equal(f.blobs.length,0);assert.equal(f.shared.length,0);
});
test('read-only roles have view only; archive records retain export but no edit',async()=>{
  const f=fixture();f.api.setRole('reviewer');assert.doesNotMatch(f.api.memoActionControls(f.memos['case-A']),/data-memo-row-action="(?:edit|text|word|print|share|file)"/);
  await assert.rejects(f.action('case-A','word'),/للمشرف/);await assert.rejects(f.action('case-A','edit'),/للمشرف/);
  f.api.setRole('administrator');f.memos['case-A'].edit.editable=false;
  assert.match(f.api.memoActionControls(f.memos['case-A']),/data-memo-row-action="edit" disabled/);
  await assert.rejects(f.action('case-A','edit'),/للمشرف/);await f.action('case-A','word');assert.equal(f.blobs.length,1);
});
test('late A cannot overwrite B; late reads after logout neither open nor download',async()=>{
  let release;const f=fixture({respond:url=>new URL(url).searchParams.get('id')==='case-A'?new Promise(resolve=>{release=()=>resolve(Response.json({memo:sample('case-A')}));}):null});
  const a=f.api.openMemo('case-A','edit');await f.api.openMemo('case-B','edit');release();await a;
  assert.equal(f.api.getCurrent().id,'case-B');assert.match(f.node('detail-content').innerHTML,/data-memo-id="case-B"/);assert.doesNotMatch(f.node('detail-content').innerHTML,/case-A/);
  const pending=f.action('case-A','word');f.api.logout();release();await pending;assert.equal(f.downloads.length,0);
});
test('mismatched server IDs are rejected before exporting another case',async()=>{
  const f=fixture({respond:url=>new URL(url).searchParams.has('id')?Response.json({memo:sample('case-B')}):null});
  await assert.rejects(f.action('case-A','word'),/لا تطابق/);assert.equal(f.downloads.length,0);
});
test('save uses the form ID, revision and hash; stale forms cannot write to another case',async()=>{
  const f=fixture();await f.api.openMemo('case-A','edit');
  assert.match(f.node('detail-content').innerHTML,/data-memo-id="case-A" data-memo-hash="case-A-hash" data-memo-revision="2"/);
  const text='تصحيح اصطناعي مستقل '.repeat(8);await f.submit('case-A',text);
  const writes=f.calls.filter(c=>c.init.method==='POST');assert.equal(writes.length,1);
  assert.deepEqual(JSON.parse(writes[0].init.body),{id:'case-A',text,expectedHash:'case-A-hash',expectedRevision:2});
  await f.api.openMemo('case-B','edit');await f.submit('case-A',text);assert.equal(f.calls.filter(c=>c.init.method==='POST').length,1);
  assert.match(f.node('notice').textContent,/تغيّرت المذكرة/);assert.match(f.node('detail-content').innerHTML,/data-memo-id="case-B"/);
});
test('revision conflict or disconnection preserves the unsaved editor',async()=>{
  for(const failure of ['conflict','offline']){
    const f=fixture({respond:(_url,init)=>{if(init.method==='POST'){if(failure==='offline')throw Error('انقطاع اختبار');return Response.json({error:'تعارض اختبار'},{status:409});}}});
    await f.api.openMemo('case-A','edit');const html=f.node('detail-content').innerHTML;
    await f.submit('case-A','تعديل لم يحفظ '.repeat(12));assert.equal(f.node('detail-content').innerHTML,html);
    assert.match(f.node('notice').textContent,/اختبار/);
  }
});
test('share is prepared separately, contains selected text only and supports cancellation/copy',async()=>{
  const f=fixture({shareError:{name:'AbortError'}});await f.api.openMemo('case-B');await f.action('case-A','share');
  assert.equal(f.shared.length,0);assert.match(f.node('detail-content').innerHTML,/case-A/);assert.doesNotMatch(f.node('detail-content').innerHTML,/case-B|مدخلات خاصة/);
  await f.api.sharePreparedMemo({dataset:{memoRowId:'case-A',memoShare:'native'}});
  assert.equal(f.shared.length,1);assert.match(f.shared[0].text,/case-A/);assert.equal(f.shared[0].url,undefined);assert.match(f.node('notice').textContent,/أُلغيت/);
  await f.api.sharePreparedMemo({dataset:{memoRowId:'case-A',memoShare:'copy'}});assert.equal(f.copied[0],f.shared[0].text);
  await assert.rejects(f.api.sharePreparedMemo({dataset:{memoRowId:'case-B',memoShare:'native'}}),/من جديد/);
  assert.ok(f.calls.every(c=>c.init.method==='GET'));
});
test('generated documents are mirrored and both entrypoints load exports before the admin',()=>{
  assert.equal(documents,readFileSync(new URL('../../sabeq-legal/research-source/public/management/memo-documents.js',import.meta.url),'utf8'));
  for(const path of ['../index.html','../../sabeq-legal/research-source/public/management/index.html']){
    const html=readFileSync(new URL(path,import.meta.url),'utf8');assert.ok(html.indexOf('./memo-documents.js')<html.indexOf('./admin.js'));assert.match(html,/admin.js\?v=20261216-court-output1/);assert.match(html,/memo-paper.css\?v=20261216-court-output1/);
  }
});
test('full saved paper has direct record-bound PDF and Word controls, without input data',()=>{
  const f=fixture(),html=f.api.memoSavedPaper(f.memos['case-A']);
  assert.match(html,/تحميل PDF/);assert.match(html,/تحميل Word/);assert.match(html,/data-memo-row-id="case-A"/);
  assert.match(html,/class="memo-paper"/);assert.doesNotMatch(html,/case-B|مدخلات خاصة|synthetic-session/);
  f.api.setRole('reviewer');assert.doesNotMatch(f.api.memoSavedPaper(f.memos['case-A']),/data-memo-row-action=/);
  assert.doesNotMatch(f.api.memoSavedPaper({...f.memos['case-A'],output_text:'',has_output:0}),/تحميل PDF|memo-paper/);
});

test('PDF print frame survives until afterprint, keeping the selected complete paper',async()=>{
  const f=fixture();await f.action('case-A','print');
  const frame=f.frames[0];assert.ok(frame.contentWindow.printed);assert.ok(!frame.removed);
  assert.match(frame.srcdoc,/case-A وقائع اصطناعية مستقلة/);assert.doesNotMatch(frame.srcdoc,/case-B|مدخلات خاصة/);
  frame.contentWindow.afterprint();assert.equal(frame.removed,true);
});

