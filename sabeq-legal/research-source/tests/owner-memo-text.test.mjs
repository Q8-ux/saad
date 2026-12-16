import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {stripTypeScriptTypes} from 'node:module';
import vm from 'node:vm';
import {DatabaseSync} from 'node:sqlite';
import {webcrypto} from 'node:crypto';

// The real route, authorization and SQL run against isolated synthetic records.
function moduleApi(file,names,deps){
 const source=readFileSync(new URL(file,import.meta.url),'utf8').replace(/^import[^\n]*\n/gm,'').replace(/^export \{[^\n]*\n/gm,'').replace(/^export /gm,'');
 const context=vm.createContext({Request,Response,Headers,URL,URLSearchParams,TextEncoder,Uint8Array,crypto:webcrypto,atob,btoa,Date,console,AbortSignal,...deps});
 vm.runInContext(stripTypeScriptTypes(source)+'\nglobalThis.api={'+names.join(',')+'};',context);return context.api;
}
const text='صحيفة اصطناعية لفحص الحفظ اليدوي فقط\n\nوقائع اصطناعية محفوظة دون مواد قانونية أو بيانات عميل حقيقي.\n\nطلبات اصطناعية كما قدمها صاحب الاختبار.';
const owner={email:'owner@example.test',userId:'synthetic-owner'};
function fixture(){
 const sql=new DatabaseSync(':memory:');
 sql.exec(`CREATE TABLE management_memo_requests(id TEXT PRIMARY KEY,input_json TEXT NOT NULL,output_text TEXT NOT NULL DEFAULT '',status TEXT NOT NULL,error_code TEXT NOT NULL DEFAULT '',updated_at TEXT DEFAULT CURRENT_TIMESTAMP,email TEXT,origin TEXT);
 CREATE TABLE management_memo_revisions(id TEXT PRIMARY KEY,request_id TEXT,revision INTEGER,before_text TEXT,after_text TEXT,before_status TEXT,before_error_code TEXT,created_by TEXT,created_at TEXT DEFAULT CURRENT_TIMESTAMP,UNIQUE(request_id,revision));
 CREATE TABLE management_sessions(token_hash TEXT PRIMARY KEY,email TEXT,name TEXT,expires_at INTEGER,last_seen_at INTEGER);`);
 let beforeBatch;
 const db={prepare(query){const statement={query,values:[],bind(...values){this.values=values;return this;},async first(){return sql.prepare(query).get(...this.values)||null;},async all(){return {results:sql.prepare(query).all(...this.values)};},async run(){const result=sql.prepare(query).run(...this.values);return {meta:{changes:Number(result.changes)}};}};return statement;},async batch(statements){beforeBatch?.();beforeBatch=undefined;sql.exec('BEGIN');try{const result=[];for(const statement of statements)result.push(await statement.run());sql.exec('COMMIT');return result;}catch(error){sql.exec('ROLLBACK');throw error;}}};
 const env={MANAGEMENT_OWNER_EMAIL:owner.email,SABEQ_CHAT_OWNER_EMAIL:owner.email};
 const security=moduleApi('../lib/request-security.ts',['RequestError','cleanString','cleanMultiline','readJsonObject'],{getD1:()=>db});
 const staff=new Map();
 const auth=moduleApi('../lib/management-auth.ts',['requireManager','assertManagerAction','assertManagementOrigin','managementCorsResponse','managementJson','digest'],{...security,env,getD1:()=>db,enforceRateLimit:async()=>{},managementPasswordSession:async principal=>staff.get(principal)||null});
 const revision=moduleApi('../lib/management-memo-revisions.ts',['memoEditState','saveMemoRevision'],{...security,...auth,getD1:()=>db});
 const data=moduleApi('../lib/management-data.ts',['managerMemos'],{...security,...revision,getD1:()=>db});
 const route=moduleApi('../app/api/management/[...path]/route.ts',['GET','POST'],{...security,...auth,...revision,...data,getD1:()=>db,enforceRateLimit:async()=>{}});
 // The snapshot implementation lives in native-only source. Stub only that hash
 // function, not the edit/authorization/transaction logic being verified here.
 const snapshot=row=>auth.digest(JSON.stringify([row.id,row.input_json,row.output_text,row.status,row.error_code,row.updated_at]));
 const bridge=moduleApi('../lib/chat-memo-bridge.ts',['requireChatOwner','chatMemoTool','chatMemoTools'],{...security,...revision,env,getD1:()=>db,memoDraftingStyleInstructions:'synthetic test',memoSnapshotHash:snapshot});
 sql.prepare('INSERT INTO management_memo_requests(id,input_json,status,email,origin) VALUES(?,?,?,?,?)').run('synthetic-case',JSON.stringify({facts:'وقائع اختبار ثابتة',requests:'طلبات اختبار ثابتة',clientName:'طرف اصطناعي'}),'needs_information','contact@example.test','website');
 const row=()=>sql.prepare('SELECT * FROM management_memo_requests WHERE id=?').get('synthetic-case');
 const session=async(role='owner')=>{const token=({owner:'A',administrator:'B',memo_supervisor:'C',operator:'D'})[role].repeat(43),principal=role==='owner'?owner.email:'staff:'+role;staff.set(principal,{identity:role+'@example.test',username:'synthetic',role});const now=Math.floor(Date.now()/1000);sql.prepare('INSERT OR REPLACE INTO management_sessions VALUES(?,?,?,?,?)').run(await auth.digest(token),principal,'synthetic',now+3600,now);return token;};
 const request=(action,token,body,origin='https://q8-ux.github.io')=>new Request('https://sabeq.test/api/management/'+action,{method:body?'POST':'GET',headers:{Origin:origin,...(token?{Authorization:'Bearer '+token}:{}),...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{})});
 const edit=async token=>(await (await route.GET(request('memos?id=synthetic-case',token))).json()).memo.edit;
 return {sql,db,auth,revision,route,bridge,row,session,request,edit,snapshot,setBeforeBatch:fn=>beforeBatch=fn,close:()=>sql.close()};
}

for(const role of ['owner','administrator'])test(role+' can save the first text in the same paused request, preserving all inputs and contact',async()=>{
 const f=fixture();try{const token=await f.session(role),before=f.row(),edit=await f.edit(token);assert.equal(edit.editable,true);
 const res=await f.route.POST(f.request('memo-revision',token,{id:before.id,text,expectedHash:edit.hash,expectedRevision:edit.revision}));assert.equal(res.status,200);assert.equal((await res.json()).revision,1);
 const after=f.row();assert.equal(after.input_json,before.input_json);assert.equal(after.email,before.email);assert.equal(after.origin,before.origin);assert.equal(after.output_text,text);assert.equal(after.status,'needs_review');assert.equal(after.error_code,'manual_revision');assert.equal(f.sql.prepare('SELECT COUNT(*) n FROM management_memo_requests').get().n,1);
 const history=f.sql.prepare('SELECT * FROM management_memo_revisions').get();assert.equal(history.before_text,'');assert.equal(history.after_text,text);assert.equal(history.before_status,'needs_information');assert.ok(history.created_by);
 const reopen=await f.edit(token);assert.equal(reopen.revision,1);assert.equal(reopen.hash,await f.auth.digest(text));
 }finally{f.close();}
});
test('memo supervisor cannot create first text but keeps existing saved-text rights',async()=>{const f=fixture();try{
 const token=await f.session('memo_supervisor'),edit=await f.edit(token);assert.equal(edit.editable,false);
 assert.equal((await f.route.POST(f.request('memo-revision',token,{id:'synthetic-case',text,expectedHash:edit.hash,expectedRevision:0}))).status,409);
 f.sql.prepare('UPDATE management_memo_requests SET output_text=?').run(text);const saved=await f.edit(token);assert.equal(saved.editable,true);
 assert.equal((await f.route.POST(f.request('memo-revision',token,{id:'synthetic-case',text:text+'\nتعديل اصطناعي',expectedHash:saved.hash,expectedRevision:0}))).status,200);
 }finally{f.close();}});
test('anonymous, forbidden origin, operator and body-supplied privilege cannot write',async()=>{const f=fixture();try{
 const token=await f.session(),edit=await f.edit(token),body={id:'synthetic-case',text,expectedHash:edit.hash,expectedRevision:0};
 assert.equal((await f.route.POST(f.request('memo-revision',null,body))).status,401);
 assert.equal((await f.route.POST(f.request('memo-revision',token,body,'https://untrusted.example'))).status,403);
 assert.equal((await f.route.POST(f.request('memo-revision',await f.session('operator'),body))).status,403);
 for(const extra of [{role:'administrator'},{allowInitial:true},{status:'approved'},{input_json:'changed'}])assert.equal((await f.route.POST(f.request('memo-revision',token,{...body,...extra}))).status,400);
 assert.equal(f.sql.prepare('SELECT COUNT(*) n FROM management_memo_revisions').get().n,0);
 }finally{f.close();}});
for(const status of ['running','pending','cancelled','completed'])test('first text remains blocked for '+status,async()=>{const f=fixture();try{
 f.sql.prepare('UPDATE management_memo_requests SET status=?').run(status);const token=await f.session(),edit=await f.edit(token);assert.equal(edit.editable,false);
 assert.equal((await f.route.POST(f.request('memo-revision',token,{id:'synthetic-case',text,expectedHash:edit.hash,expectedRevision:0}))).status,409);
 }finally{f.close();}});
test('stale hash/revision, missing records, archive IDs and a case-input race cannot overwrite',async()=>{const f=fixture();try{
 const token=await f.session(),edit=await f.edit(token),body={id:'synthetic-case',text,expectedHash:edit.hash,expectedRevision:0};
 for(const change of [{expectedHash:'0'.repeat(64)},{expectedRevision:2},{id:'legacy:synthetic'}])assert.equal((await f.route.POST(f.request('memo-revision',token,{...body,...change}))).status,409);
 assert.equal((await f.route.POST(f.request('memo-revision',token,{...body,id:'missing'}))).status,404);
 f.setBeforeBatch(()=>f.sql.prepare('UPDATE management_memo_requests SET input_json=?').run('{"facts":"changed synthetic facts"}'));
 assert.equal((await f.route.POST(f.request('memo-revision',token,body))).status,409);assert.equal(f.row().output_text,'');assert.equal(f.sql.prepare('SELECT COUNT(*) n FROM management_memo_revisions').get().n,0);
 }finally{f.close();}});
test('owner tool replaces exact text in place using a fresh snapshot, never a new request',async()=>{const f=fixture();try{
 const before=f.row(),hash=await f.snapshot(before);const result=await f.bridge.chatMemoTool('sabeq_replace_memo_text',{requestId:before.id,text,expectedHash:hash},owner);
 assert.equal(result.requestId,before.id);assert.equal(result.status,'needs_review');assert.equal(result.humanReviewRequired,true);assert.equal(result.automaticModelReview,false);assert.equal(f.row().input_json,before.input_json);assert.equal(f.row().email,before.email);assert.equal(f.row().output_text,text);assert.equal(f.sql.prepare('SELECT COUNT(*) n FROM management_memo_requests').get().n,1);
 await assert.rejects(f.bridge.chatMemoTool('sabeq_replace_memo_text',{requestId:before.id,text:text+' تحرير قديم',expectedHash:hash},owner),e=>e.status===409);
 }finally{f.close();}});
test('owner text tool rejects another identity, stale snapshot and injected operation fields',async()=>{const f=fixture();try{
 const args={requestId:'synthetic-case',text,expectedHash:await f.snapshot(f.row())};
 for(const actor of [{email:'other@example.test',userId:'other'},{email:owner.email,userId:''}])await assert.rejects(f.bridge.chatMemoTool('sabeq_replace_memo_text',args,actor),e=>e.status===403);
 await assert.rejects(f.bridge.chatMemoTool('sabeq_replace_memo_text',{...args,expectedHash:'0'.repeat(64)},owner),e=>e.status===409);
 await assert.rejects(f.bridge.chatMemoTool('sabeq_replace_memo_text',{...args,command:'shell',status:'approved'},owner),e=>e.status===400);
 assert.equal(f.row().output_text,'');
 }finally{f.close();}});

for(const status of ['failed','needs_review'])test('administrator can recover the first text from '+status,async()=>{const f=fixture();try{
 f.sql.prepare('UPDATE management_memo_requests SET status=?').run(status);const token=await f.session('administrator'),edit=await f.edit(token);
 assert.equal((await f.route.POST(f.request('memo-revision',token,{id:'synthetic-case',text,expectedHash:edit.hash,expectedRevision:0}))).status,200);assert.equal(f.row().status,'needs_review');
 }finally{f.close();}});
test('owner tool preserves the previous saved text, supports no-op and refuses active generation',async()=>{const f=fixture();try{
 f.sql.prepare('UPDATE management_memo_requests SET output_text=?,status=?').run(text,'needs_review');
 const changed=text+'\nنهاية اصطناعية محفوظة';let args={requestId:'synthetic-case',text:changed,expectedHash:await f.snapshot(f.row())};
 await f.bridge.chatMemoTool('sabeq_replace_memo_text',args,owner);assert.equal(f.sql.prepare('SELECT before_text FROM management_memo_revisions').get().before_text,text);
 args={...args,expectedHash:await f.snapshot(f.row())};const noChange=await f.bridge.chatMemoTool('sabeq_replace_memo_text',args,owner);assert.equal(noChange.unchanged,true);assert.equal(f.sql.prepare('SELECT COUNT(*) n FROM management_memo_revisions').get().n,1);
 f.sql.prepare('UPDATE management_memo_requests SET status=?').run('running');await assert.rejects(f.bridge.chatMemoTool('sabeq_replace_memo_text',{...args,text,expectedHash:await f.snapshot(f.row())},owner),e=>e.status===409);
 }finally{f.close();}});
