import { pleadingFields } from "./pleading-document";
// Limits on individual service calls and the reviewed draft payload, not on the editor.
export const MAX_MEMO_STORY_CHARS = 30_000;
export const MEMO_REVIEW_REQUESTS_CHARS = 7_000;
export const memoStoryText = (facts = "", requests = "") => [facts.trim(), requests.trim()].filter(Boolean).join("\n\n");
export const memoVoiceFields = {...pleadingFields,clientName:"الاسم",caseNumber:"رقم القضية",partyRole:"الصفة",otherParty:"الخصم",caseType:"نوع الدعوى",court:"المحكمة المذكورة",allParties:"الأطراف والصفات",facts:"الوقائع",requests:"الطلبات",legalIssues:"المسائل القانونية"};
export function dictationFields(value: Record<string, unknown>) {
  const result: Record<string,string> = {};
  for (const key of Object.keys(memoVoiceFields)) if (typeof value[key] === "string" && value[key].trim()) result[key] = value[key].trim().slice(0,16000);
  if (Array.isArray(value.parties) && !result.allParties) result.allParties=value.parties.filter(p=>p && typeof p.name==='string' && p.name.trim()).map(p=>`${p.name}${typeof p.role==='string' && p.role ? ` — ${p.role}`:''}`).join('\n').slice(0,4000);
  if (!result.allParties) delete result.allParties;
  return result;
}
function* memoStoryBatches(text: string) {
  const batchSize = 20_000;
  for (let start = 0; start < text.length;) {
    let end = Math.min(start + batchSize, text.length);
    if (end < text.length) {
      const window = text.slice(start, end);
      const natural = Math.max(window.lastIndexOf("\n"), window.lastIndexOf(" "));
      if (natural >= batchSize * 0.75) end = start + natural + 1;
      if (/[\uD800-\uDBFF]/u.test(text[end - 1]) && /[\uDC00-\uDFFF]/u.test(text[end])) end--;
    }
    yield text.slice(start, end);
    start = end;
  }
}
export async function understandMemoStory(request: (path: string, init: RequestInit) => Promise<Response>, transcript: string, language: string, signal?: AbortSignal) {
  const warnings = new Set<string>();
  async function extract(part: string, consolidate?: "facts" | "requests") {
    signal?.throwIfAborted();
    const response = await request("/api/legal/memo-dictation", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ transcript: part, language, consolidate }), signal });
    const data = await response.json();
    if (!response.ok || !data.analysis || typeof data.analysis !== "object") throw new Error(data.error || "MEMO_STORY_UNAVAILABLE");
    if (Array.isArray(data.analysis.warnings)) for (const warning of data.analysis.warnings) if (typeof warning === "string") warnings.add(warning);
    return dictationFields(data.analysis);
  }
  const values = new Map<string, Set<string>>();
  let nonempty = 0;
  for (const part of memoStoryBatches(transcript)) {
    if (!part.trim()) continue;
    const fields = await extract(part);
    if (Object.keys(fields).length) nonempty++;
    for (const [key, value] of Object.entries(fields)) {
      if (!values.has(key)) values.set(key, new Set());
      values.get(key)!.add(value);
    }
  }
  if (!nonempty) throw new Error("MEMO_STORY_UNAVAILABLE");
  const fields: Record<string, string> = {};
  const combined = new Set(["facts", "requests", "legalIssues", "allParties"]);
  const disputed = ["تعارضت بعض البيانات المستخرجة من أجزاء الوصف؛ راجعها في مرحلة المراجعة.", "Some extracted details conflict across the narrative. Check them at review.", "متن کے حصوں سے اخذ کردہ بعض معلومات متضاد ہیں؛ جائزے میں انہیں دیکھیں۔"][language === "en" ? 1 : language === "ur" ? 2 : 0];
  for (const [key, entries] of values) {
    if (entries.size === 1 || combined.has(key)) fields[key] = [...entries].join("\n\n");
    else {
      if (key === "caseNumber" || key === "clientName") throw new Error(disputed);
      warnings.add(disputed);
    }
  }
  for (const [key, max] of [["facts", MAX_MEMO_STORY_CHARS], ["requests", MEMO_REVIEW_REQUESTS_CHARS]] as const) {
    while ((fields[key]?.length || 0) > max) {
      const previous = fields[key];
      const refined: string[] = [];
      for (const part of memoStoryBatches(previous)) {
        const extracted = (await extract(part, key))[key];
        if (!extracted) throw new Error("MEMO_STORY_UNAVAILABLE");
        if (key === "requests" && extracted.split("\n").some(line => line.trim() && !part.includes(line.trim()))) throw new Error(disputed);
        refined.push(extracted);
      }
      const joined = [...new Set(refined)].join("\n\n");
      if (joined.length >= previous.length * 0.9) throw new Error("MEMO_STORY_UNAVAILABLE");
      fields[key] = joined;
    }
  }
  return { fields, text: transcript, warnings: [...warnings] };
}
