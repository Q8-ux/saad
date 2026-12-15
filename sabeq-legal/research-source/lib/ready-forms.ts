import { getD1 } from "@/db";
import { RequestError } from "./request-security";

// Office blueprints contain structure and empty fields only, never uploaded case text.
function form(kind: string, title: string, category: string, lines: string[]) {
  const content = [title, "", ...lines].join("\n");
  const fields = [...new Set(Array.from(content.matchAll(/\{\{([^{}]+)\}\}/g), match => match[1]))];
  return { id: `sabeq-ready-form-${kind}-v1`, kind, title, category, version: 1, status: "draft", fields, content, sourceMode: "blank_structure_only", caseDataIncluded: false, originalFileStored: false };
}
export const readyFormCatalog = [
  form("appeal","صحيفة استئناف","الطعون",["{{المحكمة}}","{{المستأنف}}","{{المستأنف ضده}}","{{الإعلان}}","{{الحكم المستأنف}}","{{الوقائع}}","{{أسباب الاستئناف}}","{{الطلبات}}"]),
  form("claim","صحيفة دعوى","الدعاوى",["{{المحكمة}}","{{المدعي}}","{{المدعى عليه}}","{{الإعلان}}","{{الوقائع}}","{{الأسانيد}}","{{الطلبات}}"]),
  form("memorandum","مذكرة دفاع","المذكرات",["{{المحكمة}}","{{رقم القضية}}","{{مقدم المذكرة}}","{{الخصم}}","{{الوقائع}}","{{الدفوع}}","{{الطلبات}}"]),
  form("cassation_petition", "صحيفة طعن بالتمييز", "الطعون", [
    "المحكمة والدائرة: {{المحكمة والدائرة}}", "تاريخ الإعلان: {{تاريخ الإعلان}}",
    "بناء على طلب: {{بيانات الطاعن وصفته}}", "وموطنه المختار: {{الموطن المختار}}",
    "ضد: {{بيانات المطعون ضدهم وصفاتهم وعناوينهم}}", "الحكم المطعون فيه: {{بيانات الحكم المطعون فيه}}",
    "الوقائع والإجراءات", "{{الوقائع والإجراءات ذات الصلة}}", "أسباب الطعن", "{{أسباب الطعن وأسانيدها الموثقة}}",
    "الطلبات", "{{الطلبات الأصلية والاحتياطية المأذون بها}}", "المستندات", "{{بيان المستندات المرفقة فعلياً}}", "التوقيع: {{التوقيع}}",
  ]),
  form("execution_objection", "صحيفة إشكال في التنفيذ", "التنفيذ", [
    "المحكمة والدائرة: {{المحكمة والدائرة}}", "تاريخ الإعلان: {{تاريخ الإعلان}}",
    "بناء على طلب: {{بيانات المستشكل وصفته}}", "ضد: {{بيانات المستشكل ضدهم وصفاتهم وعناوينهم}}",
    "السند وإجراء التنفيذ محل الإشكال: {{بيانات السند وإجراء التنفيذ}}",
    "الوقائع", "{{الوقائع المرتبطة بالإشكال}}", "أسباب الإشكال وأسانيده", "{{أسباب الإشكال وأسانيدها الموثقة}}",
    "الطلبات", "{{الطلبات الوقتية والموضوعية المأذون بها}}", "المرفقات", "{{بيان المستندات المرفقة فعلياً}}", "التوقيع: {{التوقيع}}",
  ]),
  form("travel_ban_grievance", "تظلم من أمر منع سفر", "التظلمات", [
    "الجهة المختصة: {{الجهة المختصة}}", "المتظلم: {{بيانات المتظلم وصفته}}", "المتظلم ضدهم: {{بيانات المتظلم ضدهم}}",
    "الأمر المتظلم منه: {{بيانات الأمر وتاريخ العلم به}}", "الوقائع", "{{الوقائع ذات الصلة بالأمر}}",
    "أسباب التظلم", "{{أسباب التظلم وأسانيدها الموثقة}}", "الطلبات", "{{الطلبات المأذون بها}}",
    "المرفقات", "{{بيان المستندات المرفقة فعلياً}}", "مقدم التظلم وتاريخه: {{التوقيع والتاريخ}}",
  ]),
  form("complaint_archive_grievance", "تظلم من قرار حفظ شكوى", "التظلمات", [
    "السيد / {{الجهة المختصة بنظر التظلم}}", "مقدم التظلم: {{بيانات مقدم التظلم وصفته}}", "ضد: {{بيانات المتظلم ضدهم}}",
    "الشكوى وقرار الحفظ: {{بيانات الشكوى والقرار وتاريخ العلم به}}", "الوقائع والإجراءات", "{{الوقائع والإجراءات ذات الصلة}}",
    "أسباب التظلم وأوجه الاعتراض", "{{أسباب التظلم وأوجه الاعتراض الموثقة}}", "الطلبات", "{{طلبات التظلم المأذون بها}}",
    "المرفقات", "{{بيان المستندات المرفقة فعلياً}}", "التوقيع والتاريخ: {{التوقيع والتاريخ}}",
  ]),
  form("document_inventory", "حافظة مستندات", "المستندات", [
    "مقدمة من: {{بيانات مقدم الحافظة وصفته}}", "ضد: {{بيانات الخصم وصفته}}",
    "في: {{بيانات الدعوى والمحكمة والدائرة}}", "جلسة: {{تاريخ الجلسة}}", "بيان المستندات",
    "التاريخ | عدد الصفحات | البيان", "{{تاريخ المستند}} | {{عدد صفحاته}} | {{وصف المستند المرفق فعلياً}}",
    "{{صفوف المستندات الإضافية المرفقة فعلياً}}", "مقدم الحافظة: {{التوقيع}}",
  ]),
  form("criminal_complaint", "شكوى جزائية", "الشكاوى", [
    "السيد / {{جهة تقديم الشكوى}}", "مقدمة من: {{بيانات الشاكي وصفته}}", "ضد: {{بيانات المشكو ضدهم بحسب المتاح}}",
    "الموضوع: {{موضوع الشكوى}}", "الوقائع", "{{الوقائع والتسلسل الزمني دون افتراض بيانات}}",
    "الأدلة والمستندات", "{{الأدلة والمستندات المقدمة فعلياً}}", "الأسانيد", "{{الأسانيد الموثقة المرتبطة بالوقائع}}",
    "الطلبات", "{{الطلبات المأذون بها}}", "التوقيع والتاريخ: {{التوقيع والتاريخ}}",
  ]),
  form("rent_payment_notice", "إنذار بسداد متأخرات أجرة", "الإنذارات", [
    "تاريخ الإعلان: {{تاريخ الإعلان}}", "بناء على طلب: {{بيانات المنذر وصفته وموطنه}}",
    "إلى: {{بيانات المنذر إليه وصفته وعنوانه}}", "موضوع الإنذار", "{{بيانات العلاقة الإيجارية والمحل المؤجر}}",
    "بيان المطالبة", "{{فترات الأجرة والمبالغ المطالب بها وسند احتسابها}}", "مضمون الإنذار",
    "ينذر الطالب المعلن إليه بما يلي:", "{{مضمون الإنذار والمهلة المطلوبة وسندها عند الاقتضاء}}",
    "المرفقات: {{بيان المستندات المرفقة فعلياً}}", "مندوب الإعلان والتوقيع: {{بيانات الإعلان والتوقيع}}",
  ]),
  form("petition_order", "طلب استصدار أمر على عريضة", "الطلبات والأوامر", [
    "السيد / {{القاضي أو الجهة المختصة}}", "مقدم الطلب: {{بيانات مقدم الطلب وصفته}}", "ضد: {{بيانات ذوي الشأن وصفاتهم}}",
    "موضوع الطلب: {{موضوع الأمر المطلوب}}", "الوقائع والإجراءات السابقة", "{{الوقائع والإجراءات السابقة ذات الصلة}}",
    "أسباب الطلب وأسانيده", "{{أسباب الطلب وأسانيده الموثقة}}", "وجه الاستعجال إن كان لازماً", "{{الوقائع الدالة على الاستعجال عند الاقتضاء}}",
    "الطلبات", "{{صيغة الأمر المطلوب دون إضافة طلبات غير مأذون بها}}", "المرفقات: {{بيان المستندات المرفقة فعلياً}}", "التوقيع والتاريخ: {{التوقيع والتاريخ}}",
  ]),
];

export async function ensureReadyForms() {
  const db = getD1();
  const existing = await db.prepare("SELECT id FROM legal_drafting_templates WHERE id LIKE 'sabeq-ready-form-%'").all<{id: string}>();
  const ids = new Set(existing.results.map(row => row.id));
  for (const entry of readyFormCatalog) {
    if (ids.has(entry.id)) continue;
    const definition = JSON.stringify(entry);
    const hash = Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(definition))), byte => byte.toString(16).padStart(2, "0")).join("");
    await db.prepare("INSERT INTO legal_drafting_templates (id,kind,version,title,source_filename,source_sha256,source_object_key,page_count,definition_json,status,approved_by,approved_at) VALUES (?,?,?,?,?,?,?,0,?,'draft','','') ON CONFLICT(id) DO NOTHING")
      .bind(entry.id, `ready_${entry.kind}`, entry.version, entry.title, "", hash, "", definition).run();
  }
}

export async function listReadyForms() {
  await ensureReadyForms();
  const rows = await getD1().prepare("SELECT id,title,status,definition_json FROM legal_drafting_templates WHERE id LIKE 'sabeq-ready-form-%' ORDER BY id").all<{id: string; title: string; status: string; definition_json: string}>();
  return rows.results.map(row => {
    const definition = JSON.parse(row.definition_json);
    if (definition.sourceMode !== "blank_structure_only" || definition.caseDataIncluded !== false || definition.originalFileStored !== false || !Array.isArray(definition.fields) || typeof definition.content !== "string") throw new RequestError("تعذر قراءة الصيغة المفرغة.", 503);
    return { ...definition, content:officeLayout(definition.kind,definition.content,definition.officeOrder), generationKind: ["claim","appeal","memorandum"].includes(definition.kind)?definition.kind:undefined, id: row.id, title: row.title, status: row.status };
  });
}

const movable=["الوقائع والإجراءات السابقة","الوقائع والإجراءات","الوقائع","الأدلة والمستندات","الأسانيد","أسباب الاستئناف","الحكم المستأنف","أسباب الطعن","أسباب التظلم وأوجه الاعتراض","أسباب التظلم","أسباب الإشكال وأسانيده","أسباب الطلب وأسانيده","وجه الاستعجال إن كان لازماً","موضوع الإنذار","بيان المطالبة","مضمون الإنذار","الدفوع","المستندات","المرفقات"];
const phrases=[...new Set([...movable,"التاريخ","عدد الصفحات","البيان","بناء على طلب","أنا مندوب الإعلان","وأعلنته بالآتي","الموضوع","الحكم المستأنف","الحكم المطعون فيه","الوقائع والإجراءات","الوقائع","أسباب الاستئناف","أسباب الطعن","الدفاع","الدفوع","الأسانيد","وحيث إن","ولما كان","ومن ثم","بناء عليه","لذلك","الطلبات","أصليا","احتياطيا","المستندات","مستند رقم","وصف المستند","وجه الدلالة","التوقيع"])];
const normalize=(v:string)=>v.replace(/[\u064b-\u065fـ]/g,"").replace(/[إأآ]/g,"ا").replace(/\s+/g," ").trim();
export function formStructure(kind:string,text:string){
  const entry=readyFormCatalog.find(x=>x.kind===kind);
  const body=normalize(text);
  const title=readyFormCatalog.map(x=>({kind:x.kind,pos:body.indexOf(normalize(x.title))})).filter(x=>x.pos>=0).sort((a,b)=>a.pos-b.pos)[0];
  if(!entry || title?.kind!==kind || title.pos>500)throw new RequestError("تأكد من أن عنوان المستند يطابق الصيغة المختارة.",422);
  const order=phrases.map(label=>({label,pos:body.indexOf(normalize(label),title.pos+normalize(entry.title).length)}))
    .filter(x=>x.pos>=0).sort((a,b)=>a.pos-b.pos||b.label.length-a.label.length)
    .filter((x,i,all)=>!all.slice(0,i).some(y=>x.pos<y.pos+normalize(y.label).length)).map(x=>x.label);
  if(order.length<2)throw new RequestError("لم تتضح بنية النموذج. اختر نسخة أوضح تتضمن العنوان والأقسام.",422);
  return order;
}
export async function storeReference(id:string,text:string,version:number){
  const entry=readyFormCatalog.find(x=>x.id===id);
  if(!entry)throw new RequestError("صيغة غير موجودة.",404);
  const order=formStructure(entry.kind,text);
  const result=await getD1().prepare(`UPDATE legal_drafting_templates SET definition_json=json_set(definition_json,'$.officeOrder',json(?),'$.officeRevision',?)
    WHERE id=? AND kind=? AND status='draft' AND COALESCE(json_extract(definition_json,'$.officeRevision'),0)=?`)
    .bind(JSON.stringify(order),version+1,id,"ready_"+entry.kind,version).run();
  if(result.meta.changes!==1)throw new RequestError("تغيّرت الصيغة أو لا تتاح لتعديلها. حدّث القائمة.",409);
  return {order,revision:version+1};
}
export async function officeStyle(kind:string){
  const entry=readyFormCatalog.find(x=>x.kind===kind);
  if(!entry)return "";
  const row=await getD1().prepare("SELECT definition_json FROM legal_drafting_templates WHERE id=? AND kind=? AND status='draft'")
    .bind(entry.id,"ready_"+kind).first<{definition_json:string}>();
  const order=row&&JSON.parse(row.definition_json).officeOrder;
  if(!Array.isArray(order)||order.length<2||order.length>phrases.length||!order.every(x=>phrases.includes(x)))return "";
  return "استرشد بترتيب وأسلوب نموذج المكتب في الأقسام المناسبة فقط دون مخالفة القالب المعتمد أو إضافة وقائع أو طلبات أو مراجع: "+order.join("، ");
}

function inventoryLayout(content:string,order?:string[]){
  if(!Array.isArray(order))return content;
  const columns=[
    {title:"التاريخ",field:"{{تاريخ المستند}}"},
    {title:"عدد الصفحات",field:"{{عدد صفحاته}}"},
    {title:"البيان",field:"{{وصف المستند المرفق فعلياً}}"}
  ];
  const rank=(label:string)=>{const i=order.findIndex(x=>x===label||(label==="البيان"&&x==="وصف المستند"));return i<0?Infinity:i;};
  columns.sort((a,b)=>rank(a.title)-rank(b.title));
  return content.replace("التاريخ | عدد الصفحات | البيان",columns.map(c=>c.title).join(" | "))
    .replace("{{تاريخ المستند}} | {{عدد صفحاته}} | {{وصف المستند المرفق فعلياً}}",columns.map(c=>c.field).join(" | "));
}

function officeLayout(kind:string,content:string,order?:string[]){
  if(!Array.isArray(order))return content;
  if(kind==="document_inventory")return inventoryLayout(content,order);
  // Reorder only matched blocks. The title, service, party data, relief and signature stay anchored.
  const lines=content.split("\n");
  const blocks:{label:string;start:number;end:number;body:string[]}[]=[];
  for(let i=2;i<lines.length;i++){
    const line=lines[i].trim();
    const label=movable.find(x=>line===x||line==="{{"+x+"}}"||line.startsWith(x+":"));
    if(!label||!order.includes(label))continue;
    let end=i+1;
    if(line===label){
      if(label==="مضمون الإنذار"&&lines[end]==="ينذر الطالب المعلن إليه بما يلي:")end++;
      if(!lines[end]?.startsWith("{{"))continue;
      end++;
    }
    blocks.push({label,start:i,end,body:lines.slice(i,end)});
    i=end-1;
  }
  const sorted=blocks.slice().sort((a,b)=>order.indexOf(a.label)-order.indexOf(b.label));
  for(let i=blocks.length-1;i>=0;i--){
    const block=blocks[i];
    lines.splice(block.start,block.end-block.start,...sorted[i].body);
  }
  return lines.join("\n");
}
