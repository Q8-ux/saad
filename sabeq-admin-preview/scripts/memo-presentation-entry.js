// Presentation only: never invent service, parties, grounds or relief.
function savedDocument(text) {
  const source=stripPleadingResearchAnnotations(String(text)).replace(/\r\n?/g,'\n');
  const titlePattern=/^(?:صحيفة|مذكرة|لائحة)(?:\s|$)/u;
  const headingPattern=/^(?:(?:أول[ًااً]*|ثاني[ًااً]*|ثالث[ًااً]*|رابع[ًااً]*|خامس[ًااً]*|سادس[ًااً]*)\s*[:：]|(?:الوجه|الدفع|السبب)\s|وأعلنته بالآتي$|بناء[ً]*\s*عليه$|(?:الوقائع|الأسانيد القانونية|الطلبات)$)/u;
  let title='مذكرة قانونية';
  const pages=source.split('\f').filter(part=>part.trim()).map((part,index)=>{
    const paragraphs=part.split(/\n[ \t]*\n/u).filter(p=>p.trim());
    let pageTitle;
    if(index===0 && paragraphs[0]?.length<=120 && !paragraphs[0].includes('\n') && titlePattern.test(paragraphs[0]))title=pageTitle=paragraphs.shift();
    return {...(pageTitle?{title:pageTitle}:{}),blocks:paragraphs.map(text=>({text,...(!text.includes('\n')&&text.length<=160&&headingPattern.test(text)?{style:'heading'}:/^«[\s\S]*»$/u.test(text)?{style:'quote'}:{})}))};
  });
  return {title,paper:'A4',border:false,pages};
}
function savedPaper(text) {
  const doc=savedDocument(text),e=escapeDocument;
  const block=b=>{const tag=b.style==='heading'?'h2':'p';return `<${tag} dir="rtl" lang="ar" class="${b.style||'body'}">${e(b.text).replace(/\n/g,'<br>')}</${tag}>`;};
  return `<div class="memo-paper" dir="rtl" lang="ar">${doc.pages.map((page,i)=>`<section class="page">${page.title?`<h1>${e(page.title)}</h1>`:''}${page.blocks.map(block).join('')}<footer>الصفحة ${i+1}</footer></section>`).join('')}</div>`;
}
globalThis.SabeqMemoDocuments={
  text:stripPleadingResearchAnnotations,
  model:savedDocument,
  preview:savedPaper,
  word:text=>exportPleadingDocx(savedDocument(text),{fullCourtCopy:true}),
  html:(text,stylesheet)=>`<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeDocument(savedDocument(text).title)}</title><link rel="stylesheet" href="${escapeDocument(stylesheet)}"></head><body>${savedPaper(text)}</body></html>`
};
