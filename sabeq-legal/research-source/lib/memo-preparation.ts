import { inferProceduralPosition } from "./procedural-position";
import { resolveLegalDraftingRoute, legalRouteSummary } from "./legal-drafting-routes";

export const availableEvidenceMode = "available_evidence";
const required = { caseType: "نوع القضية", court: "المحكمة", clientName: "اسم مقدم المذكرة", otherParty: "اسم الطرف الآخر", partyRole: "الصفة", requests: "الطلبات" };
const text = (value: unknown) => typeof value === "string" ? value.trim() : "";
const present = (value: unknown) => text(value) && !/^\[.*غير (?:مذكور|مذكورة|واردة)/.test(text(value));

export function preparationContext(raw: Record<string, unknown>) {
  // Assistant replies and summaries are never evidence for a missing identity.
  return [raw.facts, raw.requests, raw.allParties, raw.caseStory, raw.documentContext].map(text).filter(Boolean).join("\n\n");
}
export function prepareMemoDraft(raw: Record<string, unknown>, extracted: Record<string, unknown> = {}) {
  const input: Record<string, unknown> = { ...raw };
  const context = preparationContext(raw);
  // Never lose the original narrative when extraction is unavailable or partial.
  if (!present(input.facts)) input.facts = [raw.caseStory,raw.documentContext].map(text).filter(Boolean).join("\n\n");
  const proof = (value:string) => value.normalize("NFKC").replace(/[٠-٩۰-۹]/g,c=>String("٠١٢٣٤٥٦٧٨٩".includes(c)?"٠١٢٣٤٥٦٧٨٩".indexOf(c):"۰۱۲۳۴۵۶۷۸۹".indexOf(c))).replace(/\s+/g," ");
  const identity = new Set(["clientName", "otherParty", "caseNumber", "judgmentNumber", "judgmentDate", "notificationDate", "hearingDate"]);
  for (const [key, value] of Object.entries(extracted)) {
    if (present(input[key]) || !text(value)) continue;
    // Reject a model-supplied identity/date that has no literal support.
    if (identity.has(key) && !proof(context).includes(proof(text(value)))) continue;
    input[key] = text(value);
  }
  const position = inferProceduralPosition(`${text(input.facts)}\n${text(input.requests)}`, text(input.clientName), text(input.otherParty));
  if (!position.conflict && !position.needsActor) for (const key of ["partyRole", "court"] as const) if (!present(input[key]) && position[key]) input[key] = position[key];
  const missingFields: string[] = [];
  for (const [key, label] of Object.entries(required)) if (!present(input[key])) {
    missingFields.push(label);
    input[key] = `[${label} غير مذكور في المدخلات]`;
  }
  input.draftMode = availableEvidenceMode;
  if (!text(input.documentKind) && missingFields.length) input.documentKind = "memorandum";
  const legalRoute=resolveLegalDraftingRoute(Object.fromEntries(Object.entries(input).map(([key,value])=>[key,text(value)])));
  return { input, missingFields, legalRoute:legalRouteSummary(legalRoute), routeQuestions:legalRoute.status==="ready"?[]:[{key:"legal.route",question:legalRoute.question}], notes: [
    ...missingFields.map(label => `${label}: غير متاح في المدخلات؛ تتولى المجموعة مراجعته قبل الاعتماد.`),
    ...(position.conflict ? ["توجد صفات إجرائية متعارضة تحتاج مراجعة المجموعة؛ لم تُستنتج صفة بديلة."] : []),
    ...(legalRoute.status!=="ready"?[legalRoute.question]:[]),
  ] };
}

