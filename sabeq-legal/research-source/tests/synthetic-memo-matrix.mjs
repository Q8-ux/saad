import {test} from 'node:test';
import assert from 'node:assert/strict';
import {load} from './template-harness.mjs';

const api = load('../lib/case-reasoning.ts');
const disputes = [
  ['عمالي','تأخر صرف الأجر','كشف الرواتب'],
  ['تجاري','تعثر تسليم البضاعة','محضر التسليم'],
  ['مدني','اختلاف تقدير الضرر','تقرير المعاينة'],
  ['إيجارات','خلاف حول رد التأمين','إيصال التأمين'],
  ['رياضي','تأخر دفعة التوقيع','عقد اللاعب'],
  ['ملكية فكرية','استعمال تصميم رقمي','رخصة الاستعمال'],
  ['إداري','تباين تاريخ الإخطار','كتاب الإخطار'],
  ['تأمين','خلاف حول تكلفة الإصلاح','عرض الإصلاح'],
  ['مقاولات','تأخر إنجاز المشروع','جدول التنفيذ'],
  ['مصرفي','اعتراض على قيد الحساب','كشف الحساب'],
];
const scenarios = ['سليم','عكس الصفة','تغيير المبلغ','مصدر وهمي','مادة مختلقة',
  'تصحيح بعد رفض','غياب المصدر','إغفال مسألة','طلب متعارض','ادعاء بلا دليل'];
const digits = ['0123456789','٠١٢٣٤٥٦٧٨٩','۰۱۲۳۴۵۶۷۸۹'];
const evidence = [{documentId:1,text:'مرجع محاكاة فقط ولا يمثل نصا قانونيا'}];

for (const [s, scenario] of scenarios.entries()) {
  test('محاكاة 30 حالة — ' + scenario, async () => {
    let count = 0;
    for (const [d,[caseType, issue, document]] of disputes.entries()) {
      for (const [k,alphabet] of digits.entries()) {
        const id = s*30 + d*3 + k + 1;
        const amount = String(3100+id).replace(/\d/g,n=>alphabet[+n]);
        const facts = issue + ' بشأن مبلغ ' + amount + ' دينار';
        const partyRole = k===1 ? 'مدعٍ' : 'مدعى عليه';
        const requests = 'ندب خبير لفحص ' + document;
        const input = {caseType, partyRole, facts, requests,
          clientName:'طرف افتراضي '+id, otherParty:'Test Co. #'+id};
        const sources = s===6 ? [] : evidence;
        let calls = 0;
        const generate = async request => {
          const payload = JSON.parse(request.input);
          assert.ok(payload.approvedFacts.includes(facts), 'facts lost '+id);
          assert.equal(payload.partyRole, partyRole);
          if (++calls===2) assert.ok(payload.validationFailure);
          const reversed = k===1 ? 'مدعى عليه' : 'مدعٍ';
          const item = {issue, factQuote:facts, document:document+' غير مرفق',
            application:'مقارنة المطالبة مع '+document, counterargument:'المبلغ محل خلاف',
            response:'طلب فحص المستند', proposedRelief:requests, missing:'',
            sourceMarkers:sources.length ? ['م1'] : []};
          if (s===2 || (s===5 && calls===1)) item.factQuote = facts.replace(amount,'999999');
          if (s===3) item.sourceMarkers = ['م99'];
          if (s===4) item.application = 'تطبيق المادة 999';
          return JSON.stringify({clientRole:s===1 ? reversed : partyRole, opponentRole:reversed,
            characterization:caseType, issues:[item], missingFacts:[],
            researchGaps:s===6 ? ['مصدر غير متاح'] : [], precedentMatches:[]});
        };
        const result = api.buildCheckedCasePlan(input, sources, sources[0]?.text || '', generate);
        if (s>=1 && s<=4) {
          await assert.rejects(result, {name:'CasePlanValidationError',code:['','role','facts','sources','citations'][s]});
          assert.equal(calls,2);
        } else {
          const plan = await result;
          assert.equal(calls,s===5 ? 2 : 1);
          assert.equal(plan.issues[0].factQuote,facts);
          assert.equal(plan.issues[0].proposedRelief,requests);
          const audit = api.parseCaseAudit(JSON.stringify({
            checks:[{issueIndex:0,status:s===7?'omitted':'addressed',reason:issue}],
            factsPreserved:true,roleConsistent:true,reliefConsistent:s!==8,
            unsupportedAssertions:s===9?['ادعاء سداد كامل بلا مستند']:[]
          }),plan);
          if (s===6) assert.equal(audit.complete,false); else assert.equal(audit.ok,s===0 || s===5);
          const summary = api.caseQualitySummary(plan,audit,
            {facts,grounds:issue+' يستدعي فحص '+document,requests,factualNotes:[]},sources.length);
          assert.equal(summary.humanReviewRequired,true);
          if (s>=6) assert.equal(summary.status,'incomplete');
        }
        count++;
      }
    }
    assert.equal(count,30);
  });
}

