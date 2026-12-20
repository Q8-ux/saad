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
 if(v.scenes.length===current.scenes.length&&v.scenes.every(s=>typeof s.sourceHash==='string')){const result=applySidecar(upgradePlan(current),sidecar(v));for(const s of result.plan.scenes){const orig=v.scenes.find(x=>x.sceneId===s.sceneId);for(const shot of s.shots){const old=orig.shots.find(x=>x.id===shot.id);if(old&&/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(old.image||''))shot.image=old.image}}return result.plan;}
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


// Revision-bound sidecar: deterministic canonical fingerprint, no stored dialogue.
export function fingerprint(scene){
 const raw=JSON.stringify([scene.title,scene.location,scene.time,scene.blocks]);let a=2166136261,b=5381;
 for(let i=0;i<raw.length;i++){a=Math.imul(a^raw.charCodeAt(i),16777619);b=Math.imul(b,33)^raw.charCodeAt(i)}
 return (a>>>0).toString(16)+'-'+(b>>>0).toString(16)+'-'+raw.length;
}
export function upgradePlan(plan){
 plan.people??=[];plan.locations??=[];plan.gear??=[];plan.notice??='';plan.noticeId??='';plan.budget??=[];plan.rules??={startDate:'',startTime:'08:00',days:30,dailyMinutes:600,breakMinutes:45,restMinutes:660};
 for(const s of plan.scenes){s.sourceHash=fingerprint(s);s.vehicles??='';s.stunts??='';s.equipment??='';s.shootMinutes??=60;s.weather??=null;s.referenceIds??=[];for(const x of s.shots){x.imageId??='';x.done??=false;x.equipment??='';x.referenceIds??=[]}}
 return plan;
}
export function sidecar(plan){
 const {scenes,account,work,revision,title,...extra}=plan;
 return {...extra,scenes:scenes.map(({blocks,title,cast,unitId,time,location,...s})=>({...s,shots:s.shots.map(({image,...x})=>x)}))};
}
export function applySidecar(current,stored,{rebase=false}={}){
 upgradePlan(current);if(!stored||!Array.isArray(stored.scenes))throw Error('خطة غير صالحة');
 const ids=new Set();for(const s of stored.scenes){if(typeof s.sceneId!=='string'||ids.has(s.sceneId)||!Array.isArray(s.shots)||s.shots.some(x=>!x||typeof x.id!=='string'||typeof x.action!=='string'))throw Error('معرف أو لقطة غير صالحة في الخطة');ids.add(s.sceneId)}
 const conflicts=[];const preserved=[];
 for(const s of current.scenes){
  const old=stored.scenes.find(x=>x.sceneId===s.sceneId);
  if(!old||old.sourceHash!==s.sourceHash){if(old)conflicts.push(s.sceneId);continue}
  for(const k of ['shots','props','wardrobe','makeup','continuity','crew','day','call','phase','log','cameraMap','ai','vehicles','stunts','equipment','shootMinutes','weather','referenceIds'])if(old[k]!==undefined)s[k]=structuredClone(old[k]);
  for(const shot of s.shots){shot.image='';shot.referenceIds??=[]}
  preserved.push(s.sceneId);
 }
 for(const old of stored.scenes)if(!current.scenes.some(s=>s.sceneId===old.sceneId))conflicts.push(old.sceneId);
 if(conflicts.length&&!rebase)throw Error('تغيرت مشاهد من المصدر؛ يلزم اعتماد المقارنة قبل استعادة الخطة.');
 for(const k of ['people','locations','gear','budget','rules','notice','noticeId'])if(stored[k]!==undefined)current[k]=structuredClone(stored[k]);
 return {conflicts,preserved,plan:current};
}
export function autoSchedule(plan,rules=plan.rules){
 const date=String(rules.startDate||''),start=String(rules.startTime||'08:00'),days=Number(rules.days),daily=Number(rules.dailyMinutes),pause=Number(rules.breakMinutes),rest=Number(rules.restMinutes);
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||Number.isNaN(Date.parse(date+'T00:00:00Z'))||!/^([01]\d|2[0-3]):[0-5]\d$/.test(start)||!Number.isInteger(days)||days<1||days>365||!Number.isFinite(daily)||daily<30||daily>1440||!Number.isFinite(pause)||pause<0||pause>=daily||!Number.isFinite(rest)||rest<0||rest>1440)throw Error('راجع التاريخ والمدة اليومية ووقت الراحة');
 const startM=Number(start.slice(0,2))*60+Number(start.slice(3));
 if(startM+daily>1440||1440-daily<rest)throw Error('ساعات العمل المقترحة لا تراعي وقت الراحة اليومي');
 const available=(record,d)=>!(String(record?.unavailable||'').split(/[\s,،]+/).includes(d));
 const buckets=Array.from({length:days},(_,i)=>{let dt=new Date(date+'T00:00:00Z');dt.setUTCDate(dt.getUTCDate()+i);return {day:dt.toISOString().slice(0,10),used:0,worked:0,breakTaken:false,locations:new Set(),scenes:[]}});
 const assignments=[],unplaced=[];const ordered=[...plan.scenes].sort((a,b)=>String(a.location).localeCompare(String(b.location),'ar'));
 for(const s of ordered){
  const required=Math.ceil(Number(s.shootMinutes));if(!Number.isFinite(required)||required<1||required>daily-pause){unplaced.push({sceneId:s.sceneId,reason:'مدة المشهد غير صالحة أو تتجاوز الطاقة اليومية'});continue}
  const usedGear=plan.gear.filter(g=>g.name&&(String(s.equipment).includes(g.name)||s.shots.some(x=>String(x.equipment).includes(g.name))));
  const hasRoom=b=>{const noon=12*60,breakExtra=!b.breakTaken&&(startM+b.used>=noon||startM+b.used+required>noon)?pause:0;return b.used+breakExtra+required<=daily};
  const options=buckets.filter(b=>hasRoom(b)&&b.worked+required<=daily-pause&&available(plan.locations.find(l=>l.name===s.location),b.day)&&s.cast.every(name=>available(plan.people.find(p=>p.name===name),b.day))&&usedGear.every(g=>available(g,b.day)));
  options.sort((a,b)=>Number(b.locations.has(s.location))-Number(a.locations.has(s.location))||b.used-a.used||a.day.localeCompare(b.day));
  const b=options[0];if(!b){unplaced.push({sceneId:s.sceneId,reason:'لا يوجد يوم يطابق المدة والتوافر'});continue}
  const noon=12*60;let offset=b.used;
  const takingBreak=!b.breakTaken&&(startM+offset>=noon||startM+offset+required>noon);
  if(takingBreak)offset+=pause; // leave the meal break before an overlapping scene
  if(startM+offset+required>startM+daily){unplaced.push({sceneId:s.sceneId,reason:'تعارض وقت الراحة'});continue}
  const mins=startM+offset;const call=String(Math.floor(mins/60)).padStart(2,'0')+':'+String(mins%60).padStart(2,'0');
  // Include any elapsed break in capacity so no later scene overlaps.
  b.used=offset+required;b.worked+=required;if(takingBreak)b.breakTaken=true;b.locations.add(s.location);b.scenes.push(s.sceneId);
  assignments.push({sceneId:s.sceneId,day:b.day,call,shootMinutes:required});
 }
 return {assignments,unplaced};
}
export function productionReport(plan){
 const days=[...new Set(plan.scenes.map(s=>s.day).filter(Boolean))].sort();
 return {days,people:plan.people.map(p=>({name:p.name,role:p.role,days:days.filter(d=>plan.scenes.some(s=>s.day===d&&(s.cast.includes(p.name)||p.role==='طاقم')))})),
 gear:plan.gear.map(g=>({name:g.name,supplier:g.supplier,status:g.status,days:days.filter(d=>plan.scenes.some(s=>s.day===d&&(s.equipment.includes(g.name)||s.shots.some(x=>String(x.equipment).includes(g.name)))))})),
 totalBudget:plan.budget.reduce((v,b)=>v+Math.max(0,Number(b.quantity)||0)*Math.max(0,Number(b.unitCost)||0),0),doneShots:plan.scenes.reduce((v,s)=>v+s.shots.filter(x=>x.done).length,0),shootMinutes:plan.scenes.reduce((v,s)=>v+(Number(s.shootMinutes)||0),0)};
}
