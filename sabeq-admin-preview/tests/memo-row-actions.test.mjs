import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';

const source=readFileSync(new URL('../admin.js',import.meta.url),'utf8');
const documents=readFileSync(new URL('../memo-documents.js',import.meta.url),'utf8');
const sample=id=>({id,client_name:'طرف اصطناعي '+id,case_number:id==='case-A'?'101/2026':'202/2026',status:'needs_review',has_output:1,input_json:JSON.stringify({facts:'مدخلات خاصة '+id}),output_text:'الوقائع\n\n'+id+' وقائع اصطناعية مستقلة\n\nالدفوع\nنص اصطناعي «اقتباس الاختبار» 42/2014\n\nالطلبات\nطلب مستقل '+id,edit:{editable:true,hash:id+'-hash',revision:2},documentClassification:{label:'مذكرة دفاع'}});

function fixture(options={}){
  const nodes=new Map(),events=new Map(),calls=[],downloads=[],blobs=[],shared=[],copied=[];
  const memos=Object.fromEntries(['case-A','case-B'].map(id=>[id,sample(id)]));
  const node=id=>{
    if(!nodes.has(id))nodes.set(id,{innerHTML:'',textContent:'',open:false,classList:{toggle(){},remove(){}},setAttribute(){},removeAttribute(){},addEventListener(name,fn){this[name]=fn;},showModal(){this.open=true;},close(){this.open=false;this.closeEvent?.();},replaceChildren(){this.innerHTML='';},querySelector(){return null;}});
    return nodes.get(id);
  };
  class FileURL extends URL{static createObjectURL(blob){blobs.push(blob);return 'blob:synthetic';}static revokeObjectURL(){}}
  const context=vm.createContext({
    document:{getElementById:node,addEventListener:(name,fn)=>events.set(name,fn),createElement:()=>({click(){downloads.push(this.download);}}),querySelectorAll:()=>[],hidden:false},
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
  vm.runInContext(source.replace('void boot();',`manager={role:'administrator'};token='synthetic-session';section='memos';globalThis.actions={openMemo,handleMemoRowAction,memoActionControls,memoRowControls,sharePreparedMemo,editMemo,handleClick,setRole:role=>manager={role},logout:()=>{token='';manager=null;},getCurrent:()=>currentMemo};`),context);
  const button=(id,action)=>({dataset:{memoRowId:id,memoRowAction:action}});
  const form=(id,text,options={})=>({dataset:{form:options.kind||'memo-revision',memoId:id,memoHash:id+'-hash',memoRevision:'2',...options.dataset},values:{text,...options.values},matches:()=>true,querySelector:()=>({disabled:false})});
  return {api:context.actions,context,memos,node,calls,downloads,blobs,shared,copied,
    action:(id,action)=>context.actions.handleMemoRowAction(button(id,action)),
    submit:(id,text,options)=>events.get('submit')({target:form(id,text,options),preventDefault(){}})};
}

test('every row has an ID-bound accessible actions button and supervisor controls',()=>{
  const f=fixture();assert.match(f.api.memoRowControls(f.memos['case-A']),/data-memo-actions="case-A"/);
  assert.match(f.api.memoRowControls(f.memos['case-B']),/aria-label="إجراءات مذكرة طرف اصطناعي case-B"/);
  f.api.setRole('memo_supervisor');const html=f.api.memoActionControls(f.memos['case-A']);
  for(const name of ['lawyer-notes','edit','text','word','print','share','history','file'])assert.match(html,new RegExp('data-memo-row-action="'+name+'"'));
  assert.doesNotMatch(html,/case-B/);
});
test('lawyer notes open a chat composer and submit the exact memo with typed text plus transcript',async()=>{
  const transcript='راجع الطلبات ولا توقف المسودة بسبب نقص بيانات غير جوهري.';
  const note='تصحيح اصطناعي للمذكرة\n\n'+transcript;
  const f=fixture({respond(url,init){
    const parsed=new URL(url),path=parsed.pathname,requestId=parsed.searchParams.get('id')||'case-A';
    if(path.includes('/memo-lawyer-notes')){
      if(init?.method==='POST'){
        assert.deepEqual(JSON.parse(init.body),{id:'case-A',noteText:note,transcriptText:transcript,expectedHash:'case-A-hash',expectedRevision:2});
        return Response.json({requestId:'case-A',status:'needs_review',ready:true});
      }
      return Response.json({requestId,notes:[]});
    }
  }});
  await f.action('case-A','lawyer-notes');
  const html=f.node('detail-content').innerHTML;
  assert.match(f.api.memoRowControls(f.memos['case-A']),/data-memo-row-action="lawyer-notes"/);
  assert.match(html,/data-form="memo-lawyer-notes"/);
  assert.match(html,/name="noteText"/);
  assert.match(html,/name="transcriptText"/);
  assert.match(html,/data-lawyer-notes-record/);
  await f.submit('case-A','',{kind:'memo-lawyer-notes',values:{noteText:note,transcriptText:transcript}});
  const writes=f.calls.filter(call=>call.init.method==='POST');
  assert.equal(writes.length,1);
  assert.match(f.node('detail-content').innerHTML,/المذكرة المحفوظة/);
  await f.api.openMemo('case-B','lawyer-notes');
  await f.submit('case-A','',{kind:'memo-lawyer-notes',values:{noteText:note,transcriptText:''}});
  assert.equal(f.calls.filter(call=>call.init.method==='POST').length,1);
  assert.match(f.node('notice').textContent,/تغيّرت المذكرة/);
});
test('administrator links only reviewed judgments to the opened memo using the memo and judgment IDs',async()=>{
  const memoId='memo-synthetic-a',reviewed={id:2,appealNumber:200,appealYear:2020,chamber:'إداري',decisionDate:'2021-01-01',status:'reviewed',quote:'مقتطف اختبار مراجع',sourceUrl:'https://example.invalid/synthetic.pdf'};
  let linked=false;
  const f=fixture({respond(url,init){
    const path=new URL(url).pathname;
    if(path.endsWith('/memo-judgments')&&init.method==='POST'){
      assert.deepEqual(JSON.parse(init.body),{memoId,judgmentId:2});linked=true;
      return Response.json({memoId,judgmentId:2,linked:true});
    }
    if(path.endsWith('/memo-judgments'))return Response.json({memoId,links:linked?[{...reviewed,judgmentId:2}]:[]});
    if(path.endsWith('/judgments'))return Response.json({judgments:[reviewed,{...reviewed,id:3,status:'pending',quote:'اختبار حكم معلق'}]});
  }});
  f.memos[memoId]=sample(memoId);
  await f.action(memoId,'judgments');
  const details=f.node('detail-content');
  assert.match(details.innerHTML,/data-memo-link-judgment="2"/);
  assert.doesNotMatch(details.innerHTML,/اختبار حكم معلق/);
  await f.api.handleClick({target:{closest:()=>({dataset:{memoLinkJudgment:'2',memoLinkId:'memo-synthetic-b'}})}});
  assert.equal(linked,false);
  await f.api.handleClick({target:{closest:()=>({dataset:{memoLinkJudgment:'2',memoLinkId:memoId}})}});
  assert.equal(linked,true);
  assert.doesNotMatch(details.innerHTML,/data-memo-link-judgment="2"/);
  assert.match(details.innerHTML,/200\/2020/);
  f.api.setRole('memo_supervisor');
  assert.doesNotMatch(f.api.memoActionControls(f.memos[memoId]),/ربط حكم تمييز/);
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
const officeCandidate=id=>({...sample(id),has_output:0,output_text:'',error_code:'source_review',edit:{...sample(id).edit,canSaveOfficeDraft:true,editable:false,officeDraftHash:id+'-office-hash'},generationCheckpoint:{verified:false,content:{facts:'استرداد اصطناعي'}}});
const officeForm=(id,confirmed=true)=>({dataset:{memoOfficeDraft:'true',memoHash:id+'-office-hash'},values:confirmed?{confirmOfficeDraft:'yes'}:{}});
test('eligible office draft saves the manually confirmed text into the exact same request with distinct provenance',async()=>{
  const id='case-A',text='نص اصطناعي مستقل للمراجعة القانونية فقط. '.repeat(8);
  const f=fixture({respond(url,init){
    if(!new URL(url).pathname.endsWith('/memo-revision')||init.method!=='POST')return;
    assert.deepEqual(JSON.parse(init.body),{id,text,expectedHash:id+'-office-hash',expectedRevision:2,officeDraft:true});
    Object.assign(f.memos[id],{output_text:text,has_output:1,error_code:'manual_revision',input_json:JSON.stringify({managementOfficeDraft:{sourceVerification:'not_performed'}})});
    return Response.json({requestId:id,status:'needs_review',humanReviewRequired:true,revision:3});
  }});
  f.memos[id]=officeCandidate(id);
  await f.api.openMemo(id);
  assert.match(f.node('detail-content').innerHTML,/حفظ مسودة للمراجعة/);
  await f.action(id,'office-draft');
  assert.match(f.node('detail-content').innerHTML,/name="confirmOfficeDraft"/);
  assert.doesNotMatch(f.node('detail-content').innerHTML,/استرداد اصطناعي/);
  await f.submit(id,text,officeForm(id,false));
  assert.equal(f.calls.filter(c=>c.init.method==='POST').length,0);
  await f.submit(id,text,officeForm(id));
  assert.match(f.node('detail-content').innerHTML,/مسودة مكتب — بانتظار المراجعة/);
  assert.match(f.node('detail-content').innerHTML,/سجل الاسترداد السابق/);
  assert.doesNotMatch(f.node('detail-content').innerHTML,/سبب عدم حفظ المسودة|رمز المرحلة أو السبب/);
});
test('office draft rejects unauthorized, stale and unconfirmed receipts without changing the editor',async()=>{
  const id='case-A',text='نص اصطناعي غير محفوظ '.repeat(8);
  const f=fixture({respond(url,init){if(init.method==='POST')return Response.json({requestId:'case-B',status:'needs_review',humanReviewRequired:true});}});
  f.memos[id]=officeCandidate(id);
  f.api.setRole('memo_supervisor');
  assert.doesNotMatch(f.api.memoActionControls(f.memos[id]),/حفظ مسودة للمراجعة/);
  await assert.rejects(f.action(id,'office-draft'),/غير متاح/);
  f.api.setRole('administrator');
  await f.action(id,'office-draft');
  const editor=f.node('detail-content').innerHTML;
  await f.submit(id,text,officeForm('case-B'));
  assert.equal(f.calls.filter(c=>c.init.method==='POST').length,0);
  await f.submit(id,text,officeForm(id));
  assert.match(f.node('notice').textContent,/تعذر تأكيد حفظ المسودة/);
  assert.equal(f.node('detail-content').innerHTML,editor);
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
  const versions=['../index.html','../../sabeq-legal/research-source/public/management/index.html'].map(path=>{
    const html=readFileSync(new URL(path,import.meta.url),'utf8'),exportsIndex=html.indexOf('./memo-documents.js'),adminIndex=html.indexOf('./admin.js');
    assert.ok(exportsIndex>=0&&exportsIndex<adminIndex);
    return /admin\.js\?v=([\w-]+)"/.exec(html)?.[1];
  });
  assert.ok(versions[0]);assert.equal(versions[0],versions[1]);
});

test('saved memos expose Word and print/PDF directly in row and expanded record detail',async()=>{
  const f=fixture();
  for(const role of ['administrator','memo_supervisor']){
    f.api.setRole(role);
    for(const id of ['case-A','case-B']){
      const row=f.api.memoRowControls(f.memos[id]);
      await f.api.openMemo(id);
      const detail=f.node('detail-content').innerHTML;
      for(const html of [row,detail])for(const action of ['word','print'])
        assert.match(html,new RegExp('data-memo-row-id="'+id+'" data-memo-row-action="'+action+'"(?! disabled)'));
    }
  }
  for(const memo of [{...sample('case-A'),status:'running'},{...sample('case-A'),has_output:0,output_text:''},{...sample('case-A'),isTrashed:true}]){
    f.memos['case-A']=memo;
    await f.api.openMemo('case-A');
    for(const html of [f.api.memoRowControls(memo),f.node('detail-content').innerHTML])assert.doesNotMatch(html,/data-memo-row-action="(?:word|print)"/);
  }
  f.memos['case-A']=sample('case-A');f.api.setRole('reviewer');await f.api.openMemo('case-A');
  for(const html of [f.api.memoRowControls(f.memos['case-A']),f.node('detail-content').innerHTML])assert.doesNotMatch(html,/data-memo-row-action="(?:word|print)"/);
});

test('lawyer notes are hidden for official, legacy, trashed and unauthorized records',()=>{
  const f=fixture();
  for(const row of [{source:'official'},{id:'legacy:test'},{status:'deleted'},{isTrashed:true}]){
    const memo={...sample('case-A'),...row};
    assert.doesNotMatch(f.api.memoRowControls(memo),/lawyer-notes/);
    assert.doesNotMatch(f.api.memoActionControls(memo),/lawyer-notes/);
  }
  f.api.setRole('operator');
  assert.doesNotMatch(f.api.memoRowControls(sample('case-B')),/lawyer-notes/);
  assert.doesNotMatch(f.api.memoActionControls(sample('case-B')),/lawyer-notes/);
});
