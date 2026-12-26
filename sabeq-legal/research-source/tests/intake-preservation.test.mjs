import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {stripTypeScriptTypes} from 'node:module';
import vm from 'node:vm';
function module(file,names,deps){
 let source;
 if(file==='memo-office-intake'){
  const old=readFileSync(new URL('../../deployment/office-completion-20261213/native-source.patch',import.meta.url),'utf8');
  source=old.slice(old.indexOf('diff --git a/lib/memo-office-intake.ts')).split('\ndiff --git')[0].split('\n').filter(x=>x.startsWith('+')&&!x.startsWith('+++')).map(x=>x.slice(1)).join('\n');
  const diff=readFileSync(new URL('../../deployment/intake-preservation-20261215/native-source.patch',import.meta.url),'utf8');
  const lines=source.split('\n'),out=[];let cursor=0;
  for(const hunk of diff.split(/(?=^@@ )/m).slice(1)){
    const at=Number(hunk.match(/^@@ -(\d+)/)[1])-1;
    out.push(...lines.slice(cursor,at));cursor=at;
    for(const line of hunk.split('\n').slice(1)){
      if(!line)continue;
      if(line[0]===' '||line[0]==='-'){
        assert.equal(lines[cursor],line.slice(1),'native patch context');
        cursor++;
      }
      if(line[0]===' '||line[0]==='+')out.push(line.slice(1));
    }
  }
  source=[...out,...lines.slice(cursor)].join('\n');
 }else source=readFileSync(new URL('../lib/'+file+'.ts',import.meta.url),'utf8');
 const code=source.replace(/^import .*$/gm,'').replace(/^export /gm,'');
 return vm.runInNewContext(stripTypeScriptTypes(code)+'\n({'+names+'})',deps);
}
const prep=module('memo-preparation','preparationContext,prepareMemoDraft',{
 inferProceduralPosition:()=>({conflict:false,needsActor:true}),
 resolveLegalDraftingRoute:()=>({status:'ready'}),legalRouteSummary:x=>x
});
test('do not drop the end of the attachment before extraction',()=>{
 const documentContext='س'.repeat(31000)+' المبلغ 42';
 assert.ok(prep.preparationContext({documentContext}).endsWith('42'));
});
test('retain verbatim available material when the model cannot extract facts',()=>{
 const original='وصف اصطناعي مفصل: طلب ندب خبير لتحديد الإصابة دون طلب تعويض حالي.';
 const result=prep.prepareMemoDraft({caseStory:original,documentKind:'claim'});
 assert.equal(result.input.facts,original);
 assert.equal(result.input.documentKind,'claim');
});
test('normalize Arabic digits for proof without replacing explicit identities',()=>{
 const raw={facts:'رقم القضية ١٢٣/٢٠٢٦ المدعي طرف ألف',clientName:'طرف ألف'};
 const result=prep.prepareMemoDraft(raw,{caseNumber:'123/2026',clientName:'طرف باء'});
 assert.equal(result.input.caseNumber,'123/2026');
 assert.equal(result.input.clientName,'طرف ألف');
});
const office=module('memo-office-intake','prepareOfficeIntake',{
 ...prep,dictationFields:x=>x,literalMemoAnalysis:()=>({facts:'استنتاج مختصر'}),
 pleadingFields:{},reviewMemoCaseContext:()=>({conflictingFields:[]})
});
test('office intake retains original facts, attachment and explicit wishes, no invented court',()=>{
 const raw={caseStory:'وقائع اصطناعية كافية',facts:'النص الأصلي كامل',documentContext:'بيانات مرفق متاحة',clientName:'طرف ألف',otherParty:'طرف باء',partyRole:'مدع',caseType:'دعوى ندب خبير',documentKind:'claim',requests:'ندب خبير فقط'};
 const result=office.prepareOfficeIntake(raw);
 assert.equal(result.input.facts,raw.facts);
 assert.equal(result.input.documentContext,raw.documentContext);
 assert.equal(result.input.documentKind,'claim');
 assert.ok(!result.officeReviewNeeds.some(x=>x.key==='caseNumber'||x.key==='office.analysis'));
 assert.equal(result.input.court,'');
});
test('existing proceedings retain reminder for missing case reference',()=>{
 const result=office.prepareOfficeIntake({documentKind:'memorandum',caseStage:'قضية قائمة',facts:'وقائع قضية اصطناعية'});
 assert.ok(result.officeReviewNeeds.some(x=>x.key==='caseNumber'));
});
