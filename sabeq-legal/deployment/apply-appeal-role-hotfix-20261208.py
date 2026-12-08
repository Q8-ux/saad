"""Reproducible, rollback-safe correction to the verified public Sabeq client."""
from hashlib import sha256
from pathlib import Path
import sys

BASE = "ec4571cd0ff5a6b8f540b844d913d70b50a8a3787f50f7b69bb917b88ff6e60b"
src, dst = map(Path, sys.argv[1:])
if src.resolve() == dst.resolve():
    raise SystemExit("Keep the old asset available for rollback.")
payload = src.read_bytes()
if sha256(payload).hexdigest() != BASE:
    raise SystemExit("Baseline public asset hash differs; no edit.")
js = payload.decode("utf8")
changes = [
    (
      "r=n&&!Qt(t,n.index)?Yt(n[1]):"+chr(96)*2+";",
      r'''apCombined=/(?:^|\s)(?:انا|انني|موكلي|موكلتي)\s+(?:ال)?(?:مشتري(?:ه)?|مورد(?:ه)?|بائع(?:ه)?|مقاول(?:ه)?|شريك(?:ه)?)\s+و\s*((?:ال)?مستانف(?:ه)?(?:\s+ضد(?:ها|ه))?)\s*(?:في (?:هذه )?(?:القضيه|الدعوي))?$/.exec(t),r=n&&!Qt(t,n.index)?Yt(n[1]):apCombined&&!/(?:^|\s)(?:لو|اذا|لست|ليس|لم|لن|لا|في حال)(?:\s+[^،؛.!?\n]{0,24})?\s*$/.test(t.slice(0,apCombined.index))?Yt(apCombined[1].replace(/\s+/g," ")):'';'''
    ),
    (
      "l&&(c=_(l)),c&&(p.push({level:i,side:c,raw:e}),u(e))",
      r'''l&&(c=_(l));const apVerb=/^(?:استانفت|طعنت)(?!نا)/.exec(o[0]);if(!l&&apVerb&&(/^(?:و?هي|(?:ال)?(?:شركه|مؤسسه|جمعيه|هيئه|وزاره|محكمه|نيابه|مستانفه|مدعيه))(?:\s|$)/.test(r.slice(o.index+apVerb[0].length).trim())||/(?:^|\s)(?:هي|الشركه|المؤسسه|الجمعيه|الهيئه|الوزاره|المحكمه|النيابه|المستانفه|المدعيه)$/.test(a))){m=i;c=null}c&&(p.push({level:i,side:c,raw:e}),u(e))'''
    )
    ,(
       "E===2),T.signal.aborted||!me.current)return;C(x),Ye(x.facts",
       r'''E===2),T.signal.aborted||!me.current)return;if(E===0){const apFold=v=>String(v).normalize("NFKC").replace(/[أإآٱ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه").replace(/[\u064b-\u065fـ]/g,"");const q=mn(o,x.clientName,x.otherParty);if(q.level==="appeal"&&q.partyRole&&!q.conflict&&!q.needsActor&&q.evidence.some(e=>/(?:^|\s)(?:انا|انني|موكلي|موكلتي)\s+(?:ال)?(?:(?:مشتري(?:ه)?|مورد(?:ه)?|بائع(?:ه)?|مقاول(?:ه)?|شريك(?:ه)?)\s+و\s*(?:ال)?)?مستانف/.test(apFold(e)))){const reliable=q.partyRole;const both=String(x.allParties||"").split("\n").filter(Boolean);if(x.clientName&&x.otherParty&&both.length===2&&both.every(v=>v.includes(" — "))){const names=both.map(v=>v.slice(0,v.lastIndexOf(" — ")).trim());if(names.includes(x.clientName)&&names.includes(x.otherParty)){const isRespondent=reliable.includes("ضد");x.allParties=both.map((v,i)=>{const listed=v.slice(v.lastIndexOf(" — ")+3).trim();if(names[i]===x.clientName)return names[i]+" — "+reliable;if(listed&&apFold(listed).startsWith("مستانف")&&listed.includes("ضد")===isRespondent){const female=/^(?:مستأنفة)|ضدها$/.test(listed)||/(?:^|\s)(?:شركه|مؤسسه|جمعيه|هيئه|وزاره)(?:\s|$)/.test(apFold(names[i]));return names[i]+" — "+(isRespondent?(female?"مستأنفة":"مستأنف"):(female?"مستأنف ضدها":"مستأنف ضده"));}return v;}).join("\n");}}x.partyRole=reliable;_.current={..._.current,partyRole:reliable};}}C(x),Ye(x.facts'''
    )
]
for before, after in changes:
    if js.count(before) != 1:
        raise SystemExit("Expected exactly one classifier edit; no publication.")
    js = js.replace(before, after, 1)
encoded = js.encode("utf8")
dst.write_bytes(encoded)
print(sha256(encoded).hexdigest())
