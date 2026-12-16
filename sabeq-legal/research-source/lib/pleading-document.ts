// Pure document model shared by the preview and exports. Template definitions
// are loaded by the server from D1, not accepted from the visitor or the model.
export type PleadingKind = "claim" | "appeal" | "memorandum";
export type MemorandumTitle = "مذكرة تعقيب" | "مذكرة ادعاء مدني";
export type TemplateDefinition = {
  kind: "claim" | "appeal";
  title: string;
  paper: "A4" | "Letter";
  border: boolean;
  emblemData: string;
  labels: Record<string, string>;
  clauses: Record<string, string>;
};
export type TemplateInfo = { id: string; version: number; kind: string; title: string; sourceFilename: string; sourceSha256: string; approvedAt: string };
export type PleadingBlock = { text: string; style?: "title" | "heading" | "note" | "center" | "quote" };
export type PleadingPage = { blocks: PleadingBlock[]; sidebar?: PleadingBlock[]; after?: PleadingBlock[]; emblem?: string; title?: string; court?: string; ministry?: string };
export type PleadingDocument = { title: string; kind: PleadingKind; template: TemplateInfo; paper: "A4" | "Letter"; border: boolean; pages: PleadingPage[]; reviewNotes: string[]; approval: string };
export type PleadingInput = Record<string, string>;
// Physical dimensions shared by preview, print and Word. The sidebar belongs
// to the first page only; case text continues in the plain full-width section.
export const pleadingLayout = {
  sidebarPercent: 17,
  firstMarginsTwips: { top: 567, right: 480, bottom: 567, left: 340 },
  firstMarginsCss: "10mm 8.5mm 10mm 6mm",
} as const;
const governmentCaptions = new Set(["دولة الكويت", "وزارة العدل", "إدارة كتاب محكمة الاستئناف", "قسم ضباط الدعاوى"]);
// Source markers stay in checked drafting content, never in the court copy.
export function stripPleadingResearchAnnotations(text:string):string {
  return text
    .replace(/[【\[]\s*م[\d٠-٩۰-۹]+\s*[】\]]/gu, "")
    .replace(/؛\s*صفح(?:ة|ات)\s+PDF\s+[\d٠-٩۰-۹]+(?:\s*[–-]\s*[\d٠-٩۰-۹]+)?(?=\))/giu, "")
    .split("\n")
    .filter(line=>!/^\s*(?:المرجع|المصدر|المراجع(?: القانونية)?)\s*[:：]\s*(?:منشورات\s+)?(?:وزارة\s+العدل|بوابة\s+وزارة|موقع\s+وزارة|https?:\/\/)/u.test(line))
    .join("\n");
}
export function presentationPleadingPages(pages: PleadingPage[]): PleadingPage[] {
  const clean=(blocks:PleadingBlock[])=>blocks.map(b=>({...b,text:stripPleadingResearchAnnotations(b.text)})).filter(b=>b.text.trim());
  return wideContinuationPages(pages.map(({emblem: _emblem, ministry: _ministry, court: _court, sidebar, ...page}, i) => {
    const cleanSidebar = i === 0 ? sidebar?.filter(b => !governmentCaptions.has(b.text.replace(/\s+/g, " ").trim())) : undefined;
    return {...page,blocks:clean(page.blocks),...(page.after?{after:clean(page.after)}:{}), ...(cleanSidebar?.length ? {sidebar: clean(cleanSidebar)} : {})};
  }));
}
// Word applies margins per section, not per physical first page. Bound the
// first section's text so a long claim continues in the full-width section.
// Preserve paragraph order and every character; never shorten case facts.
export function wideContinuationPages(pages: PleadingPage[]): PleadingPage[] {
  if (!pages.length) return pages;
  const first=pages[0], width=first.sidebar?44:62, budget=27;
  const cost=(b:PleadingBlock)=>Math.ceil(b.text.length/width)+1+(b.style === "heading"?1:0);
  const blocks=[...first.blocks,...(first.after||[])];
  if (blocks.reduce((n,b)=>n+cost(b),0)<=budget) return pages;
  const head:PleadingBlock[]=[],tail:PleadingBlock[]=[];let remaining=budget;
  for (const block of blocks) {
    if (tail.length) {tail.push(block);continue;}
    const lines=cost(block);
    if (lines<=remaining) {head.push(block);remaining-=lines;continue;}
    const target=Math.max(0,(remaining-2)*width);
    const at=target>0?block.text.lastIndexOf(" ",target):-1;
    if (at>0 && block.style!=="heading") {
      head.push({...block,text:block.text.slice(0,at)});
      tail.push({...block,text:block.text.slice(at)});
    } else tail.push(block);
    remaining=0;
  }
  return [{...first,blocks:head,after:[]},{blocks:tail},...pages.slice(1)];
}
export const pleadingFields = {
  civilId: "الرقم المدني", clientAddress: "موطن الطالب", otherAddress: "موطن الخصم",
  judgmentNumber: "رقم الحكم المستأنف", judgmentDate: "تاريخ الحكم", judgmentCircuit: "دائرة الحكم",
  judgmentCourt: "المحكمة التي أصدرت الحكم", judgmentOperative: "منطوق الحكم", originalRequests: "الطلبات أمام أول درجة",
  originalGrounds: "سند الدعوى أمام أول درجة", originalPlaintiff: "المدعي أمام أول درجة", originalDefendant: "المدعى عليه أمام أول درجة",
  notificationDate: "تاريخ الإعلان بالحكم", appealGrounds: "أسباب الاعتراض على الحكم",
  announcementDate: "تاريخ الإعلان بالصحيفة", hearingDate: "تاريخ الجلسة", hearingTime: "وقت الجلسة",
} as const;
export type PleadingContent = { facts: string; grounds: string; requests: string; legalResearchNotes: string; factualNotes: string[]; fields: Record<string, string> };
const normalize = (v: string) => v.normalize("NFKC").replace(/[إأآ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه").replace(/[\u064b-\u065f\u0670]/g,"");
export function selectPleadingKind(input: PleadingInput): PleadingKind {
  const role = normalize(input.partyRole || "");
  const court = normalize(input.court || "");
  // A respondent needs a defence, never a new appeal on the appellant's behalf.
  if (/مستانف ضد|مدعي عليه|متهم|تمييز|نياب|جنح|جنايات/.test(`${role} ${court}`)) return "memorandum";
  if (["claim","appeal","memorandum"].includes(input.documentKind)) return input.documentKind as PleadingKind;
  if (/مستانف/.test(role) || (/استئناف|استيناف/.test(court) && /الغاء|تعديل الحكم|استئناف|استيناف/.test(normalize(input.requests || "")))) return "appeal";
  if (/مذكره|دفاع|جلسه/.test(normalize(`${input.caseStage || ""} ${input.requests || ""}`)) && !/صحيفه دعوي/.test(normalize(input.requests || ""))) return "memorandum";
  return "claim";
}
export const pleadingContentSchema = {
  type: "object", additionalProperties: false,
  required: ["facts","grounds","requests","legalResearchNotes","factualNotes","fields"],
  properties: {
    facts: { type: "string" }, grounds: { type: "string" }, requests: { type: "string" }, legalResearchNotes: { type: "string" },
    factualNotes: { type: "array", items: { type: "string" } },
    fields: { type: "object", additionalProperties: false, required: Object.keys(pleadingFields), properties: Object.fromEntries(Object.entries(pleadingFields).map(([key,label]) => [key,{ type: "string", description: `${label}: من نص الوقائع المعتمدة فقط؛ فارغ إن لم يذكر، لا تخمن.` }])) },
  },
};
export function parsePleadingContent(text: string): PleadingContent {
  const value = JSON.parse(text);
  if (!value || typeof value !== "object" || !["facts","grounds","requests","legalResearchNotes"].every(key => typeof value[key] === "string") || !Array.isArray(value.factualNotes) || !value.fields || typeof value.fields !== "object") throw new Error("Invalid pleading content");
  return { facts: value.facts, grounds: value.grounds, requests: value.requests, legalResearchNotes: value.legalResearchNotes,
    factualNotes: value.factualNotes.filter((v: unknown) => typeof v === "string"),
    fields: Object.fromEntries(Object.keys(pleadingFields).map(key => [key,typeof value.fields[key] === "string" ? value.fields[key].trim() : ""])) };
}
/**
 * Keep the court-facing memorandum in the reference sequence even when the
 * drafting model returns its grounds in one structured JSON field. Only move
 * explicit headings; never synthesize a rebuttal, a document or a new relief.
 */
export function splitMemoGrounds(grounds: string) {
  const sections: Record<"defenses"|"replies"|"documents", string[]> = {defenses:[],replies:[],documents:[]};
  let active: "defenses"|"replies"|"documents" = "defenses";
  for (const line of String(grounds || "").split(/\n+/u)) {
    const heading = line.trim()
      .replace(/[\u064b-\u065f\u0670]/gu, "")
      .replace(/^(?:(?:أولاً|أولا|ثانياً|ثانيا|ثالثاً|ثالثا|رابعاً|رابعا|خامساً|خامسا)\s*[:：.،-]?\s*)/u, "")
      .replace(/^[\d٠-٩۰-۹]+\s*[.)-]\s*/u, "").trim();
    if (heading.length <= 90 && /^(?:الرد(?:ود)?\s+على|مناقشة)\s+(?:حجج|دفوع|أقوال|ادعاءات|مزاعم|اعتراضات)(?:\s|$)/u.test(heading)) { active="replies"; continue; }
    if (heading.length <= 90 && /^(?:حافظة\s+المستندات|المستندات\s+المؤيدة)(?:\s|$)/u.test(heading)) { active="documents"; continue; }
    if (line.trim()) sections[active].push(line.trim());
  }
  return {defenses:sections.defenses.join("\n").trim(),replies:sections.replies.join("\n").trim(),documents:sections.documents.join("\n").trim()};
}
export function buildPleadingDocument(template: TemplateInfo, definition: TemplateDefinition, kind: PleadingKind, input: PleadingInput, content: PleadingContent, memorandumTitle?: MemorandumTitle): PleadingDocument {
  const d = definition, L = d.labels, C = d.clauses;
  const title = kind === "memorandum" ? memorandumTitle ?? "مذكرة بدفاع" : d.title;
  const value = (key: string) => input[key]?.trim() || content.fields[key]?.trim() || "................";
  const fill = (text: string) => text.replace(/\{\{(\w+)\}\}/g, (_,key) => value(key));
  const p = (text: string, style?: PleadingBlock["style"]): PleadingBlock => ({text, ...(style ? {style} : {})});
  const h = (text: string) => p(text,"heading");
  const court = input.courtCircuit ? `${input.court} — ${input.courtCircuit}` : input.court;
  const role = `${input.clientName} — ${input.partyRole}`;
  const parties = [p(`${kind === "appeal" ? L.appellant : L.applicant} ${role}`), ...(kind === "appeal" ? [p(`${L.civilId} ${value("civilId")}`)] : []), p(`${L.address} ${value("clientAddress")}`)];
  const opponent = [p(`${kind === "appeal" ? L.respondent : L.opponent} ${input.otherParty}`), p(`${L.otherAddress} ${value("otherAddress")}`), p(C.addressedTo)];
  const facts = content.facts || input.facts;
  const requests = content.requests || input.requests;
  const grounds = content.grounds.trim();
  const pages: PleadingPage[] = [];
  const approval = "هذه المذكرة مسودة غير معتمدة، ولا تُعد معتمدة أو صالحة للتقديم إلى المحكمة إلا بعد مراجعتها ومصادقة مجموعة سابق القانونية عليها.";
  if (kind === "appeal") {
    pages.push({title:d.title,
      sidebar:[h(L.subject),p(L.appealSubject),p(`${L.number} ${value("judgmentNumber")}`),p(`${L.circuit} ${value("judgmentCircuit")}`),p(`${L.issuedOn} ${value("judgmentDate")}`),p(`${L.appellantSignature}\n................`),p(`${L.lawyerName}\n................`),p(`${L.lawyerRegistration}\n................`),p(`${L.lawyerSignature}\n................`)],
      blocks:[p(fill(C.date)),...parties,p(fill(C.processServer)),p(C.moved),...opponent,p(C.announced,"center")]});
    // Original litigant roles are separately filled; an appellant was not
    // necessarily the original claimant, despite the blank form's wording.
    pages.push({blocks:[p(fill(C.history)),h(C.originalRequests),p(value("originalRequests")),h(C.originalGrounds),p(value("originalGrounds")),p(facts),h(fill(C.judgmentIntro)),h(C.judgment),p(value("judgmentOperative"))]});
    pages.push({blocks:[p(C.appealIntro),h(L.grounds),p(grounds || input.appealGrounds || "تستكمل أسباب الاستئناف بعد مراجعة الحكم والوقائع والمصادر الموثقة."),p(C.reserveGrounds),h(L.relief),p(C.formalRelief),p(requests)]});
    pages.push({blocks:[h(L.therefore),p(fill(C.summons)),p(C.hearRelief),p(C.formalRelief),p(requests)]});
  } else if (kind === "claim") {
    pages.push({title:d.title,
      sidebar:[h(L.subject),p(input.caseType),...(input.caseNumber ? [p(`رقم الدعوى: ${input.caseNumber}`)] : []),p(C.responsibility,"note")],
      blocks:[p(fill(C.date)),...parties,p(fill(C.processServer)),p(C.moved),...opponent,h(L.subject),p(C.whereas),p(facts),...(grounds ? [h(L.grounds),p(grounds)] : []),h(L.therefore),p(C.relief),p(requests)],after:[h(L.basedOn),p(fill(C.summons)),p(C.reservation)]});
  } else {
    const memo = splitMemoGrounds(grounds);
    const hasDefenses = Boolean(memo.defenses);
    const hasReplies = Boolean(memo.replies);
    const hasDocuments = Boolean(memo.documents);
    const section = (index:number,label:string) => h(`${["أولًا","ثانيًا","ثالثًا","رابعًا","خامسًا"][index]}: ${label}`);
    const paragraphs = (text:string,numberFacts=false) => text.split(/\n+/u).map(line=>line.trim()).filter(Boolean).map((line,index)=>{
      const plain=line.replace(/[\u064b-\u065f\u0670]/gu,"");
      const numbered=/^(?:[\d٠-٩۰-۹]{1,3}\s*[.)\-–]\s*|(?:أولا|ثانيا|ثالثا|رابعا|خامسا|سادسا|سابعا|ثامنا|تاسعا|عاشرا)\s*[:：\-])/u.test(plain);
      const defenseHeading=!numberFacts&&line.length<=160&&/^(?:(?:الدفع|السبب)\s|(?:[\d٠-٩۰-۹]{1,3}\s*[.)\-–]\s*|(?:أولا|ثانيا|ثالثا|رابعا|خامسا|سادسا|سابعا|ثامنا|تاسعا|عاشرا)\s*[:：\-]\s*)(?:الدفع|السبب)\s)/u.test(plain);
      return p(numberFacts&&!numbered?`${index+1}- ${line}`:line,defenseHeading?"heading":undefined);
    });
    const groundsHeading = memorandumTitle === "مذكرة تعقيب" ? "أوجه التعقيب"
      : memorandumTitle === "مذكرة ادعاء مدني" ? "أسانيد الادعاء المدني" : "الدفوع وأوجه الدفاع";
    pages.push({title,
      blocks:[
        p(`في الدعوى المنظورة أمام ${court}`),
        ...(input.caseNumber ? [p(`رقم القضية: ${input.caseNumber}`)] : []),
        p(`مقدمة من: ${role}`),
        p(`ضد: ${input.otherParty}`),
        ...(input.allParties ? [p(input.allParties)] : []),
        section(0,"الوقائع"),...paragraphs(facts,true),
        ...(hasDefenses ? [section(1,groundsHeading),...paragraphs(memo.defenses)] : []),
        ...(hasReplies ? [section(hasDefenses ? 2 : 1,"الرد على حجج الخصم"),...paragraphs(memo.replies)] : []),
        section(1+Number(hasDefenses)+Number(hasReplies),"الطلبات"),
        p(`${L.therefore || "لكل ما تقدم"}، ${C.relief || "يلتمس مقدم المذكرة الحكم بما يلي:"}`),
        ...paragraphs(requests),
        ...(hasDocuments ? [section(2+Number(hasDefenses)+Number(hasReplies),"حافظة المستندات"),...paragraphs(memo.documents)] : []),
      ]});
  }
  if (input.allParties && kind !== "memorandum") pages[0].blocks.push(h("بقية الأطراف والصفات"),p(input.allParties));
  const factual = [...content.factualNotes];
  if (kind === "appeal") for (const key of ["judgmentNumber","judgmentDate","judgmentOperative"] as const) if (value(key) === "................") factual.push(`لم تُذكر ${pleadingFields[key]}؛ تُراجع بيانات الحكم قبل إتمام الصحيفة.`);
  if (kind !== "memorandum" && (value("clientAddress") === "................" || value("otherAddress") === "................")) factual.push("تُستكمل عناوين الأطراف اللازمة للإعلان من بيانات القضية.");
  const notes = Array.from(new Set([...factual,...(content.legalResearchNotes ? [content.legalResearchNotes] : [])]));
  return {title,kind,template,paper:d.paper,border:kind === "memorandum" ? true : d.border,pages:presentationPleadingPages(pages),reviewNotes:notes,approval};
}
export function pleadingText(doc: PleadingDocument) {
  return presentationPleadingPages(doc.pages).map(page => [page.title,...(page.sidebar || []).map(b=>b.text),...page.blocks.map(b=>b.text),...(page.after || []).map(b=>b.text)].filter(Boolean).join("\n\n")).join("\n\n");
}
export function escapeDocument(value: string) { return value.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;").replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,""); }
export function renderPleadingHtml(doc: PleadingDocument) {
  const e = escapeDocument;
  const blocks = (items: PleadingBlock[]) => items.map(b=>`<${b.style === "heading" ? "h2" : "p"} dir="rtl" lang="ar" class="${b.style || "body"}">${e(b.text).replace(/\n/g,"<br>")}</${b.style === "heading" ? "h2" : "p"}>`).join("");
  const pages = presentationPleadingPages(doc.pages).map((page,i)=>`<section dir="rtl" lang="ar" class="page ${i === 0 ? "first-page" : "continuation-page"}${i === 0 && doc.border ? " framed" : ""}">${page.title ? `<header><h1>${e(page.title)}</h1></header>` : ""}${page.sidebar ? `<table class="layout"><colgroup><col style="width:${100-pleadingLayout.sidebarPercent}%"><col style="width:${pleadingLayout.sidebarPercent}%"></colgroup><tbody><tr><td class="main">${blocks(page.blocks)}</td><td class="sidebar">${blocks(page.sidebar)}</td></tr></tbody></table>` : blocks(page.blocks)}${blocks(page.after || [])}<footer>${i+1}</footer></section>`).join("");
  return `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${e(doc.title)}</title><style>
@font-face{font-family:Mohanad;src:url('https://q8-ux.github.io/saad/sabeq-legal/assets/al-mohanad.ttf')}@font-face{font-family:Mohanad;src:url('https://q8-ux.github.io/saad/sabeq-legal/assets/al-mohanad-bold.ttf');font-weight:700}
*{box-sizing:border-box}html{background:#e9edef;color:#111;direction:rtl;text-align:right}body{direction:rtl;text-align:right;margin:0;font-family:Mohanad,Arial,sans-serif;font-size:18px;line-height:1.8}.page{background:white;width:min(100%,${doc.paper === "Letter" ? "216mm" : "210mm"});min-height:${doc.paper === "Letter" ? "279mm" : "297mm"};padding:${pleadingLayout.firstMarginsCss};margin:12px auto;overflow-wrap:anywhere}.continuation-page{padding:0}.framed{border:4px double #111}header{margin-bottom:12px;font-weight:bold}header>div:last-child{text-align:right}.framed h1{background:#e5e5e5;border:1px solid #111;border-radius:12px;padding:12px}.framed .sidebar p{margin-bottom:12px}h1{font-size:30px;text-decoration:underline;margin:8px 0 20px}h2{font-size:23px;text-align:right;text-decoration:underline;margin:22px 0 12px;break-after:avoid}p{margin:0 0 15px;white-space:normal;orphans:3;widows:3}.center{text-align:right}.note{font-size:15px}.layout{width:100%;border-collapse:collapse;table-layout:fixed;direction:rtl}.layout td{vertical-align:top}.main{padding-left:18px}.sidebar{border-right:1px solid #111;padding-right:12px;font-size:16px}.sidebar h2{font-size:19px}.sidebar p{margin-bottom:24px}.framed .sidebar{border:1px solid #222;border-radius:18px;padding:12px}footer{text-align:center;font-size:13px;margin-top:22px}
@media(max-width:600px){body{font-size:17px}.page{padding:20px 12px;min-height:0}.main{padding-left:10px}.sidebar{font-size:14px;padding-right:8px}.sidebar h2{font-size:17px}header{gap:8px}h1{font-size:26px}h2{font-size:21px}}
@page{size:${doc.paper};margin:0}@page:first{margin:${pleadingLayout.firstMarginsCss}}.continuation-page{padding:0}@media print{html,body{background:white;font-size:14pt}.page{width:auto;min-height:0;margin:0;padding:0;break-after:page}.page:last-of-type{break-after:auto}.continuation-page{padding:0}.layout{display:block}.layout tbody,.layout tr{display:block}.layout tr{display:flex;flex-direction:row;align-items:flex-start}.layout .main{width:${100-pleadingLayout.sidebarPercent}%}.layout .sidebar{width:${pleadingLayout.sidebarPercent}%}h1{font-size:24pt}h2{font-size:18pt}p{break-inside:auto}footer{display:none}}</style></head><body dir="rtl" lang="ar">${pages}</body></html>`;
}

// Legacy text results still need a format that can retain Arabic direction.
export function renderArabicMemoHtml(text: string) {
  return `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>مذكرة قانونية</title><style>@font-face{font-family:Mohanad;src:url('https://q8-ux.github.io/saad/sabeq-legal/assets/al-mohanad.ttf')}html,body{direction:rtl;text-align:right}body{font-family:Mohanad,Arial,sans-serif;font-size:18px;line-height:1.9;padding:24px;white-space:pre-wrap;overflow-wrap:anywhere}@page{size:A4;margin:18mm}.continuation-page{padding:0}@media print{body{padding:0;font-size:14pt}}</style></head><body lang="ar" dir="rtl">${escapeDocument(stripPleadingResearchAnnotations(text))}</body></html>`;
}


