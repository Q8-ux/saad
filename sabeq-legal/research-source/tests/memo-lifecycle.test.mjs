import assert from 'node:assert/strict';
import test from 'node:test';
import {spawnSync} from 'node:child_process';
import {sandbox, sample} from './lifecycle-harness.mjs';

const origin = 'https://sabeq.example.test';
const endpoint = origin + '/api/legal/memo';
const fact = 'سدد المدعى عليه 1000 دينار بحوالة';
const application = 'بحسب العينة ' + fact + ' ويتعين مقارنة الحوالة بأصل الدين والتاريخ الذي حل فيه الأداء للتأكد من مقدار الباقي دون اعتماد مبلغ المطالبة كله أو افتراض أن الوفاء شمل كامل القرض.';
const opposing = 'قد يدفع الخصم بأن التحويل يخص تعاملا آخر لا صلة له بالمبلغ المتنازع عليه وأن صورة الإقرار تكفي لتأييد ما يطلبه دون تقديم أصل المستند.';
const answer = 'والرد أن رسالة الاستلام المذكورة في الوقائع تدعو إلى فحص الصلة بين الحوالة والقرض في ضوء توقيت كل منهما ومضمونه دون الجزم بما لم يعرض من مستندات.';
const grounds = [
  '1- الدفع باحتساب السداد الجزئي',
  application, opposing, answer,
  'تختلف قيمة الدين الموصوف في العينة عن المبلغ الوارد في طلب المدعي وتبقى الزيادة محل منازعة مستقلة عن أصل القرض إذ لا يستفاد من قبول أصل التعامل إقرار بصحة جميع المبالغ المطلوبة أو اتفاق على فوائد.',
  'ولا يصح أن يحسم غموض صورة الإقرار مسألة الرصيد في أي اتجاه قبل مقارنتها بالأصل الذي طلب تقديمه ومعرفة ما إذا كان يتناول كامل المديونية أو ما بقي منها بعد الحوالة المذكورة.',
  'وينحصر أثر هذا الفحص في تحديد المبلغ الباقي في حدود الوقائع المتاحة فلا تحمل المنازعة في الزيادة على أنها إنكار للقرض ولا يفترض وفاء آخر لم يذكر في المدخلات الاصطناعية.',
].join('\n');
const sender = 'drafts@example.test';
const recipient = 'review@example.test';

function fixture(t, options = {}) {
  const h = sandbox(t);
  const {deps, load, sqlite, row} = h;
  const calls = [], mail = [], payments = [];
  const sources = options.noSource ? [] : [{documentId:1, title:'مرجع اصطناعي', text:'اختبار برمجي فقط'}];
  const markers = sources.length ? ['م1'] : [];
  const input = {...sample, informationConfirmed:true, contactPhone:'80000000', ...options.input};
  const security = load('@/lib/request-security');
  const pleading = load('@/lib/pleading-document');
  const draft = {
    facts:input.facts, requests:input.requests, grounds:grounds + (sources.length ? ' 【م1】' : ''),
    fields:Object.fromEntries(Object.keys(pleading.pleadingFields).map(key => [key,''])),
    factualNotes:[], legalResearchNotes:'',
  };
  async function generateText({schema, input:prompt}) {
    const fields = schema.properties;
    if (fields.clientRole) {
      calls.push('plan');
      return JSON.stringify({
        clientRole:input.partyRole, opponentRole:'مدعٍ', characterization:'مطالبة اصطناعية',
        issues:[{issue:'احتساب السداد', factQuote:fact, document:'حوالة غير مرفقة',
          sourceMarkers:markers, application, counterargument:opposing, response:answer,
          proposedRelief:input.requests, missing:''}],
        precedentMatches:[], missingFacts:[], researchGaps:sources.length ? [] : ['غياب المصدر'],
      });
    }
    if (fields.checks) {
      calls.push('audit');
      if (options.badAudit) return '{}';
      const {checkOptions, quoteOptions} = JSON.parse(prompt);
      const match = checkOptions.find(item => item.status === 'addressed');
      const key = text => quoteOptions.find(item => item.quote.includes(text))?.quoteKey;
      return JSON.stringify({
        checks:[{checkKey:match.checkKey, reason:'ربط السداد بالوقائع', substance:{
          opposingQuoteKey:key('قد يدفع الخصم'), responseQuoteKey:key('والرد أن'), sourceMarkers:markers,
        }}], roleConsistent:true, factsPreserved:true, reliefConsistent:true, unsupportedAssertions:[],
      });
    }
    if (!fields.grounds || !fields.facts) return h.deny('unexpected model stage');
    calls.push('draft');
    return options.malformed ? '{' : JSON.stringify(draft);
  }
  // The real Gmail encoder and delivery claim run against a fake vault and transport.
  sqlite.prepare("INSERT INTO management_vault(integration,sealed,updated_by) VALUES('gmail',?,'test')")
    .run(JSON.stringify({accountEmail:sender, refreshToken:'synthetic'}));
  Object.assign(deps, {
    'cloudflare:workers':{env:{GMAIL_SENDER_EMAIL:sender, MEMO_REVIEW_RECIPIENTS:recipient}},
    '@/lib/management-auth':{sealConfig:JSON.stringify, openConfig:JSON.parse, digest:async ()=>'synthetic',
      MANAGEMENT_HOME:origin+'/'},
    '@/lib/management-integrations':{SERVICE_ORIGIN:origin, operationEvent:async()=>{}},
    transport: async (url, init) => {
      if (url === 'https://oauth2.googleapis.com/token') return Response.json({access_token:'synthetic'});
      if (url !== 'https://gmail.googleapis.com/gmail/v1/users/me/messages/send') return h.deny('unexpected URL');
      const [headers, encoded] = Buffer.from(JSON.parse(init.body).raw,'base64url').toString().split('\r\n\r\n');
      const body = Buffer.from(encoded,'base64').toString();
      const saved = sqlite.prepare('SELECT id,status,output_text,error_code FROM management_memo_requests').get();
      mail.push({headers, body, saved});
      return options.mailTimeout ? new Response('',{status:503}) : Response.json({id:'abc123'});
    },
    '@/lib/request-security':{...security, enforceRateLimit:async()=>{}},
    '@/lib/public-auth':{requireMemoUserOrGuest:async()=>null},
    '@/lib/service-settings':{requireServiceEnabled:async()=>{}},
    '@/lib/service-records':{},
    '@/lib/openai':{generateText, openAIErrorResponse:()=>null,
      deriveLegalResearchPlan:async()=>({searchQueries:[],legalIssues:[]})},
    '@/lib/meta-memo-review':{MetaMemoReviewError:class extends Error {}, sequentialMemoRevision:'synthetic',
      reviewMetaMemo:async ({openaiDraft})=>({content:openaiDraft,model:'synthetic'})},
    '@/lib/text-runtime':{resolveTextEnvironment:async()=>({})},
    '@/lib/approved-templates':{loadApprovedTemplate:async()=>({
      info:{title:'قالب اختبار'}, definition:{paper:'A4',labels:{},clauses:{}},
    })},
    '@/lib/memorandum-reference-style':{selectDraftingReference:()=>({instructions:''})},
    '@/lib/legal-search':{searchLegalEvidenceAcross:async()=>sources, searchCassationEvidenceAcross:async()=>[],
      readHandoffEvidence:async()=>[], formatEvidence:JSON.stringify, isCassationEvidence:()=>false},
    '@/lib/legal-source-coverage':{formatSourceCoverage:()=>'',legalSourceCoverage:()=>({})},
    '@/lib/official-legislation':{officialVerificationSummary:()=>({})},
    '@/data/legal-sources/bound-text-review-status.json':{},
    '@/lib/sadad-payments':{reserveMemoPayment:async()=>({}), releaseMemoPayment:async()=>{},
      completeMemoPayment:async (_lease,result)=>payments.push(result.requestId)},
  });
  const route = load('@/app/api/legal/memo/route');
  async function submit() {
    const response = await route.POST(new Request(endpoint,{method:'POST',
      headers:{Origin:origin,'Content-Type':'application/json'},body:JSON.stringify(input)}));
    const body = await response.json();
    return {status:response.status,body,saved:row(body.requestId)};
  }
  const status = async id => (await route.GET(new Request(endpoint+'?id='+id))).json();
  return {...h, submit, status, input, calls, mail, payments, pleading};
}

test('accepted synthetic draft matches the saved record, status and single reviewer message', async t => {
  const h = fixture(t);
  const {status,body,saved} = await h.submit();
  assert.equal(status,200,JSON.stringify(body.review || body.error));
  assert.deepEqual(h.calls,['plan','draft','audit']);
  assert.equal(h.sqlite.prepare('SELECT count(*) n FROM management_memo_requests').get().n,1);
  assert.equal(body.caseQuality.humanReviewRequired,true);
  assert.equal(body.caseQuality.status,'review_required');
  assert.equal(saved.status,'needs_review');
  assert.equal(saved.error_code,'draft_generated');
  assert.equal(saved.output_text,body.memo);
  assert.ok(body.memo.includes(fact));
  assert.ok(body.memo.includes(h.input.requests));
  assert.equal(JSON.parse(saved.input_json).facts,h.input.facts);
  assert.deepEqual(await h.status(saved.id),{requestId:saved.id,status:'needs_review',hasDraft:true});
  assert.deepEqual(h.payments,[saved.id]);
  await h.load('@/lib/gmail').sendSavedDraft(saved.id);
  assert.equal(h.mail.length,1);
  const message = h.mail[0];
  assert.equal(message.saved.id,saved.id);
  assert.equal(message.saved.output_text,body.memo);
  assert.equal(message.saved.error_code,'draft_generated');
  assert.ok(message.body.includes(saved.output_text));
  assert.ok(message.body.includes('#memos?record='+saved.id));
  assert.ok(message.headers.split('\r\n').includes('To: '+recipient));
});

test('missing party and optional case fields stay explicit without inventing an identity', async t => {
  const h = fixture(t,{input:{otherParty:'', caseNumber:'', courtCircuit:'', allParties:'',
    facts:sample.facts.replace('ناصر الافتراضي','الطرف الآخر')}});
  const {status,body,saved} = await h.submit();
  assert.equal(status,200,body.error);
  const input = JSON.parse(saved.input_json);
  assert.equal(input.otherParty,'[اسم الطرف الآخر غير مذكور في المدخلات]');
  assert.equal(input.caseNumber,'');
  assert.ok(body.document.reviewNotes.some(note => note.includes('اسم الطرف الآخر')));
  assert.equal(saved.status,'needs_review');
  assert.equal(saved.output_text,body.memo);
  assert.doesNotMatch(saved.output_text,/ناصر الافتراضي|QA-20261125|غير متاح في المدخلات/);
  assert.ok(saved.output_text.includes(fact));
});

for (const [option, expected, stage] of [
  ['noSource',422,'source_review'], ['malformed',503,'openai_draft'], ['saveFailure',503,'saving'],
]) {
  test(option+' retains the input with no deliverable, payment completion or mail', async t => {
    const h = fixture(t,{[option]:true});
    if (option==='saveFailure') h.sqlite.exec(`
      CREATE TRIGGER reject_draft BEFORE UPDATE ON management_memo_requests
      WHEN NEW.output_text <> '' BEGIN SELECT RAISE(ABORT,'simulated failure'); END;`);
    const {status,body,saved} = await h.submit();
    assert.equal(status,expected,body.error);
    assert.equal(body.stage,stage);
    assert.equal(body.memo,undefined);
    assert.equal(JSON.parse(saved.input_json).facts,h.input.facts);
    assert.equal(saved.status,option==='noSource'?'needs_review':'failed');
    assert.equal(saved.output_text,'');
    assert.equal((await h.status(saved.id)).hasDraft,false);
    assert.deepEqual(h.payments,[]);
    assert.equal(h.mail.length,0);
  });
}

test('a rejected defense audit can retain a private candidate but must not notify reviewers', async t => {
  const h = fixture(t,{badAudit:true});
  const {status,body,saved} = await h.submit();
  assert.equal(status,422);
  assert.equal(body.stage,'defense_review');
  assert.equal(body.reviewDraftSaved,true);
  assert.equal(saved.error_code,'defense_review');
  assert.ok(saved.output_text.includes(fact));
  assert.equal(body.memo,undefined);
  assert.deepEqual(h.payments,[]);
  assert.equal(h.mail.length,0,'incomplete defense review reached the mail transport');
});

test('uncertain mail outcome preserves the saved draft without blind resend', async t => {
  const h = fixture(t,{mailTimeout:true});
  const {status,body,saved} = await h.submit();
  assert.equal(status,200);
  await h.load('@/lib/gmail').sendSavedDraft(saved.id,true);
  assert.equal(h.mail.length,1);
  const delivery = h.sqlite.prepare('SELECT sealed FROM management_vault WHERE integration=?').get('gmail-draft:'+saved.id);
  assert.equal(JSON.parse(delivery.sealed).status,'uncertain');
  assert.equal(h.row(saved.id).output_text,body.memo);
});

test('late failure and automatic retry cannot erase a draft or replace a manual revision', async t => {
  const h = fixture(t);
  const {saved} = await h.submit();
  const {finishMemoRequest} = h.load('@/lib/memo-requests');
  await finishMemoRequest(saved.id,'failed','','late_failure');
  assert.deepEqual(h.row(saved.id),saved);
  h.sqlite.prepare("UPDATE management_memo_requests SET output_text=?,error_code='manual_revision' WHERE id=?")
    .run('نسخة المراجع الاصطناعية',saved.id);
  const manual = h.row(saved.id);
  await finishMemoRequest(saved.id,'needs_review','نص تلقائي متأخر','draft_generated');
  assert.deepEqual(h.row(saved.id),manual);
  assert.equal(h.mail.length,1);
});

test('real DOCX and printable HTML reproduce the saved Arabic draft in order', async t => {
  const h = fixture(t);
  const {status,body,saved} = await h.submit();
  assert.equal(status,200);
  const html = h.pleading.renderPleadingHtml(body.document);
  const docx = h.load('@/lib/pleading-docx').exportPleadingDocx(body.document);
  const result = spawnSync('python',['-c',`
import io,sys,zipfile,xml.etree.ElementTree as ET,json
with zipfile.ZipFile(io.BytesIO(sys.stdin.buffer.read())) as z:
    assert z.testzip() is None
    for name in ['[Content_Types].xml','_rels/.rels','word/document.xml']:
        root=ET.fromstring(z.read(name))
    ns={'w':'http://schemas.openxmlformats.org/wordprocessingml/2006/main'}
    size=root.find('.//w:pgSz', ns)
    assert [size.get('{'+ns['w']+'}'+key) for key in ('w','h')]==['11906','16838']
    assert root.find('.//w:bidi', ns) is not None and root.find('.//w:rtl', ns) is not None
    print(json.dumps(' '.join(n.text or '' for n in root.findall('.//w:t',ns))))
`],{input:docx, encoding:'utf8'});
  assert.equal(result.status,0,result.stderr);
  assert.match(html,/<html lang="ar" dir="rtl">/);
  assert.match(html,/footer\{display:none/);
  assert.match(html,/@page\s*\{size:A4/);
  const normalize = s => s.replace(/\s+/gu,' ').trim();
  const printable = html.split(/<body[^>]*>/)[1].replace(/<footer>\d+<\/footer>/g,'').replace(/<[^>]+>/g,' ');
  for (const text of [JSON.parse(result.stdout),printable]) {
    assert.equal(normalize(text),normalize(saved.output_text));
    assert.doesNotMatch(text,/【م\d+】|\[م\d+\]|example\.test|draft_generated/);
    assert.ok(text.includes('الوقائع'));
    assert.ok(text.indexOf('الوقائع') < text.indexOf('الدفوع وأوجه الدفاع'));
    assert.ok(text.indexOf('الدفوع وأوجه الدفاع') < text.indexOf('الطلبات'));
  }
});

test('a simultaneous manual edit must not produce a successful receipt for a discarded draft', async t => {
  const h = fixture(t);
  h.sqlite.exec(`
    CREATE TRIGGER supervisor_won AFTER INSERT ON management_memo_requests BEGIN
      UPDATE management_memo_requests SET output_text='تعديل المشرف الاصطناعي',
        status='needs_review',error_code='manual_revision' WHERE id=NEW.id;
    END;`);
  const {status,body,saved} = await h.submit();
  assert.equal(saved.output_text,'تعديل المشرف الاصطناعي');
  assert.equal(saved.error_code,'manual_revision');
  assert.equal(h.mail.length,0);
  assert.deepEqual({conflict:status===409, returnedDraft:body.memo!==undefined, completions:h.payments.length},
    {conflict:true, returnedDraft:false, completions:0},
    'lost save must signal conflict before returning a draft or completing payment');
});

if (process.env.SABEQ_PRINT_PDF === '1') {
  test('Chromium offline PDF has A4 pages, Arabic sections and the final request', async t => {
    const h = fixture(t);
    const {status,body} = await h.submit();
    assert.equal(status,200);
    const result = spawnSync('python',['-c',`
from playwright.sync_api import sync_playwright
import fitz, sys, os, re, unicodedata
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'))
    page = browser.new_page(offline=True, java_script_enabled=False)
    page.route('**/*',lambda route: route.abort())
    page.set_content(sys.stdin.read())
    pdf = page.pdf(prefer_css_page_size=True)
    browser.close()
with fitz.open(stream=pdf, filetype='pdf') as doc:
    assert doc.page_count
    for p in doc:
        assert abs(p.rect.width-595)<2 and abs(p.rect.height-842)<2
        assert p.get_text().strip(), 'empty page'
    text = ''.join(p.get_text() for p in doc)
    text = re.sub(r'[^ء-ي]', '', unicodedata.normalize('NFKC',text))
    for token in ('الوقائع','الدفوع','الطلبات','غرامات','أخرى'):
        assert token in text or token[::-1] in text, token
`],{input:h.pleading.renderPleadingHtml(body.document), encoding:'utf8',timeout:30000});
    assert.equal(result.status,0,result.stderr || result.error?.message);
  });
}
