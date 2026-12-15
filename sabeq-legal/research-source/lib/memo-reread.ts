const fields = ["clientName","otherParty","partyRole","court","caseType","caseNumber","facts","requests"] as const;
type Field = typeof fields[number];
type Reading = Record<Field,string> & { warnings:string[]; parties?:Array<{name:string;role:string}>; phone?:string };
const present = (value:string) => !!value?.trim() && !/^(?:\[?غير (?:مذكور|محدد|متوفر)|unknown|n\/a)/i.test(value.trim());

export function reviewPrompt(pass:number, missing:readonly Field[]) {
  if (!pass) return "";
  return (pass === 1 ? "أعد قراءة الأصل وراجع العناوين والهوامش وخاتمة الطلبات." : "طابق صفات الخصوم وتسلسل الوقائع مع منطوق الحكم والطلبات الحالية.")
    + " أعد استخراج جميع الحقول وركز على: " + missing.join(", ")
    + ". لا تنسب طلبات الخصم للموكل. لا تخمن، واترك غير المثبت فارغاً وسجل التعارض في الملاحظات. ";
}

export function extractionKey(primary:string, secondary:string|undefined, pass:number) {
  return (pass && secondary?.trim()) || primary;
}

export async function reread<T extends Reading>(read:(pass:number, missing:readonly Field[])=>Promise<T>, signal?:AbortSignal):Promise<T> {
  let best:T|undefined;
  let missing:Field[] = [...fields];
  for(let pass=0; pass<3; pass++) {
    signal?.throwIfAborted();
    try {
      const candidate = await read(pass, missing);
      signal?.throwIfAborted();
      const gaps = fields.filter(k=>!present(candidate[k]));
      // Never splice identities or requests across different readings.
      const prior:T|undefined = best;
      if (prior && (prior.parties?.some(person=>!candidate.parties?.some(p=>p.name===person.name && p.role===person.role)) ||
          (prior.phone && candidate.phone!==prior.phone) || fields.some(k=>present(prior[k]) && (!present(candidate[k]) ||
          prior[k].trim()!==candidate[k].trim())))) {
        best = {...prior,warnings:[...new Set([...prior.warnings,"اختلفت القراءات أو نقصت بيانات سابقة. راجع الأصل قبل الاعتماد."])]};
        continue;
      }
      if (!prior || gaps.length < missing.length) {
        best = candidate;
        if (prior) best.warnings = [...new Set([...prior.warnings,...candidate.warnings])];
        missing = gaps;
      }
      if (!missing.length) break;
    } catch(error) {
      signal?.throwIfAborted();
      const e = error as { upstreamStatus?:number; kind?:string };
      if (pass===2 || !(error instanceof SyntaxError || [401,403,429,502,503,504].includes(e?.upstreamStatus||0)
          || ["timeout","incomplete","empty_response"].includes(e?.kind||""))) {
        if (!best) throw error;
        break;
      }
    }
  }
  if (!best) throw new Error("No extraction result");
  return best;
}
