import { inferProceduralPosition } from "./procedural-position";

export function recogniseMemoProcedure(fields: Record<string, string>, previous: Record<string, string> = {}) {
  const position = inferProceduralPosition(`${fields.facts || ""}\n${fields.requests || ""}`, fields.clientName, fields.otherParty);
  const next = { ...fields };
  const automatic: Record<string, string> = {};
  for (const key of ["partyRole", "court"] as const) {
    const inferred = position.conflict || position.needsActor ? "" : position[key];
    // A confirmed manual correction survives later recognition. Replace only
    // empty values or a value this journey itself previously supplied.
    if (!next[key] || next[key] === previous[key]) {
      next[key] = inferred;
      automatic[key] = inferred;
    }
  }
  if (next.court !== fields.court) next.courtCircuit = "";
  return { fields: next, automatic, position };
}

export function initialMemoStep(fromAssistant: boolean) { return fromAssistant ? 1 : 0; }
export function nextMemoStep(step: number, fromAssistant: boolean): number | null {
  if (step === 0) return fromAssistant ? 1 : 2;
  return step === 1 && !fromAssistant ? 2 : null;
}

/** Prefer an explicit, uncontradicted role in the visitor's original story on the initial review only. */
export function retainExplicitAppealRole(fields: Record<string, string>, story: string, step: number) {
  if (step !== 0) return fields;
  const fold = (value: string) => value.normalize("NFKC").replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/[\u064b-\u065fـ]/g, "");
  const position = inferProceduralPosition(story, fields.clientName, fields.otherParty);
  if (position.level !== "appeal" || !position.partyRole || position.conflict || position.needsActor ||
      !position.evidence.some(e => /(?:^|\s)(?:انا|انني|موكلي|موكلتي)\s+(?:ال)?(?:(?:مشتري(?:ه)?|مورد(?:ه)?|بائع(?:ه)?|مقاول(?:ه)?|شريك(?:ه)?)\s+و\s*(?:ال)?)?مستانف/.test(fold(e)))) return fields;
  const next = { ...fields, partyRole: position.partyRole };
  const rows = (fields.allParties || "").split("\n").filter(Boolean);
  if (fields.clientName && fields.otherParty && rows.length === 2 && rows.every(r => r.includes(" — "))) {
    const names = rows.map(r => r.slice(0, r.lastIndexOf(" — ")).trim());
    if (names.includes(fields.clientName) && names.includes(fields.otherParty)) {
      const respondent = next.partyRole.includes("ضد");
      next.allParties = rows.map((row, i) => {
        if (names[i] === fields.clientName) return names[i] + " — " + next.partyRole;
        const role = row.slice(row.lastIndexOf(" — ") + 3).trim();
        if (!fold(role).startsWith("مستانف") || role.includes("ضد") !== respondent) return row;
        const female = /^مستأنفة|ضدها$/.test(role) || /(?:^|\s)(?:شركه|مؤسسه|جمعيه|هيئه|وزاره)(?:\s|$)/.test(fold(names[i]));
        const opposite = respondent ? (female ? "مستأنفة" : "مستأنف") : (female ? "مستأنف ضدها" : "مستأنف ضده");
        return names[i] + " — " + opposite;
      }).join("\n");
    }
  }
  return next;
}
