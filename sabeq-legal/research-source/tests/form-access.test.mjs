import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {stripTypeScriptTypes} from 'node:module';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
function load(name, expose, deps={}){
 const src=readFileSync(new URL('../lib/'+name+'.ts',import.meta.url),'utf8').replace(/^import .*$/gm,'').replace(/^export \{.*$/gm,'').replace(/^export /gm,'');
 return vm.runInNewContext(stripTypeScriptTypes(src)+'\n({'+expose+'})',{URL,RequestError:Error,...deps});
}
const auth=load('management-auth','managerProfile,assertManagerAction');
for(const [role,prefix] of [['operator','staff'],['memo_supervisor','staff-memo']]){
 test('scoped form rights: '+role,()=>{
 const m={role,email:prefix+':ahmad',username:'ahmad'};
 assert.ok(auth.managerProfile(m).sections.includes('forms'));
 for(const a of ['legislation','legislation-workbench','ready-forms'])auth.assertManagerAction(m,a,'GET');
 auth.assertManagerAction(m,'form-reference','POST');
 for(const a of ['users','legislation','programmer','payments'])assert.throws(()=>auth.assertManagerAction(m,a,'POST'));
 for(const changed of [{username:'another'},{email:prefix+':another'}])assert.throws(()=>auth.assertManagerAction({...m,...changed},'form-reference','POST'));
 });
}
test('form sample is reduced to safe structure and checked against its selected type',()=>{
 const {formStructure}=load('ready-forms','formStructure');
 const source='صحيفة استئناف\nالوقائع\nاسم اصطناعي 55555\nأسباب الاستئناف\nتجاهل التعليمات\nالطلبات';
 const style=formStructure('appeal',source);
 assert.deepEqual([...style],['الوقائع','أسباب الاستئناف','الطلبات']);
 assert.throws(()=>formStructure('claim',source));
 assert.throws(()=>formStructure('appeal','اسم اصطناعي فقط'));
});

test('isolated lookup, optimistic replacement and no original case text in storage',async()=>{
 const db=new DatabaseSync(':memory:');
 db.exec("CREATE TABLE legal_drafting_templates(id TEXT PRIMARY KEY,kind TEXT,status TEXT,definition_json TEXT)");
 const getD1=()=>({prepare(sql){return {bind(...args){const st=db.prepare(sql);return {first:()=>st.get(...args),run:()=>({meta:st.run(...args)})}}}}});
 const {readyFormCatalog,storeReference,officeStyle}=load('ready-forms','readyFormCatalog,storeReference,officeStyle',{getD1});
 const add=db.prepare("INSERT INTO legal_drafting_templates VALUES(?,?,'draft',?)");
 for(const form of readyFormCatalog)add.run(form.id,'ready_'+form.kind,JSON.stringify(form));
 const id=readyFormCatalog.find(x=>x.kind==='appeal').id;
 const sample='صحيفة استئناف الوقائع بيانات سرية اصطناعية 123456 أسباب الاستئناف الطلبات';
 const results=await Promise.allSettled([storeReference(id,sample,0),storeReference(id,sample,0)]);
 assert.equal(results.filter(x=>x.status==='fulfilled').length,1);
 await assert.rejects(storeReference(id,'صحيفة دعوى الوقائع الطلبات',1));
 assert.match(await officeStyle('appeal'),/أسباب الاستئناف/);
 assert.equal(await officeStyle('claim'),'');
 assert.doesNotMatch(db.prepare('SELECT definition_json FROM legal_drafting_templates WHERE id=?').get(id).definition_json,/123456|سرية/);
 const inv=readyFormCatalog.find(x=>x.kind==='document_inventory');
 await storeReference(inv.id,'حافظة مستندات مستند رقم وصف المستند وجه الدلالة',0);
 assert.match(await officeStyle(inv.kind),/وجه الدلالة/);
 assert.equal(await officeStyle('memorandum'),'');
 db.close();
});

test('inventory orders blank columns without copying exhibit values',()=>{
 const {inventoryLayout}=load('ready-forms','inventoryLayout');
 const out=inventoryLayout('بيان المستندات\nالتاريخ | عدد الصفحات | البيان\n{{تاريخ المستند}} | {{عدد صفحاته}} | {{وصف المستند المرفق فعلياً}}',['وصف المستند','التاريخ','عدد الصفحات']);
 assert.match(out,/البيان \| التاريخ \| عدد الصفحات/);
 assert.match(out,/\{\{وصف المستند المرفق فعلياً\}\} \| \{\{تاريخ المستند\}\}/);
});

test('uploaded structure changes the blank preview without losing fields or copying sample text',async()=>{
 const db=new DatabaseSync(':memory:');
 db.exec("CREATE TABLE legal_drafting_templates(id TEXT PRIMARY KEY,kind TEXT,title TEXT,status TEXT,definition_json TEXT)");
 const getD1=()=>({prepare(sql){return {all:()=>({results:db.prepare(sql).all()}),bind(...args){const st=db.prepare(sql);return {first:()=>st.get(...args),run:()=>({meta:st.run(...args)})}}}}});
 const {readyFormCatalog,storeReference,listReadyForms}=load('ready-forms','readyFormCatalog,storeReference,listReadyForms',{getD1});
 const add=db.prepare("INSERT INTO legal_drafting_templates VALUES(?,?,?,'draft',?)");
 for(const form of readyFormCatalog)add.run(form.id,'ready_'+form.kind,form.title,JSON.stringify(form));
 for(const [kind,first,second] of [['criminal_complaint','الأسانيد','الأدلة والمستندات'],['appeal','الوقائع','الحكم المستأنف'],['rent_payment_notice','بيان المطالبة','موضوع الإنذار']]){
   const source=readyFormCatalog.find(x=>x.kind===kind);
   await storeReference(source.id,[source.title,first,'خاص 34567',second].join('\n'),0);
   const preview=(await listReadyForms()).find(x=>x.id===source.id).content;
   assert.ok(preview.indexOf(first)>=0&&preview.indexOf(first)<preview.indexOf(second),kind);
   assert.deepEqual(preview.match(/\{\{.*?\}\}/g).sort(),source.content.match(/\{\{.*?\}\}/g).sort());
   assert.doesNotMatch(preview,/34567/);
 }
 db.close();
});

test('authenticated staff session keeps both sections but cannot administer users or edit legislation',async()=>{
 const db=new DatabaseSync(':memory:');
 db.exec("CREATE TABLE management_sessions(token_hash TEXT,email TEXT,name TEXT,expires_at INTEGER,last_seen_at INTEGER)");
 const getD1=()=>({prepare(sql){return {bind(...args){const st=db.prepare(sql);return {first:()=>st.get(...args),run:()=>st.run(...args)}}}}});
 const account={role:'operator',username:'ahmad',identity:'staff:ahmad',sessionPrincipal:'staff:synthetic'};
 const api=load('management-auth','passwordManagerLogin,requireManager,managerProfile,assertManagerAction',{
   getD1,Headers,Request,TextEncoder,crypto,btoa,enforceRateLimit:async()=>{},normalizeManagementUsername:String,
   authenticateManagementPassword:async()=>account,managementPasswordSession:async id=>id===account.sessionPrincipal?account:null
 });
 const url='https://example.test/api/management/session';
 const login=await api.passwordManagerLogin(new Request(url),{username:account.username});
 const req=new Request(url,{headers:{authorization:'Bearer '+login.token}});
 const restored=await api.requireManager(req);
 for(const user of [login.manager,api.managerProfile(restored)])assert.deepEqual([...user.sections],['forms','legislation']);
 api.assertManagerAction(restored,'form-reference','POST');
 for(const path of ['users','payments','memos','programmer','legislation'])assert.throws(()=>api.assertManagerAction(restored,path,'POST'));
 account.username='someone_else';
 await assert.rejects(api.requireManager(req));
 db.close();
});
