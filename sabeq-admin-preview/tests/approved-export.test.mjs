import { test } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';

const source=readFileSync(new URL('../memo-documents.js',import.meta.url),'utf8');
const context=vm.createContext({TextEncoder,Uint8Array,DataView});vm.runInContext(source,context);
const docs=context.SabeqMemoDocuments;
const claim='صحيفة الدعوى\n\nالموضوع والطلبات\n\nمدني\n\nإنه في يوم ................، الساعة: ................\n\nبناءً على طلب/ طرف الاختبار ألف — مدع\n\nوموطنه/ ................\n\nأنا ................ مندوب الإعلان بالمحكمة الكلية\n\nقد انتقلت وأعلنت صورة من هذه الصحيفة إلى:\n\nالمعلن إليه/ طرف الاختبار باء\n\nموطنه/ ................\n\nمخاطباً مع/ ................\n\nالموضوع والطلبات\n\nوحيث\n\nواقعة اختبار اصطناعية «النص» 11500 دينار.\n\nالأسانيد وأوجه الدفاع\n\nأولاً: سند الاختبار\n\nنص اصطناعي بلا استشهاد حقيقي.\n\nلذا\n\nيلتمس الطالب الحكم له:\n\nالطلب الوحيد: 11500 دينار.\n\nبناءً عليه\n\nأنا مندوب الإعلان سالف الذكر قد انتقلت وسلمت صورة من هذا الإعلان إلى المعلن إليه وكلفته بالحضور يوم ................ أمام المحكمة الكلية.\n\nمع حفظ كافة حقوق الطالب الأخرى.';
const defence='مذكرة دفاع\n\nمقدمة من: طرف الاختبار باء\n\nضد: طرف الاختبار ألف\n\nالوقائع\n\nواقعة اصطناعية «النص» 11500 دينار.\n\nالدفوع\n\nدفع مستقل.\n\nالطلبات\n\nرفض الطلب.';
test('approved A4 claim layout derives court from existing service formula and keeps relief, RTL, box, blank signature and page fields',()=>{
  const html=docs.html(claim,'https://example.invalid/memo-print.css');
  const word=Buffer.from(docs.word(claim));const xml=word.toString('utf8');
  for(const value of [html,xml]){
    for(const part of ['صحيفة الدعوى','أمام المحكمة الكلية','طرف الاختبار ألف','طرف الاختبار باء','وأعلنته بالآتي','11500 دينار','مندوب الإعلان','التوقيع'])assert.ok(value.includes(part),part);
    assert.doesNotMatch(value,/المساعد الذكي|ملاحظات المراجعة/);
  }
  assert.match(html,/class="recipient-box"/);assert.match(html,/dir="rtl"/);assert.match(xml,/Amiri/);assert.match(xml,/w:pgMar w:top="1020"/);assert.match(xml,/w:instr="PAGE"/);assert.match(xml,/w:tblBorders/);
});
test('defence retains its own form and no new service, signature, court or requests are invented',()=>{
  for(const value of [docs.html(defence,'https://example.invalid/memo-print.css'),Buffer.from(docs.word(defence)).toString('utf8')]){
    assert.match(value,/مذكرة دفاع/);assert.match(value,/رفض الطلب/);assert.doesNotMatch(value,/مندوب الإعلان|التوقيع|المحكمة الكلية|صحيفة الدعوى/);
  }
});
test('long text, markup and mixed numbers remain escaped, complete and editable',()=>{
  const text=defence+'\n\n'+('وقائع اصطناعية 42/2026 <script> '.repeat(400))+'نهاية النص المحفوظ';
  const html=docs.html(text,'https://example.invalid/memo-print.css'),word=Buffer.from(docs.word(text)).toString('utf8');
  for(const x of [html,word]){assert.match(x,/42\/2026/);assert.match(x,/&lt;script&gt;/);assert.match(x,/نهاية النص المحفوظ/);assert.doesNotMatch(x,/<script>/);}
});

test('approved print CSS and Amiri font resources are mirrored',()=>{
 const root=new URL('../',import.meta.url),mirror=new URL('../../sabeq-legal/research-source/public/management/',import.meta.url);
 for(const path of ['memo-print.css','fonts/Amiri-Regular.ttf','fonts/Amiri-Bold.ttf','fonts/Amiri-OFL.txt'])assert.deepEqual(readFileSync(new URL(path,root)),readFileSync(new URL(path,mirror)));
 assert.match(readFileSync(new URL('memo-print.css',root),'utf8'),/@page\{size:A4/);
});
