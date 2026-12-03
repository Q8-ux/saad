// Draft preparation rules only. These rules never issue an operational permit.
export const VERSION = '1.0.0';
export const DEPARTMENTS = ['operations','mechanical','electrical','instrumentation','chemistry','services','safety'];
export const TYPES = ['hot','cold','electrical','confined','height','excavation','lifting','chemical'];
export const STATES = ['draft','review','ready'];
export const now = () => new Date().toISOString();
export const id = () => globalThis.crypto.randomUUID();
export const checklistKeys = type => [...new Set(['scope','area','jsa','ppe','briefing',...({hot:['fire','gas','watch'],electrical:['loto','zero'],confined:['gas','rescue','ventilation','loto'],height:['fall','rescue'],excavation:['underground','barrier'],lifting:['lift','barrier'],chemical:['sds','containment'],cold:[]}[type] || [])])];
export const clean = (value, max=1500) => String(value ?? '').replace(/\u0000/g,'').trim().slice(0,max);
export function score(row, residual=false) {const a=Number(row[residual?'resLikelihood':'likelihood']),b=Number(row[residual?'resSeverity':'severity']);return Number.isInteger(a)&&a>=1&&a<=5&&Number.isInteger(b)&&b>=1&&b<=5?a*b:0;}
export const riskLevel = n => n >= 15 ? 'high' : n >= 6 ? 'medium' : 'low';
export function newPermit(number) {
  return {id:id(),number,createdAt:now(),updatedAt:now(),status:'draft',title:'',type:'cold',department:'mechanical',company:'',location:'',equipment:'',requester:'',engineer:'',start:'',end:'',scope:'',isolation:'',checks:{},risks:[],attachments:[],notes:[],history:[]};
}
export function validateBasic(p) {
  const issues=[];
  for(const k of ['title','company','location','equipment','requester','scope','start','end'])if(!clean(p[k]))issues.push(k);
  if(!TYPES.includes(p.type))issues.push('type');if(!DEPARTMENTS.includes(p.department))issues.push('department');
  const s=Date.parse(p.start),e=Date.parse(p.end);
  if(p.start&&!Number.isFinite(s))issues.push('start');if(p.end&&!Number.isFinite(e))issues.push('end');
  if(Number.isFinite(s)&&Number.isFinite(e)&&e<=s)issues.push('dateOrder');
  return [...new Set(issues)];
}
export function readiness(p, at=Date.now()) {
  const issues=validateBasic(p);
  if(Date.parse(p.end)<=at)issues.push('expired');
  if(!p.risks.length)issues.push('risks');
  for(const r of p.risks)if(!clean(r.hazard)||!clean(r.control)||!score(r)||!score(r,true))issues.push('riskFields');
  for(const k of checklistKeys(p.type))if(p.checks[k]!==true)issues.push('check:'+k);
  if(['electrical','confined'].includes(p.type)&&!clean(p.isolation))issues.push('isolation');
  return [...new Set(issues)];
}
export function transition(p, to, at=Date.now()) {
  if(!STATES.includes(to))throw new Error('invalidState');
  if(to==='review'&&validateBasic(p).length)throw new Error('incomplete');
  if(to==='ready'&&(p.status!=='review'||readiness(p,at).length))throw new Error('incomplete');
  if(to==='review'&&p.status!=='draft')throw new Error('invalidState');
  if(to===p.status)throw new Error('invalidState');
  return {...p,status:to,updatedAt:now(),history:[...p.history,{id:id(),at:now(),action:'status',value:to}]};
}
export function relatedDepartments(p) {
  return [...new Set([p.department,'operations','safety',...(['electrical','confined'].includes(p.type)?['electrical']:[]),...(['hot','confined','chemical'].includes(p.type)?['chemistry']:[]),...(['height','excavation','lifting'].includes(p.type)?['services']:[])])];
}
export function conflicts(permits) {
  const result=[];
  for(let i=0;i<permits.length;i++)for(let j=i+1;j<permits.length;j++){
    const a=permits[i],b=permits[j];
    if(clean(a.location).toLocaleLowerCase()&&clean(a.location).toLocaleLowerCase()===clean(b.location).toLocaleLowerCase()&&Date.parse(a.start)<Date.parse(b.end)&&Date.parse(b.start)<Date.parse(a.end))result.push([a,b]);
  }return result;
}
export function filterPermits(permits,f={}) {
  let list=permits.filter(p=>(!f.q||[p.title,p.number,p.equipment,p.requester,p.scope].join(' ').toLocaleLowerCase().includes(f.q.toLocaleLowerCase()))&&['department','type','status','company','location','engineer'].every(k=>!f[k]||p[k]===f[k])&&(!f.from||p.start.slice(0,10)>=f.from)&&(!f.to||p.start.slice(0,10)<=f.to));
  return list.sort((a,b)=>f.sort==='old'?a.createdAt.localeCompare(b.createdAt):f.sort==='location'?a.location.localeCompare(b.location):b.createdAt.localeCompare(a.createdAt));
}
export function sanitizeImported(input) {
  if(!input||input.format!=='work-permits-backup'||input.schema!==1||!Array.isArray(input.permits)||input.permits.length>500)throw new Error('invalidBackup');
  return input.permits.map(raw=>{
    if(!raw||typeof raw!=='object')throw new Error('invalidBackup');
    const p=newPermit('');
    for(const k of ['title','company','location','equipment','requester','engineer','start','end','scope','isolation'])p[k]=clean(raw[k]);
    if(!TYPES.includes(raw.type)||!DEPARTMENTS.includes(raw.department))throw new Error('invalidBackup');
    p.type=raw.type;p.department=raw.department;p.originalRef=clean(raw.number,80);
    for(const k of checklistKeys(p.type))p.checks[k]=raw.checks?.[k]===true;
    p.risks=(Array.isArray(raw.risks)?raw.risks:[]).slice(0,40).map(r=>({id:id(),hazard:clean(r.hazard),control:clean(r.control),likelihood:Number(r.likelihood)||1,severity:Number(r.severity)||1,resLikelihood:Number(r.resLikelihood)||1,resSeverity:Number(r.resSeverity)||1}));
    p.notes=(Array.isArray(raw.notes)?raw.notes:[]).slice(0,100).map(n=>({id:id(),author:clean(n.author,100),text:clean(n.text),at:now(),imported:true}));
    p.attachments=(Array.isArray(raw.attachments)?raw.attachments:[]).slice(0,10).map(a=>{
      const type=clean(a.type,80),data=String(a.data||'');
      if(!['application/pdf','image/png','image/jpeg','image/webp','text/plain'].includes(type)||data.length>2800000||!data.startsWith(`data:${type};base64,`)||!/^[A-Za-z0-9+/]*={0,2}$/.test(data.split(',')[1]))throw new Error('invalidAttachment');
      return {id:id(),name:clean(a.name,200),type,size:Math.ceil(data.split(',')[1].length*3/4),data};
    });
    p.history=[{id:id(),at:now(),action:'import',value:p.originalRef}];return p;
  });
}
export function csv(permits) {
  const safe=v=>{let s=String(v??'');if(/^[\s]*[=+@-]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"';};
  const keys=['number','title','type','department','status','company','location','equipment','requester','engineer','start','end'];
  return '\uFEFF'+[keys,...permits.map(p=>keys.map(k=>p[k]))].map(row=>row.map(safe).join(',')).join('\r\n');
}
