import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync,statSync} from 'node:fs';
const source=readFileSync(new URL('../memo-documents.js',import.meta.url),'utf8');
const context=vm.createContext({TextEncoder});vm.runInContext(source,context);
const docs=context.SabeqMemoDocuments;
const text='صحيفة دعوى ندب خبير\n\nإنه في يوم ........ بناء على طلب طرف اصطناعي\n\nأنا مندوب الإعلان ........\n\nوأعلنته بالآتي\n\nأولًا: الوقائع\n\nوقائع اصطناعية «اقتباس محفوظ» 42/2014.\fثانيًا: الأسانيد القانونية\n\nسند اصطناعي ليس مادة قانونية حقيقية.\n\nبناءً عليه\n\nطلب اصطناعي مستقل.';
test('saved full pleading keeps its actual title, paragraph order and explicit pages',()=>{
  const model=docs.model(text);assert.equal(model.title,'صحيفة دعوى ندب خبير');assert.equal(model.pages.length,2);
  assert.deepEqual(Array.from(model.pages[0].blocks,b=>b.text),text.split('\f')[0].split('\n\n').slice(1));
  assert.equal(model.pages[1].blocks.at(-1).text,'طلب اصطناعي مستقل.');
});
test('preview and print share the same complete escaped semantic paper',()=>{
  const preview=docs.preview(text),html=docs.html(text,'https://test.invalid/memo-print.css');
  assert.ok(html.includes(preview));assert.match(preview,/<h1[^>]*>صحيفة دعوى ندب خبير<\/h1>/);
  assert.match(preview,/<h2[^>]*>أولًا: الوقائع<\/h2>/);assert.match(preview,/أنا مندوب الإعلان/);
  assert.match(preview,/«اقتباس محفوظ» 42\/2014/);assert.doesNotMatch(docs.preview('<script>alert(1)</script>'),/<script>/);
  assert.match(docs.preview('<script>alert(1)</script>'),/&lt;script&gt;/);
});
test('DOCX remains editable and uses Amiri, A4 and nonzero margins on every page',()=>{
  const xml=Buffer.from(docs.word(text)).toString('utf8');
  assert.match(xml,/w:ascii="Amiri"/);assert.match(xml,/w:bidi/);assert.match(xml,/w:w="11906" w:h="16838"/);
  assert.doesNotMatch(xml,/<w:pgMar[^>]*w:(?:top|bottom|left|right)="0"/);
  assert.match(xml,/أنا مندوب الإعلان/);assert.match(xml,/طلب اصطناعي مستقل/);
});
test('presentation does not manufacture service, parties, facts or headings',()=>{
  const model=docs.model('نص اصطناعي بلا صيغة إعلان');
  const content=model.pages.flatMap(p=>p.blocks).map(b=>b.text).join('\n');
  assert.equal(content,'نص اصطناعي بلا صيغة إعلان');assert.doesNotMatch(content,/مندوب|محكمة|مدعى/);
  assert.match(docs.preview('الطلبات\n\n1- طلب اصطناعي أول.'),/<p[^>]*>1- طلب اصطناعي أول\.<\/p>/);
});

test('both presentation stylesheet mirrors resolve only bundled fonts and print imports',()=>{
  const roots=[new URL('../',import.meta.url),new URL('../../sabeq-legal/research-source/public/management/',import.meta.url)];
  for(const root of roots){
    for(const name of ['memo-print.css','memo-paper.css']){
      const css=readFileSync(new URL(name,root),'utf8');
      for(const [,asset] of css.matchAll(/url\(['"]?([^)'"]+)/g))assert.ok(statSync(new URL(asset,root)).size>0);
    }
    assert.ok(readFileSync(new URL('fonts/Amiri-OFL.txt',root),'utf8').includes('SIL OPEN FONT LICENSE'));
  }
  assert.equal(readFileSync(new URL('memo-paper.css',roots[0]),'utf8'),readFileSync(new URL('memo-paper.css',roots[1]),'utf8'));
});
