import { availableEvidenceMode, prepareMemoDraft } from "./memo-preparation";
import { inferProceduralPosition } from "@/lib/procedural-position";
import { cleanString, cleanMultiline, RequestError } from "@/lib/request-security";
import { correctLegalProse } from "@/lib/legal-language";
import { pleadingFields } from "@/lib/pleading-document";
import { assessMatterFacts } from "@/lib/matter-facts";
import { resolveLegalDraftingRoute, legalRouteSummary } from "@/lib/legal-drafting-routes";
import { readMemoContact, memoContactCopy } from "./memo-contact";

export function requireMemoContact(raw: Record<string, unknown>) {
    const result = readMemoContact(raw);
    if (!result.ok) throw new RequestError(memoContactCopy.ar[result.issue], 422);
    return result.contact;
}

export function validateMemoInput(raw: Record<string, unknown>) {
    const available = raw.draftMode === availableEvidenceMode;
    const preparation = available ? prepareMemoDraft(raw) : null;
    if (preparation) raw = preparation.input;
    const caseType = cleanString(raw.caseType, "نوع القضية", { min: 2, max: 160 });
    const clientName = cleanString(raw.clientName, "اسم الموكل", { min: 2, max: 200 });
    const courtCircuit = cleanString(raw.courtCircuit, "الدائرة", { max: 200, required: false });
    const caseNumber = cleanString(raw.caseNumber, "رقم القضية", { max: 120, required: false });
    const otherParty = cleanString(raw.otherParty, "الخصم", { min: 2, max: 400 });
    const allParties = cleanMultiline(raw.allParties, "الأطراف والصفات", { max: Number.MAX_SAFE_INTEGER, required: false });
    const facts = correctLegalProse(cleanMultiline(raw.facts, "الوقائع", { min: 20, max: Number.MAX_SAFE_INTEGER }), [clientName, otherParty, allParties]);
    const requests = correctLegalProse(cleanMultiline(raw.requests, "الطلبات", { min: 5, max: Number.MAX_SAFE_INTEGER }), [clientName, otherParty, allParties]);
    const procedure = inferProceduralPosition(facts + "\n" + requests, clientName, otherParty);
    if (procedure.conflict && !available) throw new RequestError("تعارضت صفة الطرف أو صاحب الطعن في الوقائع. راجع من أقام الدعوى ومن تقدم بالطعن قبل إعداد الصحيفة.", 422);
    const court = cleanString(raw.court || procedure.court, "المحكمة", { min: 2, max: 200 });
    const partyRole = cleanString(raw.partyRole || procedure.partyRole, "الصفة", { min: 2, max: 120 });
    const legalIssues = cleanMultiline(raw.legalIssues, "المسائل القانونية", { max: Number.MAX_SAFE_INTEGER, required: false });
    const conversationTranscript = cleanMultiline(raw.conversationTranscript, "تفريغ المحادثة", { max: Number.MAX_SAFE_INTEGER, required: false });
    const conversationSummary = cleanMultiline(raw.conversationSummary, "ملخص المحادثة", { max: Number.MAX_SAFE_INTEGER, required: false });
    const assistantResearch = cleanMultiline(raw.assistantResearch, "تحليل المساعد", { max: Number.MAX_SAFE_INTEGER, required: false });
    const extraFields: Record<string,string> = {};
    for (const [key,label] of Object.entries(pleadingFields)) extraFields[key] = cleanMultiline(raw[key],label,{max: Number.MAX_SAFE_INTEGER,required:false});
    const documentKind = cleanString(raw.documentKind,"صيغة المستند",{max:30,required:false});
    if (documentKind && !["auto","claim","appeal","memorandum"].includes(documentKind)) throw new RequestError("صيغة المستند غير صحيحة.");
    const caseStage = cleanString(raw.caseStage,"مرحلة القضية",{max:300,required:false});
    const legalRoute=resolveLegalDraftingRoute({...extraFields,caseType,court,courtCircuit,partyRole,documentKind,caseStage,requests,facts,clientName,otherParty,caseNumber});
    if(legalRoute.status!=="ready") throw Object.assign(new RequestError(legalRoute.question,422),{stage:"legal_route_review",missingFacts:[{key:"legal.route",question:legalRoute.question}],legalRoute:legalRouteSummary(legalRoute)});
    const matter = assessMatterFacts(facts + " " + requests + " " + allParties);
    if (!matter.ready && !available) throw Object.assign(new RequestError("قبل إعداد المذكرة، يلزم توضيح الوقائع: " + matter.missing.map(g => g.ar).slice(0, 3).join(" "), 422), { stage: "fact_clarification", missingFacts: matter.missing.map(g => ({ key: g.key, question: g.ar })) });
    return { caseType, clientName, court, courtCircuit, caseNumber, otherParty, partyRole, allParties, facts, requests, legalIssues, conversationTranscript, conversationSummary, assistantResearch, extraFields, documentKind, caseStage, legalRoute, preparationNotes: preparation?.notes || [] };
}
