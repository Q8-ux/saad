import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {mkdtempSync, mkdirSync, copyFileSync, readFileSync, writeFileSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join, dirname} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';

const repo=fileURLToPath(new URL('../../',import.meta.url));
const preview='sabeq-admin-preview';
const management='sabeq-legal/research-source/public/management';
const outputs=[preview,management].map(p=>p+'/memo-documents.js');
const fixtures=[
 'صحيفة الدعوى\n\nأنا ........ مندوب الإعلان بالمحكمة الكلية\n\nالمعلن إليه/ طرف اصطناعي\n\nموطنه/ ........\n\nمخاطباً مع/ ........\n\nالموضوع والطلبات\n\nالطلبات\n\nطلب الاختبار 11500 دينار',
 'مذكرة دفاع\n\nالوقائع\n\nSABEQSTART 42/2026 <script> & اختبار اصطناعي\n\nالدفوع\n\n'+('فقرة اختبار اصطناعية لا تتضمن أي بيانات حقيقية. '.repeat(25)+'\n\n').repeat(18)+'الطلبات\n\nSABEQEND 11500 دينار',
 'صحيفة الاستئناف\n\nالحكم المستأنف ومنطوقه\n\nحكم اصطناعي\n\nأسباب الاستئناف الموضوعية\n\nسبب مستقل\n\nالطلبات\n\nتعديل الحكم'
];
function api(source){
 const c=vm.createContext({TextEncoder,Uint8Array,DataView});
 vm.runInContext(source,c);
 return c.SabeqMemoDocuments;
}
function zipParts(bytes){
 const b=Buffer.from(bytes),parts=new Map();let p=0;
 while(p+30<=b.length&&b.readUInt32LE(p)===0x04034b50){
  assert.equal(b.readUInt16LE(p+8),0,'stored ZIP method');
  const size=b.readUInt32LE(p+18),n=b.readUInt16LE(p+26),extra=b.readUInt16LE(p+28);
  const start=p+30+n+extra;
  assert.ok(start+size<=b.length);
  const name=b.subarray(p+30,p+30+n).toString('utf8');
  assert.ok(!parts.has(name),name);
  parts.set(name,b.subarray(start,start+size).toString('utf8'));
  p=start+size;
 }
 assert.equal(b.readUInt32LE(p),0x02014b50,'central directory');
 return parts;
}
test('rebuild from sources preserves approved Word and print/PDF exports in both locations',async t=>{
 const temp=mkdtempSync(join(tmpdir(),'sabeq-export-'));
 t.after(()=>rmSync(temp,{recursive:true,force:true}));
 function copy(path){
  const dst=join(temp,path);mkdirSync(dirname(dst),{recursive:true});copyFileSync(join(repo,path),dst);
 }
 for(const path of [
  preview+'/scripts/build-memo-documents.mjs',preview+'/scripts/approved-memo-export.js',
  'sabeq-legal/research-source/lib/pleading-document.ts','sabeq-legal/research-source/lib/pleading-docx.ts',
 ])copy(path);
 for(const path of outputs){mkdirSync(dirname(join(temp,path)),{recursive:true});writeFileSync(join(temp,path),'stale generated file');}
 execFileSync(process.execPath,[join(temp,preview,'scripts/build-memo-documents.mjs')]);
 const rebuilt=outputs.map(path=>readFileSync(join(temp,path),'utf8'));
 const shipped=outputs.map(path=>readFileSync(join(repo,path),'utf8'));
 assert.equal(rebuilt[0],rebuilt[1],'fresh build mirrors must be byte-identical');
 assert.equal(shipped[0],shipped[1],'committed mirrors must be byte-identical');
 const approved=readFileSync(join(repo,preview,'scripts/approved-memo-export.js'),'utf8').trimEnd();
 for(const source of [...rebuilt,...shipped]){
  assert.ok(source.includes(approved),'approved entry must be included verbatim');
  assert.doesNotMatch(source,/function savedDocument\(/);
 }
 const baseline=api(shipped[0]);
 for(const [i,source] of rebuilt.entries()){
  const docs=api(source);
  for(const fixture of fixtures){
   assert.equal(docs.html(fixture,'memo-print.css'),baseline.html(fixture,'memo-print.css'));
   assert.deepEqual(Buffer.from(docs.word(fixture)),Buffer.from(baseline.word(fixture)));
  }
  const claim=zipParts(docs.word(fixtures[0])),defence=zipParts(docs.word(fixtures[1]));
  const main=claim.get('word/document.xml'),styles=claim.get('word/styles.xml'),footer=claim.get('word/footer1.xml');
  assert.match(main,/w:pgSz w:w="11906" w:h="16838"/);
  assert.match(main,/w:pgMar w:top="1020" w:right="935" w:bottom="1020" w:left="935"/);
  assert.match(main,/w:bidi/);assert.match(main,/w:tblBorders/);
  assert.match(main,/11500 دينار/);assert.match(styles,/w:ascii="Amiri"/);
  assert.match(footer,/w:instr="PAGE"/);assert.match(footer,/w:instr="NUMPAGES"/);
  assert.ok(claim.has('word/header1.xml'));assert.match(claim.get('word/_rels/document.xml.rels'),/Target="footer1.xml"/);
  assert.match(defence.get('word/document.xml'),/SABEQSTART 42\/2026 &lt;script&gt; &amp;/);
  assert.match(defence.get('word/document.xml'),/SABEQEND 11500 دينار/);
  assert.doesNotMatch(defence.get('word/document.xml'),/مندوب الإعلان|<script>/);
  const html=docs.html(fixtures[0],'memo-print.css');
  assert.match(html,/class="approved-paper"/);assert.match(html,/class="recipient-box"/);
  assert.match(html,/dir="rtl"/);assert.match(html,/href="memo-print.css"/);
  await t.test('actual Chromium PDF '+[preview,management][i],{skip:!process.env.SABEQ_PDF_BROWSER},()=>{
   const dir=[preview,management][i];
   for(const path of ['memo-print.css','fonts/Amiri-Regular.ttf','fonts/Amiri-Bold.ttf'])copy(dir+'/'+path);
   const out=join(temp,dir),htmlFile=join(out,'regression.html'),pdf=join(out,'regression.pdf');
   const print=docs.html(fixtures[1],'memo-print.css');
   assert.match(print,/&lt;script&gt; &amp;/);
   writeFileSync(htmlFile,print);
   execFileSync(process.env.SABEQ_PDF_BROWSER,[
    '--headless','--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--no-pdf-header-footer',
    '--allow-file-access-from-files','--virtual-time-budget=5000',
    '--user-data-dir='+join(temp,'chrome-'+i),'--print-to-pdf='+pdf,pathToFileURL(htmlFile).href
   ],{timeout:45000,stdio:'pipe'});
   assert.equal(readFileSync(pdf).subarray(0,5).toString(),'%PDF-');
   const info=execFileSync('pdfinfo',[pdf],{encoding:'utf8'});
   const pages=Number(/Pages:\s+(\d+)/.exec(info)?.[1]);
   assert.ok(pages>=2,'long memo must span pages');
   const dimensions=/Page size:\s+([\d.]+) x ([\d.]+) pts/.exec(info);
   assert.ok(dimensions&&Math.abs(Number(dimensions[1])-595.28)<2&&Math.abs(Number(dimensions[2])-841.89)<2,'A4 portrait');
   const fonts=execFileSync('pdffonts',[pdf],{encoding:'utf8'});
   assert.match(fonts,/Amiri[^\n]*\s+yes\s+yes\s+/i,'embedded Amiri');
   const content=execFileSync('pdftotext',['-layout',pdf,'-'],{encoding:'utf8'});
   assert.match(content,/SABEQSTART/);assert.match(content,/SABEQEND/);
  });
 }
 execFileSync(process.execPath,[join(temp,preview,'scripts/build-memo-documents.mjs')]);
 for(const [i,path] of outputs.entries())assert.equal(readFileSync(join(temp,path),'utf8'),rebuilt[i],'repeat build must be deterministic');
});
