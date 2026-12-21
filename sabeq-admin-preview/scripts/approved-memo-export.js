// The owner's approved 2026-12-20 A4 export layout. These presentation
// blocks never read case metadata, regenerate, or reinterpret saved facts.
function approvedBlocks(text){
  const chunks=stripPleadingResearchAnnotations(String(text)).replace(/\r\n?/g,'\n').split(/\n\s*\n/u).map(s=>s.trim()).filter(Boolean);
  const title=/^(?:صحيفة\s+(?:الدعوى|دعوى|استئناف|الاستئناف)|مذكرة(?:\s+.{1,55})?)$/u.test(chunks[0]||'')&&!chunks[0]?.includes('\n')?chunks[0]:'';
  const claim=/^صحيفة\s/u.test(title);
  const service=claim&&chunks.some(s=>/^أنا\s+.{0,150}مندوب\s+الإعلان/u.test(s));
  const court=service?chunks.map(s=>/مندوب\s+الإعلان\s+ب(المحكمة الكلية|محكمة الاستئناف|المحكمة الجزئية)/u.exec(s)?.[1]).find(Boolean):'';
  const blocks=[];
  if(title)blocks.push({style:'title',text:title});
  if(court&&!chunks.some(s=>new RegExp('^أمام\\s+'+court+'$','u').test(s)))blocks.push({style:'court',text:'أمام '+court});
  if(service&&!chunks.some(s=>/^الدائرة\s*[:：]/u.test(s)))blocks.push({style:'body',text:'الدائرة: ........................................'});
  let sawRecipient=false, boxed=false;
  for(let i=title?1:0;i<chunks.length;i++){
    const s=chunks[i];
    if(service&&i===1&&s==='الموضوع والطلبات'&&/^(مدني|تجاري|عمالي|أحوال شخصية|إداري|دعوى ندب خبير)$/u.test(chunks[i+1]||'')){i++;continue;}
    if(service&&/^المعلن\s+إليه\s*[:/]/u.test(s)&&/^موطنه\s*[:/]/u.test(chunks[i+1]||'')&&/^مخاطباً?\s+مع\s*[:/]/u.test(chunks[i+2]||'')){
      blocks.push({style:'recipient',lines:[s,chunks[i+1],chunks[i+2]]});i+=2;sawRecipient=true;boxed=true;continue;
    }
    if(sawRecipient&&s==='الموضوع والطلبات'){blocks.push({style:'heading',text:'وأعلنته بالآتي'});sawRecipient=false;continue;}
    const heading=/^(?:الموضوع والطلبات|وأعلنته بالآتي|الوقائع|أسانيد الدعوى|الأسانيد وأوجه الدفاع|الدفوع(?: وأوجه الدفاع)?|الطلبات(?: الختامية)?|بقية الأطراف والصفات|بناءً? عليه|لذا|الحكم المستأنف ومنطوقه|من حيث الشكل|الأثر الناقل للاستئناف|أسباب الاستئناف الموضوعية|حافظة المستندات)$/u.test(s);
    const subheading=/^(?:أول[اً]+|ثاني[اً]+|ثالث[اً]+|رابع[اً]+|خامس[اً]+)\s*[:：]/u.test(s)&&s.length<150&&!s.includes('\n');
    blocks.push({style:heading?'heading':subheading?'subheading':/^جميع البيانات المذكورة/u.test(s)?'note':'body',text:s});
  }
  if(service&&boxed&&!chunks.some(s=>/مندوب الإعلان\s*[:/].*التوقيع/su.test(s)))blocks.push({style:'signature',text:'مندوب الإعلان / ..............................     التوقيع / ..............................'});
  return {title:title||'مذكرة قانونية',blocks};
}
function approvedHtml(text,stylesheet){
  const doc=approvedBlocks(text);
  const content=doc.blocks.map(b=>b.style==='recipient'?'<div class="recipient-box">'+b.lines.map((s,i)=>'<p'+(i===0?' class="recipient-name"':'')+'>'+e(s)+'</p>').join('')+'</div>':`<${b.style==='title'?'h1':b.style==='heading'||b.style==='subheading'?'h2':'p'} class="${b.style}">${e(b.text).replace(/\n/g,'<br>')}</${b.style==='title'?'h1':b.style==='heading'||b.style==='subheading'?'h2':'p'}>`).join('');
  return `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${e(doc.title)}</title><link rel="stylesheet" href="${e(stylesheet)}"></head><body dir="rtl" lang="ar"><main class="approved-paper">${content}</main></body></html>`;
}
function approvedWord(text){
  const doc=approvedBlocks(text),ns='http://schemas.openxmlformats.org/wordprocessingml/2006/main',rels='http://schemas.openxmlformats.org/officeDocument/2006/relationships',packageRels='http://schemas.openxmlformats.org/package/2006/relationships';
  const font='<w:rFonts w:ascii="Amiri" w:hAnsi="Amiri" w:cs="Amiri" w:eastAsia="Amiri"/><w:rtl/><w:lang w:val="ar-KW" w:bidi="ar-KW"/>';
  const fmt={title:[46,1,'143C46',0,160],court:[32,1,'152D35',0,20],heading:[36,1,'143C46',180,80],subheading:[31,1,'143C46',180,80],note:[26,0,'152D35',0,140],signature:[30,0,'152D35',240,0],body:[30,0,'152D35',0,120],recipient:[30,0,'152D35',20,40],recipientName:[30,1,'152D35',20,40]};
  function run(t,size,bold,color){
    return `<w:r><w:rPr>${font}<w:color w:val="${color}"/><w:sz w:val="${size}"/><w:szCs w:val="${size}"/>${bold?'<w:b/><w:bCs/>':''}</w:rPr>${t.split('\n').map((s,i)=>(i?'<w:br/>':'')+'<w:t xml:space="preserve">'+e(s)+'</w:t>').join('')}</w:r>`;
  }
  function para(t,style='body'){
    const [size,bold,color,before,after]=fmt[style]||fmt.body;
    return `<w:p><w:pPr><w:bidi/><w:jc w:val="start"/><w:spacing w:before="${before}" w:after="${after}" w:line="307" w:lineRule="auto"/>${['title','court','heading','subheading'].includes(style)?'<w:keepNext/>':''}<w:widowControl/></w:pPr>${run(t,size,bold,color)}</w:p>`;
  }
  const body=doc.blocks.map(b=>b.style==='recipient'?'<w:tbl><w:tblPr><w:bidiVisual/><w:tblW w:w="10035" w:type="dxa"/><w:tblLayout w:type="fixed"/><w:tblBorders>'+['top','left','bottom','right'].map(edge=>`<w:${edge} w:val="single" w:sz="4" w:color="BBC9CB"/>`).join('')+'</w:tblBorders></w:tblPr><w:tblGrid><w:gridCol w:w="10035"/></w:tblGrid><w:tr><w:trPr><w:cantSplit/></w:trPr><w:tc><w:tcPr><w:tcW w:w="10035" w:type="dxa"/></w:tcPr>'+b.lines.map((s,i)=>para(s,i===0?'recipientName':'recipient')).join('')+'</w:tc></w:tr></w:tbl>':para(b.text,b.style)).join('');
  const section='<w:sectPr><w:headerReference w:type="default" r:id="header"/><w:footerReference w:type="default" r:id="footer"/><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1020" w:right="935" w:bottom="1020" w:left="935" w:header="652" w:footer="482" w:gutter="0"/><w:bidi/></w:sectPr>';
  const header=`<w:hdr xmlns:w="${ns}"><w:p><w:pPr><w:pBdr><w:bottom w:val="single" w:sz="8" w:space="4" w:color="143C46"/></w:pBdr><w:spacing w:after="0"/></w:pPr>${run(' ',6,0,'143C46')}</w:p></w:hdr>`;
  const footer=`<w:ftr xmlns:w="${ns}"><w:p><w:pPr><w:bidi/><w:jc w:val="center"/><w:pBdr><w:top w:val="single" w:sz="4" w:space="4" w:color="BBC9CB"/></w:pBdr><w:spacing w:after="0"/></w:pPr>${run(doc.title+'  |  الصفحة ',20,0,'152D35')}<w:fldSimple w:instr="PAGE">${run('1',20,0,'152D35')}</w:fldSimple>${run(' من ',20,0,'152D35')}<w:fldSimple w:instr="NUMPAGES">${run('1',20,0,'152D35')}</w:fldSimple></w:p></w:ftr>`;
  const styles=`<w:styles xmlns:w="${ns}"><w:docDefaults><w:rPrDefault><w:rPr>${font}<w:sz w:val="30"/><w:szCs w:val="30"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:bidi/><w:jc w:val="start"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:pPr><w:bidi/><w:jc w:val="start"/></w:pPr><w:rPr>${font}</w:rPr></w:style></w:styles>`;
  const types='<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>'+[['document','document.main'],['styles','styles'],['header1','header'],['footer1','footer']].map(([name,type])=>`<Override PartName="/word/${name}.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.${type}+xml"/>`).join('')+'</Types>';
  const files=[['[Content_Types].xml',types],['_rels/.rels',`<Relationships xmlns="${packageRels}"><Relationship Id="doc" Type="${rels}/officeDocument" Target="word/document.xml"/></Relationships>`],['word/document.xml',`<w:document xmlns:w="${ns}" xmlns:r="${rels}"><w:body>${body}${section}</w:body></w:document>`],['word/styles.xml',styles],['word/header1.xml',header],['word/footer1.xml',footer],['word/_rels/document.xml.rels',`<Relationships xmlns="${packageRels}"><Relationship Id="styles" Type="${rels}/styles" Target="styles.xml"/><Relationship Id="header" Type="${rels}/header" Target="header1.xml"/><Relationship Id="footer" Type="${rels}/footer" Target="footer1.xml"/></Relationships>`]];
  return zip(files.map(([name,value])=>[name,utf8.encode(xml(value))]));
}
globalThis.SabeqMemoDocuments={
  text:stripPleadingResearchAnnotations,
  word:approvedWord,
  html:approvedHtml
};
