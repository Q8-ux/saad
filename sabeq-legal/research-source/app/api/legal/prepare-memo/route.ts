import { analyzeMemoDictation } from "@/lib/openai";
import { dictationFields } from "@/lib/memo-dictation";
import { prepareMemoDraft, preparationContext } from "@/lib/memo-preparation";
import { requireMemoUserOrGuest } from "@/lib/public-auth";
import { requireServiceEnabled } from "@/lib/service-settings";
import { assertSameOrigin, cleanLanguage, corsPreflight, enforceRateLimit, errorResponse, privateJson, readJsonObject, RequestError } from "@/lib/request-security";
export const OPTIONS = corsPreflight;
export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    await requireMemoUserOrGuest(request); await requireServiceEnabled("memo", request);
    await enforceRateLimit(request, "prepare-memo", 30);
    const raw = await readJsonObject(request, 2_097_152), context = preparationContext(raw);
    if (context.length < 20) throw new RequestError("أضف وصف القضية أو مرفقاً لبدء إعداد المسودة.", 422);
    let extracted: Record<string, string> = {};
    const needsExtraction = ["facts", "requests", "clientName", "otherParty", "court", "partyRole", "caseType"].some(key => !String(raw[key] || "").trim());
    if (needsExtraction) {
      try {
        const collected = new Map<string,Set<string>>();
        // Never replace the narrative with model summaries or join conflicting identities.
        for (let start=0; start<context.length;) {
          let end = Math.min(start+24000,context.length);
          if (end<context.length) {
            const boundary = Math.max(context.lastIndexOf("\n",end-1),context.lastIndexOf(" ",end-1));
            if (boundary>start+12000) end=boundary+1;
            else if (/[\uD800-\uDBFF]/.test(context[end-1])) end--;
          }
          const fields = dictationFields(await analyzeMemoDictation(context.slice(start,end), request.signal, cleanLanguage(raw.interfaceLanguage)));
          for (const [key,value] of Object.entries(fields)) {
            if (!collected.has(key)) collected.set(key,new Set());
            collected.get(key)!.add(value);
          }
          start=end;
        }
        if (![...collected].some(([key,values])=>["clientName","otherParty","caseNumber","court","caseType","partyRole"].includes(key) && values.size>1)) {
          for (const [key,values] of collected) {
            if (values.size===1) extracted[key]=[...values][0];
            else if (key==="requests") extracted[key]=[...values].join("\n");
          }
        }
      }
      catch (error) {
        if (request.signal.aborted) throw error;
        // Preserve available facts and continue with marked, reviewable blanks.
        console.warn("Memo preparation extraction unavailable", { kind: error instanceof Error ? error.name : "unknown" });
      }
    }
    const prepared = prepareMemoDraft(raw, extracted);
    if (String(prepared.input.facts || "").trim().length < 20) throw new RequestError("تعذرت قراءة الوقائع من المدخلات الحالية. بقيت بياناتك محفوظة لإعادة المحاولة.", 422);
    return privateJson(prepared);
  } catch (error) { return errorResponse(error); }
}
