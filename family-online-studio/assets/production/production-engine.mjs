// Production plans are separate from manuscripts. No provider or storage calls here.
export const phases=['تحضير','توزيع الحركة','إضاءة','بروفة','تصوير','مكتمل'];
const str=v=>typeof v==='string'?v:'';
const id=()=>globalThis.crypto.randomUUID();
export function sourceScene(doc,s){
 const names=new Map((doc.characters||[]).map(c=>[c.id,c.name]));
 const blocks=(s.blocks||[]).map((b,index)=>({id:str(b.id)||String(index),type:str(b.type),speaker:str(names.get(b.characterId)||b.label),text:str(b.text)})).filter(b=>b.text.trim());
 return {sceneId:s.id,title:str(s.title),location:str(s.location),time:str(s.time),unitId:s.unitId||'',blocks,cast:[...new Set(blocks.filter(b=>b.type==='dialogue').map(b=>b.speaker).filter(Boolean))]};
}
export function buildCoverage(scene){
 const first=scene.blocks.find(b=>b.type!=='dialogue')||scene.blocks[0];
 const shot=(b,size,angle,movement)=>({id:id(),blockId:b?.id||'',action:b?.text||scene.title,character:b?.speaker||'',size,angle,movement,lens:'',sound:'',light:'',duration:10,notes:'',image:''});
 const result=[shot(first,'عامة','مستوى العين','ثابتة')];
 for(const b of scene.blocks){
  if(b.type==='transition'||b.type==='heading')continue;
  result.push(shot(b,b.type==='dialogue'?'متوسطة قريبة':b.type==='sound'?'تفصيلية':'متوسطة','مستوى العين','ثابتة'));
 }
 return result;
}
export function blankShot(block){return {id:id(),blockId:block?.id||'',action:block?.text||'',character:block?.speaker||'',size:'متوسطة',angle:'مستوى العين',movement:'ثابتة',lens:'',sound:'',light:'',duration:10,notes:'',image:''}}
export function makePlan(account,work,revision,doc){
 if(!account||!work||!Number.isSafeInteger(revision)||!Array.isArray(doc.scenes))throw Error('تعذر إثبات مصدر العمل');
 return {version:1,account,work,revision,title:str(doc.title),scenes:doc.scenes.map(s=>{let source=sourceScene(doc,s);return {...source,shots:[],props:'',wardrobe:'',makeup:'',continuity:'',crew:'',day:'',call:'',phase:0,log:[],cameraMap:[],ai:''}})};
}
export function summarize(plan,day=''){
 const scenes=plan.scenes.filter(s=>!day||s.day===day);
 return {scenes:scenes.length,shots:scenes.reduce((n,s)=>n+s.shots.length,0),seconds:scenes.reduce((n,s)=>n+s.shots.reduce((m,x)=>m+Math.max(0,Number(x.duration)||0),0),0),cast:[...new Set(scenes.flatMap(s=>s.cast))],complete:scenes.filter(s=>s.phase===phases.length-1).length};
}
export function changePhase(scene,phase,now=new Date().toISOString()){
 if(!Number.isInteger(phase)||phase<0||phase>=phases.length)throw Error('مرحلة غير صالحة');
 if(scene.phase!==phase){scene.log.push({phase,at:now});scene.phase=phase;}
}
export function framePrompt(plan,scene,shot){return ['Original cinematic storyboard, 16:9, monochrome pencil sketch, no lettering',scene.location,scene.time,shot.action,shot.character,shot.size,shot.angle,shot.movement,shot.lens,shot.light,scene.continuity,shot.notes].filter(Boolean).join(' | ')}
export function restorePlan(raw,current){
 const v=typeof raw==='string'?JSON.parse(raw):raw;
 if(v?.version!==1||v.account!==current.account||v.work!==current.work||v.revision!==current.revision||!Array.isArray(v.scenes))throw Error('النسخة ليست لهذا الحساب والعمل والإصدار. لم يتم الاستبدال.');
 const seen=new Set();
 for(const s of v.scenes){if(seen.has(s.sceneId)||!current.scenes.some(x=>x.sceneId===s.sceneId)||!Array.isArray(s.shots))throw Error('مشهد غير صالح');seen.add(s.sceneId)}
 if(seen.size!==current.scenes.length)throw Error('النسخة غير مكتملة');
 // Preserve canonical manuscript metadata and original blocks; import only production fields.
 for(const s of current.scenes){
  const x=v.scenes.find(y=>y.sceneId===s.sceneId);
  for(const k of ['props','wardrobe','makeup','continuity','crew','day','call','ai'])s[k]=str(x[k]);
  s.phase=Number.isInteger(x.phase)&&x.phase>=0&&x.phase<phases.length?x.phase:0;
  s.log=Array.isArray(x.log)?x.log.filter(l=>Number.isInteger(l.phase)&&l.phase>=0&&l.phase<phases.length&&typeof l.at==='string').map(l=>({phase:l.phase,at:l.at})):[];
  s.cameraMap=Array.isArray(x.cameraMap)?x.cameraMap.filter(p=>['camera','actor'].includes(p.kind)&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.x>=0&&p.x<=100&&p.y>=0&&p.y<=100).map(p=>({kind:p.kind,x:p.x,y:p.y})):[];
  s.shots=x.shots.map(y=>({...blankShot(),...Object.fromEntries(['blockId','action','character','size','angle','movement','lens','sound','light','notes'].map(k=>[k,str(y[k])])),duration:Math.max(0,Math.min(86400,Number(y.duration)||0)),image:/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(y.image||'')?y.image:''}));
 }
 return current;
}
