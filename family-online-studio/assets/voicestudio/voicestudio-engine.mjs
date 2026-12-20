export const schema='writing-studio-voice-v1';
export function units(doc){
 const book=doc?.kind==='book', list=book?[...(doc.frontMatter||[]),...(doc.chapters||[])]:doc?.scenes;
 if(!Array.isArray(list))throw Error('هذا النوع من المخطوط غير مدعوم.');
 return list.map((s,i)=>({id:s.id,title:s.title||('قسم '+(i+1)),order:i+1,blocks:s.blocks||[]}));
}
export function segments(doc,scope,includeNarration=false){
 const book=doc.kind==='book',names=new Map((doc.characters||[]).map(c=>[c.id,c.name]));
 return units(doc).filter(s=>scope==='*'||s.id===scope).flatMap(s=>s.blocks.filter(b=>typeof b.text==='string'&&b.text.trim()&&(book?['paragraph','heading','list-item','quote'].includes(b.type):b.type==='dialogue'||(includeNarration&&b.type==='action'))).map(b=>{
 const character=b.type==='dialogue'?(b.characterId||('label:'+ (b.label||'غير محدد'))):'narrator';
 return {sectionId:s.id,sectionTitle:s.title,blockId:b.id,speakerId:character,speaker:b.type==='dialogue'?(names.get(b.characterId)||b.label||'غير محدد'):'الراوي',text:b.text};
 }));
}
export function createManifest({doc,work,revision,scope,includeNarration,voices,usage}){
 if(!work||!Number.isSafeInteger(revision)||revision<0)throw Error('اختر نسخة محفوظة من العمل.');
 if(!['personal','commercial'].includes(usage))throw Error('حدد غرض الاستخدام.');
 const lines=segments(doc,scope,includeNarration);
 if(!lines.length)throw Error('لا توجد فقرات صوتية في هذا النطاق.');
 const speakers=[...new Set(lines.map(l=>l.speakerId))];
 const mappings=Object.fromEntries(speakers.map(id=>[id,String(voices?.[id]||'').trim()]));
 if(Object.values(mappings).some(v=>!v||v.length>200))throw Error('حدد معرّف الصوت لكل شخصية أو الراوي، أو اكتب default للصوت الافتراضي.');
 return {schema,work,revision,title:doc.title,usage,scope,voices:mappings,segments:lines.map((l,i)=>({...l,order:i+1}))};
}
export function transcriptText(lines){return lines.map(l=>l.speaker+': '+l.text).join('\n\n')}
export function validateReceipt(receipt,manifest){
 if(receipt?.schema!=='writing-studio-voice-receipt-v1'||receipt.work!==manifest.work||receipt.revision!==manifest.revision)throw Error('التقرير لعمل أو إصدار مختلف.');
 const map=new Map(manifest.segments.map(l=>[l.order,l]));
 if(!Array.isArray(receipt.clips))throw Error('تقرير غير صالح.');
 const seen=new Set();
 for(const c of receipt.clips){const l=map.get(c.order);if(!l||l.blockId!==c.blockId||l.sectionId!==c.sectionId||!Array.isArray(c.files)||!c.files.length||seen.has(c.order))throw Error('التقرير لا يطابق النطاق.');seen.add(c.order)}
 return {complete:seen.size===map.size,count:seen.size,total:map.size};
}
