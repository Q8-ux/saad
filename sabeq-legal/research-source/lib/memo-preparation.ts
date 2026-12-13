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
export function labelledFields(raw: Record<string, unknown>) {
  const groups = new Map<string, Set<string>>();
  const labels: Record<string,string> = {"المدعي":"originalPlaintiff","المدعية":"originalPlaintiff","المدعى عليه":"originalDefendant","المدعى عليها":"originalDefendant","المحكمة":"court","الدائرة":"courtCircuit","نوع الدعوى":"caseType","نوع القضية":"caseType","صفتي":"partyRole","الصفة":"partyRole","مقدم المذكرة":"clientName","الخصم":"otherParty"};
  for (const line of preparationContext(raw).split(/[\n؛]/)) {
    const pair = line.trim().match(/^([^:：]{2,24})\s*[:：]\s*([^:：،]{2,180})$/u);
    if (!pair) continue;
    const key = labels[pair[1].trim()];
    if (!key || typeof key !== "string") continue;
    if (!groups.has(key)) groups.set(key,new Set());
    groups.get(key)!.add(pair[2].trim());
  }
  const fields: Record<string,string> = {};
  for (const [key, values] of groups) if (values.size === 1) fields[key] = [...values][0];
  const role = text(raw.partyRole) || fields.partyRole;
  const plaintiff = /^(?:ال)?مدعي(?:ة)?$/.test(role);
  const defendant = /^(?:ال)?مدعى عليه(?:ا)?$/.test(role);
  const {originalPlaintiff:a,originalDefendant:b} = fields;
  if (a && b && a !== b && (plaintiff || defendant)) {
    const [client,other] = plaintiff ? [a,b] : [b,a];
    if ((!present(raw.clientName) || text(raw.clientName) === client) && (!fields.clientName || fields.clientName === client)
      && (!present(raw.otherParty) || text(raw.otherParty) === other) && (!fields.otherParty || fields.otherParty === other)
      && !groups.has("clientName") && !groups.has("otherParty")) {
      fields.clientName = client; fields.otherParty = other;
    }
  }
  if (a && b && a !== b) fields.allParties = "المدعي: "+a+"\nالمدعى عليه: "+b;
  return {fields, ambiguous:[...groups.values()].some(group=>group.size>1)};
}

export function prepareMemoDraft(raw: Record<string, unknown>, extracted: Record<string, unknown> = {}) {
  const input: Record<string, unknown> = { ...raw };
  const context = preparationContext(raw);
  const identity = new Set(["clientName", "otherParty", "caseNumber", "judgmentNumber", "judgmentDate", "notificationDate", "hearingDate"]);
  const {fields, ambiguous} = labelledFields(raw);
  if (!present(input.facts) && text(raw.caseStory)) input.facts = text(raw.caseStory);
  for (const [key, value] of Object.entries(ambiguous ? {} : {...extracted,...fields})) {
    if (key === "documentKind" || key === "draftMode") continue;
    if (present(input[key]) || !text(value)) continue;
    // Reject a model-supplied identity/date that has no literal support.
    if (identity.has(key) && !context.normalize("NFKC").includes(text(value).normalize("NFKC"))) continue;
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
    ...(ambiguous ? ["تعارضت بيانات القضية؛ يلزم فصل القضايا ومراجعة الحقول قبل الاعتماد."] : []),
    ...missingFields.map(label => `${label}: غير متاح في المدخلات؛ تتولى المجموعة مراجعته قبل الاعتماد.`),
    ...(position.conflict ? ["توجد صفات إجرائية متعارضة تحتاج مراجعة المجموعة؛ لم تُستنتج صفة بديلة."] : []),
    ...(legalRoute.status!=="ready"?[legalRoute.question]:[]),
  ] };
}
