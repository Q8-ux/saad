(() => {
  'use strict';
  const SERVICE = 'https://sabeq-legal-public.centrino.chatgpt.site';
  const API = SERVICE + '/api/management/';
  const SESSION = 'sabeq-management-session';
  const RECORD = 'sabeq-admin-record';
  const app = document.getElementById('app');
  const dialog = document.getElementById('detail');
  const detail = document.getElementById('detail-content');
  const labels = { forms:'الصيغ الجاهزة', paths:'المسارات والربط', site:'محتوى الموقع', services:'خدمات الموقع', bookings:'طلبات الاستشارة', legislation:'التشريعات', programmer:'المبرمج الاقتصادي', payments:'دفع سداد', overview:'نظرة عامة', memos:'مشروع المذكرات', inbox:'البريد والرسائل', notifications:'التنبيهات', users:'إدارة المستخدمين', mailboxes:'إدارة البريد', commands:'أوامر المتابعة', updates:'تحديثات النظام', whatsapp:'واتساب المكتب', mail:'ربط البريد' };
  const descriptions = { forms:'مسودات مفرغة مصنفة حسب نوع المستند، بحقول تستكمل لقضية جديدة.', paths:'حالة المسارات والربط مع مصدر بيانات سابق.', site:'تحرير محتوى الموقع وهويته.', services:'تفعيل وإيقاف خدمات الموقع.', bookings:'متابعة طلبات الاستشارة.', legislation:'أرشيف التشريعات ومراجعات الصور والسريان ومصادر الاستناد.', programmer:'تشخيص الأخطاء ومراجعة الكود واقتراح اختبارات من داخل لوحة الإدارة.', payments:'إعداد بوابة سداد ورسوم المذكرات ومتابعة المدفوعات المتحققة.', overview:'متابعة أعمال المكتب وطلبات الموقع من مركز مستقل.',memos:'ملف مستقل لكل طلب، يجمع المدخلات والردود المحفوظة ونسخ التعديل، مع إشعارات المتابعة.',inbox:'رسائل نموذج الموقع والبريد الوارد المتصل.',notifications:'أحداث العملاء والتكاملات، مع حفظ حالة القراءة.',users:'حسابات مستخدمي الموقع وحالتها وحدود الخدمات.',mailboxes:'صناديق بريد المكتب المستقلة وإنشاؤها وإدارة حالتها.',commands:'سجّل التكليفات وتابع حالة تنفيذها داخل المكتب.',updates:'سجل التغييرات المنشورة وحالة مصادر البيانات.',whatsapp:'ضبط OpenWA وربط رقم المكتب واستقبال أحداث الاتصال.',mail:'متابعة البريد الوارد وربطه بالمكتب.' };
  const states = { deleted:'في سلة المحذوفات', draft:'مسودة مفرغة', retryable:'أعد المحاولة — لم تنشأ فاتورة',sandbox_closed:'اختبار مؤرشف', paid:'مدفوع ومتحقق',consumed:'مذكرة مكتملة',generating:'جارٍ توليد المذكرة',creating:'إنشاء الفاتورة',uncertain:'يحتاج تحققاً — لا تدفع مجدداً', new:'جديد',read:'مقروء',archived:'مؤرشف',running:'قيد التنفيذ',pending:'بانتظار التنفيذ',completed:'مكتمل',blocked:'متعثر',generated:'تم الإنشاء',needs_review:'بانتظار المراجعة',needs_information:'قيد إعداد المذكرة',failed:'تعذر التنفيذ',cancelled:'ملغي',ready:'متصل',created:'أُنشئت الجلسة',initializing:'جارٍ الاتصال',qr_ready:'بانتظار مسح QR',authenticating:'جارٍ الربط',disconnected:'غير متصل',action_required:'يحتاج تدخلاً',active:'نشط',suspended:'موقوف',unconfigured:'غير مهيأ',untested:'لم يُختبر',gateway_reachable:'البوابة متاحة',guest:'ضيف',user:'مستخدم مسجل' };
  const paths = {legislation:'M4 3h7v18H4z M14 3h6v18h-6z M6 7h3 M16 7h2',programmer:'M8 5l-6 7 6 7 M16 5l6 7-6 7 M14 3l-4 18',users:'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M17 3a4 4 0 0 1 0 8 M22 21v-2a4 4 0 0 0-3-3.8',mailboxes:'M3 5h18v15H3z M3 6l9 7 9-7 M7 3h10',logout:'M9 4H4v16h5 M14 8l4 4-4 4 M8 12h10',overview:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',memos:'M7 3h7l4 4v14H7z M14 3v5h5 M10 12h5 M10 16h5',inbox:'M3 5h18v14H3z M3 6l9 7 9-7',notifications:'M6 17h12l-2-3V9a4 4 0 0 0-8 0v5z M10 21h4',commands:'M9 5h11v16H4V5h2 M8 3h8v4H8z M8 12h8 M8 16h5',updates:'M3 12a9 9 0 1 0 3-6 M3 3v6h6 M12 7v6l4 2',whatsapp:'M21 11a9 9 0 0 1-13 8l-5 2 1-5A9 9 0 1 1 21 11z M8 7c0 5 3 8 8 8 M8 7l2 3-1 1 M16 15l-3-2-1 1',mail:'M4 4h16v16H4z M4 6l8 6 8-6',refresh:'M20 7v5h-5 M4 17v-5h5 M6 7a7 7 0 0 1 12-1l2 3 M18 17a7 7 0 0 1-12 1l-2-3',menu:'M3 6h18 M3 12h18 M3 18h18',shield:'M12 3l8 3v6c0 5-8 9-8 9s-8-4-8-9V6z M8 12l3 3 5-6'};
  Object.assign(labels,{analytics:'تحليلات الموقع'});
  Object.assign(descriptions,{analytics:'إحصاءات الزيارات الفعلية المجمعة من الخادم ومؤشرات أعمال التصحيح.'});
  paths.analytics='M4 20h16 M6 16v-5 M12 16V4 M18 16V8';
  const icon = name => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name] || paths.memos}"/></svg>`;
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const privateActorLabel = (value,fallback='الإدارة') => String(value||'').includes('@')?fallback:String(value||fallback);
  const date = value => { if(!value)return '—';const d=new Date(String(value).includes('T')?value:String(value).replace(' ','T')+'Z');return Number.isNaN(d.getTime())?'—':new Intl.DateTimeFormat('ar-KW',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Kuwait'}).format(d); };
  const n = value => new Intl.NumberFormat('ar-KW').format(Number(value || 0));
  function memoModifiedTime(row) {
    const parse=value=>{const text=String(value||'');return Date.parse(text.includes('T')?text:text.replace(' ','T')+'Z')||0;};
    return parse(row.updated_at)||parse(row.created_at);
  }
  function memoOrigin(row) {
    if(row.source==='official') return 'الموقع الرسمي — أرشيف سابق';
    const origin=String(row.origin||'');
    if(origin==='chatgpt-mcp') return 'مسودة من المحادثة';
    if(/^https:\/\/q8-ux\.github\.io(?::443)?(?:\/|$)/.test(origin)) return 'الموقع التجريبي';
    if(/^https:\/\/(?:www\.)?sabeq\.legal(?::443)?(?:\/|$)/.test(origin)) return 'الموقع الرسمي';
    return String(row.id||'').startsWith('legacy:')?'أرشيف المذكرات':'الموقع الحالي';
  }
  const badge = (value, type) => `<span class="badge ${esc(type || (/failed|blocked|cancelled|disconnected/.test(value)?'error':/needs_|pending|unconfigured|untested/.test(value)?'warning':''))}">${esc(states[value] || value)}</span>`;
  const memoHasOutput = (memo) => memo.has_output===1||memo.has_output===true||Boolean(String(memo.output_text||'').trim());
  const memoWithoutDraft = (memo) => memo.status==='needs_review'&&!memoHasOutput(memo);
  const memoHasCheckpoint = (memo) => memo.has_checkpoint===1||memo.has_checkpoint===true||Boolean(memo.generationCheckpoint&&memo.generationCheckpoint.kind!=='intake_working_copy');
  const memoStatusBadge = (memo) => memo.status==='needs_information'?badge(memoHasOutput(memo)?'needs_review':'needs_information'):!memoHasOutput(memo)&&memoHasCheckpoint(memo)?badge('قيد استكمال المسودة','warning'):memoWithoutDraft(memo)?badge('قيد إعداد المذكرة','warning'):badge(memo.status);
  function memoFailureReason(memo) {
    if(!memoHasOutput(memo)&&memoHasCheckpoint(memo))return {title:'نص أولي محفوظ للاسترداد — لم تكتمل الفحوص',explanation:'حُفظت نسخة خاصة من كتابة المحرك. لم تُعتمد كمذكرة مكتملة، ولم تُرسل أو تُصرف عليها الدفعة. بيانات الطلب الأصلية لم تتغير.',action:'افتح نسخة الاسترداد أسفل الطلب وراجع السبب والمرحلة قبل إعادة التوليد. وجود النص لا يثبت صحة أسانيده أو اكتمال الدفوع.'};
    if(memoWithoutDraft(memo)){
      if(memo.error_code==='source_review')return {title:'الأسانيد غير مكتملة — لا توجد مسودة',explanation:'الطلب محفوظ ولم تُسلّم مذكرة. لم تجتز الأسانيد مرحلة التحقق.',action:'راجع نتيجة البحث في المصدر المعتمد قبل إعادة التوليد.'};
      if(memo.error_code==='defense_review')return {title:'لم يكتمل فحص الدفوع',explanation:'لم تُحفظ مسودة لأن فحص اتساق الدفوع مع الوقائع والطلبات لم يكتمل.',action:'راجع نتيجة فحص الدفوع قبل إعادة التوليد.'};
      if(memo.error_code==='document_review')return {title:'لم يجتز النص فحص اكتمال المستند',explanation:'لم تُحفظ مسودة بعد فحص بنية المستند وأجزائه.',action:'راجع نتيجة فحص المستند وحدد القسم غير المكتمل قبل إعادة التوليد.'};
      if(memo.error_code==='legal_route_review')return {title:'لم يجتز الطلب فحص مسار القضية',explanation:'لم تُحفظ مسودة بعد فحص ملاءمة مسار القضية وصيغة المستند.',action:'راجع المسار وصيغة المستند المسجلين قبل إعادة التوليد.'};
      return {title:'لم يُسجّل سبب محدد',explanation:'بيانات الطلب محفوظة، لكن لا يوجد نص مذكرة للمراجعة.',action:'راجع سجل التشغيل قبل إعادة التوليد.'};
    }
    if(memo.status!=='failed')return null;
    if(memo.error_code==='meta_configuration')return {title:'ربط مراجع Meta غير مكتمل',explanation:'حُفظ الطلب، لكن مفتاح مراجع Meta أو إعداد نموذجه غير مهيأ. لم تُعتمد مذكرة.',action:'افتح ربط مراجع Meta وأكمل اختبار وحفظ وتفعيل الربط قبل إعادة التوليد.'};
    if(/^meta_(?:authentication|rate_limit|timeout|unavailable|incomplete)$/.test(memo.error_code||''))return {title:'تعذرت مراجعة Meta',explanation:'لم تكتمل المراجعة الثانية للمسودة. بقيت بيانات الطلب محفوظة دون اعتماد النتيجة.',action:'راجع حالة ربط Meta واختبار الاتصال ثم أعد التوليد بعد معالجة السبب.'};
    if(memo.error_code==='input_language_review')return {title:'تعذر التحقق من لغة المدخلات',explanation:'أوقف الفحص تحويل النص لأن حفظ الأسماء أو الأرقام أو الرموز لم يتأكد.',action:'راجع النص والرموز الأصلية قبل إعادة التوليد. بيانات الطلب محفوظة.'};
    if(memo.error_code==='pipeline_timeout')return {title:'انتهت مهلة المعالجة',explanation:'لم تكتمل معالجة الطلب ضمن المهلة؛ لا يثبت ذلك خللاً في محتوى القضية.',action:'راجع زمن المرحلة في سجل التشغيل قبل إعادة التوليد.'};
    if(memo.error_code==='openai_billing')return {title:'رصيد OpenAI أو حد الإنفاق',explanation:'رفض OpenAI الطلب بسبب رصيد API أو حصة الاستخدام أو حد الإنفاق للحساب أو المشروع المرتبط بالمفتاح.',action:'لن تفيد إعادة المحاولة قبل معالجة الرصيد أو الحد في حساب OpenAI الصحيح. بعد تفعيله، راجع بيانات الطلب ثم أعد التوليد.',billing:true};
    if(memo.error_code==='openai_rate_limit')return {title:'كثرة الطلبات مؤقتاً',explanation:'بلغت طلبات OpenAI حد السرعة المؤقت. هذا يختلف عن نفاد الرصيد.',action:'انتظر قليلاً ثم أعد المحاولة دون إرسال طلبات متزامنة.'};
    return {title:'تعذر التوليد — يلزم فحص فني',explanation:'لم يكتمل تنفيذ الطلب. لا يحدد الرمز المحفوظ وحده سبباً مؤكداً يمكن عرضه هنا.',action:'راجع سجل التشغيل ومرحلة التوقف قبل تكرار التوليد.'};
  }
  function memoFailureSummary(memo) {
    const reason=memoFailureReason(memo);
    return reason?`<small>${esc(reason.title)}</small>`:'';
  }
  function memoFailureNotice(memo) {
    const reason=memoFailureReason(memo);
    if(!reason)return '';
    const links=reason.billing&&manager?.role==='administrator'?'<div class="actions"><a href="https://platform.openai.com/settings/organization/billing" target="_blank" rel="noopener noreferrer">رصيد وفوترة OpenAI</a><a href="https://platform.openai.com/settings/organization/limits" target="_blank" rel="noopener noreferrer">حدود استخدام OpenAI</a></div>':'';
    const heading=memoWithoutDraft(memo)?'سبب عدم حفظ المسودة':'سبب تعذر التنفيذ';
    return `<section class="record-section" aria-label="${heading}"><h3>${heading}</h3><div class="banner error" role="alert"><strong>${esc(reason.title)}</strong><p>${esc(reason.explanation)}</p></div><p>${esc(reason.action)}</p>${links}<p class="service-status">بيانات الطلب المحفوظة باقية في هذا السجل. عرض السبب لا يعيد التوليد ولا يغير حالة الطلب.</p></section>`;
  }
  const empty = (title, copy='') => `<div class="empty">${icon('memos')}<h3>${esc(title)}</h3>${copy?`<p>${esc(copy)}</p>`:''}</div>`;
  const panel = (title,body,action='') => `<section class="panel"><div class="panel-head"><h3>${esc(title)}</h3>${action}</div>${body}</section>`;
  const input = (name,label,value='',options='') => `<label class="field"><span>${esc(label)}</span><input name="${esc(name)}" value="${esc(value)}" ${options}></label>`;
  let token='',manager=null,section='overview',snapshot=null,wa=null,mail=null,gmail=null,gmailInboxRows=[],verificationMail=null,notificationMail=null,mailboxData=null,paymentsData=null,rows=[],offset=0,query='',memoStatus='',memoView='all',recoveryReport=null,memoArchiveAvailable=false,memoArchiveError='',pendingMemoId='',hasMore=false,busy=false,autoRefreshBusy=false,refreshRevision=0,toastTimer;
  let memoRenderedParams=null;
  let officeReportPreview=null,officeReportSending=false;
  let analyticsDays=30;
  try { token=sessionStorage.getItem(SESSION)||''; } catch { /* storage is checked when signing in */ }
  async function api(path,body,method,signal) {
    const requestToken=token;
    const listParams=path.startsWith('memos?')?new URLSearchParams(path.slice(6)):null,trashList=listParams?.get('view')==='trash'&&!listParams.has('id');
    const endpoint=trashList?'memo-trash?'+new URLSearchParams({offset:listParams.get('offset')||'0'}):path;
    const timeout=path==='memo-repair'&&body?.action==='advance'?100_000:path.startsWith('memo-repair')?15_000:path==='memo-generation'?300_000:path==='office-report'?60_000:path==='memo-lawyer-notes'?110_000:35_000;
    const response=await fetch(API+endpoint,{method:method || (body?'POST':'GET'),headers:{...(requestToken?{Authorization:'Bearer '+requestToken}:{}),...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{}),credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',signal:signal?AbortSignal.any([signal,AbortSignal.timeout(timeout)]):AbortSignal.timeout(timeout)});
    const data=await response.json().catch(()=>({error:'لم تصل استجابة قابلة للقراءة.'}));
    if(response.status===401 && token===requestToken && !['exchange','password-login','password-recovery-request','password-recovery-confirm'].includes(path)) {token='';manager=null;sessionStorage.removeItem(SESSION);loginScreen('انتهت الجلسة. سجّل الدخول للمتابعة.');}
    if(!response.ok)throw Object.assign(Error(data.error||'تعذر الاتصال بخدمة الإدارة.'),{status:response.status});
    if(trashList){if(!Array.isArray(data.requests))throw Error('لم تصل سلة محذوفات قابلة للقراءة.');return {...data,memos:data.requests.map(row=>({...row,source:'hosted',isTrashed:true})),officialAvailable:false,officialError:''};}
    return data;
  }
  async function apiMultipart(path,formData,signal) {
    const requestToken=token;
    const response=await fetch(API+path,{method:'POST',headers:requestToken?{Authorization:'Bearer '+requestToken}:{},body:formData,credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',signal:signal?AbortSignal.any([signal,AbortSignal.timeout(80_000)]):AbortSignal.timeout(80_000)});
    const data=await response.json().catch(()=>({error:'لم تصل استجابة قابلة للقراءة.'}));
    if(response.status===401&&token===requestToken){token='';manager=null;sessionStorage.removeItem(SESSION);loginScreen('انتهت الجلسة. سجّل الدخول للمتابعة.');}
    if(!response.ok)throw Object.assign(Error(data.error||'تعذر تحويل التسجيل إلى نص.'),{status:response.status});
    return data;
  }
  async function managementFile(path,signal) {
    if(!/^legislation-(?:report|asset)\?/.test(path))throw Error('مسار ملف غير صحيح.');
    const response=await fetch(API+path,{headers:{Authorization:'Bearer '+token},credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',signal:AbortSignal.any([signal,AbortSignal.timeout(60_000)])});
    if(response.status===401){token='';manager=null;sessionStorage.removeItem(SESSION);loginScreen('انتهت الجلسة. سجّل الدخول للمتابعة.');}
    if(!response.ok){const body=await response.json().catch(()=>({}));throw Error(body.error||'تعذر تنزيل ملف المصدر.');}
    return response;
  }
  function toast(message) { const node=document.getElementById('notice');node.textContent=message;node.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>node.hidden=true,5500); }
  function loginScreen(message='') {
    discardLawyerNotesRecording();currentMemo=null;resetMemoSelection();if(memoView==='trash'){memoView='all';offset=0;query='';memoStatus='';}
    globalThis.SabeqControl?.leave();globalThis.SabeqProgrammer?.clear();globalThis.SabeqLegislation?.leave();
    app.innerHTML=`<main class="login"><img src="./sabeq-logo.png" width="100" height="100" alt="مجموعة سابق القانونية"><h1>كل أعمال سابق،<br>في مكان واحد.</h1><p>طلبات المذكرات، رسائل العملاء، تنبيهات التشغيل وتكاملات المكتب.</p><button type="button" class="primary" data-action="sign-in">الدخول بحسابك المعتمد</button><p class="muted">بدون كلمة مرور اللوحة، باستخدام حسابك الإداري المفتوح في المتصفح.</p><form data-form="password-login">${input('username','اسم المستخدم','','required autocomplete="username" autocapitalize="none" spellcheck="false" dir="ltr" maxlength="32"')}${input('password','كلمة المرور','','required type="password" autocomplete="current-password" dir="ltr" maxlength="256"')}<button class="primary" type="submit">الدخول إلى مركز التحكم</button></form><button type="button" class="text-button" data-action="forgot-password">نسيت كلمة المرور؟</button><p class="muted" role="status">${esc(message||'الدخول للحسابات المصرح لها بصلاحياتها المعتمدة.')}</p><div class="login-alternative"><button class="secondary" data-action="switch-account">تغيير حساب الدخول</button></div><a href="https://www.sabeq.legal" target="_blank" rel="noopener noreferrer">زيارة الموقع الرسمي</a></main>`;
  }
  async function signIn(switchAccount=false) {
    const random=()=>btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
    const verifier=random(),state=random(),hash=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(verifier)));
    const challenge=btoa(String.fromCharCode(...hash)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
    sessionStorage.setItem('sabeq-admin-section',section);sessionStorage.setItem('sabeq-admin-proof',verifier);sessionStorage.setItem('sabeq-admin-state',state);
    const consoleName=location.origin==='https://q8-ux-sabeq-admin-co-u4ma.bolt.host'?'bolt':'github';
    const path='/api/management/login?'+new URLSearchParams({challenge,state,console:consoleName});
    location.assign(switchAccount?SERVICE+'/signout-with-chatgpt?'+new URLSearchParams({return_to:path}):SERVICE+path);
  }
  function recoveryRequestScreen(message='') {
    app.innerHTML=`<main class="login"><img src="./sabeq-logo.png" width="100" height="100" alt="مجموعة سابق القانونية"><h1>استعادة كلمة المرور</h1><p>أدخل اسم المستخدم. إذا كان للحساب بريد استرداد معتمد فسنرسل إليه رمزاً صالحاً لمدة عشر دقائق.</p><form data-form="password-recovery-request">${input('username','اسم المستخدم','','required autocomplete="username" autocapitalize="none" dir="ltr" maxlength="32"')}<button class="primary" type="submit">إرسال رمز التحقق</button></form><button type="button" class="secondary" data-action="back-login">العودة لتسجيل الدخول</button><p class="muted" role="status">${esc(message)}</p></main>`;
  }
  function recoveryCodeScreen(username,message='') {
    app.innerHTML=`<main class="login"><img src="./sabeq-logo.png" width="100" height="100" alt="مجموعة سابق القانونية"><h1>تحقق من بريدك</h1><p>${esc(message)}</p><form data-form="password-recovery-code"><input type="hidden" name="username" value="${esc(username)}">${input('code','رمز التحقق','','required inputmode="numeric" pattern="[0-9]{6}" autocomplete="one-time-code" dir="ltr" maxlength="6"')}${input('newPassword','كلمة المرور الجديدة','','required type="password" autocomplete="new-password" maxlength="256"')}${input('confirmPassword','تأكيد كلمة المرور','','required type="password" autocomplete="new-password" maxlength="256"')}<button class="primary" type="submit">تأكيد الرمز وتغيير كلمة المرور</button></form><button type="button" class="secondary" data-action="back-login">العودة لتسجيل الدخول</button></main>`;
  }
  function recoveryConfirmScreen(recoveryToken) {
    if(!/^[A-Za-z0-9_-]{43}$/.test(recoveryToken)){loginScreen('رابط الاستعادة غير صحيح.');return;}
    history.replaceState(null,'',location.pathname);
    app.innerHTML=`<main class="login"><img src="./sabeq-logo.png" width="100" height="100" alt="مجموعة سابق القانونية"><h1>تعيين كلمة مرور جديدة</h1><p>اختر كلمة المرور الجديدة.</p><form data-form="password-recovery-confirm"><input type="hidden" name="token" value="${esc(recoveryToken)}">${input('newPassword','كلمة المرور الجديدة','','required type="password" autocomplete="new-password" maxlength="256"')}${input('confirmPassword','تأكيد كلمة المرور','','required type="password" autocomplete="new-password" maxlength="256"')}<button class="primary" type="submit">حفظ كلمة المرور الجديدة</button></form><button type="button" class="secondary" data-action="back-login">إلغاء والعودة للدخول</button></main>`;
  }
  function canSection(id){return id==='analytics'?manager?.role==='administrator':Object.hasOwn(labels,id)&&(!manager?.sections||manager.sections.includes(id));}
  function shell() {
    memoRenderedParams=null;
    if(!canSection(section)){section=manager?.sections?.[0]||'overview';sessionStorage.setItem('sabeq-admin-section',section);history.replaceState(null,'',location.pathname+'#'+section);}
    const groups=[['المتابعة',['overview','memos','forms','inbox','notifications']],['إدارة الموقع',['analytics','users','site','services','bookings']],['إدارة المكتب',['legislation','programmer','paths','commands','updates']],['الربط والإعدادات',['payments','mailboxes','whatsapp','mail']]].map(([title,ids])=>[title,ids.filter(canSection)]).filter(([,ids])=>ids.length);
    app.innerHTML=`<aside class="sidebar" id="admin-navigation"><div class="brand"><img src="./sabeq-logo.png" alt="شعار سابق" width="49" height="49"><div><strong>سابق القانونية</strong><small>مركز إدارة المكتب</small></div></div><nav aria-label="أقسام الإدارة">${groups.map(([title,ids])=>`<p class="nav-group">${title}</p>${ids.map(id=>`<button data-section="${id}" class="${id===section?'active':''}" ${id===section?'aria-current="page"':''}>${icon(id)}<span>${labels[id]}</span><span id="badge-${id}"></span></button>`).join('')}`).join('')}</nav><div class="sidebar-footer"><button data-action="logout">${icon('logout')}<span>تسجيل الخروج</span></button><small>مجموعة سابق القانونية</small></div></aside><button class="scrim" aria-label="إغلاق القائمة" data-action="menu"></button><div class="workspace"><header class="topbar"><div class="page-context"><button class="mobile-menu" data-action="menu" aria-label="فتح القائمة" aria-controls="admin-navigation" aria-expanded="false">${icon('menu')}</button><div class="title-block"><span class="context-label">مركز إدارة سابق</span><h1 id="section-title">${labels[section]}</h1><p id="last-updated">متابعة أعمال المكتب وطلبات الموقع</p></div></div><div class="top-actions"><span class="live">${manager?.role==='reviewer'?'مراجع المذكرات: ':''}${esc(privateActorLabel(manager?.username||manager?.name))}</span><button data-action="refresh" aria-label="تحديث البيانات">${icon('refresh')}<span>تحديث</span></button></div></header><main id="workspace" class="content" tabindex="-1"></main></div>`;
  }
  function heading() { return `<div class="section-intro"><div><h2>${labels[section]}</h2><p>${descriptions[section]}</p></div></div>`; }
  const content=()=>document.getElementById('workspace');
  function connectionNotice(available, error='') {
    if(available)return '';
    const reason=error==='HTTP 401'||error==='HTTP 403'
      ? 'تعذر التحقق من صلاحية جسر الأرشيف السابق. يلزم فحص توقيع الربط على الخادم.'
      : error==='HTTP 404'
        ? 'خدمة أرشيف الموقع السابق لا تستجيب في المسار المتوقع.'
        : 'أرشيف الموقع السابق غير متاح مؤقتًا؛ قد يكون الخادم في مرحلة إعادة التشغيل.';
    return `<div class="banner" role="status">${reason} السجلات الحالية محفوظة ومعروضة بصورة مستقلة؛ قد توجد سجلات أقدم غير معروضة حتى يعود اتصال الأرشيف. <button type="button" data-action="refresh">إعادة محاولة الاتصال بالأرشيف</button></div>`;
  }
  function currentSiteConnection(s) {
    const connected=s.connection?.available===true&&s.connection.source==='sabeq-public-service'&&s.connection.mode==='shared-database';
    return `<div class="source-row"><div><strong>الموقع الرسمي ولوحة التحكم</strong><small>${connected?'الطلبات والمذكرات والرسائل من قاعدة بيانات مشتركة':'لم تصل حالة تحقق من مصدر بيانات الموقع'}${connected&&s.connection.checkedAt?'<br>آخر تحقق: '+date(s.connection.checkedAt):''}</small></div>${badge(connected?'متصل':'لم يُتحقق',connected?'':'warning')}</div>`;
  }
  function memoParams(){return new URLSearchParams({offset:String(offset),q:query,status:memoStatus,view:memoView}).toString();}

  const memoTrashReasons={not_found:'الطلب غير موجود',historical_read_only:'سجل أرشيفي للقراءة فقط',active_request:'الطلب قيد التوليد؛ انتظر انتهاءه',active_delivery:'يوجد إرسال جارٍ؛ تحقق من نتيجته أولاً',stale_snapshot:'تغيّر الطلب؛ أعد فحصه قبل التنفيذ',already_deleted:'الطلب في السلة بالفعل',not_deleted:'الطلب ليس في السلة الآن',restore_metadata_missing:'بيانات الاستعادة غير مكتملة',content_changed:'تغيّر المحتوى؛ تحتاج الاستعادة إلى تحقق',verification_unavailable:'تعذر التحقق من حالة الطلب؛ أعد فحصه قبل التنفيذ',operation_unconfirmed:'لم تتأكد نتيجة التنفيذ؛ أعد فحص الحالة قبل أي محاولة أخرى'};
  let memoSelectedIds=new Set(),memoSelectionScope='',memoTrashBusy=false,memoTrashConfirmation=null,memoTrashEpoch=0;
  function canManageMemoTrash(){return manager?.role==='administrator';}
  function memoTrashEligible(row){return canManageMemoTrash()&&row.source==='hosted'&&/^[A-Za-z0-9_-]{8,100}$/.test(String(row.id||''));}
  function resetMemoSelection(){const close=Boolean(memoTrashConfirmation);memoSelectedIds.clear();memoSelectionScope='';memoTrashConfirmation=null;memoTrashEpoch++;if(close&&dialog.open)dialog.close();}
  function visibleMemoSelection(){
    const scope=memoParams();
    if(memoSelectionScope!==scope){memoSelectedIds.clear();memoSelectionScope=scope;}
    const eligible=rows.filter(memoTrashEligible),ids=new Set(eligible.map(row=>row.id));
    for(const id of memoSelectedIds)if(!ids.has(id))memoSelectedIds.delete(id);
    return eligible;
  }
  function memoSelectionCell(row){
    if(!canManageMemoTrash())return '';
    return '<td class="memo-selection-column">'+(memoTrashEligible(row)?'<label class="memo-select-control"><input type="checkbox" data-memo-select="'+esc(row.id)+'"'+(memoSelectedIds.has(row.id)?' checked':'')+(memoTrashBusy?' disabled':'')+'><span class="sr-only">تحديد طلب '+esc(row.client_name||row.id)+'</span></label>':'<span class="memo-read-only">للقراءة فقط</span>')+'</td>';
  }
  function memoSelectionHeader(){
    if(!canManageMemoTrash())return '';
    const eligible=visibleMemoSelection();
    return '<th class="memo-selection-column"><label class="memo-select-control"><input id="memo-select-page" type="checkbox" data-memo-select-page="true"'+(eligible.length&&memoSelectedIds.size===eligible.length?' checked':'')+(!eligible.length||memoTrashBusy?' disabled':'')+'><span>تحديد<span class="sr-only"> طلبات الصفحة الحالية فقط</span></span></label></th>';
  }
  function memoSelectionToolbar(){
    if(!canManageMemoTrash())return '';
    visibleMemoSelection();
    const trash=memoView==='trash';
    return '<div class="memo-selection-toolbar" aria-label="إدارة المذكرات المحددة"><span id="memo-selection-count" role="status" aria-live="polite">المحدد: '+n(memoSelectedIds.size)+' من الصفحة الحالية</span><div class="actions"><button type="button" class="'+(trash?'secondary':'danger')+'" data-memo-trash-open="true"'+(!memoSelectedIds.size||memoTrashBusy?' disabled':'')+'>'+(trash?'استعادة المحدد':'حذف المحدد')+'</button><button type="button" data-memo-trash-clear="true"'+(!memoSelectedIds.size||memoTrashBusy?' disabled':'')+'>إلغاء التحديد</button><button type="button" data-memo-trash-view="'+(trash?'all':'trash')+'"'+(memoTrashBusy?' disabled':'')+'>'+(trash?'العودة إلى طلبات المذكرات':'سلة المحذوفات')+'</button></div><small>التحديد لهذه الصفحة فقط. الحذف ينقل الطلب إلى سلة قابلة للاستعادة ولا يمحو الأصل نهائياً.</small></div>';
  }
  function updateMemoSelectionControls(){
    const eligible=visibleMemoSelection(),count=memoSelectedIds.size;
    const page=document.getElementById('memo-select-page');
    if(page){page.checked=eligible.length>0&&count===eligible.length;page.indeterminate=count>0&&count<eligible.length;page.disabled=!eligible.length||memoTrashBusy;}
    const label=document.getElementById('memo-selection-count');if(label)label.textContent='المحدد: '+n(count)+' من الصفحة الحالية';
    for(const node of document.querySelectorAll?.('[data-memo-select]')||[]){node.checked=memoSelectedIds.has(node.dataset.memoSelect);node.disabled=memoTrashBusy;}
    for(const node of document.querySelectorAll?.('[data-memo-trash-open],[data-memo-trash-clear]')||[])node.disabled=!count||memoTrashBusy;
    for(const node of document.querySelectorAll?.('[data-memo-trash-confirm]')||[])node.disabled=memoTrashBusy||!memoTrashConfirmation?.items.length||memoTrashConfirmation.recheckRequired;
    for(const node of document.querySelectorAll?.('[data-memo-trash-cancel],[data-memo-trash-recheck]')||[])node.disabled=memoTrashBusy;
  }
  function memoTrashConflictHTML(conflicts){
    return conflicts.length?'<div class="banner warning" role="status"><strong>طلبات تحتاج متابعة</strong><ul>'+conflicts.map(item=>'<li><bdi>'+esc(item.id)+'</bdi> — '+esc(memoTrashReasons[item.reason]||'لم يتأكد إمكان تنفيذ الإجراء لهذا الطلب')+'</li>').join('')+'</ul></div>':'';
  }
  async function openMemoTrashConfirmation(){
    if(!canManageMemoTrash()||section!=='memos')throw Error('الحذف والاستعادة متاحان للإداري فقط.');
    if(memoTrashBusy||busy)return;
    visibleMemoSelection();const ids=[...memoSelectedIds];
    if(!ids.length)throw Error('حدد الطلبات التي تريدها من الصفحة الحالية أولاً.');
    if(ids.length>50)throw Error('حدد خمسين طلباً كحد أقصى في المرة الواحدة.');
    const session=token,account=manager,scope=memoParams(),action=memoView==='trash'?'restore':'trash';
    const epoch=++memoTrashEpoch,current=()=>token===session&&manager===account&&section==='memos'&&scope===memoParams()&&epoch===memoTrashEpoch;
    if(memoTrashConfirmation)memoTrashConfirmation.recheckRequired=true;
    memoTrashBusy=true;refreshRevision++;updateMemoSelectionControls();
    try{
      const preview=await api('memo-trash',{action:'preview',requestIds:ids});
      if(!current())return;
      if(!Array.isArray(preview.items)||!Array.isArray(preview.conflicts))throw Error('لم تصل معاينة حذف موثقة؛ لم ينفذ أي إجراء.');
      const selected=new Set(ids),seen=new Set(),items=[],conflicts=[];
      for(const item of [...preview.items,...preview.conflicts]){
        if(!item||typeof item.id!=='string'||!selected.has(item.id)||seen.has(item.id))throw Error('معاينة الطلبات لا تطابق التحديد؛ لم ينفذ أي إجراء.');
        seen.add(item.id);
      }
      if(seen.size!==ids.length)throw Error('لم تكتمل معاينة الطلبات المحددة؛ أعد الفحص.');
      for(const item of preview.items){
        if(!/^[a-f0-9]{64}$/.test(item.snapshotHash)||typeof item.deleted!=='boolean')throw Error('لم تصل بصمة صالحة للطلب؛ أعد الفحص.');
        if(action==='trash'&&item.deleted||action==='restore'&&!item.deleted)conflicts.push({id:item.id,reason:action==='trash'?'already_deleted':'not_deleted'});
        else items.push({id:item.id,expectedHash:item.snapshotHash,client_name:String(item.client_name||item.id)});
      }
      conflicts.push(...preview.conflicts);
      memoTrashConfirmation={action,items,session,account,scope,recheckRequired:false};
      openDetail('<header class="record-heading"><h2 id="memo-detail-title" class="detail-title">'+(action==='trash'?'تأكيد حذف المحدد':'تأكيد استعادة المحدد')+'</h2><p>عدد الطلبات الجاهزة: '+n(items.length)+'. '+(action==='trash'?'ستنقل هذه الطلبات وحدها إلى سلة المحذوفات، مع حفظ الأصل وسجل النسخ للاستعادة.':'ستعود هذه الطلبات وحدها إلى قائمة المذكرات بحالتها المحفوظة.')+'</p></header><div class="record-scroll"><ul class="memo-trash-confirm-list">'+items.map(item=>'<li>'+esc(item.client_name)+' <bdi>'+esc(item.id)+'</bdi></li>').join('')+'</ul>'+memoTrashConflictHTML(conflicts)+'<p id="memo-trash-operation-status" role="status" aria-live="polite"></p><div class="actions"><button type="button" data-memo-trash-cancel="true" autofocus>إلغاء</button><button type="button" class="'+(action==='trash'?'danger':'primary')+'" data-memo-trash-confirm="true"'+(!items.length?' disabled':'')+'>'+(action==='trash'?'تأكيد النقل إلى السلة':'تأكيد الاستعادة')+'</button><button type="button" data-memo-trash-recheck="true">إعادة فحص المحدد</button></div></div>',true);
    }finally{memoTrashBusy=false;updateMemoSelectionControls();}
  }
  async function executeMemoTrashConfirmation(){
    const chosen=memoTrashConfirmation;
    if(memoTrashBusy||!chosen||chosen.recheckRequired)return;
    if(!canManageMemoTrash()||chosen.session!==token||chosen.account!==manager||section!=='memos'||chosen.scope!==memoParams())throw Error('تغيّرت الجلسة أو الصفحة؛ أعد تحديد الطلبات وفحصها.');
    if(!chosen.items.length)return;
    const current=()=>token===chosen.session&&manager===chosen.account&&section==='memos'&&chosen.scope===memoParams();
    memoTrashBusy=true;refreshRevision++;updateMemoSelectionControls();let refresh=false;
    const status=document.getElementById('memo-trash-operation-status');if(status)status.textContent='جارٍ تنفيذ الإجراء المؤكد. إغلاق النافذة لا يلغي طلباً أُرسل للخادم.';
    try{
      const result=await api('memo-trash',{action:chosen.action,items:chosen.items.map(({id,expectedHash})=>({id,expectedHash})),confirmed:true});
      if(!current())return;
      const affected=result[chosen.action==='trash'?'trashedIds':'restoredIds'],allowed=new Set(chosen.items.map(item=>item.id));
      if(!Array.isArray(affected)||!Array.isArray(result.conflicts)||new Set(affected).size!==affected.length||affected.some(id=>!allowed.has(id))||result.conflicts.some(item=>!item||!allowed.has(item.id)))throw Error('إيصال التنفيذ غير مطابق؛ حدّث الحالة قبل إعادة المحاولة.');
      const reported=[...affected,...result.conflicts.map(item=>item.id)];
      if(reported.length!==allowed.size||new Set(reported).size!==reported.length)throw Error('إيصال التنفيذ غير مكتمل؛ أعد فحص الحالة قبل المحاولة.');
      for(const id of affected)memoSelectedIds.delete(id);
      rows=rows.filter(row=>!affected.includes(row.id));renderMemos();refresh=true;
      const report='تم '+(chosen.action==='trash'?'نقل ':'استعادة ')+n(affected.length)+' طلب'+(chosen.action==='trash'?' إلى السلة.':' من السلة.');
      if(memoTrashConfirmation===chosen&&dialog.open){
        memoTrashConfirmation=null;
        openDetail('<header class="record-heading"><h2 id="memo-detail-title" class="detail-title">نتيجة الإجراء</h2><p role="status">'+report+'</p></header><div class="record-scroll">'+memoTrashConflictHTML(result.conflicts)+'<p>لم يُغيّر أي طلب غير مذكور في إيصال التنفيذ. '+(chosen.action==='trash'?'يمكنك الاستعادة من سلة المحذوفات.':'لم يُشغّل توليد جديد ولم تُرسل إشعارات من هذه الشاشة.')+'</p><button type="button" data-action="close-dialog" autofocus>إغلاق</button></div>',true);
      }else toast(report);
    }catch(error){
      if(current()&&memoTrashConfirmation===chosen){
        chosen.recheckRequired=true;
        if(status)status.textContent=(error.message||'لم يتأكد التنفيذ')+' لا تعِد الإرسال مباشرة؛ اضغط «إعادة فحص المحدد» للتحقق من الحالة الحالية.';
      }
      if(current())toast(error.message||'لم يتأكد تنفيذ الإجراء.');
    }finally{memoTrashBusy=false;updateMemoSelectionControls();}
    if(refresh&&current())await load();
  }
  function changeMemoSelection(node){
    if(section!=='memos'||!canManageMemoTrash()||memoTrashBusy||memoTrashConfirmation)return;
    const eligible=visibleMemoSelection();
    if(node.dataset.memoSelectPage!==undefined){if(node.checked){for(const row of eligible.slice(0,50))memoSelectedIds.add(row.id);}else memoSelectedIds.clear();}
    else{const row=eligible.find(item=>item.id===node.dataset.memoSelect);if(!row)return;if(node.checked&&memoSelectedIds.size<50)memoSelectedIds.add(row.id);else{memoSelectedIds.delete(row.id);node.checked=false;}}
    updateMemoSelectionControls();
  }

  function temporaryMemoFetch(error){return [502,503,504].includes(error.status)||['TypeError','TimeoutError'].includes(error.name);}
  async function loadMemoList(workspace) {
    const params=memoParams(),session=token,account=manager;
    const current=()=>session===token&&account===manager&&section==='memos'&&params===memoParams()&&workspace===content();
    const keepList=memoRenderedParams===params;
    if(!keepList){
      memoRenderedParams=null;rows=[];hasMore=false;memoArchiveAvailable=false;memoArchiveError='';
      workspace.innerHTML=heading()+'<div class="skeleton" role="status">جارٍ تحميل البيانات الفعلية…</div>';
    }
    try{
      const path='memos?'+params;
      let data;
      try{data=await api(path);}catch(error){
        if(!current()||!temporaryMemoFetch(error))throw error;
        data=await api(path+'&source=current',undefined,undefined,AbortSignal.timeout(8_000));
      }
      if(!current())return;
      if(!Array.isArray(data.memos))throw Error('لم تصل قائمة طلبات قابلة للقراءة.');
      rows=data.memos;hasMore=data.hasMore;memoArchiveAvailable=data.officialAvailable;memoArchiveError=data.officialError;
      renderMemos();
      const last=document.getElementById('last-updated');if(last)last.textContent='آخر تحديث: '+date(new Date().toISOString());
    }catch(error){
      if(!current())return;
      const temporary=temporaryMemoFetch(error),last=document.getElementById('last-updated');
      if(temporary&&keepList){
        if(last)last.textContent='تعذر تحديث طلبات المذكرات مؤقتًا؛ هذه آخر بيانات متاحة. ستتم إعادة المحاولة تلقائيًا.';
        return;
      }
      memoRenderedParams=null;rows=[];hasMore=false;memoArchiveAvailable=false;memoArchiveError='';
      if(last)last.textContent='لم يُحدَّث عرض طلبات المذكرات.';
      workspace.innerHTML=heading()+`<div class="banner error" role="alert">${esc(temporary?'تعذر جلب طلبات المذكرات مؤقتًا. أعد المحاولة بعد التحقق من الاتصال.':error.message)}</div><button data-action="refresh">إعادة المحاولة</button>`;
    }
  }
  async function load() {
    if(!token||busy)return;
    busy=true;refreshRevision++;
    try {
      if(section==='memos'){await loadMemoList(content());return;}
      memoRenderedParams=null;
      content().innerHTML=heading()+'<div class="skeleton" role="status">جارٍ تحميل البيانات الفعلية…</div>';
      if(section==='overview'||section==='notifications'){snapshot=await api('snapshot');renderSnapshot();}
      else if(section==='analytics'){const data=await api('analytics?days='+analyticsDays);renderAnalytics(data);}
      else if(section==='forms'){rows=(await api('ready-forms')).forms;renderReadyForms();}
      else if(section==='inbox'){const d=await api('inbox?'+new URLSearchParams({offset:String(offset),q:query}));rows=d.messages;hasMore=d.hasMore;renderInbox(d.officialAvailable);}
      else if(['users','site','services','bookings'].includes(section)){await globalThis.SabeqControl.mount(content(),section,api,toast,()=>{token='';manager=null;sessionStorage.removeItem(SESSION);loginScreen('حُفظت بيانات الدخول. سجّل الدخول مجدداً للمتابعة.');},manager.role);}
      else if(section==='legislation'){await globalThis.SabeqLegislation.mount(content(),api,managementFile,toast);}
      else if(section==='programmer'){const settings=await api('programmer');globalThis.SabeqProgrammer.mount(content(),settings,api,toast);}
      else if(section==='paths'){const [d,meta]=await Promise.all([api('paths'),api('text-provider')]);renderPaths(d);globalThis.SabeqMetaProvider.mount(content(),meta,api,toast);}
      else if(section==='payments'){paymentsData=await api('payments');renderPayments();}
      else if(section==='mailboxes'){mailboxData=await api('mailboxes?'+new URLSearchParams({offset:String(offset)}));hasMore=mailboxData.hasMore;renderMailboxes();}
      else if(section==='commands'){rows=(await api('commands')).commands;renderCommands();}
      else if(section==='whatsapp'){wa=await api('whatsapp');renderWhatsApp();}
      else if(section==='mail'){[mail,verificationMail,gmail,notificationMail]=await Promise.all([api('mail'),api('verification-email'),api('gmail').catch(error=>({error:error.message})),api('notification-email').catch(error=>({error:error.message}))]);renderMail();}
      else if(section==='updates'){snapshot=await api('snapshot');const d=await api('updates');renderUpdates(d);}
      const last=document.getElementById('last-updated');if(last)last.textContent='آخر تحديث: '+date(new Date().toISOString());
    }catch(error){if(manager&&content())content().innerHTML=heading()+`<div class="banner error" role="alert">${esc(error.message)}</div><button data-action="refresh">إعادة المحاولة</button>`;}
    finally{busy=false;}
  }
  function unreadBadge(){const badgeNode=document.getElementById('badge-notifications');if(badgeNode&&snapshot)badgeNode.textContent=snapshot.notifications.filter(x=>!x.read).length||'';}
  function renderAnalytics(data){
    const t=data?.totals||{},fmt=value=>typeof value==='number'&&Number.isFinite(value)?n(value):'غير متاح';
    const duration=value=>typeof value==='number'&&Number.isFinite(value)?n(Math.floor(Math.max(0,value)/60))+' د '+n(Math.floor(Math.max(0,value)%60))+' ث':'غير متاح';
    const titles={home:'الرئيسية',about:'من نحن',team:'الفريق',services:'الخدمات',library:'المكتبة',contact:'التواصل',assistant:'المساعد',memo:'المذكرات',direct:'مباشر',search:'محركات البحث',social:'شبكات التواصل',github:'GitHub (يشمل الموقع المضمّن)',internal:'داخلي',other:'أخرى',mobile:'هاتف',tablet:'جهاز لوحي',desktop:'كمبيوتر',unknown:'غير معروف',official:'النطاق الرسمي',native:'الاستضافة الأصلية'};
    const table=(title,items,country=false)=>panel(title,Array.isArray(items)&&items.length?`<div class="table-scroll"><table><thead><tr><th>التصنيف</th><th>مشاهدات الصفحات</th></tr></thead><tbody>${items.map(row=>{let label=titles[row.label]||row.label;if(country&&/^[A-Z]{2}$/.test(row.label)){try{label=new Intl.DisplayNames(['ar'],{type:'region'}).of(row.label)||row.label;}catch{}}return `<tr><td>${esc(label)}</td><td>${fmt(row.value)}</td></tr>`;}).join('')}</tbody></table></div>`:`<div class="panel-body muted">${Array.isArray(items)?'لا توجد بيانات في الفترة المحددة.':'البيانات غير متاحة.'}</div>`);
    const mean=t.sessions>0&&typeof t.activeSeconds==='number'?t.activeSeconds/t.sessions:t.sessions===0?null:undefined;
    const cards=[['الزوار التقريبيون',fmt(t.visitors)],['الجلسات',fmt(t.sessions)],['مشاهدات الصفحات',fmt(t.views)],['الوقت النشط التقديري',duration(t.activeSeconds)],['متوسط النشاط لكل جلسة',duration(mean)]];
    const range=[1,7,30,90].map(days=>`<button type="button" data-analytics-days="${days}" aria-pressed="${days===data.days}" class="${days===data.days?'primary':''}">${days===1?'اليوم':'آخر '+n(days)+' يوم'}</button>`).join('');
    const repair=data?.repair,repairContent=repair&&repair.counts?`<div class="panel-body"><p class="muted">إجمالي أعمال التصحيح الخادمي المسجلة، خارج نطاق فترة الزيارات؛ لا يمثل كل المذكرات أو زمن النموذج.</p><div class="stats">${Object.entries(repair.counts).map(([status,value])=>`<div class="stat"><span>${esc(states[status]||status)}</span><strong>${fmt(value)}</strong></div>`).join('')}</div>${Array.isArray(repair.recent)&&repair.recent.length?`<div class="table-scroll"><table><thead><tr><th>الحالة</th><th>انتظار</th><th>معالجة مسجلة</th><th>إجمالي المدة</th></tr></thead><tbody>${repair.recent.map(r=>`<tr><td>${esc(states[r.status]||r.status)}</td><td>${duration(typeof r.queueDelayMs==='number'?r.queueDelayMs/1000:null)}</td><td>${duration(typeof r.processingMs==='number'?r.processingMs/1000:null)}</td><td>${duration(typeof r.elapsedMs==='number'?r.elapsedMs/1000:null)}</td></tr>`).join('')}</tbody></table></div>`:'<p class="muted">لا توجد مدد منتهية مسجلة.</p>'}</div>`:'<div class="panel-body muted">أعمال التصحيح غير متاحة حالياً.</div>';
    content().innerHTML=heading()+`<div class="toolbar" aria-label="فترة التحليلات">${range}</div><div class="banner" role="status">${t.sessions===0?'لا توجد أحداث زيارة مسجلة في الفترة المحددة.':typeof t.sessions!=='number'?'البيانات غير متاحة.':'البيانات من أحداث الزيارات المحفوظة في الخادم.'} تشمل الزيارات الموافق أصحابها على القياس فقط، دون بيانات القضايا أو الزيارات الاختبارية. التوقيت: الكويت.</div><div class="stats">${cards.map(([label,value])=>`<div class="stat"><span>${esc(label)}</span><strong>${esc(value)}</strong></div>`).join('')}</div><p class="muted">تغطية السجلات المحفوظة: ${date(data.coverage?.firstEvent)} – ${date(data.coverage?.lastEvent)} · وقت قراءة الخادم: ${date(data.updatedAt)}. مدة النشاط تقديرية؛ مصدر الزيارة والنطاق قد يصعب تمييزهما داخل الإطار الرسمي.</p><div class="grid">${table('أهم الصفحات',data.pages)}${table('مصادر الزيارة',data.sources)}${table('الأجهزة',data.devices)}${table('الدول',data.countries,true)}${table('مضيف الزيارة',data.sites)}${table('المشاهدات حسب اليوم',data.daily)}</div>`+panel('أداء تصحيح المذكرات',repairContent);
  }
  function renderSnapshot() {
    const s=snapshot;unreadBadge();
    if(section==='notifications') {content().innerHTML=heading()+`<div class="toolbar"><button data-action="read-all">تحديد الظاهر كمقروء</button><span class="muted">آخر ${n(s.notifications.length)} تنبيه</span></div>`+connectionNotice(s.official.available)+panel('صندوق التنبيهات',s.notifications.length?s.notifications.map(notification).join(''):empty('لا توجد تنبيهات مسجلة.'));return;}
    const total=Number(s.memo?.total||0)+Number(s.historical?.total||0)+(s.official.available?Number(s.official.totals?.memos||0):0);
    const cards=[['طلبات المذكرات',total,'تشمل السجلات المتاحة','memos'],['تحتاج متابعة',s.memo?.review,'تضم طلبات للمراجعة أو للاستكمال','memos'],['رسائل جديدة',Number(s.contacts?.unread||0)+Number(s.mail?.unread||0),'رسائل الموقع والبريد المتصل','inbox'],['أوامر المتابعة',s.commands?.pending,'أوامر لم تكتمل بعد','commands']];
    content().innerHTML=heading()+connectionNotice(s.official.available)+`<div class="stats">${cards.map(([label,value,note,target])=>`<button class="stat" data-section="${target}"><span class="stat-head"><span class="stat-label">${label}</span><span class="stat-icon">${icon(target)}</span></span><b>${n(value)}</b><small>${note}</small></button>`).join('')}</div><div class="grid">`+panel('آخر المستجدات',s.notifications.length?s.notifications.slice(0,6).map(notification).join(''):empty('بانتظار أول نشاط مسجل.'),'<button data-section="notifications">كل التنبيهات</button>')+panel('مصادر المتابعة',`<div class="panel-body">${currentSiteConnection(s)}<div class="source-row"><div><strong>أرشيف الخدمة السابقة</strong><small>${s.official.available?'جسر الأرشيف السابق متصل':'الأرشيف السابق غير متاح؛ الطلبات الحالية مستقلة عنه'}${s.official.trackingSince?'<br>بداية الرصد: '+date(s.official.trackingSince):''}</small></div>${badge(s.official.available?'متصل':'غير متاح',s.official.available?'':'warning')}</div><div class="source-row"><div><strong>طلبات الاستشارة</strong><small>${n(s.appointments?.pending)} طلب جديد من الموقع</small></div><span>${n(s.appointments?.total)}</span></div><p class="service-status">تظهر الطلبات التي حفظتها الخدمات فعلياً. طلبات الضيوف القديمة التي لم تُحفظ لا يمكن استعادتها من هذه اللوحة.</p></div>`)+`</div>`;
  }
  function notification(row) {return `<article class="notification ${row.read?'read':'unread'}"><span class="dot"></span><div class="notification-body"><strong>${esc(row.title)}</strong><p>${date(row.created_at)} · ${esc(({memo:'المذكرات',contact:'رسائل الموقع',consultation:'الاستشارات',whatsapp:'واتساب',email:'البريد',admin:'الإدارة',official:'الموقع الرسمي',user:'حسابات المستخدمين'})[row.source]||row.source)}</p>${row.severity==='warning'?badge('يحتاج متابعة','warning'):''}</div>${/^memo-project:[A-Za-z0-9_-]+:[0-9]+$/.test(row.id)?`<button data-memo="${esc(row.id.split(':')[1])}">فتح ملف المذكرة</button>`:''}${!row.read?`<button data-read="${esc(row.id)}">تمت القراءة</button>`:''}</article>`;}
  states.reviewed='تمت المراجعة';
  function filters(memos){return `<form class="toolbar" data-form="search"><label><span class="sr-only">البحث</span><input name="q" placeholder="ابحث بالاسم أو البريد أو رقم القضية" value="${esc(query)}" maxlength="160" ${memoView==='trash'?'disabled':''}></label>${memos?`<select name="view" aria-label="عرض المذكرات"><option value="all" ${memoView==='all'?'selected':''}>كل طلبات المذكرات</option><option value="generated" ${memoView==='generated'?'selected':''}>المذكرات المولدة</option>${canManageMemoTrash()?`<option value="trash" ${memoView==='trash'?'selected':''}>سلة المحذوفات</option>`:''}</select><select name="status" aria-label="حالة المذكرة" ${memoView==='trash'?'disabled':''}><option value="">كل الحالات</option>${['needs_review','reviewed','generated','completed','running','needs_information','failed','cancelled'].map(s=>`<option value="${s}" ${s===memoStatus?'selected':''}>${s==='needs_review'?'بانتظار المراجعة أو بلا مسودة':states[s]}</option>`).join('')}</select>`:''}<button class="primary" type="submit">بحث</button></form>`;}
  const pager=()=>`<div class="pager"><button data-page="previous" ${offset===0?'disabled':''}>السابق</button><span>صفحة ${n(offset/50+1)}</span><button data-page="next" ${!hasMore?'disabled':''}>التالي</button></div>`;
  function memoRecoveryPanel() {
    if(memoView==='trash')return '';
    if(manager?.role!=='administrator')return '';
    if(manager?.role!=='administrator')return '';
    const r=recoveryReport;
    const line=(label,item)=>`<div class="source-row"><div><strong>${esc(label)}</strong><small>إجمالي السجلات: ${n(item?.total)} · مذكرات بنص محفوظ: ${n(item?.withText)} · طلبات دون نص: ${n(item?.withoutText)}</small></div></div>`;
    const report=r?`<div class="panel-body">
      ${line('السجل المشترك للمذكرات',r.current)}
      ${line('مذكرات محفوظة أقدم في D1',r.savedHistory)}
      <div class="source-row"><div><strong>سجلات الموقع التجريبي: ${n(r.currentOrigins?.github)}</strong><small>سجلات قادمة من النطاق الرسمي: ${n(r.currentOrigins?.official)} · مصادر أخرى: ${n(r.currentOrigins?.other)}</small></div></div>
      <div class="source-row"><div><strong>أرشيف Render القديم: ${r.olderRender?.available?'متصل':'تعذر الاتصال'}</strong><small>عدد السجلات التي أبلغ عنها (جميع التواريخ): ${r.olderRender?.totalAllTime===null?'غير متاح':n(r.olderRender.totalAllTime)}. لا يشمل هذا الرقم بالضرورة الفترة المحددة.</small></div></div>
      <p class="service-status">هذا جرد للبيانات الباقية وليس استعادة لسجلات فُقدت. السجلات التي لا تحتوي على نص مذكرة تحتاج مراجعة منفصلة.</p>
    </div>`:'<p class="service-status">الجرد للقراءة فقط، ولا ينشئ طلبات أو يغير المدفوعات أو البيانات. يمكن تحديد فترة التعطل أو ترك التاريخين فارغين لفحص كل السجلات الموجودة.</p>';
    return panel('جرد الاسترداد ومطابقة المذكرات',`<div class="panel-body"><form data-form="memo-recovery" class="toolbar">
      <label class="field"><span>من تاريخ</span><input name="start" type="date" dir="ltr" value="${esc(r?.range?.start||'')}"></label>
      <label class="field"><span>إلى تاريخ</span><input name="end" type="date" dir="ltr" value="${esc(r?.range?.end||'')}"></label>
      <button class="primary" type="submit">فحص السجلات الموجودة</button>
    </form>${report}</div>`);
  }
  function canReviewMemos(){return ['administrator','memo_supervisor'].includes(manager?.role);}
  function memoExportControls() { if(memoView==='trash')return '';return canReviewMemos()?`<div class="actions">${manager?.role==='administrator'?'<button type="button" class="primary" data-memo-new="true">إضافة مذكرة</button>':''}<button type="button" data-memo-project-export="true">تنزيل مشروع الطلبات والردود</button><button type="button" data-memo-export="true">تصدير المذكرات للمراجعة</button></div>`:''; }
  async function exportMemosForReview(button) {
    if(!canReviewMemos())throw Error('تصدير النصوص متاح للمشرف فقط.');
    const found=new Map(),records=[];let page=0,more=true;
    while(more){
      if(page>1000)throw Error('تجاوز التصدير الحد الآمن؛ ضيق نطاق المراجعة.');
      const data=await api('memos?'+new URLSearchParams({view:'generated',offset:String(page)}));
      for(const row of data.memos||[])if(!found.has(row.id)){found.set(row.id,row);}
      more=data.hasMore===true&&(data.memos||[]).length>0;page+=50;
    }
    for(const row of found.values()){
      button.textContent='تجهيز المذكرة '+n(records.length+1)+' من '+n(found.size);
      const {memo}=await api('memos?id='+encodeURIComponent(row.id));
      if(!String(memo.output_text||'').trim())continue;
      records.push({id:memo.id,client_name:memo.client_name,case_type:memo.case_type,case_number:memo.case_number,input_json:memo.input_json,output_text:memo.output_text,status:memo.status,created_at:memo.created_at,updated_at:memo.updated_at,source:memo.source,edit:memo.edit});
    }
    if(!records.length)throw Error('لا توجد نصوص محفوظة لتصديرها.');
    const payload={format:'sabeq-memo-review-export-1',exportedAt:new Date().toISOString(),records};
    const file=new Blob([JSON.stringify(payload,null,2)],{type:'application/json;charset=utf-8'}),url=URL.createObjectURL(file),link=document.createElement('a');
    link.href=url;link.download='sabeq-memos-for-review-'+new Date().toISOString().slice(0,10)+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
    toast('تم تصدير '+n(records.length)+' مذكرة كاملة إلى جهازك. لم تُرسل بالبريد.');
  }
  function downloadMemoFile(payload,name) {
    const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json;charset=utf-8'}),url=URL.createObjectURL(blob),link=document.createElement('a');
    link.href=url;link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  async function fullMemoFile(id) {
    const {memo}=await api('memos?id='+encodeURIComponent(id)),file=memo.projectFile;
    if(!file)return memo;
    let page=file.offset||0;
    while(file.hasMore){
      page+=50;
      if(page>100000)throw Error('تجاوز ملف المذكرة الحد الآمن للتنزيل.');
      const next=(await api('memos?'+new URLSearchParams({id,historyOffset:String(page)}))).memo.projectFile;
      if(!next)throw Error('تعذر إكمال سجل النسخ. أعد تنزيل الملف.');
      file.entries.push(...next.entries);file.revisions.push(...next.revisions);file.hasMore=next.hasMore;
    }
    return memo;
  }
  async function exportMemoProject(button) {
    if(!canReviewMemos())throw Error('تنزيل مشروع المذكرات متاح للمشرف فقط.');
    const ids=new Set(),records=[];let page=0,more=true;
    while(more){
      if(page>100000)throw Error('تجاوز المشروع الحد الآمن للتنزيل.');
      const data=await api('memos?'+new URLSearchParams({view:'all',offset:String(page)}));
      for(const row of data.memos||[])ids.add(row.id);
      more=data.hasMore===true&&(data.memos||[]).length>0;page+=50;
    }
    for(const id of ids){button.textContent='تجهيز ملف '+n(records.length+1)+' من '+n(ids.size);records.push(await fullMemoFile(id));}
    if(!records.length)throw Error('لا توجد طلبات محفوظة لتنزيلها.');
    downloadMemoFile({format:'sabeq-memo-project-1',title:'مشروع المذكرات',exportedAt:new Date().toISOString(),records},'sabeq-memo-project-'+new Date().toISOString().slice(0,10)+'.json');
    toast('تم تنزيل المشروع شاملاً الطلبات التي لم يصدر لها رد.');
  }
  function memoCheckpointNotice(memo) {
    const checkpoint=memo.generationCheckpoint;
    if(!checkpoint||checkpoint.verified!==false||!checkpoint.content)return '';
    const content=checkpoint.content;
    if(checkpoint.kind==='intake_working_copy')return `<section class="record-section" aria-label="ورقة عمل للمكتب"><h3>ورقة عمل من الوقائع المحفوظة</h3><p class="service-status">${esc(content.legalResearchNotes||'لم تُعتمد أسانيد قانونية لهذه الورقة.')}</p>${[['الوقائع',content.facts],['الطلبات',content.requests]].filter(([,value])=>value).map(([title,value])=>`<h4>${title}</h4><article class="record-document record-prose" dir="rtl" lang="ar">${esc(value)}</article>`).join('')}</section>`;
    const historical=memoHasOutput(memo);
    return `<section class="record-section" aria-label="نسخة استرداد غير معتمدة"><h3>${historical?'سجل الاسترداد السابق':'نسخة استرداد أولية — غير معتمدة'}</h3>${historical?'':'<p class="banner warning">هذه نسخة كتابة أولية محفوظة للمكتب فقط، وليست المذكرة النهائية. لم يثبت اجتيازها فحوص المصادر والصفات والطلبات والدفوع. لا تُقدّم للمحكمة قبل مراجعتها.</p>'}<p class="service-status">تاريخ الحفظ: ${date(checkpoint.savedAt)}${historical?'':' · رمز المرحلة أو السبب: <bdi>'+esc(memo.error_code||'غير محدد')+'</bdi>'}</p><details><summary>عرض النص الأولي المحفوظ</summary>${[['الوقائع',content.facts],['الأسباب والدفوع',content.grounds],['الطلبات',content.requests]].map(([title,text])=>`<h4>${title}</h4><article class="record-document record-prose" dir="rtl" lang="ar">${esc(text||'لم يُكتب نص لهذا القسم.')}</article>`).join('')}</details></section>`;
  }
  function memoProjectHistory(memo) {
    const file=memo.projectFile;if(!file)return '';
    const kinds={received:'استلام الطلب',before_tracking:'النسخة الموجودة قبل تفعيل التتبع',input_updated:'تعديل المدخلات',response_saved:'حفظ رد',status_updated:'تغير الحالة'};
    return `<section class="record-section"><h3>ملف الطلب والردود</h3><p class="service-status">${esc(file.coverage)}</p>${file.entries.map(entry=>`<details><summary>${esc(kinds[entry.kind]||'نسخة محفوظة')} · ${date(entry.created_at)} · ${esc(states[entry.status]||entry.status)}</summary>${entry.error_code?`<p>رمز المتابعة: <bdi>${esc(entry.error_code)}</bdi></p>`:''}<h4>نسخة المدخلات</h4>${requestDetails(entry.input_json)}<h4>الرد المحفوظ</h4>${entry.output_text?`<article class="record-document record-prose" dir="rtl">${memoContent(entry.output_text)}</article>`:'<p>لم يحفظ نص رد في هذه المرحلة.</p>'}</details>`).join('')}${file.hasMore?'<p>تظهر أول ٥٠ نسخة هنا. تنزيل الملف يجمع جميع النسخ.</p>':''}</section>`;
  }
  function renderReadyForms(){
    const drafts=rows.filter(row=>!row.officeDraft);
    const add=manager?.role==='administrator'&&drafts.length?panel('مسودات المكتب',`<details><summary>إضافة صيغة مفرغة</summary><form class="panel-body" data-form="ready-form-create">${input('title','عنوان الصيغة الجديدة','','required minlength="3" maxlength="140"')}<label class="field"><span>القالب المفرغ</span><select name="baseKind" required><option value="">اختر قالبًا</option>${drafts.map(row=>`<option value="${esc(row.kind)}">${esc(row.title)}</option>`).join('')}</select></label><p class="service-status">احفظ نسخة من الهيكل الفارغ باسم جديد، من دون وقائع أو بيانات قضية. تحفظ للمكتب دون اعتماد أو توليد تلقائي.</p><button class="primary" type="submit">حفظ مسودة الصيغة</button></form></details>`):'';
    content().innerHTML=heading()+add+`<div class="banner" role="status">${n(rows.length)} صيغ مفرغة للمراجعة دون بيانات قضايا. افتح الصيغة لمعاينتها؛ صحيفة الدعوى والاستئناف ومذكرة الدفاع تتيح إعداد قضية جديدة بنوعها الصحيح. الصيغ الخاصة لا تتحول تلقائياً إلى صحيفة عامة.</div>`+panel('الصيغ المصنفة',rows.length?`<div class="table-scroll" tabindex="0" role="region" aria-label="الصيغ الجاهزة"><table><thead><tr><th>الصيغة</th><th>التصنيف</th><th>الحالة</th><th>عرض</th></tr></thead><tbody>${rows.map(row=>`<tr><td><strong>${esc(row.title)}</strong><small>الإصدار ${n(row.version||1)} · ${n(row.fields.length)} حقلًا فارغًا${row.officeDraft?' · مسودة مكتب':row.updateAvailable?' · تعديل مكتب محفوظ':''}</small></td><td>${esc(row.category)}</td><td>${badge(row.status,'warning')}</td><td><button type="button" data-ready-form="${esc(row.id)}">عرض الصيغة</button></td></tr>`).join('')}</tbody></table></div>`:empty('لا توجد صيغ محفوظة حالياً.'));
  }
  function memoListHTML(){visibleMemoSelection();return memoSelectionToolbar()+(memoView==='trash'?'<div class="banner" role="status">سلة المحذوفات — الطلبات محفوظة للاستعادة، ولم تمح أصولها نهائياً.</div>':`<div class="banner ok" role="status">فحص الطلبات الجديدة كل ٥ ثوانٍ. مصدر الطلبات الحالي: قاعدة بيانات الموقع الرسمية المشتركة. المعروض ${n(rows.length)} طلبًا في الصفحة الحالية. <button type="button" data-action="refresh">مزامنة الطلبات الآن</button></div>`)+(memoView==='trash'?'':connectionNotice(memoArchiveAvailable,memoArchiveError))+panel(memoView==='trash'?'سلة المحذوفات':memoView==='generated'?'المذكرات المولدة':'سجل طلبات التوليد',rows.length?`<div class="table-scroll" tabindex="0" role="region" aria-label="جدول السجلات — مرر أفقياً على الجوال"><table><thead><tr>${memoSelectionHeader()}<th>العميل / الطلب</th><th>القضية</th><th>صيغة المستند</th><th>الحالة</th><th>آخر تعديل</th><th class="memo-row-action">الإجراءات</th></tr></thead><tbody>${rows.map(row=>`<tr>${memoSelectionCell(row)}<td>${row.isTrashed?`<strong>${esc(row.client_name||'طلب مذكرة')}</strong>`:`<button class="text-button" data-memo="${esc(row.id)}">${esc(row.client_name||'طلب مذكرة')}</button>`}</td><td>${esc(row.case_type||'غير محدد')}<small>${esc(row.case_number||'بدون رقم قضية')} · ${esc(memoOrigin(row))} · ${esc(states[row.visitor_type]||'سجل محفوظ')}</small></td><td>${memoDocumentLabel(row)}</td><td>${row.isTrashed?badge('في سلة المحذوفات','warning'):memoStatusBadge(row)}${row.isTrashed?'':memoFailureSummary(row)}</td><td>${date(row.updated_at||row.created_at)}</td><td class="memo-row-action">${row.isTrashed?'<span class="muted">استخدم الاستعادة المحددة</span>':memoRowControls(row)}</td></tr>`).join('')}</tbody></table></div>`:empty(memoView==='trash'?'سلة المحذوفات فارغة.':memoView==='generated'?'لا توجد مذكرات مولدة تطابق البحث.':'لا توجد طلبات مطابقة في المصادر المتاحة.'))+pager();}
  function memoDocumentLabel(row){const result=row.documentClassification;return `<strong>${esc(result?.label||'غير محدد')}</strong>${result?.needsReview?'<small>تعارض مع الصيغة المطلوبة — يحتاج مراجعة</small>':''}`;}
  function canUseLawyerNotes(memo){
    return canReviewMemos()&&!!memo?.id&&!memo.isTrashed&&memo.status!=='deleted'&&memo.source!=='official'&&/^[A-Za-z0-9_-]{1,100}$/.test(memo.id);
  }
  function memoRowControls(row){return `<div class="memo-row-controls">${canUseLawyerNotes(row)?`<button type="button" class="secondary" data-memo-row-id="${esc(row.id)}" data-memo-row-action="lawyer-notes">ملاحظات المحامي</button>`:""}<button type="button" class="secondary" data-memo-actions="${esc(row.id)}" aria-label="إجراءات مذكرة ${esc(row.client_name||row.case_number||'الطلب')}">الإجراءات</button>${memoDirectExportControls(row)}</div>`;}
  function memoDirectExportControls(memo){
    if(!canReviewMemos()||memo.isTrashed)return '';
    const id=esc(memo.id);
    return `<div class="memo-direct-export" role="group" aria-label="التصدير والتصحيح الذكي">${memoHasOutput(memo)&&memo.status!=='running'?`<button type="button" data-memo-row-id="${id}" data-memo-row-action="word">تصدير Word</button><button type="button" data-memo-row-id="${id}" data-memo-row-action="print" title="يفتح نافذة الطباعة لحفظ المذكرة بصيغة PDF">حفظ PDF / طباعة</button>`:''}${memoSmartRepairButton(memo)}</div>`;
  }

  const smartMemoRepairs=new Map();
  const activeRepairStatuses=new Set(['starting','queued','running','retry']);
  const repairStageLabels={extraction:'استخراج الوقائع',generation:'تهيئة القضية',openai_planning:'خطة البحث',retrieval:'البحث القانوني',openai_case_plan:'تحليل القضية',openai_draft:'صياغة المذكرة',source_review:'مراجعة الأسانيد',meta_review:'المراجعة المستقلة',defense_review:'تدقيق الدفوع',openai_revision:'تصحيح الدفوع',source_recheck:'مطابقة المصادر',saving:'الحفظ',completed:'اكتمل'};
  let repairPumpBusy=false,repairSession='',repairDiscovery=0;
  function resetRepairSession(){if(repairSession!==token){repairSession=token;smartMemoRepairs.clear();repairDiscovery=0;}}
  function memoSmartRepairButton(memo){
    if(manager?.role!=='administrator'||memo.isTrashed)return '';
    resetRepairSession();
    const id=esc(memo.id),eligible=/^[A-Za-z0-9_-]+$/.test(memo.id)&&['failed','cancelled','needs_information','needs_review','generated'].includes(memo.status),job=smartMemoRepairs.get(memo.id),running=activeRepairStatuses.has(job?.status);
    const label=running?'جارٍ التصحيح — '+(repairStageLabels[job.stage]||'المعالجة'):job?.status==='paused'?'استئناف التصحيح':job?.status==='blocked'?'استكشاف الأخطاء وتصحيحها':'استكشاف الأخطاء وتصحيحها';
    return `<button class="memo-smart-repair" type="button" data-memo-row-id="${id}" data-memo-row-action="repair"${eligible&&!running?'':' disabled'} title="${eligible?'إعادة التحليل والصياغة وحفظ النسخة في نفس السجل':'غير متاح لسجل الأرشيف أو المذكرة الجارية أو المراجعة'}">${esc(label)}</button>${job?.completedSteps?'<small>مراحل محفوظة: '+n(job.completedSteps)+' · '+n(Math.round((job.elapsedMs||0)/1000))+' ث</small>':''}${job?.status==='paused'?'<small>حُفظ التقدم ويمكن استئنافه من المرحلة المتعثرة.</small>':''}`;
  }
  async function runSmartMemoRepair(id){
    resetRepairSession();
    if(manager?.role!=='administrator'||!/^[A-Za-z0-9_-]+$/.test(id)||activeRepairStatuses.has(smartMemoRepairs.get(id)?.status))return;
    const session=token;
    smartMemoRepairs.set(id,{status:'starting',stage:'extraction'});
    try{
      const result=await api('memo-repair',{id});
      if(session!==token)return;
      if(result.requestId!==id||!result.jobId)throw Error('لم تطابق نتيجة بدء التصحيح المذكرة المختارة.');
      smartMemoRepairs.set(id,result);
      toast('بدأ التصحيح في الخلفية. يمكنك مواصلة استخدام اللوحة.');
    }catch(error){
      if(session===token){smartMemoRepairs.delete(id);repairDiscovery=0;toast(error.message||'تحقق من السجل قبل إعادة التصحيح.');}
    }finally{if(session===token){if(section==='memos')void refreshLive();void repairPump();}}
  }
  async function repairPump(){
    if(!token||manager?.role!=='administrator'||repairPumpBusy)return;
    resetRepairSession();
    const session=token;repairPumpBusy=true;
    try{
      if(Date.now()-repairDiscovery>=20_000){
        const data=await api('memo-repair');
        if(token!==session)return;
        for(const job of data.jobs||[])if(job.requestId&&job.jobId&&!['starting'].includes(smartMemoRepairs.get(job.requestId)?.status))smartMemoRepairs.set(job.requestId,job);
        repairDiscovery=Date.now();
      }
      const job=[...smartMemoRepairs.values()].find(j=>j.jobId&&activeRepairStatuses.has(j.status));
      if(!job)return;
      const updated=await api('memo-repair',{id:job.requestId,jobId:job.jobId,action:'advance'});
      if(token!==session||updated.requestId!==job.requestId||updated.jobId!==job.jobId)return;
      smartMemoRepairs.set(updated.requestId,updated);
      if(!activeRepairStatuses.has(updated.status)){
        toast(updated.saved?(updated.code==='meta_review_pending'?'حُفظت المسودة المصححة في سجلها، والمراجعة المستقلة ما زالت معلقة.':'حُفظ التصحيح في المذكرة نفسها. افتح السجل لمراجعتها وتصديرها.'):updated.status==='paused'?'حُفظت المراحل؛ يمكن استئناف التصحيح.':'لم يجتز التصحيح الفحوص؛ الأصل محفوظ.');
      }
      if(section==='memos')void refreshLive();
    }catch{/* The durable lease/checkpoints are recovered by the next poll. */}
    finally{repairPumpBusy=false;}
  }
  function memoActionControls(memo){
    const review=canReviewMemos(),hasText=memoHasOutput(memo)&&memo.status!=='running',lawyerNotesAvailable=canUseLawyerNotes(memo);
    const action=(name,label,enabled=true)=>`<button type="button" data-memo-row-id="${esc(memo.id)}" data-memo-row-action="${name}"${enabled?'':' disabled'}>${label}</button>`;
    return `<div class="memo-action-grid">${lawyerNotesAvailable?action('lawyer-notes','ملاحظات المحامي'):''}${action('view','عرض المذكرة والطلب')}${canLinkMemoJudgments(memo)?action('judgments','ربط حكم تمييز'):''}${review?[
      canSaveOfficeDraft(memo)?action('office-draft','حفظ مسودة للمراجعة'):action('edit','تعديل وحفظ',hasText&&memo.edit?.editable),
      action('text','حفظ نسخة نصية',hasText),action('word','تصدير Word',hasText),
      action('print','طباعة / حفظ PDF',hasText),memoSmartRepairButton(memo),action('share','مشاركة',hasText),
      action('history','سجل النسخ والأصل',hasText&&memo.edit?.editable),
      action('file','تنزيل ملف الطلب والردود')].join(''):''}</div>${!hasText?'<p class="service-status">يُتاح تصدير المذكرة ومشاركتها بعد حفظ النص وانتهاء التوليد. يمكنك تنزيل ملف الطلب والردود الآن.</p>':''}${review&&hasText&&!memo.edit?.editable?'<p class="service-status">هذا السجل للقراءة؛ تعديل النص غير متاح له.</p>':''}<p class="service-status">حفظ التعديلات يتم داخل المحرر. الصادرات والمشاركة تخص هذه المذكرة وحدها، وتبقى خاضعة للمراجعة القانونية.</p>`;
  }
  function memoActionSheet(memo){return `<header class="record-heading"><h2 id="memo-detail-title" class="detail-title">إجراءات المذكرة</h2><p>${esc(memo.client_name||'طلب مذكرة')} · <bdi>${esc(memo.case_number||memo.id)}</bdi></p>${memoStatusBadge(memo)}</header><div class="record-scroll">${memoOfficeNeeds(memo)}${memoActionControls(memo)}</div>`;}
  function renderMemos(){content().innerHTML=heading()+memoExportControls()+filters(true)+`<div id="memo-live-list">${memoListHTML()}</div>`+memoRecoveryPanel();memoRenderedParams=memoParams();updateMemoSelectionControls();}
  function renderInbox(available){content().innerHTML=heading()+filters(false)+connectionNotice(available)+`<div class="banner ok">رسائل نموذج الموقع مستقلة عن البريد الإلكتروني. إعداد صندوق البريد ومفتاح مزوده متاحان في «ربط البريد».</div>`+panel('الوارد',rows.length?`<div class="table-scroll" tabindex="0" role="region" aria-label="جدول السجلات — مرر أفقياً على الجوال"><table><thead><tr><th>المرسل والموضوع</th><th>المصدر</th><th>الحالة</th><th>الاستلام</th></tr></thead><tbody>${rows.map((row,i)=>`<tr><td><button class="text-button" data-message="${i}">${esc(row.subject||'بدون عنوان')}</button><small>${esc(row.sender)} · <bdi>${esc(row.email||'')}</bdi></small></td><td>${esc(({contact:'نموذج الموقع',email:'البريد الإلكتروني',official:'الموقع الرسمي',user:'حسابات المستخدمين'})[row.source]||row.source)}</td><td>${badge(row.status)}</td><td>${date(row.received_at)}</td></tr>`).join('')}</tbody></table></div>`:empty('لا توجد رسائل محفوظة في هذه الصفحة.'))+pager();}
  function renderCommands(){content().innerHTML=heading()+panel('أوامر المتابعة',`<details><summary>إضافة أمر متابعة</summary><form class="panel-body" data-form="command">${input('title','عنوان الأمر','','required minlength="3" maxlength="240"')}<label class="field"><span>تفاصيل المتابعة</span><textarea name="details" rows="3" maxlength="6000"></textarea></label><div class="toolbar"><select name="priority" aria-label="الأولوية"><option value="normal">أولوية عادية</option><option value="urgent">عاجل</option></select><button class="primary" type="submit">تسجيل الأمر</button></div><p class="muted">الأمر تكليف للمتابعة داخل المكتب. لا يشغّل أوامر برمجية أو يرسل رسائل تلقائياً.</p></form></details>`)+panel('سجل الأوامر',rows.length?rows.map(row=>`<article class="command"><div class="command-head"><h3>${esc(row.title)} ${row.priority==='urgent'?badge('عاجل','warning'):''}</h3><select data-command-status="${esc(row.id)}" aria-label="حالة ${esc(row.title)}">${['pending','running','blocked','completed'].map(s=>`<option value="${s}" ${s===row.status?'selected':''}>${states[s]}</option>`).join('')}</select></div><p>${esc(row.details)}</p><small>آخر تحديث ${date(row.updated_at)} · <bdi>${esc(privateActorLabel(row.created_by,'فريق المكتب'))}</bdi></small></article>`).join(''):empty('لم تسجل أوامر متابعة بعد.'));}
  function renderWhatsApp(){content().innerHTML=heading()+`<div class="grid"><div>`+panel('إعدادات الاتصال — Configuration',`<form class="panel-body" data-form="whatsapp"><div class="key-state">${icon('shield')}${wa.hasApiKey?'مفتاح الربط محفوظ على الخادم بصورة مشفرة':'لم يُحفظ مفتاح ربط بعد'}</div>${input('baseUrl','عنوان بوابة OpenWA',wa.baseUrl,'required type="url" dir="ltr" placeholder="https://whatsapp.example.com" maxlength="2000"')}${input('apiKey',wa.hasApiKey?'مفتاح API جديد — اتركه فارغاً للاحتفاظ بالمحفوظ':'مفتاح API','','type="password" dir="ltr" autocomplete="new-password" maxlength="500"')}${input('sessionId','معرف جلسة المكتب — Session ID',wa.sessionId,'dir="ltr" maxlength="80" placeholder="UUID"')}${input('officePhone','رقم واتساب المكتب',wa.officePhone,'type="tel" dir="ltr" maxlength="40"')}<label class="checkbox"><input name="enabled" type="checkbox" ${wa.enabled?'checked':''}><span>تفعيل استقبال أحداث هذه الجلسة في لوحة الإدارة</span></label><button class="primary" type="submit">حفظ الإعدادات</button></form>`)+panel('حالة الربط — Integration',`<div class="panel-body"><div class="source-row"><div><strong>حالة الجلسة</strong><small>${wa.testedAt?'آخر اختبار '+date(wa.testedAt):'احفظ الإعدادات ثم اختبر الاتصال.'}</small></div>${badge(wa.connectionStatus)}</div><div class="actions"><button data-wa="test">اختبار الإعدادات المحفوظة</button><button data-wa="create">إنشاء جلسة المكتب</button><button data-wa="start">بدء ربط الجلسة</button><button data-wa="qr">عرض رمز QR</button></div><div id="wa-sessions"></div><p class="service-status">اختبار الاتصال يقرأ الجلسات فقط. الإرسال الآلي ورموز تحقق العملاء غير مفعّلين من هذه الشاشة.</p></div>`)+`</div><div>`+panel('استقبال الأحداث — Webhook',`<div class="panel-body"><p>استقبال حالة الاتصال، وصول رسالة أو فشل التسليم في مركز التنبيهات. تُحفظ بيانات الحدث العامة دون نص محادثة العميل أو مرفقاته.</p><label class="field"><span>رابط الاستقبال</span><input value="${esc(wa.webhookUrl)}" readonly dir="ltr"></label><p>${wa.webhookConfigured?badge('تم تسجيل الربط'):badge('لم يُسجل Webhook','warning')}</p><button data-wa="webhook" class="secondary">ربط استقبال التنبيهات</button></div>`)+panel('خطوات تشغيل رقم المكتب',`<div class="panel-body"><ol class="step-list"><li>أدخل عنوان بوابة OpenWA ومفتاحها ثم احفظ.</li><li>اختبر الاتصال واختر الجلسة الموجودة، أو أنشئ جلسة للمكتب.</li><li>ابدأ ربط الجلسة ثم اعرض QR وامسحه من الأجهزة المرتبطة في هاتف المكتب.</li><li>اختبر مجدداً للتأكد من ظهور «متصل»، ثم اربط استقبال الأحداث.</li></ol><p class="service-status">OpenWA اتصال غير رسمي بواتساب. اختيار رقم التشغيل ومسح QR من مسؤول المكتب.</p></div>`)+`</div></div>`;}
  function renderUsers(){content().innerHTML=heading()+`<form class="toolbar" data-form="user-search"><label><span class="sr-only">البحث في المستخدمين</span><input name="q" value="${esc(query)}" placeholder="ابحث بالاسم أو البريد أو الهاتف" maxlength="120"></label><select name="status" aria-label="حالة المستخدم"><option value="">كل الحسابات</option value="active" ${memoStatus==='active'?'selected':''}>نشط</option><option value="suspended" ${memoStatus==='suspended'?'selected':''}>موقوف</option></select><button type="submit">بحث</button></form><div class="banner">تعرض هذه الصفحة حسابات قاعدة خدمة سابق المستضافة. إدارة حسابات المصادر الأخرى ليست متاحة من هذا القسم. تسجيل المستخدم الجديد وتأكيد بريده يتمان عبر الموقع.</div>`+panel('حسابات المستخدمين',rows.length?`<div class="table-scroll" tabindex="0" role="region" aria-label="قائمة المستخدمين"><table><thead><tr><th>المستخدم</th><th>الحالة</th><th>المذكرات هذا الشهر</th><th>المساعد هذا الشهر</th><th>الإدارة</th></tr></thead><tbody>${rows.map(row=>`<tr><td><strong>${esc(row.name)}</strong><small><bdi>${esc(row.email)}</bdi></small><small><bdi>${esc(row.phone||'')}</bdi></small></td><td>${badge(row.status)}</td><td>${n(row.memo_used)} / ${Number(row.memo_limit)===-1?'غير محدود':n(row.memo_limit)}</td><td>${n(row.assistant_used)} / ${Number(row.assistant_limit)===-1?'غير محدود':n(row.assistant_limit)}</td><td><button data-user-edit="${esc(row.id)}">إدارة الحساب</button></td></tr>`).join('')}</tbody></table></div>`:empty('لا توجد حسابات مطابقة.'))+pager();}
  function renderMailboxes(){const m=mailboxData;content().innerHTML=heading()+`<div class="banner ${m.loaded?'ok':''}">${m.loaded?'تم الاتصال بالمزود. إنشاء صندوق لدى المزود يختلف عن تفعيل استقبال النطاق؛ راجع سجلات MX قبل نقل البريد.':'إنشاء صناديق مستقلة يحتاج مؤسسة بريد موثقة. لا توجد حسابات وهمية أو عملية شراء تلقائية في هذه الصفحة.'}</div>`+(m.error?`<div class="banner error" role="alert">${esc(m.error)}</div>`:'')+panel('ربط مزود صناديق البريد',`<details class="provider-settings" ${!m.loaded?'open':''}><summary>إعداد مؤسسة Zoho Mail ${m.hasCredentials?'— بيانات الربط محفوظة':'— غير متصلة'}</summary><form class="panel-body" data-form="mailbox-config"><div class="form-grid"><label class="field"><span>مركز بيانات الحساب</span><select name="region"><option value="com" ${m.region==='com'?'selected':''}>Global — zoho.com</option><option value="eu" ${m.region==='eu'?'selected':''}>Europe — zoho.eu</option></select></label>${input('orgId','معرف المؤسسة — Organization ID',m.orgId,'required dir="ltr" inputmode="numeric" maxlength="24"')}</div>${input('clientId','Client ID','','type="password" dir="ltr" autocomplete="new-password" maxlength="300"')}${input('clientSecret','Client Secret','','type="password" dir="ltr" autocomplete="new-password" maxlength="2000"')}${input('refreshToken','Refresh Token','','type="password" dir="ltr" autocomplete="new-password" maxlength="2000"')}<p class="service-status">بيانات تفويض مدير المؤسسة بصلاحية <bdi>ZohoMail.organization.accounts.ALL</bdi>. تحفظ مشفرة على الخادم. اترك الحقول السرية فارغة للاحتفاظ بالمحفوظ، وأدخلها كاملة عند تغيير المؤسسة أو مركز البيانات.</p><div class="actions"><button class="primary" type="submit">حفظ الربط</button><button data-mailbox-test="true" type="button" ${!m.hasCredentials?'disabled':''}>اختبار وجلب الحسابات</button><a href="https://www.zoho.com/mail/help/api/using-oauth-2.html" target="_blank" rel="noopener noreferrer">دليل إعداد التفويض</a></div></form></details>`)+`<div class="grid"><div>`+panel('صندوق بريد مستقل',m.loaded?`<details><summary>إضافة صندوق بريد</summary><form class="panel-body" data-form="mailbox-create">${input('email','عنوان البريد','info@sabeq.legal','required type="email" dir="ltr" maxlength="180"')}${input('name','اسم العرض','','required minlength="2" maxlength="120"')}${input('password','كلمة المرور الأولية','','required type="password" dir="ltr" minlength="12" maxlength="128" autocomplete="new-password"')}<p class="service-status">استخدم 12 حرفاً على الأقل، مع حروف كبيرة وصغيرة وأرقام. سيطلب المزود تغييرها عند أول دخول؛ لا تحفظها اللوحة أو ترسلها بالبريد. يتطلب الإنشاء نطاقاً موثقاً وترخيصاً أو مقعداً متاحاً لدى المزود.</p><button class="primary" type="submit">إنشاء الصندوق لدى المزود</button></form></details>`:'<p class="panel-body service-status">اربط المزود واختبر الاتصال لإتاحة إضافة صندوق بريد.</p>')+`</div><div>`+panel('حالة المؤسسة',`<div class="panel-body"><div class="source-row"><div><strong>نطاق المكتب</strong><small><bdi>sabeq.legal</bdi></small></div>${badge(m.loaded?'متصل':'غير متصل',m.loaded?'':'warning')}</div><div class="source-row"><div><strong>آخر اختبار ربط</strong><small>${date(m.testedAt)}</small></div></div><p class="service-status">هذه إدارة صناديق مستقلة. قسم «البريد والرسائل» يعرض الوارد المتصل، وقسم «ربط البريد» يضبط استقبال نسخة منه داخل اللوحة. لا تغير هذه الشاشة سجلات النطاق أو اشتراك الاستضافة.</p></div>`)+`</div></div>`+panel('صناديق نطاق المكتب',m.loaded?(m.accounts.length?`<div class="table-scroll" tabindex="0" role="region" aria-label="صناديق البريد"><table><thead><tr><th>الحساب</th><th>الحالة</th><th>توجيه البريد</th><th>الإدارة</th></tr></thead><tbody>${m.accounts.map((row,i)=>`<tr><td><strong>${esc(row.name)}</strong><small><bdi>${esc(row.email)}</bdi></small></td><td>${badge(row.enabled===null?'غير محدد':row.enabled?'active':'suspended',row.enabled?'':'warning')}</td><td>${badge(row.deliveryReady?'المزود يؤكد MX':'يحتاج فحص MX',row.deliveryReady?'':'warning')}</td><td>${row.role==='member'&&row.email.toLowerCase()!==manager.email.toLowerCase()&&row.enabled!==null?`<button data-mailbox-status="${i}">${row.enabled?'إيقاف الحساب':'إعادة التفعيل'}</button>`:'<span class="muted">حساب محمي</span>'}</td></tr>`).join('')}</tbody></table></div>`:empty('لا توجد صناديق لهذا النطاق في الصفحة الحالية.')):empty('اربط مزود البريد لعرض الحسابات الفعلية.'))+(m.loaded?pager():'');}
  function renderPaths(data){content().innerHTML=heading()+panel('اتصال خادم سابق',`<div class="panel-body"><p>${badge(data.connection.database?'قاعدة البيانات متصلة':'تعذر التحقق','warning')}</p><p>المصدر موحد للموقع واللوحة. آخر فحص: ${date(data.checkedAt)}</p></div>`)+`<div class="grid">${data.paths.map(path=>panel(esc(path.name),`<div class="panel-body"><p>${esc(path.purpose)}</p><p>${badge(({installed:'مثبت — أدوات تطوير',available:'متاح في الخادم',configured:'مهيأ — يحتاج اختباراً حياً',needs_configuration:'يحتاج إعداداً',unavailable:'تعذر التحقق'})[path.status]||path.status)}</p></div>`)).join('')}</div><p class="service-status">${esc(data.notice)}</p>`;}
  function renderPayments(){const p=paymentsData;content().innerHTML=heading()+`<div class="banner ${p.publicCheckoutEnabled?'':'ok'}">${p.publicCheckoutEnabled?'ظهور خطوة الدفع متاح من إعدادات الإدارة.':'إدارة فقط — إعدادات سداد وسجله داخل لوحة التحكم. لا تظهر خطوة الدفع لزوار الموقع.'}</div><div class="grid"><div>`+panel('إعداد دفع سداد',`<form class="panel-body" data-form="sadad"><p class="key-state">${p.hasCredentials?'مفاتيح الربط محفوظة في الخادم':'أضف مفاتيح التاجر لتهيئة الربط'}</p><label class="field"><span>بيئة الربط</span><select name="environment"><option value="sandbox" ${p.environment==='sandbox'?'selected':''}>اختبار — دون تحصيل حقيقي</option><option value="live" ${p.environment==='live'?'selected':''}>إنتاج — تحصيل حقيقي بعد التفعيل</option></select></label>${input('clientKey','Client Key — اتركه فارغاً للإبقاء على المحفوظ','','type="password" dir="ltr" autocomplete="new-password" maxlength="500"')}${input('clientSecret','Client Secret — اتركه فارغاً للإبقاء على المحفوظ','','type="password" dir="ltr" autocomplete="new-password" maxlength="500"')}${input('priceKwd','رسوم إعداد المذكرة بالدينار الكويتي',(p.priceFils/1000).toFixed(3),'type="number" min="0" max="9999999" step="0.001" required dir="ltr"')}<label class="checkbox"><input name="accountConfirmed" type="checkbox" ${p.accountConfirmed?'checked':''}><span>تحققت أن حساب التاجر والتسوية معتمدان للمكتب.</span></label><label class="checkbox"><input name="callbacksConfirmed" type="checkbox" ${p.callbacksConfirmed?'checked':''}><span>حفظت رابط إشعار الدفع في لوحة سداد، وتحققت من روابط العودة.</span></label><label class="checkbox"><input name="publicCheckoutEnabled" type="checkbox" ${p.publicCheckoutEnabled?'checked':''}><span>إظهار خطوة دفع الرسوم للعملاء — اتركه مغلقاً لإبقاء سداد داخل الإدارة فقط.</span></label><label class="checkbox"><input name="required" type="checkbox" ${!p.publicCheckoutEnabled?'disabled':''} ${p.required?'checked':''}><span>اشتراط سداد الرسوم قبل توليد المذكرة.</span></label><div class="actions"><button class="primary" type="submit">حفظ الإعدادات</button><button type="button" data-sadad-test>اختبار الاتصال دون إنشاء فاتورة</button></div><p class="service-status">${p.testedAt?'آخر اختبار مصادقة: '+date(p.testedAt):'احفظ المفاتيح ثم اختبر الاتصال قبل تفعيل الاشتراط.'} لا يثبت اختبار المصادقة وحده نجاح تحصيل دفعة.</p></form>`)+`</div><div>`+panel('روابط الربط في لوحة سداد',`<div class="panel-body"><p>من حساب سداد: Profile ← Update Profile ← API. احفظ Webhook URL أدناه. ترسل الفاتورة روابط العودة تلقائياً أيضاً.</p>${input('successUrl','Payment Success Return URL',p.successUrl,'readonly dir="ltr"')}${input('failedUrl','Payment Failed Return URL',p.failedUrl,'readonly dir="ltr"')}${input('webhookUrl','Webhook URL',p.webhookUrl,'readonly dir="ltr"')}<p>${badge(p.required?'اشتراط الدفع مفعل':'اشتراط الدفع غير مفعل',p.required?'':'warning')}</p><p class="service-status">عند فشل توليد المذكرة تبقى الدفعة لنفس الطلب. لا يُقبل رابط نجاح أو إشعار قبل التحقق من الفاتورة في الخادم.</p></div>`)+`</div></div>`+panel('آخر طلبات الدفع',p.payments.length?`<div class="table-scroll" tabindex="0" role="region" aria-label="سجل دفع سداد"><table><thead><tr><th>مرجع الطلب</th><th>المبلغ</th><th>البيئة</th><th>الحالة</th><th>التاريخ</th></tr></thead><tbody>${p.payments.map(row=>`<tr><td><bdi>${esc(row.reference)}</bdi><small>فاتورة سداد: <bdi>${esc(row.invoice_id||'لم تُرجع معرفاً بعد')}</bdi></small></td><td><bdi>${(row.amount_fils/1000).toFixed(3)} KWD</bdi></td><td>${row.environment==='live'?'إنتاج':'اختبار'}</td><td>${badge(row.status)}${['uncertain','creating','pending'].includes(row.status)?`<button data-sadad-reconcile="${esc(row.id)}">مطابقة فاتورة</button>`:''}</td><td>${date(row.created_at)}</td></tr>`).join('')}</tbody></table></div>`:empty('لا توجد طلبات دفع مسجلة.'));}

  function gmailPanel(){
    const g=gmail||{},rows=gmailInboxRows;
    if(g.error)return panel('Gmail — إرسال مسودات المذكرات',`<div class="panel-body"><p role="status">${esc(g.error)}</p></div>`);
    const deliveryLabels={pending:'بانتظار التفويض',sending:'جارٍ الإرسال',accepted:'قبله Gmail',failed:'تعذر الإرسال',uncertain:'تحتاج النتيجة مراجعة'};
    return panel('Gmail — إرسال مسودات المذكرات',`<div class="panel-body"><p>ترسل المسودة الأصلية بعد حفظها في سجل الطلبات، مع رابط مراجعة يتطلب الدخول إلى الإدارة.</p><div class="form-grid">${input('gmailSender','حساب المُرسل',g.sender||'','readonly dir="ltr"')}${input('gmailRecipients','مستلمو المسودات',(g.recipients||[]).join('، '),'readonly dir="ltr"')}</div><p class="service-status">${g.connected?'تفويض الحساب محفوظ. قبول Gmail للرسالة لا يثبت وصولها إلى الوارد.':'أكمل إعداد OAuth ثم سجّل الدخول بحساب المُرسل لمنح صلاحية الإرسال وقراءة الوارد.'}</p>${input('gmailRedirect','Authorized redirect URI',g.redirectUri||'','readonly dir="ltr"')}<form data-form="gmail-config">${input('clientId','OAuth Client ID',g.clientId||'','required dir="ltr" autocomplete="off" maxlength="260"')}${input('clientSecret',g.hasClientSecret?'Client Secret جديد — اتركه فارغاً للإبقاء على المحفوظ':'Client Secret','','type="password" dir="ltr" autocomplete="new-password" maxlength="500"'+(g.hasClientSecret?'':' required'))}<p class="service-status">أدخل السر هنا مباشرة؛ يُحفظ مشفراً ولا يظهر بعد الحفظ. الصلاحيات: gmail.send وgmail.readonly.</p><button type="submit" class="primary">حفظ إعداد OAuth</button></form><div class="actions"><button data-gmail="connect" ${!g.hasClientSecret?'disabled':''}>${g.connected?'إعادة تفويض Google':'ربط حساب Google'}</button><button data-gmail="send-test" ${!g.connected?'disabled':''}>إرسال اختبار للمستلمين</button><button data-gmail="inbox" ${!g.connected?'disabled':''}>قراءة الوارد</button><button data-gmail="send-pending" ${!g.connected?'disabled':''}>إرسال المسودات المعلقة</button></div>${(g.deliveries||[]).length?`<h4>آخر محاولات إرسال المسودات</h4>${g.deliveries.map(row=>`<div class="source-row"><div><bdi>${esc(row.recordId)}</bdi><small>${date(row.updatedAt)}</small></div><span>${esc(deliveryLabels[row.status]||row.status)}</span></div>`).join('')}`:'<p class="muted">يظهر سجل الإرسال عند حفظ مسودة جديدة. الرسائل غير المحسومة تحتاج مراجعة ولا تعاد تلقائياً.</p>'}${rows.length?`<h4>وارد Gmail</h4>${rows.map(row=>`<article class="command"><button class="text-button" data-gmail-message="${esc(row.id)}">${esc(row.subject||'بدون عنوان')}</button><p>${esc(row.from)}</p><small>${esc(row.snippet)}</small></article>`).join('')}`:''}</div>`);
  }

  function verificationEmailPanel(){
    const v=verificationMail||{};
    const messages={verified:'أكّد المزود توثيق SPF وDKIM وإتاحة الإرسال. وصول الرسائل لم يُختبر.',domain_unverified:'توثيق إرسال النطاق غير مكتمل. راجع سجلات SPF وDKIM الموضحة أدناه لدى مسؤول النطاق.',missing_settings:'احفظ عنوان المرسل ومفتاح الإرسال أولاً.',key_rejected:'رفض المزود مفتاح الإرسال المحفوظ. راجع المفتاح.',domain_read_forbidden:'المفتاح لا يتيح فحص النطاقات. راجع حالة sabeq.legal لدى المزود؛ هذا الرفض لا يثبت فشل الإرسال ولا يتطلب توسيع صلاحية المفتاح.',domain_missing:'نطاق sabeq.legal غير موجود في حساب مزود الإرسال المرتبط.',unknown:'تعذّر إكمال فحص توثيق النطاق. لم تُرسل أي رسالة؛ أعد المحاولة أو راجع حالة النطاق لدى المزود.'};
    const result=v.check?`<div class="banner ${v.check.status==='verified'?'ok':''}" role="status">${esc(messages[v.check.status]||messages.unknown)}<small>آخر فحص: ${date(v.check.checkedAt)}</small></div>${v.check.records?.length?`<div class="table-scroll" tabindex="0" role="region" aria-label="سجلات توثيق إرسال البريد"><table><thead><tr><th>السجل</th><th>الاسم</th><th>النوع</th><th>القيمة</th><th>الحالة</th></tr></thead><tbody>${v.check.records.map(r=>`<tr><td><bdi>${esc(r.record)}</bdi></td><td><bdi>${esc(r.name)}</bdi></td><td><bdi>${esc(r.type)}</bdi></td><td><bdi>${esc(r.value)}</bdi>${r.priority!==undefined?`<small>الأولوية: ${esc(r.priority)}</small>`:''}</td><td>${r.status==='verified'?'موثّق':'بانتظار التوثيق'}</td></tr>`).join('')}</tbody></table></div>`:''}`:'';
    return panel('إرسال رموز الدخول',`<form class="panel-body" data-form="verification-email"><div class="key-state">${icon('shield')}${v.configured?'إعدادات الإرسال محفوظة':'إرسال رموز الدخول بحاجة إلى إعداد'}</div><p class="service-status">يرسل هذا الإعداد رمز الدخول إلى بريد الزائر. حفظ المفتاح وحده لا يؤكد التسليم؛ يجب توثيق نطاق المرسل لدى Resend.</p>${input('fromEmail','البريد المرسل للرموز',v.fromEmail||'noreplay@sabeq.legal','required type="email" dir="ltr" maxlength="180"')}${input('apiKey',v.hasApiKey?'مفتاح إرسال جديد — اتركه فارغاً للاحتفاظ بالمحفوظ':'مفتاح Resend لإرسال الرموز','','type="password" dir="ltr" autocomplete="new-password" maxlength="500"'+(v.hasApiKey?'':' required'))}<p class="service-status">استخدم مفتاح Sending access مقيداً بنطاق المكتب. يُحفظ المفتاح مشفراً، ولا يظهر بعد الحفظ. إعداد البريد الوارد مستقل عن إرسال الرموز.</p><button class="primary" type="submit">حفظ إعداد إرسال الرموز</button></form><div class="panel-body"><button data-verification-check ${!v.configured?'disabled':''}>فحص توثيق الإرسال دون إرسال رسالة</button><p class="service-status">يفحص العنوان والمفتاح المحفوظين وسجلات نطاق المرسل. لا يغيّر DNS ولا يختبر وصول رسالة إلى المستلم.</p>${result}${v.configured?`<h4>رسالة اختبار</h4><form data-form="verification-test">${input('to','بريد استلام رسالة الاختبار','','required type="email" dir="ltr" autocomplete="email" maxlength="180"')}<p class="service-status">تُرسل رسالة اختبار ثابتة من <bdi>${esc(v.fromEmail)}</bdi> إلى العنوان الذي تدخله. قبول المزود لا يثبت وصولها إلى صندوق الوارد.</p><button type="submit">إرسال رسالة اختبار</button></form>`:''}</div>`);
  }
  function notificationEmailPanel(){
    const v=notificationMail||{};
    if(v.error)return panel('إشعارات البريد',`<div class="panel-body"><p class="banner error">${esc(v.error)}</p></div>`);
    const check=(key,label,value)=>`<label class="checkbox"><input type="checkbox" name="${key}" ${value?'checked':''}><span>${label}</span></label>`;
    const events=v.events||{},names={user_created:'حساب جديد',user_verified:'تأكيد الحساب',memo_created:'طلب مذكرة',memo_updated:'تحديث الطلب'},states={pending:'بانتظار الإرسال',sending:'جارٍ الإرسال',accepted:'قبله مزود البريد',failed:'فشل الإرسال',uncertain:'النتيجة غير مؤكدة',cancelled:'أُلغي الإرسال'},errors={sender_domain_unverified:'نطاق المرسل غير موثق',sender_configuration_changed:'راجع إعداد المرسل والمفتاح',api_key_rejected:'المفتاح مرفوض',provider_rejected:'رفض المزود الرسالة',transport:'تعذر تأكيد الاتصال',invalid_receipt:'إيصال المزود غير صالح',delivery_unconfirmed:'لم يتأكد الإرسال',idempotency_window_expired:'انتهت نافذة إعادة المحاولة الآمنة؛ راجع سجل المزود',recipient_or_event_disabled:'أوقف المستلم أو الحدث'};
    const deliveries=(v.deliveries||[]).map(row=>`<tr><td>${esc(names[row.event_type]||'إشعار')}<small><bdi>${esc(row.record_id)}</bdi></small></td><td><bdi>${esc(row.recipient)}</bdi></td><td>${esc(states[row.status]||row.status)}${row.error_code?`<small>${esc(errors[row.error_code]||'يحتاج متابعة')}</small>`:''}${row.provider_id?`<small>إيصال: <bdi>${esc(row.provider_id)}</bdi></small>`:''}<small>${date(row.updated_at)}</small></td><td>${['pending','failed','uncertain'].includes(row.status)&&row.attempts<5&&row.error_code!=='idempotency_window_expired'?`<button data-notification-retry="${esc(row.id)}" ${v.enabled?'':'disabled'}>إعادة المحاولة</button>`:''}</td></tr>`).join('');
    return panel('إشعارات البريد',`<form class="panel-body" data-form="notification-email"><p>إشعارات الحسابات وطلبات المذكرات مرتبطة بسجلات الموقع المحفوظة. تستخدم إعداد إرسال الرموز أدناه، بينما إرسال أصل المسودة عبر Gmail مستقل.</p><p class="service-status">${v.deliveryConfigured?'إعداد مزود الإرسال محفوظ. يلزم توثيق نطاق المرسل والتحقق من وصول رسالة اختبار.':'احفظ عنوان المرسل ومفتاحه في إعداد إرسال الرموز أولاً.'}</p>${check('enabled','تفعيل إشعارات البريد',v.enabled)}${input('recipients','بريد المكتب لاستقبال الإشعارات — حتى خمسة عناوين',(v.recipients||[]).join(', '),'dir="ltr" maxlength="1000" placeholder="office@example.com"')}${check('userCreated','إنشاء مستخدم جديد',events.userCreated)}${check('memoCreated','استلام طلب مذكرة',events.memoCreated)}${check('memoUpdated','تغير حالة طلب المذكرة',events.memoUpdated)}${check('notifyUsers','إشعار المستخدم صاحب البريد المتحقق بتأكيد حسابه وطلباته',v.notifyUsers)}<p class="service-status">لا يرسل النظام نصوص القضايا أو المستندات ضمن هذه التنبيهات، ولا يعيد إرسال أحداث قديمة عند التفعيل. إنشاء المستخدم من اللوحة لا يؤكد ملكية بريده؛ التحقق يتم من الموقع.</p><button class="primary" type="submit">حفظ ربط الإشعارات</button></form><div class="panel-body"><h4>آخر رسائل الإشعارات</h4><p class="service-status">قبول المزود لا يثبت الوصول إلى صندوق الوارد. إعادة المحاولة تحافظ على الرسالة ومفتاح منع التكرار.</p>${deliveries?`<div class="table-scroll" tabindex="0" role="region" aria-label="سجل إشعارات البريد"><table><thead><tr><th>الحدث</th><th>المستلم</th><th>الحالة</th><th>الإجراء</th></tr></thead><tbody>${deliveries}</tbody></table></div>`:'<p>لا توجد رسائل إشعارات مسجلة بعد.</p>'}</div>`);
  }
  function renderMail(){content().innerHTML=heading()+notificationEmailPanel()+gmailPanel()+verificationEmailPanel()+panel('صناديق بريد النطاق',`<div class="panel-body"><p>إنشاء عناوين مستقلة مثل <bdi>info@sabeq.legal</bdi> يتم لدى مزود استضافة البريد، مع صندوق ودخول خاصين لكل حساب.</p><p class="service-status">لم تُنشأ صناديق جديدة من هذه اللوحة. الإعدادات أدناه خاصة باستقبال نسخة من البريد وعرضها هنا بعد تجهيز المزود.</p></div>`)+`<div class="grid"><div>`+panel('إعداد صندوق المكتب',`<form class="panel-body" data-form="mail"><div class="key-state">${icon('shield')}${mail.hasApiKey?'مفتاح مزود البريد محفوظ بصورة مشفرة':'صندوق البريد غير متصل بعد'}</div>${input('address','عنوان البريد المراد متابعته',mail.address,'required type="email" dir="ltr" maxlength="180"')}${input('apiKey',mail.hasApiKey?'مفتاح Resend جديد — اختياري':'مفتاح Resend API','','type="password" dir="ltr" autocomplete="new-password" maxlength="500"')}${input('signingSecret','مفتاح توقيع Webhook موجود — اختياري','','type="password" dir="ltr" autocomplete="new-password" maxlength="500"')}<button class="primary" type="submit">حفظ إعدادات البريد</button></form>`)+`</div><div>`+panel('فحص واستقبال البريد',`<div class="panel-body"><p>يعرض الوارد رسائل عنوان المكتب المحدد فقط، بعد إعداد استقبال البريد لدى المزود أو تحويل رسائل المكتب إليه.</p><div class="source-row"><div><strong>التحقق من المزود</strong><small>${mail.testedAt?date(mail.testedAt):'لم يجر اختبار اتصال بعد'}</small></div>${badge(mail.testedAt?'تم الاختبار':'غير مهيأ',mail.testedAt?'':'warning')}</div><p>${mail.webhookConfigured?badge('توقيع استقبال محفوظ'):badge('استقبال البريد غير مهيأ','warning')}</p><div class="actions"><button data-mail="test">اختبار المفتاح دون إرسال بريد</button><button data-mail="webhook">ربط استقبال البريد</button></div><label class="field"><span>رابط الاستقبال</span><input readonly dir="ltr" value="${esc(mail.webhookUrl)}"></label><p class="service-status">هذا الموصل خاص بـ Resend. بريد Google أو Microsoft الموجود حالياً يحتاج تحويلاً إلى عنوان استقبال معتمد، أو موصلاً مناسباً لمزوده. لا تغيّر سجلات بريد النطاق الحالي دون خطة نقل.</p></div>`)+`</div></div>`;}
  function officeReportPanel(){
    if(manager?.role!=='administrator')return '';
    return panel('إرسال تقرير تحديث',`<form class="panel-body" data-form="office-report-preview"><p>الإرسال من <bdi dir="ltr">noreply@sabeq.legal</bdi> إلى العناوين الثلاثة المعتمدة. اكتب تقريرًا تشغيليًا لا يتضمن بيانات قضية أو مرفقات أو مفاتيح.</p>${input('subject','عنوان التقرير','','required minlength="3" maxlength="160"')}<label class="field"><span>نص التقرير</span><textarea name="body" rows="8" required minlength="20" maxlength="12000"></textarea></label><button type="submit" class="primary">معاينة التقرير</button></form>`);
  }
  function previewOfficeReport(values){
    if(manager?.role!=='administrator'||section!=='updates'||officeReportSending)throw Error('إرسال التقارير متاح للمدير من تحديثات النظام.');
    const rawSubject=String(values.subject||''),rawBody=String(values.body||'');
    if(/[\x00-\x1f\x7f]/u.test(rawSubject)||/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/u.test(rawBody))throw Error('أزل أحرف التحكم غير الصالحة قبل المعاينة.');
    const subject=rawSubject.normalize('NFC').replace(/\s+/g,' ').trim(),body=rawBody.normalize('NFC').replace(/\r\n?/g,'\n').trim();
    if(subject.length<3||body.length<20||subject.length>160||body.length>12000)throw Error('أكمل عنوان التقرير ونصه ضمن الحدود الظاهرة.');
    if(/#memos\?|\brecord=[a-f\d-]{16,}/iu.test(body))throw Error('التقارير العامة لا تقبل روابط سجلات القضايا.');
    const preview={session:token,subject,body};
    openDetail(`<h2 class="detail-title">معاينة تقرير التحديث</h2><p>من <bdi dir="ltr">noreply@sabeq.legal</bdi> إلى العناوين الثلاثة المعتمدة.</p><h3>${esc(subject)}</h3><div class="mail-preview">${esc(body)}</div><form data-form="office-report-send"><label class="checkbox"><input type="checkbox" name="confirm" required> أؤكد إرسال هذه النسخة إلى القائمة المعتمدة</label><button type="submit" class="primary">إرسال التقرير الآن</button><p class="service-status" role="status" data-office-report-result></p></form>`);
    officeReportPreview=preview;
  }
  async function sendOfficeReportFromConsole(form){
    const draft=officeReportPreview;
    if(officeReportSending||manager?.role!=='administrator'||section!=='updates'||!dialog.open||!draft||draft.session!==token||!form.elements.confirm.checked)throw Error('راجع المعاينة وأكّد طلب الإرسال.');
    const resultNode=form.querySelector('[data-office-report-result]');
    form.elements.confirm.checked=false;
    officeReportSending=true;
    resultNode.textContent='جارٍ إرسال التقرير…';
    try {
      const receipt=await api('office-report',{subject:draft.subject,body:draft.body,confirmed:true});
      if(draft.session!==token||officeReportPreview!==draft||!form.isConnected)return;
      const {accepted,recipientCount,failed,uncertain,inProgress}=receipt;
      const counts=[accepted,failed,uncertain,inProgress];
      if(recipientCount!==3||!counts.every(value=>Number.isInteger(value)&&value>=0&&value<=recipientCount)||counts.reduce((sum,value)=>sum+value,0)!==recipientCount)throw Error('لم تصل نتيجة إرسال قابلة للتحقق.');
      const text=`قبِل المزوّد ${n(accepted)} من ${n(recipientCount)}. تعذر: ${n(failed)}، غير مؤكد: ${n(uncertain)}، جارٍ: ${n(inProgress)}. قبول المزوّد لا يثبت الوصول إلى صندوق الوارد.`;
      if(accepted===recipientCount){officeReportPreview=null;form.replaceChildren(resultNode);}
      resultNode.textContent=text;
    }catch(error){
      if(draft.session===token&&officeReportPreview===draft&&form.isConnected)resultNode.textContent=`${error.message} لا تُرسل نسخة أخرى قبل التحقق من النتيجة؛ تكرار النص نفسه يحافظ على إيصالاته.`;
    }finally{officeReportSending=false;}
  }
  function renderUpdates(data){content().innerHTML=heading()+officeReportPanel()+connectionNotice(snapshot.official.available)+panel('الإصدار ومصادر التشغيل',`<div class="panel-body">${currentSiteConnection(snapshot)}<div class="source-row"><div><strong>مركز الإدارة</strong><small><bdi>independent-admin-8-programmer</bdi></small></div>${badge('منشور')}</div><div class="source-row"><div><strong>أرشيف الخدمة السابقة</strong><small><bdi>${esc(snapshot.official.revision||'لم يرجع إصداراً متحققاً')}</bdi></small></div>${badge(snapshot.official.available?'متصل':'غير متاح',snapshot.official.available?'':'warning')}</div><p class="service-status">سجل المصدر يوضح تغييرات GitHub. ظهور التزام جديد وحده لا يثبت نشره على كل الخدمات.</p></div>`)+panel('آخر تغييرات مصدر سابق',data.available?(data.commits.length?data.commits.map(row=>`<article class="update"><a href="${esc(row.url)}" target="_blank" rel="noopener noreferrer">${esc(row.title)}</a><small>${esc(row.area)} · ${date(row.date)} · <span class="commit-id">${esc(row.sha.slice(0,7))}</span></small></article>`).join(''):empty('لا توجد تغييرات متاحة.')):`<div class="banner">تعذر جلب سجل GitHub الآن. أعد المحاولة لاحقاً.</div>`);}
  function openDetail(html, memo = false) {
    discardLawyerNotesRecording();
    preparedMemoShare=null;
    dialog.classList.toggle('memo-detail', memo);
    if (memo) dialog.setAttribute('aria-labelledby', 'memo-detail-title');
    else dialog.removeAttribute('aria-labelledby');
    detail.innerHTML = html;
    dialog.showModal();
    dialog.scrollTop = 0;
  }
  function savedValue(value) {
    for (let depth = 0; depth < 3 && typeof value === 'string'; depth++) {
      if (!/^[\[{"]/.test(value.trim())) break;
      try { value = JSON.parse(value); } catch { break; }
    }
    return value;
  }
  function savedText(value, prose = false, depth = 0) {
    if (depth > 5) return '';
    value = savedValue(value);
    if (Array.isArray(value)) return value.map(item => savedText(item, prose, depth+1)).filter(Boolean).join('\n');
    if (!['string', 'number', 'boolean'].includes(typeof value)) return '';
    const text = String(value).trim();
    return prose ? text.replace(/\\r\\n|\\n|\\r/g, '\n').replace(/\\t/g, '\t').replace(/\r\n?/g, '\n') : text;
  }
  function recordProse(value) {
    const text = savedText(value, true);
    return text.split(/\n+/).map(line => line.trim()).filter(Boolean).map(line => {
      const heading = /^#{1,4}\s+(.+)$/.exec(line);
      const section = line.length < 100 && /^(?:الوقائع|الطلبات|الدفاع(?: والأسانيد)?|الأسانيد|أولا|ثانيا|ثالثا|رابعا|خامسا)(?:\s*[:：ـ-]|$)/u.test(line.replace(/[\u064b-\u065f\u0670]/g,''));
      return heading || section ? `<h4>${esc(heading ? heading[1] : line)}</h4>` : `<p>${esc(line)}</p>`;
    }).join('');
  }
  function requestDetails(value) {
    const data = savedValue(value);
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      const text = savedText(data, true);
      return text && !/^[\[{]/.test(text) ? `<div class="record-prose">${recordProse(text)}</div>` : '<p class="record-empty">لا توجد بيانات طلب قابلة للعرض.</p>';
    }
    const sources = [data, data.input, data.caseData, data.fields, data.extraFields].filter(item => item && typeof item === 'object' && !Array.isArray(item));
    const fields = {clientName:'اسم مقدم المذكرة',civilId:'الرقم المدني',partyRole:'الصفة في الدعوى',otherParty:'الطرف الآخر',caseType:'نوع القضية',court:'المحكمة',courtCircuit:'الدائرة',caseNumber:'رقم القضية',caseStage:'مرحلة القضية',clientAddress:'عنوان مقدم المذكرة',otherAddress:'عنوان الطرف الآخر',allParties:'الأطراف وصفاتهم',facts:'الوقائع',requests:'الطلبات',legalIssues:'المسائل القانونية',judgmentNumber:'رقم الحكم',judgmentDate:'تاريخ الحكم',judgmentCircuit:'دائرة الحكم',judgmentCourt:'المحكمة التي أصدرت الحكم',judgmentOperative:'منطوق الحكم',originalRequests:'الطلبات الأصلية',originalGrounds:'أسباب الدعوى الأصلية',originalPlaintiff:'المدعي في الدعوى الأصلية',originalDefendant:'المدعى عليه في الدعوى الأصلية',notificationDate:'تاريخ إعلان الحكم',appealGrounds:'أسباب الاستئناف',announcementDate:'تاريخ الإعلان',hearingDate:'تاريخ الجلسة',hearingTime:'وقت الجلسة',caseStory:'الرواية الأصلية للقضية',conversationTranscript:'نص محادثة هذه القضية',conversationSummary:'ملخص القضية'};
    const prose = new Set(['allParties','facts','requests','legalIssues','judgmentOperative','originalRequests','originalGrounds','appealGrounds','caseStory','conversationTranscript','conversationSummary']);
    const rows = Object.entries(fields).flatMap(([key,label]) => {
      const text = sources.map(item => Object.hasOwn(item,key) ? savedText(item[key],prose.has(key)) : '').find(Boolean);
      if (!text) return [];
      return [`<div${prose.has(key)?' class="record-field-wide"':''}><dt>${label}</dt><dd>${prose.has(key)?recordProse(text):`<bdi>${esc(text)}</bdi>`}</dd></div>`];
    });
    return rows.length ? `<dl class="record-fields">${rows.join('')}</dl>` : '<p class="record-empty">لا توجد بيانات قضية محفوظة قابلة للعرض.</p>';
  }
  function memoContactDetails(memo) {
    const data = savedValue(memo.input_json);
    if (!data || typeof data !== 'object' || Array.isArray(data)) return '';
    const sources = [data, data.input, data.caseData].filter(item => item && typeof item === 'object' && !Array.isArray(item));
    const email = sources.map(item => savedText(item.contactEmail)).find(Boolean) || '';
    const phone = sources.map(item => savedText(item.contactPhone)).find(Boolean) || '';
    const fields = [];
    if (/^\+?[1-9]\d{7,14}$/.test(phone)) fields.push(`<div><dt>رقم الهاتف</dt><dd><a class="memo-contact-link" href="tel:${esc(phone)}" aria-label="الاتصال بالعميل"><bdi>${esc(phone)}</bdi></a></dd></div>`);
    if (email.length <= 254 && /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email)) fields.push(`<div><dt>البريد الإلكتروني</dt><dd><a class="memo-contact-link" href="mailto:${esc(encodeURIComponent(email))}" aria-label="إرسال بريد إلى العميل"><bdi>${esc(email)}</bdi></a></dd></div>`);
    return fields.length ? `<section class="record-section" aria-labelledby="record-contact-title"><h3 id="record-contact-title">الاتصال بالعميل</h3><dl class="record-fields">${fields.join('')}</dl></section>` : '';
  }
  function memoContent(value, depth = 0) {
    const data = savedValue(value);
    if (data && typeof data === 'object' && !Array.isArray(data)) {
      if (depth > 3) return '<p class="record-empty">تعذرت قراءة صيغة المذكرة المحفوظة.</p>';
      for (const key of ['memo','text','output_text','outputText','content']) if (Object.hasOwn(data,key) && data[key]) return memoContent(data[key],depth+1);
      const parts = [['facts','الوقائع'],['grounds','الدفاع والأسانيد'],['requests','الطلبات']].filter(([key]) => savedText(data[key],true)).map(([key,label]) => `<h4>${label}</h4>${recordProse(data[key])}`).join('');
      return parts || '<p class="record-empty">تعذرت قراءة صيغة المذكرة المحفوظة.</p>';
    }
    const text = savedText(data,true);
    if (!text) return '<p class="record-empty">لم ينتج هذا الطلب مذكرة محفوظة بعد.</p>';
    return /^[\[{]/.test(text) ? '<p class="record-empty">تعذرت قراءة صيغة المذكرة المحفوظة.</p>' : recordProse(text);
  }
  // The original legal record is immutable: show a reviewer warning instead
  // of silently rewriting statutory language or a historic penalty.
  function memoOCRNotice(value) {
    const raw = typeof value === 'string' ? value : JSON.stringify(value || '');
    const words = (raw.normalize('NFKC').replace(/[\u064b-\u065f\u0670]/gu,'').match(/[\p{Script=Arabic}]+/gu)||[]);
    const suspicious = new Set(['املادة','املتعامل','املسكوكات','املسكوك','املحكمة','اهنا','أهنا','هبا','عىل','جتاوز','مخسة','مخسني','سبعامئة','املذكورة','املتهم']);
    const hits = new Set(words.filter(word=>suspicious.has(word)));
    return hits.size>=2 ? '<p class="banner error" role="note">تنبيه تدقيق: تحتوي المذكرة المحفوظة على نص تشريعي مشوّه من استخراج PDF. لا يُعتمد الاقتباس كما هو؛ يجب مطابقة أصل المادة وسريان تعديلاتها، ثم مراجعة نسخة مصححة منفصلة قبل تقديمها للمحكمة. لم يُعدّل السجل الأصلي.</p>' : '';
  }
  let currentMemo=null;
  let memoOpenRevision=0;
  let preparedMemoShare=null;
  let memoGenerationState=null;
  function memoDocumentText(memo){
    if(!canReviewMemos())throw Error('تنزيل النص ومشاركته متاحان للمشرف فقط.');
    if(!memoHasOutput(memo)||memo.status==='running')throw Error('انتظر اكتمال التوليد وحفظ نص المذكرة.');
    const text=editableMemoText(memo.output_text).trim();
    if(!text||/^[\[{]/.test(text))throw Error('لا يوجد نص مذكرة محفوظ قابل للتصدير. افتح الطلب للمراجعة.');
    if(!globalThis.SabeqMemoDocuments)throw Error('تعذر تحميل أدوات التصدير. حدّث الصفحة ثم أعد المحاولة.');
    const clean=SabeqMemoDocuments.text(text);
    if(!clean.trim())throw Error('لا يوجد نص مذكرة قابل للتصدير بعد فصل مراجع البحث.');
    return clean;
  }
  function memoFilename(id,extension){return 'sabeq-memo-'+id.replace(/[^A-Za-z0-9_-]/g,'_')+'.'+extension;}
  function downloadMemoBlob(blob,name){
    const url=URL.createObjectURL(blob),link=document.createElement('a');
    link.href=url;link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  async function printMemoText(text){
    const frame=document.createElement('iframe');
    frame.className='memo-print-frame';frame.title='نسخة المذكرة للطباعة';
    frame.setAttribute('sandbox','allow-same-origin allow-modals');
    try{
      await new Promise((resolve,reject)=>{
        frame.onload=resolve;frame.onerror=()=>reject(Error('تعذر تجهيز المذكرة للطباعة.'));
        frame.srcdoc=SabeqMemoDocuments.html(text,new URL('./memo-print.css?v=20261220-amiri1',location.href).href);
        document.body.append(frame);
      });
      await frame.contentDocument.fonts.ready;
      frame.contentWindow.focus();frame.contentWindow.print();
      toast('اختر حفظ بتنسيق PDF من نافذة الطباعة.');
    }finally{frame.remove();}
  }
  function showMemoShare(memo,text){
    const share={id:memo.id,title:memo.documentClassification?.label||'مذكرة قانونية',text:'مسودة للمراجعة القانونية\n\n'+text};
    openDetail(`<header class="record-heading"><h2 id="memo-detail-title" class="detail-title">مشاركة المذكرة</h2><p>${esc(memo.client_name||'طلب مذكرة')} · <bdi>${esc(memo.case_number||memo.id)}</bdi></p></header><div class="record-scroll"><p>راجع النص ثم اختر جهة المشاركة. تحتوي المشاركة على النص المعروض فقط.</p><label class="field"><span>نص المشاركة</span><textarea readonly dir="rtl" rows="12" data-memo-share-text>${esc(share.text)}</textarea></label><div class="actions">${globalThis.navigator?.share?`<button type="button" data-memo-row-id="${esc(memo.id)}" data-memo-share="native">اختيار جهة المشاركة</button>`:''}<button type="button" data-memo-row-id="${esc(memo.id)}" data-memo-share="copy">نسخ النص</button><button type="button" data-memo-actions="${esc(memo.id)}">العودة إلى الإجراءات</button></div><p class="service-status">${globalThis.navigator?.share?'لن يرسل النظام المذكرة تلقائيًا.':'المشاركة المباشرة غير مدعومة في هذا المتصفح؛ انسخ النص والصقه في الجهة التي تختارها.'}</p></div>`,true);
    preparedMemoShare=share;
  }
  async function sharePreparedMemo(button){
    const share=preparedMemoShare;
    if(!canReviewMemos()||!share||share.id!==button.dataset.memoRowId)throw Error('افتح مشاركة المذكرة المطلوبة من جديد.');
    if(button.dataset.memoShare==='native'){
      try{await navigator.share({title:share.title,text:share.text});}
      catch(error){if(error.name==='AbortError'){toast('أُلغيت المشاركة.');return;}throw Error('تعذرت المشاركة. يمكنك نسخ النص بدلًا منها.');}
    }else if(globalThis.navigator?.clipboard?.writeText){
      await navigator.clipboard.writeText(share.text);toast('نُسخ نص هذه المذكرة.');
    }else{
      const field=detail.querySelector('[data-memo-share-text]');field.focus();field.select();toast('تم تحديد النص. استخدم أمر النسخ في المتصفح.');
    }
  }
  async function handleMemoRowAction(button){
    const id=button.dataset.memoRowId,action=button.dataset.memoRowAction;
    if(action==='repair'){await runSmartMemoRepair(id);return;}
    if(['view','edit','history','judgments','office-draft','lawyer-notes'].includes(action)){await openMemo(id,action);return;}
    if(!canReviewMemos())throw Error('هذا الإجراء متاح للمشرف فقط.');
    const session=token,account=manager,revision=++memoOpenRevision;
    const memo=action==='file'?await fullMemoFile(id):(await api('memos?id='+encodeURIComponent(id))).memo;
    if(session!==token||account!==manager)return;
    if(memo?.id!==id)throw Error('بيانات الاستجابة لا تطابق المذكرة المختارة.');
    if(action==='file'){
      downloadMemoFile({format:'sabeq-memo-file-1',exportedAt:new Date().toISOString(),memo},memoFilename(id,'json'));return;
    }
    const text=memoDocumentText(memo);
    if(action==='text')downloadMemoBlob(new Blob(['\ufeff'+text],{type:'text/plain;charset=utf-8'}),memoFilename(id,'txt'));
    if(action==='word')downloadMemoBlob(new Blob([SabeqMemoDocuments.word(text)],{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'}),memoFilename(id,'docx'));
    if(action==='print')await printMemoText(text);
    if(action==='share'&&revision===memoOpenRevision){currentMemo=memo;showMemoShare(memo,text);}
  }
  function editableMemoText(value, depth=0) {
    if(depth>3)return '';
    const data=savedValue(value);
    if(data&&typeof data==='object'&&!Array.isArray(data)){
      for(const key of ['memo','text','output_text','outputText','content'])if(data[key])return editableMemoText(data[key],depth+1);
      return [['facts','الوقائع'],['grounds','الدفاع والأسانيد'],['requests','الطلبات']].filter(([key])=>savedText(data[key],true)).map(([key,label])=>label+'\n\n'+savedText(data[key],true)).join('\n\n');
    }
    return typeof data==='string'?data.replace(/\\r\\n|\\n|\\r/g,'\n').replace(/\r\n?/g,'\n'):savedText(data,true);
  }
  function canSaveOfficeDraft(memo){
    return manager?.role==='administrator'&&memo?.edit?.canSaveOfficeDraft===true&&Boolean(memo.edit.officeDraftHash)&&!memoHasOutput(memo)&&!memo.isTrashed&&!['running','deleted'].includes(memo.status);
  }
  function memoRevisionControls(memo) {
    if(canSaveOfficeDraft(memo))return '<div class="actions"><button type="button" data-memo-office-draft="true">حفظ مسودة للمراجعة</button></div>';
    return canReviewMemos()&&memo.edit?.editable&&memoHasOutput(memo)?`<div class="actions">${memo.status==='needs_review'?'<button data-memo-reviewed="true">تمت المراجعة</button>':''}<button data-memo-edit="true">تعديل نص المذكرة</button><button data-memo-history="true">سجل النسخ والأصل</button></div>`:'';
  }
  function canLinkMemoJudgments(memo) {
    return manager?.role==='administrator'&&memo?.status!=='deleted'&&memo?.source!=='official'&&/^[A-Za-z0-9_-]{8,100}$/.test(memo?.id||'')&&!/^owner-test-/i.test(memo.id);
  }
  function memoJudgmentCard(row,extra=''){
    let href='';try{const official=new URL(row.sourceUrl);if(official.protocol==='https:')href=official.href;}catch{}
    return `<article class="record-section"><h4>الطعن رقم <bdi>${esc(row.appealNumber)}/${esc(row.appealYear)}</bdi> · ${esc(row.chamber)}</h4><p>الجلسة: <bdi>${esc(row.decisionDate)}</bdi> · ${esc(row.sourceBook)}، صفحة <bdi>${esc(row.pdfPage)}</bdi></p>${href?`<p><a href="${esc(href)}" target="_blank" rel="noopener noreferrer">فتح المرجع الرسمي</a></p>`:''}${extra}</article>`;
  }
  async function openMemoJudgments(memo,filters={}){
    if(!canLinkMemoJudgments(memo))throw Error('ربط الحكم متاح للإداري في سجل فعلي غير محذوف فقط.');
    const revision=++memoOpenRevision,session=token,account=manager;
    const params=new URLSearchParams({status:'reviewed'});
    for(const key of ['appealNumber','appealYear'])if(filters[key])params.set(key,String(filters[key]));
    const [saved,catalogue]=await Promise.all([api('memo-judgments?'+new URLSearchParams({id:memo.id})),api('judgments?'+params)]);
    if(revision!==memoOpenRevision||session!==token||account!==manager||currentMemo?.id!==memo.id||section!=='memos')return;
    if(saved.memoId!==memo.id||!Array.isArray(saved.links)||!Array.isArray(catalogue.judgments))throw Error('تعذر مطابقة بيانات الأحكام مع سجل المذكرة.');
    const linked=new Set(saved.links.map(row=>row.judgmentId));
    const candidates=catalogue.judgments.filter(row=>row.status==='reviewed'&&Number.isSafeInteger(row.id)&&!linked.has(row.id));
    openDetail(`<header class="record-heading"><h2 id="memo-detail-title" class="detail-title">أحكام التمييز — ${esc(memo.client_name||'طلب مذكرة')}</h2><p>الربط يحفظ المرجع مع هذه المذكرة؛ لا يغيّر نصها أو يعتمد انطباق الحكم عليها.</p></header><div class="record-scroll"><h3>الأحكام المرتبطة</h3>${saved.links.map(row=>memoJudgmentCard(row)).join('')||'<p>لم تُربط أحكام بهذه المذكرة بعد.</p>'}<h3>ابحث في الأحكام المراجعة</h3><form data-form="memo-judgment-search"><div class="form-grid">${input('appealNumber','رقم الطعن',filters.appealNumber,'inputmode="numeric" maxlength="12"')}${input('appealYear','سنة الطعن',filters.appealYear,'inputmode="numeric" maxlength="4"')}</div><button type="submit">بحث</button></form>${catalogue.hasMore?'<p>تظهر أحدث النتائج المطابقة فقط؛ ابحث برقم الطعن والسنة لإظهار حكم آخر.</p>':''}${candidates.map(row=>memoJudgmentCard(row,`<p class="record-prose">${esc(row.quote)}</p><button type="button" data-memo-link-judgment="${row.id}" data-memo-link-id="${esc(memo.id)}">ربط بهذا الطلب</button>`)).join('')||'<p>لا توجد أحكام مراجعة متاحة للربط ضمن النتائج.</p>'}<button type="button" data-memo-current="true">العودة إلى المذكرة</button></div>`,true);
  }
  let lawyerNotesCapture=null;
  const lawyerNotesStatusLabel=status=>({processing:'قيد المعالجة',applied:'طُبقت على نسخة جديدة',waiting_for_draft:'بانتظار المسودة',failed:'تعذر التطبيق'}[status]||status||'مسجلة');
  function discardLawyerNotesRecording(){
    const capture=lawyerNotesCapture;
    if(!capture)return;
    lawyerNotesCapture=null;
    const {recorder,stream,button,submit,controller}=capture;
    controller.abort();
    if(recorder){
      recorder.ondataavailable=recorder.onerror=recorder.onstop=null;
      try{if(recorder.state!=='inactive')recorder.stop();}catch{}
    }
    stream?.getTracks().forEach(track=>track.stop());
    button.disabled=false;button.textContent='تسجيل صوتي';button.setAttribute('aria-pressed','false');
    submit.disabled=false;
  }
  async function toggleLawyerNotesRecording(button){
    const form=button.closest('form'),id=form?.dataset.memoId,session=token;
    if(!form||!id||!canUseLawyerNotes(currentMemo)||currentMemo.id!==id)throw Error('افتح ملاحظات المذكرة المطلوبة قبل التسجيل.');
    const status=form.querySelector('[data-lawyer-notes-recording-status]'),submit=form.querySelector('[type=submit]');
    const existing=lawyerNotesCapture;
    if(existing){
      if(existing.button===button&&existing.recorder?.state==='recording'){
        button.textContent='جارٍ إيقاف التسجيل…';button.disabled=true;existing.recorder.stop();
      }
      return;
    }
    if(submit.disabled)return;
    if(!globalThis.navigator?.mediaDevices?.getUserMedia||!globalThis.MediaRecorder)throw Error('التسجيل الصوتي غير متاح في هذا المتصفح. اكتب الملاحظة في الخانة.');
    const capture={button,submit,controller:new AbortController()},chunks=[];
    lawyerNotesCapture=capture;
    const active=()=>lawyerNotesCapture===capture&&form.isConnected&&session===token&&currentMemo?.id===id&&form.dataset.memoId===id;
    const finish=()=>{if(lawyerNotesCapture===capture)discardLawyerNotesRecording();};
    submit.disabled=true;button.disabled=true;status.textContent='بانتظار إذن الميكروفون…';
    try{
      const stream=await navigator.mediaDevices.getUserMedia({audio:true});
      if(!active()){stream.getTracks().forEach(track=>track.stop());finish();return;}
      capture.stream=stream;
      const mime=['audio/webm;codecs=opus','audio/webm','audio/mp4'].find(value=>MediaRecorder.isTypeSupported?.(value));
      const recorder=capture.recorder=new MediaRecorder(stream,mime?{mimeType:mime}:undefined);
      let size=0;
      recorder.ondataavailable=event=>{
        if(!active()||!event.data?.size)return;
        size+=event.data.size;
        if(size>12*1024*1024){status.textContent='تجاوز التسجيل 12 ميغابايت. سجّل رسالة أقصر.';finish();return;}
        chunks.push(event.data);
      };
      recorder.onerror=()=>{if(active())status.textContent='تعذر التسجيل. يمكنك الكتابة أو المحاولة مجدداً.';finish();};
      recorder.onstop=async()=>{
        stream.getTracks().forEach(track=>track.stop());
        try{
          if(!active())return;
          if(!chunks.length)throw Error('لم يصل تسجيل صالح.');
          button.disabled=true;button.textContent='جارٍ التفريغ…';button.setAttribute('aria-pressed','false');
          status.textContent='جارٍ استخراج الكلام…';
          const type=recorder.mimeType||'audio/webm',extension=type.includes('mp4')?'m4a':'webm';
          const formData=new FormData();
          formData.append('audio',new Blob(chunks,{type}),'lawyer-memo-note.'+extension);
          formData.append('language','ar');formData.append('memoId',id);
          const result=await apiMultipart('memo-lawyer-notes-transcribe',formData,capture.controller.signal);
          if(!active())return;
          if(result.requestId!==id)throw Error('لم يتطابق التفريغ مع المذكرة المختارة.');
          const transcript=String(result.text||'').trim();
          if(!transcript)throw Error('لم يصل تفريغ نصي صالح.');
          const field=form.querySelector('[name="noteText"]'),hidden=form.querySelector('[name="transcriptText"]');
          if(field.value.trim().length+transcript.length+(field.value.trim()?2:0)>field.maxLength)throw Error('التفريغ يتجاوز سعة الخانة. اختصر الملاحظة وأعد التسجيل.');
          field.value=field.value.trim()?field.value.trim()+'\n\n'+transcript:transcript;
          hidden.value=hidden.value.trim()?hidden.value.trim()+'\n\n'+transcript:transcript;
          field.dispatchEvent(new Event('input',{bubbles:true}));field.focus();
          status.textContent='أُضيف التفريغ إلى خانة الملاحظات. راجعه قبل الإرسال.';
        }catch(error){if(active()){status.textContent=error.message||'تعذر التفريغ. يمكنك الكتابة أو المحاولة مجدداً.';}}
        finally{finish();}
      };
      recorder.start(250);button.disabled=false;
      button.textContent='إيقاف التسجيل';button.setAttribute('aria-pressed','true');status.textContent='جارٍ التسجيل… اضغط لإيقافه';
    }catch{
      if(active())status.textContent='تعذّر تشغيل الميكروفون. تحقق من الإذن أو اكتب ملاحظتك.';
      finish();
    }
  }
  async function openLawyerMemoNotes(memo){
    if(!canUseLawyerNotes(memo))throw Error('ملاحظات المحامي متاحة للمذكرات المستضافة القابلة للتعديل فقط.');
    const revision=++memoOpenRevision,session=token,account=manager;
    const data=await api('memo-lawyer-notes?id='+encodeURIComponent(memo.id));
    if(revision!==memoOpenRevision||session!==token||account!==manager||currentMemo?.id!==memo.id)return;
    if(data.requestId!==memo.id||!Array.isArray(data.notes))throw Error('لم تتطابق ملاحظات المحامي مع المذكرة المختارة.');
    const messages=data.notes.map(note=>'<article class="lawyer-notes-message '+esc(note.status||'')+'"><div class="lawyer-notes-message-meta"><span>ملاحظة المحامي</span><time>'+esc(date(note.created_at))+'</time><b>'+esc(lawyerNotesStatusLabel(note.status))+'</b></div><p>'+esc(note.combined_text||'')+'</p></article>').join('');
    const empty='<p class="lawyer-notes-empty">لا توجد ملاحظات سابقة. اكتب أول ملاحظة أو سجّلها صوتياً.</p>';
    const hash=currentMemo.edit?.hash||'',memoRevision=Number(currentMemo.edit?.revision||0);
    openDetail('<header class="record-heading"><h2 id="memo-detail-title" class="detail-title">ملاحظات المحامي حول توليد المذكرة</h2><p>'+esc(memo.client_name||'طلب مذكرة')+' · <bdi>'+esc(memo.case_number||memo.id)+'</bdi></p><p class="service-status">اكتب التصحيح أو النقاط التي تريد تجاوزها. إذا سجّلت صوتاً سيُفرّغ داخل الخانة نفسها، ويمكنك تعديله قبل الإرسال.</p></header><div class="record-scroll"><section class="lawyer-notes-chat" aria-label="محادثة ملاحظات المحامي"><div class="lawyer-notes-thread">'+(messages||empty)+'</div><form data-form="memo-lawyer-notes" data-memo-id="'+esc(memo.id)+'" data-memo-hash="'+esc(hash)+'" data-memo-revision="'+memoRevision+'"><label class="field lawyer-notes-composer"><span>ملاحظة التصحيح أو التجاوز</span><textarea name="noteText" dir="rtl" lang="ar" rows="6" maxlength="20000" required minlength="3" placeholder="اكتب ملاحظتك هنا… أو سجّلها بالصوت ثم راجع التفريغ قبل الإرسال"></textarea></label><input type="hidden" name="transcriptText" value=""><div class="lawyer-notes-composer-tools"><button type="button" class="secondary" data-lawyer-notes-record aria-pressed="false">تسجيل صوتي</button><span class="service-status" data-lawyer-notes-recording-status role="status">التفريغ الصوتي سيُضاف إلى الخانة نفسها ولا يُحفظ قبل الإرسال.</span></div><p class="service-status">سيطبّق النظام الملاحظات على هذه المذكرة فقط. عند نجاح التصحيح تُحفظ النسخة السابقة ويُترك الناتج بانتظار المراجعة القانونية.</p><div class="actions"><button class="primary" type="submit">إرسال الملاحظات وتصحيح المذكرة</button><button type="button" data-memo-current="true">العودة إلى المذكرة</button></div></form></section></div>',true);
  }
  function editMemo(text,officeDraft=false) {
    if(officeDraft?!canSaveOfficeDraft(currentMemo):!canReviewMemos()||!currentMemo?.edit?.editable||!memoHasOutput(currentMemo)||currentMemo.status==='running')throw Error(officeDraft?'حفظ مسودة المكتب غير متاح لهذا السجل.':'تعديل النص متاح للمشرف على الطلبات ذات النص المحفوظ فقط.');
    const title=officeDraft?'حفظ مسودة للمراجعة':'تعديل المذكرة المحفوظة';
    const note=officeDraft?'ألصق النص الكامل للمذكرة هنا. الحفظ لا يعيد التوليد ولا يتحقق من الأسانيد ولا يعتمد النص للإيداع.':'يحفظ الخادم الأصل وكل تعديل. تبقى الوقائع وبيانات الطلب ثابتة، وتبقى المذكرة بانتظار المراجعة القانونية.';
    const confirmation=officeDraft?'<label class="field"><span><input type="checkbox" name="confirmOfficeDraft" value="yes" required> تحققت من اكتمال النص ومن أنه يخص هذا الطلب. احفظه للمراجعة القانونية.</span></label>':'';
    openDetail(`<header class="record-heading"><h2 id="memo-detail-title" class="detail-title">${title}</h2><p>${esc(currentMemo.client_name||'طلب مذكرة')} · <bdi>${esc(currentMemo.case_number||currentMemo.id)}</bdi></p><p class="service-status">${note}</p></header><div class="record-scroll"><form data-form="memo-revision" data-memo-id="${esc(currentMemo.id)}" data-memo-hash="${esc(officeDraft?currentMemo.edit.officeDraftHash:currentMemo.edit.hash)}"${officeDraft?' data-memo-office-draft="true"':''} data-memo-revision="${currentMemo.edit.revision}"><label class="field"><span>نص المذكرة</span><textarea name="text" dir="rtl" lang="ar" rows="22" required minlength="80" maxlength="100000">${esc(text??(officeDraft?'':editableMemoText(currentMemo.output_text)))}</textarea></label>${confirmation}<div class="actions"><button class="primary" type="submit">${officeDraft?'حفظ للمراجعة':'حفظ نسخة مصححة'}</button><button type="button" data-memo-current="true">${officeDraft?'العودة إلى الطلب':'العودة إلى النص المحفوظ'}</button></div></form></div>`,true);
  }
  async function memoHistory() {
    const memo=currentMemo,session=token;
    const data=await api('memo-revision?id='+encodeURIComponent(memo.id));
    if(currentMemo!==memo||session!==token)return;
    openDetail(`<h2 id="memo-detail-title" class="detail-title">سجل نسخ المذكرة</h2><div class="record-scroll">${data.revisions.length?data.revisions.map(row=>`<div class="source-row"><div><strong>التعديل ${n(row.revision)}</strong><small>${date(row.created_at)} · ${esc(privateActorLabel(row.created_by,'فريق المكتب'))}</small></div><button data-memo-version="${row.revision}">عرض ما قبل التعديل وبعده</button></div>`).join(''):'<p>لم تحفظ تعديلات بعد؛ النص الحالي هو الأصل.</p>'}<button data-memo-current="true">العودة إلى المذكرة الحالية</button></div>`,true);
  }
  async function showMemoVersion(revision) {
    const memo=currentMemo,session=token;
    const data=await api('memo-revision?id='+encodeURIComponent(memo.id)+'&revision='+encodeURIComponent(revision)),row=data.revision;
    if(currentMemo!==memo||session!==token)return;
    openDetail(`<h2 id="memo-detail-title" class="detail-title">التعديل ${n(row.revision)}</h2><div class="record-scroll"><section class="record-section"><h3>النص قبل التعديل${row.revision===1?' — الأصل':''}</h3><article class="record-document record-prose" dir="rtl">${memoContent(row.before_text)}</article><button data-memo-restore="${row.revision}">استخدام هذا النص في المحرر</button></section><section class="record-section"><h3>النص بعد التعديل</h3><article class="record-document record-prose" dir="rtl">${memoContent(row.after_text)}</article></section><button data-memo-history="true">العودة إلى سجل النسخ</button></div>`,true);
  }
  function memoOfficeNeeds(memo) {
    const input=savedValue(memo.input_json),needs=input&&typeof input==='object'&&Array.isArray(input.officeReviewNeeds)?input.officeReviewNeeds:[];
    const questions=needs.filter(item=>item&&typeof item.question==='string'&&item.question.trim());
    if(memo.error_code==='openai_billing'||memo.error_code==='checkpoint_openai_billing') questions.push({key:'office.engine',question:'استكمل إعداد المذكرة من المدخلات المحفوظة. يلزم معالجة رصيد مزود التوليد قبل إعادة تشغيله؛ لا تعِد إرسال القضية.'});
    if(!questions.length)return '';
    return `<section class="record-section memo-office-needs" aria-label="استكمال بيانات القضية"><h3>مطلوب استكماله من المكتب</h3><p>الطلب محفوظ. تُراجع النواقص داخل اللوحة دون مطالبة الزائر بإعادة إدخال القضية.</p><ol>${questions.map(item=>`<li>${esc(item.question)}</li>`).join('')}</ol>${manager?.role==='administrator'&&/^[A-Za-z0-9_-]+$/.test(memo.id)&&memo.status!=='running'?'<button type="button" class="primary" data-memo-generate="true">استكمال بيانات هذه القضية</button>':''}</section>`;
  }
  function memoOfficeDraftNotice(memo){
    return memo.status==='needs_review'&&memoHasOutput(memo)&&savedValue(memo.input_json)?.managementOfficeDraft?'<p class="banner warning" role="status">مسودة مكتب — بانتظار المراجعة. لم يعتمد النص للإيداع ولم تتحقق الأسانيد آليًا.</p>':'';
  }
  function memoRecord(memo) {
    const actions = `${memoRevisionControls(memo)}${canLinkMemoJudgments(memo)?`<button type="button" data-memo-row-action="judgments" data-memo-row-id="${esc(memo.id)}">ربط حكم تمييز</button>`:''}${canReviewMemos()?'<div class="actions"><button type="button" data-memo-file="true">تنزيل ملف الطلب والردود</button></div>':''}${manager?.role==='administrator'&&/^[A-Za-z0-9_-]+$/.test(memo.id)&&memo.status!=='running'?'<div class="actions"><button data-memo-generate="true">مراجعة البيانات وتوليد نسخة مستقلة</button></div>':''}`;
    return `<header class="record-heading"><h2 id="memo-detail-title" class="detail-title">${esc(memo.client_name || 'طلب مذكرة')}</h2><p class="detail-meta">آخر تعديل: ${date(memo.updated_at||memo.created_at)} · تاريخ الإنشاء: ${date(memo.created_at)}${memo.case_type?` · ${esc(memo.case_type)}`:''}</p><p class="detail-meta">صيغة المستند: ${memoDocumentLabel(memo)}</p>${memoStatusBadge(memo)}${memoDirectExportControls(memo)}${actions?`<details class="memo-actions"><summary>إجراءات المذكرة</summary><div class="memo-actions-body">${actions}</div></details>`:''}</header><div class="record-scroll" tabindex="0" role="region" aria-label="تفاصيل الطلب والمذكرة">${memoOfficeDraftNotice(memo)}${memoFailureNotice(memo)}${memoOfficeNeeds(memo)}${memoContactDetails(memo)}<section class="record-section" aria-labelledby="record-input-title"><h3 id="record-input-title">بيانات الطلب</h3>${requestDetails(memo.input_json)}</section><section class="record-section" aria-labelledby="record-output-title"><h3 id="record-output-title">المذكرة المحفوظة</h3><article class="record-document record-prose" dir="rtl" lang="ar">${memoOCRNotice(memo.output_text)}${memoContent(memo.output_text)}</article></section>${memoCheckpointNotice(memo)}${memoProjectHistory(memo)}</div>`;
  }
  async function openMemoGeneration(id, documentKind) {
    if(manager?.role!=='administrator')throw Error('التوليد متاح للمسؤول فقط.');
    memoGenerationState=await api('memo-generation'+(id?'?id='+encodeURIComponent(id):''));
    if(!id && ['claim','appeal','memorandum'].includes(documentKind))memoGenerationState.fields={...memoGenerationState.fields,documentKind};
    const state=memoGenerationState,required=new Set(['facts']);
    const controls=Object.entries(state.fieldLabels).map(([key,label])=>{
      const value=state.fields[key]||'';
      if(key==='documentKind')return `<label class="field"><span>${esc(label)}</span><select name="documentKind">${[['auto','تلقائي حسب الصفة والقضية'],['memorandum','مذكرة دفاع'],['claim','صحيفة دعوى'],['appeal','صحيفة استئناف']].map(([v,l])=>`<option value="${v}"${value===v?' selected':''}>${l}</option>`).join('')}</select></label>`;
      return `<label class="field"><span>${esc(label)}</span><textarea name="${esc(key)}" rows="${['facts','requests','originalGrounds','judgmentOperative'].includes(key)?5:2}"${required.has(key)?' required':''}>${esc(value)}</textarea></label>`;
    }).join('');
    openDetail(`<header class="record-heading"><h2 id="memo-detail-title" class="detail-title">${id?'مراجعة القضية قبل التوليد':'توليد مذكرة جديدة'}</h2><p>استخدم وقائع ومستندات هذه القضية فقط. التوليد ينشئ طلباً مستقلاً، وتبقى المذكرة الأصلية محفوظة.</p></header><div class="record-scroll"><form data-form="memo-generation">${!state.context.valid?`<div role="alert" class="service-status"><p>حقول إضافية تحتاج التحقق من انتمائها لهذه القضية: ${state.context.conflictingFields.map(key=>esc(state.fieldLabels[key])).join('، ')}.</p><button type="button" data-memo-clear-conflicts="true">إفراغ الحقول الإضافية المقترحة للمراجعة</button></div>`:''}${controls}<label class="checkbox"><input type="checkbox" name="reviewed" required><span>راجعت الوقائع والأطراف والطلبات والحقول الإضافية، وكلها تخص هذه القضية وحدها.</span></label><p role="status" data-generation-status></p><div class="actions"><button class="primary" type="submit" value="generate">توليد نسخة مستقلة</button>${state.canRepair?'<button type="submit" value="repair">حفظ تصحيح المدخلات مع الأصل</button>':''}${id?'<button type="button" data-memo-current="true">العودة إلى الطلب الأصلي</button>':''}</div></form></div>`,true);
  }
  function memoGenerationResult(result) {
    openDetail(`<h2 id="memo-detail-title" class="detail-title">${result.repaired?'حُفظ تصحيح المدخلات':result.hasDraft?'حُفظت المذكرة للمراجعة':result.status==='running'?'التوليد جارٍ':'يحتاج الطلب إلى مراجعة'}</h2><div class="record-scroll"><p role="status">${esc(result.error||(result.repaired?'حُفظ الأصل قبل تصحيح بيانات القضية. لم يُغير أي نص مذكرة محفوظ.':result.status==='running'?'بدأت العملية؛ تحقق من الطلب المحفوظ قبل إعادة المحاولة.':'أُنشئت نسخة مستقلة وتبقى بانتظار المراجعة القانونية.'))}</p>${result.requestId||result.id?`<button class="primary" data-memo="${esc(result.requestId||result.id)}">فتح الطلب المحفوظ</button>`:''}<button type="button" data-memo-new="true">طلب مستقل جديد</button></div>`,true);
  }
  async function submitMemoGeneration(form,action) {
    const state=memoGenerationState,fields=Object.fromEntries(Object.keys(state.fieldLabels).map(key=>[key,String(form.elements.namedItem(key)?.value||'')]));
    const buttons=Array.from(form.querySelectorAll('button'));buttons.forEach(button=>button.disabled=true);
    const status=form.querySelector('[data-generation-status]');status.textContent=action==='repair'?'جارٍ حفظ الأصل والتصحيح…':'جارٍ التوليد ومراجعة المصادر والدفوع… قد يستغرق عدة دقائق.';
    try {
      const result=await api('memo-generation',{id:state.id,fields,expectedHash:state.expectedHash,operationId:state.operationId,action,reviewed:form.elements.reviewed.checked});
      memoGenerationResult(result);
    } catch(error) {
      // The same operation id is retained on retry; a timeout cannot start a second draft.
      try{const result=await api('memo-generation?operationId='+encodeURIComponent(state.operationId));memoGenerationResult(result);return;}catch{}
      status.textContent=error.message;throw error;
    } finally {buttons.forEach(button=>button.disabled=false);}
  }
  const memoReference=value=>typeof value==='string'&&/^[A-Za-z0-9:_-]{1,100}$/.test(value)?value:'';
  async function openMemo(id,mode='view'){
    discardLawyerNotesRecording();
    const revision=++memoOpenRevision,session=token,account=manager;
    const data=await api('memos?id='+encodeURIComponent(id));
    if(revision!==memoOpenRevision||session!==token||account!==manager)return;
    if(data.memo?.id!==id)throw Error('بيانات الاستجابة لا تطابق المذكرة المختارة.');
    currentMemo=data.memo;
    if(mode==='edit')editMemo();
    else if(mode==='office-draft')editMemo(undefined,true);
    else if(mode==='lawyer-notes')await openLawyerMemoNotes(currentMemo);
    else if(mode==='judgments')await openMemoJudgments(currentMemo);
    else if(mode==='history'){
      if(!canReviewMemos()||!currentMemo.edit?.editable)throw Error('سجل النسخ غير متاح لهذا السجل.');
      await memoHistory();
    }else openDetail(mode==='actions'?memoActionSheet(data.memo):memoRecord(data.memo),true);
  }
  async function openPendingMemo(){
    if(!pendingMemoId||!manager||section!=='memos'||!canSection('memos'))return;
    const id=pendingMemoId;pendingMemoId='';sessionStorage.removeItem(RECORD);
    try{await openMemo(id);}catch(error){toast(error.message||'تعذر فتح المذكرة المحفوظة.');}
  }
  async function handleClick(event){const button=event.target.closest('button');if(!button)return;
    if(button.disabled)return;
    if(button.hasAttribute?.('data-lawyer-notes-record')||button.dataset.lawyerNotesRecord){try{await toggleLawyerNotesRecording(button);}catch(error){toast(error.message||'تعذر تشغيل التسجيل الصوتي.');}return;}
    if(memoTrashBusy&&!['logout','close-dialog'].includes(button.dataset.action))return;
    if(button.dataset.memoTrashCancel){memoTrashEpoch++;memoTrashConfirmation=null;dialog.close();updateMemoSelectionControls();return;}
    if(button.dataset.memoTrashClear){resetMemoSelection();updateMemoSelectionControls();return;}
    if(button.dataset.memoTrashView){if(!canManageMemoTrash())return;resetMemoSelection();memoView=button.dataset.memoTrashView==='trash'?'trash':'all';offset=0;query='';memoStatus='';await load();return;}
    if(button.dataset.section){if(busy||!canSection(button.dataset.section))return;discardLawyerNotesRecording();resetMemoSelection();pendingMemoId='';sessionStorage.removeItem(RECORD);globalThis.SabeqControl?.leave();globalThis.SabeqProgrammer?.leave();globalThis.SabeqLegislation?.leave();section=button.dataset.section;sessionStorage.setItem('sabeq-admin-section',section);history.replaceState(null,'',location.pathname+'#'+section);offset=0;query='';memoStatus='';memoView='all';document.querySelectorAll('[data-section]').forEach(b=>{b.classList.toggle('active',b.dataset.section===section);if(b.closest('nav')){if(b.dataset.section===section)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');}});document.getElementById('section-title').textContent=labels[section];document.querySelector('.sidebar').classList.remove('open');document.querySelector('.scrim').classList.remove('open');document.querySelector('.mobile-menu').setAttribute('aria-expanded','false');await load();return;}
    if(button.dataset.action==='menu'){const open=document.querySelector('.sidebar').classList.toggle('open');document.querySelector('.scrim').classList.toggle('open',open);document.querySelector('.mobile-menu').setAttribute('aria-expanded',String(open));return;}
    if(button.dataset.action==='close-dialog'){discardLawyerNotesRecording();memoTrashEpoch++;memoTrashConfirmation=null;memoOpenRevision++;preparedMemoShare=null;dialog.close();detail.replaceChildren();if(section==='memos')history.replaceState(null,'',location.pathname+'#memos');return;}

    if(['sign-in','switch-account'].includes(button.dataset.action)){button.disabled=true;try{await signIn(button.dataset.action==='switch-account');}catch{button.disabled=false;toast('يلزم السماح بتخزين الجلسة لإكمال الدخول.');}return;}
    if(button.dataset.action==='refresh'){globalThis.SabeqControl?.leave();globalThis.SabeqProgrammer?.leave();globalThis.SabeqLegislation?.leave();await load();return;}
    if(button.dataset.analyticsDays){const days=Number(button.dataset.analyticsDays);if(section==='analytics'&&canSection('analytics')&&!busy&&[1,7,30,90].includes(days)){analyticsDays=days;await load();}return;}
    if(button.dataset.page){if(busy)return;resetMemoSelection();offset=Math.max(0,offset+(button.dataset.page==='next'?50:-50));await load();return;}
    button.disabled=true;
    try{
      if(button.dataset.memoTrashOpen||button.dataset.memoTrashRecheck){await openMemoTrashConfirmation();return;}
      if(button.dataset.memoTrashConfirm){await executeMemoTrashConfirmation();return;}
      if(button.dataset.memoActions){await openMemo(button.dataset.memoActions,'actions');return;}
      if(button.dataset.memoRowAction){await handleMemoRowAction(button);return;}
      if(button.dataset.memoLinkJudgment){
        const memo=currentMemo,judgmentId=Number(button.dataset.memoLinkJudgment),revision=memoOpenRevision,session=token;
        if(!canLinkMemoJudgments(memo)||memo.id!==button.dataset.memoLinkId)throw Error('أعد فتح المذكرة المحددة قبل الربط.');
        const result=await api('memo-judgments',{memoId:memo.id,judgmentId});
        if(revision!==memoOpenRevision||session!==token||currentMemo?.id!==memo.id||section!=='memos')return;
        if(!result.linked||result.memoId!==memo.id||result.judgmentId!==judgmentId)throw Error('لم تتطابق نتيجة الحفظ مع المذكرة والحكم المختارين.');
        toast(result.unchanged?'هذا الحكم مرتبط بالمذكرة مسبقاً.':'حُفظ الربط؛ لم يتغيّر نص المذكرة.');
        await openMemoJudgments(memo);return;
      }
      if(button.dataset.memoShare){await sharePreparedMemo(button);return;}
      if(button.dataset.readyFormUse){
        const row=rows.find(item=>item.id===button.dataset.readyFormUse);
        if(!row||!['claim','appeal','memorandum'].includes(row.generationKind))throw Error('لا تتوفر لهذه الصيغة رحلة توليد معتمدة؛ لا تُستبدل بصيغة أخرى.');
        currentMemo=null;await openMemoGeneration('',row.generationKind);return;
      }
      if(button.dataset.readyForm){
        const row=rows.find(item=>item.id===button.dataset.readyForm);if(!row)throw Error('لم تعد الصيغة موجودة في القائمة.');
        const supports=['claim','appeal','memorandum'].includes(row.generationKind);
        openDetail(`<h2 class="detail-title">${esc(row.title)}</h2><p class="detail-meta">${esc(row.category)} · الإصدار ${n(row.version||1)} · مسودة مفرغة للمراجعة${row.updateAvailable?' · حُفظ تعديل المكتب دون استبداله':''}</p><article class="ready-form-paper" dir="rtl" lang="ar" aria-label="معاينة الصيغة المفرغة">${esc(row.content)}</article>${supports&&manager?.role==='administrator'?`<div class="actions"><button class="primary" type="button" data-ready-form-use="${esc(row.id)}">إعداد ${esc(row.title)} لقضية جديدة</button></div>`:'<p>هذه صيغة خاصة للمراجعة؛ لا تُحوّل تلقائياً إلى صحيفة دعوى عامة.</p>'}<details><summary>عرض النص للنسخ</summary><label class="field"><span>الحقول بين الأقواس تستكمل ببيانات القضية الجديدة</span><textarea readonly rows="24" dir="rtl" aria-label="نص الصيغة المفرغة">${esc(row.content)}</textarea></label></details>`);return;
      }
      if(button.dataset.gmail){
        const action=button.dataset.gmail,result=await api('gmail',{action});
        if(action==='connect'){const target=new URL(result.authorizationUrl);if(target.origin!=='https://accounts.google.com'||target.pathname!=='/o/oauth2/v2/auth')throw Error('رابط تفويض Google غير صحيح.');location.assign(target.href);return;}
        if(action==='inbox'){gmailInboxRows=result.messages||[];renderMail();if(!gmailInboxRows.length)toast('لا توجد رسائل في وارد Gmail.');}
        if(action==='send-test')toast('قبل Gmail رسالة الاختبار إلى المستلمين المحددين.');
        if(action==='send-pending'){gmail=result;renderMail();toast('تمت معالجة '+result.attempted+' من المسودات المعلقة. راجع حالة الإرسال.');}
      }
      if(button.dataset.gmailMessage){const result=await api('gmail',{action:'read',id:button.dataset.gmailMessage});openDetail('<h2 class="detail-title">رسالة Gmail</h2><div class="mail-preview">'+esc(result.body)+'</div>');}
      if(button.dataset.memoProjectExport){await exportMemoProject(button);return;}
      if(button.dataset.memoFile){if(!canReviewMemos()||!currentMemo)throw Error('افتح ملف المذكرة بحساب المشرف أولاً.');await handleMemoRowAction({dataset:{memoRowId:currentMemo.id,memoRowAction:'file'}});return;}
      if(button.dataset.notificationRetry){const next=await api('notification-email',{action:'retry',id:button.dataset.notificationRetry});if(section==='mail'&&manager){notificationMail=next;renderMail();}return;}
      if(button.hasAttribute('data-verification-check')){verificationMail=await api('verification-email',{action:'check'});if(section==='mail'&&manager)renderMail();return;}
      if(button.dataset.action==='forgot-password'){recoveryRequestScreen();return;}
       if(button.dataset.action==='back-login'){loginScreen();return;}
       if(button.dataset.action==='logout'){discardLawyerNotesRecording();globalThis.SabeqControl?.leave();globalThis.SabeqProgrammer?.clear();globalThis.SabeqLegislation?.leave();await api('logout',{});token='';manager=null;sessionStorage.removeItem(SESSION);sessionStorage.removeItem(RECORD);pendingMemoId='';snapshot=null;rows=[];detail.replaceChildren();if(dialog.open)dialog.close();loginScreen('تم تسجيل الخروج.');}
      if(button.dataset.userEdit){const u=rows.find(row=>row.id===button.dataset.userEdit);if(!u)throw Error('لم يعد الحساب في الصفحة الحالية.');openDetail(`<h2 class="detail-title">إدارة حساب المستخدم</h2><p class="detail-meta"><bdi>${esc(u.email)}</bdi></p><form data-form="user-edit"><input type="hidden" name="id" value="${esc(u.id)}">${input('name','الاسم',u.name,'required minlength="2" maxlength="120"')}${input('phone','الهاتف',u.phone,'dir="ltr" maxlength="40"')}<label class="field"><span>حالة الحساب</span><select name="status"><option value="active" ${u.status==='active'?'selected':''}>نشط</option><option value="suspended" ${u.status==='suspended'?'selected':''}>موقوف</option></select></label><div class="form-grid">${input('memoLimit','حد المذكرات الشهري',u.memo_limit,'required type="number" min="-1" max="500" step="1"')}${input('assistantLimit','حد استخدام المساعد الشهري',u.assistant_limit,'required type="number" min="-1" max="5000" step="1"')}</div><p class="service-status">القيمة 0 تمنع الاستخدام، و−1 تعني غير محدود. إيقاف الحساب ينهي جلساته دون حذف سجلاته.</p><button class="primary" type="submit">حفظ بيانات الحساب</button></form>`);}
      if(button.dataset.sadadReconcile){openDetail(`<h2 class="detail-title">مطابقة فاتورة سداد</h2><p>أدخل معرف الفاتورة من حساب سداد. يتحقق الخادم من مرجع الطلب والمبلغ والعملة قبل ربطها. هذه العملية لا تنشئ فاتورة أو تسحب رسوماً.</p><form data-form="sadad-reconcile"><input type="hidden" name="paymentId" value="${esc(button.dataset.sadadReconcile)}">${input('invoiceId','معرف فاتورة سداد','','required inputmode="numeric" pattern="[0-9]+" dir="ltr"')}<button class="primary" type="submit">تحقق وطابق الفاتورة</button></form>`);}
      if(button.hasAttribute('data-sadad-test')){paymentsData=await api('payments',{action:'test'});renderPayments();toast('نجحت مصادقة سداد. لم تنشأ فاتورة ولم تُسحب رسوم.');}
      if(button.dataset.mailboxTest){mailboxData=await api('mailboxes',{action:'test'});hasMore=mailboxData.hasMore;offset=0;renderMailboxes();toast('تم اختبار التفويض وجلب الحسابات الفعلية.');}
      if(button.dataset.mailboxStatus!==undefined){const u=mailboxData.accounts[Number(button.dataset.mailboxStatus)];openDetail(`<h2 class="detail-title">${u.enabled?'إيقاف صندوق البريد':'إعادة تفعيل صندوق البريد'}</h2><p><bdi>${esc(u.email)}</bdi></p><p>يتغير دخول هذا المستخدم لدى Zoho وخدماته المرتبطة. تبقى بيانات الصندوق والعناوين والمجموعات محفوظة.</p><form data-form="mailbox-status"><input type="hidden" name="id" value="${esc(u.id)}"><input type="hidden" name="zuid" value="${esc(u.zuid)}"><input type="hidden" name="enabled" value="${u.enabled?'false':'true'}"><label class="checkbox"><input name="confirm" type="checkbox" required><span>أؤكد تغيير حالة هذا الحساب لدى المزود.</span></label><button class="primary" type="submit">تأكيد ${u.enabled?'الإيقاف':'التفعيل'}</button></form>`);}
      if(button.dataset.memoExport){const label=button.textContent;try{await exportMemosForReview(button);}finally{button.textContent=label;}}
      if(button.dataset.memoNew)await openMemoGeneration('');
      if(button.dataset.memoGenerate)await openMemoGeneration(currentMemo.id);
      if(button.dataset.memoClearConflicts){
        const form=detail.querySelector('[data-form="memo-generation"]');
        for(const key of memoGenerationState.context.suggestedClearFields)if(form.elements.namedItem(key))form.elements.namedItem(key).value='';
        form.elements.reviewed.checked=false;toast('أُفرغت الحقول الإضافية المقترحة في النموذج. راجعها ثم احفظ التصحيح.');
      }
      if(button.dataset.memoEdit)editMemo();
      if(button.dataset.memoOfficeDraft)editMemo(undefined,true);
      if(button.dataset.memoReviewed){const id=currentMemo.id;await api('memo-review',{id,expectedHash:currentMemo.edit.hash});await openMemo(id);await load();toast('سُجّلت مراجعة المكتب لهذه النسخة؛ لا يعني ذلك اعتمادها للإيداع.');}
      if(button.dataset.memoHistory)await memoHistory();
      if(button.dataset.memoVersion)await showMemoVersion(Number(button.dataset.memoVersion));
      if(button.dataset.memoCurrent){discardLawyerNotesRecording();await openMemo(currentMemo.id);}
      if(button.dataset.memoRestore){const data=await api('memo-revision?id='+encodeURIComponent(currentMemo.id)+'&revision='+encodeURIComponent(button.dataset.memoRestore));editMemo(editableMemoText(data.revision.before_text));}
      if(button.dataset.memo)await openMemo(button.dataset.memo);
      if(button.dataset.message!==undefined){const m=rows[Number(button.dataset.message)];openDetail(`<h2 class="detail-title">${esc(m.subject)}</h2><p class="detail-meta">${esc(m.sender)} · <bdi>${esc(m.email||'')}</bdi> · ${date(m.received_at)}</p><div class="mail-preview">${esc(m.body_text||'لا يوجد نص محفوظ.')}</div>${m.source!=='official'?`<div class="actions"><button data-message-read="${esc(m.id)}">تحديد كمقروء</button><button data-message-archive="${esc(m.id)}">أرشفة</button></div>`:''}`);}
      if(button.dataset.messageRead||button.dataset.messageArchive){await api('inbox',{id:button.dataset.messageRead||button.dataset.messageArchive,status:button.dataset.messageRead?'read':'archived'});dialog.close();await load();toast('تم حفظ حالة الرسالة.');}
      if(button.dataset.read||button.dataset.action==='read-all'){const ids=button.dataset.read?[button.dataset.read]:snapshot.notifications.filter(n=>!n.read).map(n=>n.id);await api('read',{ids});snapshot.notifications.forEach(n=>{if(ids.includes(n.id))n.read=true;});renderSnapshot();toast('تم حفظ حالة القراءة.');}
      if(button.dataset.wa){const d=await api('whatsapp',{action:button.dataset.wa});wa={...wa,...d};if(d.qrCode){openDetail(`<h2 class="detail-title">ربط واتساب المكتب</h2><p>من هاتف المكتب: واتساب ← الأجهزة المرتبطة ← ربط جهاز.</p><img class="qr" src="${esc(d.qrCode)}" alt="رمز ربط جلسة واتساب المكتب"><p class="muted">إذا انتهت صلاحية الرمز، أغلق النافذة واطلب رمزاً جديداً.</p>`);}else{renderWhatsApp();if(d.sessions){const node=document.getElementById('wa-sessions');node.innerHTML=d.sessions.length?`<p>الجلسات المتاحة — اختر المعرف ثم احفظ الإعدادات:</p>`+d.sessions.map(s=>`<div class="source-row"><div><strong>${esc(s.name)}</strong><small class="mono">${esc(s.id)}</small>${badge(s.status)}</div><button data-session="${esc(s.id)}">اختيار</button></div>`).join(''):'<p class="muted">البوابة متاحة، ولا توجد جلسات ظاهرة لهذا المفتاح.</p>';}toast(button.dataset.wa==='test'?'اكتمل اختبار الاتصال دون إرسال رسائل.':'تم تنفيذ عملية الربط.');}}
      if(button.dataset.session){document.querySelector('[name="sessionId"]').value=button.dataset.session;toast('تم اختيار الجلسة. اضغط حفظ الإعدادات.');}
      if(button.dataset.mail){mail=await api('mail',{action:button.dataset.mail});renderMail();toast(button.dataset.mail==='test'?'اتصال مزود البريد متاح. لم يُرسل بريد.':'تم تسجيل استقبال البريد لدى المزود.');}
    }catch(error){toast(error.message);}finally{button.disabled=false;if(button.dataset.memoTrashOpen||button.dataset.memoTrashRecheck||button.dataset.memoTrashConfirm)updateMemoSelectionControls();}
  }
  document.addEventListener('click',event=>void handleClick(event));
  document.addEventListener('submit',async event=>{const form=event.target;if(!form.matches('[data-form]'))return;event.preventDefault();if(memoTrashBusy){toast('هناك إجراء على المذكرات قيد التحقق أو التنفيذ؛ انتظر نتيجته قبل تغيير الصفحة أو البحث.');return;}const kind=form.dataset.form,values=Object.fromEntries(new FormData(form));const button=form.querySelector('[type="submit"]');button.disabled=true;
    try{
      if(kind==='password-recovery-request'){const result=await api('password-recovery-request',values);recoveryCodeScreen(String(values.username||''),result.message||'إذا كان للحساب بريد استرداد معتمد فسيصلك رمز التحقق.');return;}
        if(kind==='password-recovery-code'){const result=await api('password-recovery-confirm',values);loginScreen(result.message||'تم تغيير كلمة المرور.');return;}
        if(kind==='password-recovery-confirm'){const result=await api('password-recovery-confirm',values);loginScreen(result.message||'تم تحديث كلمة المرور.');return;}
       if(kind==='password-login'){const data=await api('password-login',values);token=data.token;sessionStorage.setItem(SESSION,token);manager=data.manager;form.reset();shell();await load();await openPendingMemo();return;}
      if(kind==='sadad-reconcile'){paymentsData=await api('payments',{...values,action:'reconcile'});dialog.close();renderPayments();toast('تمت مطابقة الفاتورة والتحقق من بياناتها.');}
      if(kind==='sadad'){paymentsData=await api('payments',{...values,action:'save',publicCheckoutEnabled:form.elements.publicCheckoutEnabled.checked,required:form.elements.required.checked,accountConfirmed:form.elements.accountConfirmed.checked,callbacksConfirmed:form.elements.callbacksConfirmed.checked});renderPayments();toast('حُفظت إعدادات سداد في الخادم.');}
      if(kind==='memo-generation'){await submitMemoGeneration(form,event.submitter?.value||'generate');return;}
      if(kind==='office-report-preview'){previewOfficeReport(values);return;}
      if(kind==='office-report-send'){await sendOfficeReportFromConsole(form);return;}
      if(kind==='memo-judgment-search'){await openMemoJudgments(currentMemo,values);return;}
      if(kind==='memo-revision'){
        const id=form.dataset.memoId,expectedHash=form.dataset.memoHash,expectedRevision=Number(form.dataset.memoRevision);
        const officeDraft=form.dataset.memoOfficeDraft==='true',edit=currentMemo?.edit;
        if(!canReviewMemos()||!id||currentMemo?.id!==id||(officeDraft?edit?.officeDraftHash:edit?.hash)!==expectedHash)throw Error('تغيّرت المذكرة المفتوحة. انسخ تعديلاتك ثم افتح المذكرة المطلوبة مجددًا.');
        if(officeDraft&&(!canSaveOfficeDraft(currentMemo)||values.confirmOfficeDraft!=='yes'||edit.revision!==expectedRevision))throw Error('راجع النص الكامل لهذه المذكرة وأكّد حفظه للمراجعة.');
        const session=token,memo=currentMemo;
        const result=await api('memo-revision',{id,text:values.text,expectedHash,expectedRevision,...(officeDraft?{officeDraft:true}:{})});
        if(session!==token)return;
        if(officeDraft&&(result.requestId!==id||result.status!=='needs_review'||result.humanReviewRequired!==true))throw Error('تعذر تأكيد حفظ المسودة في هذا السجل. احتفظ بالنص وتحقق من حالة الطلب قبل إعادة المحاولة.');
        if(currentMemo!==memo||form.isConnected===false)return;
        await openMemo(id);offset=0;await load();
        toast(officeDraft?'حُفظت مسودة المكتب في الطلب نفسه — بانتظار المراجعة.':result.unchanged?'لم يتغير النص المحفوظ.':'حُفظت النسخة المصححة مع الاحتفاظ بالأصل. تبقى بانتظار المراجعة القانونية.');
      }
      if(kind==='memo-lawyer-notes'){
        if(lawyerNotesCapture)throw Error('انتظر انتهاء التفريغ الصوتي قبل الإرسال.');
        if(!canUseLawyerNotes(currentMemo))throw Error('المذكرة غير متاحة للملاحظات.');
        const id=form.dataset.memoId,expectedHash=form.dataset.memoHash,expectedRevision=Number(form.dataset.memoRevision);
        if(!canReviewMemos()||!id||currentMemo?.id!==id||currentMemo?.edit?.hash!==expectedHash||currentMemo.edit.revision!==expectedRevision)throw Error('تغيّرت المذكرة منذ فتح ملاحظاتها. أعد فتح النسخة الأحدث ثم أرسل من جديد.');
        const session=token,memo=currentMemo;
        const result=await api('memo-lawyer-notes',{id,noteText:values.noteText,transcriptText:values.transcriptText&&values.noteText.includes(values.transcriptText)?values.transcriptText:'',expectedHash,expectedRevision});
        if(session!==token||result.requestId!==id)throw Error('لم تتطابق نتيجة الملاحظات مع المذكرة المختارة.');
        if(currentMemo!==memo||form.isConnected===false)return;
        await openMemo(id);offset=0;await load();
        toast(result.status==='waiting_for_draft'?'حُفظت ملاحظات المحامي بانتظار إنشاء المسودة؛ لم يُخترع نص من دون أصل.':'طُبقت ملاحظات المحامي على نسخة جديدة وحُفظ الأصل — المذكرة بانتظار المراجعة.');
      }
      if(kind==='user-search'){query=String(values.q||'');memoStatus=String(values.status||'');offset=0;await load();}
      if(kind==='user-edit'){await api('users',values);dialog.close();await load();toast('حُفظت بيانات المستخدم وحدود خدماته.');}
      if(kind==='mailbox-config'){mailboxData=await api('mailboxes',{...values,action:'save'});renderMailboxes();toast('حُفظ التفويض. اختبر الربط لجلب الحسابات.');}
      if(kind==='mailbox-create'){const result=await api('mailboxes',{...values,action:'create'});form.reset();await load();toast(result.account.deliveryReady?'أكد المزود إنشاء صندوق البريد.':'أُنشئ الصندوق لدى المزود. يبقى توجيه MX بحاجة إلى التحقق.');}
      if(kind==='mailbox-status'){await api('mailboxes',{...values,action:'status',enabled:values.enabled==='true',confirm:form.elements.confirm.checked});dialog.close();await load();toast('أكد المزود تغيير حالة الحساب.');}
      if(kind==='memo-recovery'){
        const params=new URLSearchParams();
        if(values.start)params.set('start',String(values.start));
        if(values.end)params.set('end',String(values.end));
        recoveryReport=await api('memo-recovery?'+params.toString());
        renderMemos(memoArchiveAvailable,memoArchiveError);return;
      }
      if(kind==='search'){if(busy)return;query=String(values.q||'');memoStatus=String(values.status||'');memoView=values.view==='trash'&&canManageMemoTrash()?'trash':values.view==='all'?'all':'generated';if(memoView==='trash'){query='';memoStatus='';}resetMemoSelection();offset=0;await load();}
      if(kind==='command'){await api('commands',values);await load();toast('تم تسجيل أمر المتابعة.');}
      if(kind==='ready-form-create'){if(section!=='forms'||manager?.role!=='administrator')throw Error('إضافة الصيغة متاحة للمدير فقط.');const session=token;const result=await api('ready-forms',values);if(session!==token||section!=='forms')return;if(!String(result.id||'').startsWith('sabeq-ready-form-office-'))throw Error('لم يُؤكد الخادم حفظ الصيغة.');await load();toast('حُفظت الصيغة المفرغة كمسودة للمراجعة.');}
      if(kind==='whatsapp'){wa=await api('whatsapp',{...values,action:'save',enabled:form.elements.enabled.checked});renderWhatsApp();toast('حُفظت إعدادات واتساب على الخادم.');}
      if(kind==='gmail-config'){gmail=await api('gmail',{...values,action:'save'});form.reset();renderMail();toast('حُفظ إعداد OAuth مشفراً. أكمل تفويض Google.');}
      if(kind==='notification-email'){const fields=form.elements;notificationMail=await api('notification-email',{action:'save',enabled:fields.enabled.checked,recipients:values.recipients,notifyUsers:fields.notifyUsers.checked,events:Object.fromEntries(['userCreated','memoCreated','memoUpdated'].map(key=>[key,fields[key].checked]))});renderMail();toast('حُفظ ربط إشعارات البريد. راجع فحص الإرسال قبل اعتماد التسليم.');}
      if(kind==='verification-test'){const result=await api('verification-email',{action:'send-test',to:values.to,expectedFromEmail:verificationMail.fromEmail});form.reset();toast('قبل مزود البريد رسالة الاختبار. رقم الرسالة: '+result.messageId);}
      if(kind==='verification-email'){verificationMail=await api('verification-email',{...values,action:'save'});form.reset();renderMail();toast('حُفظ إعداد إرسال الرموز. تحقق من توثيق نطاق المرسل ثم جرّب الدخول.');}
      if(kind==='mail'){mail=await api('mail',{...values,action:'save'});renderMail();toast('حُفظت إعدادات البريد على الخادم.');}
    }catch(error){if(kind==='password-login')loginScreen(error.message);else toast(error.message);}finally{if(kind==='password-login')form.elements.password.value='';button.disabled=kind==='memo-lawyer-notes'&&!!lawyerNotesCapture;}
  });
  document.addEventListener('change',async event=>{const node=event.target;if(node.dataset?.memoSelect!==undefined||node.dataset?.memoSelectPage!==undefined){changeMemoSelection(node);return;}if(node.name==='publicCheckoutEnabled'){const required=node.form.elements.required;required.disabled=!node.checked;if(!node.checked)required.checked=false;return;}if(!node.dataset.commandStatus)return;node.disabled=true;try{await api('commands',{id:node.dataset.commandStatus,status:node.value});toast('تم تحديث حالة الأمر.');}catch(error){toast(error.message);await load();}finally{node.disabled=false;}});
  dialog.addEventListener('cancel',()=>{discardLawyerNotesRecording();memoTrashEpoch++;memoTrashConfirmation=null;});
  dialog.addEventListener('close',()=>{discardLawyerNotesRecording();memoTrashEpoch++;memoTrashConfirmation=null;memoOpenRevision++;preparedMemoShare=null;officeReportPreview=null;detail.replaceChildren();currentMemo=null;});
  async function boot(){
    try{
      const url=new URL(location.href),code=url.searchParams.get('code'),state=url.searchParams.get('state'),loginError=url.searchParams.get('login_error');
      const accountEntry=url.searchParams.get('signin')==='account';
      if(accountEntry){url.searchParams.delete('signin');history.replaceState(null,'',url.pathname+url.search+url.hash);}
      if(url.hash.startsWith('#reset=')){token='';try{sessionStorage.removeItem(SESSION);}catch{}recoveryConfirmScreen(url.hash.slice(7));return;}
       const [hashSection,recordQuery='']=url.hash.slice(1).split('?');
      const requestedSection=hashSection||sessionStorage.getItem('sabeq-admin-section');if(Object.hasOwn(labels,requestedSection)){section=requestedSection;sessionStorage.setItem('sabeq-admin-section',section);}
      pendingMemoId=section==='memos'?memoReference(new URLSearchParams(recordQuery).get('record')||sessionStorage.getItem(RECORD)):'';
      if(pendingMemoId)sessionStorage.setItem(RECORD,pendingMemoId);else sessionStorage.removeItem(RECORD);
      if(code||loginError){history.replaceState(null,'',location.pathname+(section==='overview'?'':'#'+section));if(loginError){loginScreen(loginError==='identity_unavailable'?'تعذر إكمال هوية الدخول. افتح اللوحة في Chrome ثم أعد الدخول.':'هذا الحساب غير مصرح له بإدارة سابق. اختر استخدام حساب آخر وسجّل الدخول بالحساب الإداري المعتمد.');return;}const verifier=sessionStorage.getItem('sabeq-admin-proof'),expected=sessionStorage.getItem('sabeq-admin-state');sessionStorage.removeItem('sabeq-admin-proof');sessionStorage.removeItem('sabeq-admin-state');if(!state||state!==expected||!verifier)throw Error('طلب الدخول لا يطابق هذه الجلسة. ابدأ الدخول مجدداً.');token='';const data=await api('exchange',{code,verifier});token=data.token;sessionStorage.setItem(SESSION,token);}
      if(!token){if(accountEntry&&!code&&!loginError){await signIn();return;}loginScreen();return;}manager=(await api('session')).manager;shell();await load();await openPendingMemo();
    }catch(error){token='';manager=null;try{sessionStorage.removeItem(SESSION);}catch{}loginScreen(error.message||'تعذر التحقق من الدخول.');}
  }
  async function refreshLive() {
    if(!token||!manager||busy||autoRefreshBusy||memoTrashBusy||memoTrashConfirmation||document.hidden||!['overview','notifications','memos'].includes(section))return;
    if(section!=='memos'&&(dialog.open||document.activeElement?.matches?.('input,textarea,select')))return;
    const target=section,params=memoParams(),session=token,account=manager,revision=refreshRevision;
    const current=()=>token===session&&manager===account&&section===target&&refreshRevision===revision&&!busy;
    autoRefreshBusy=true;
    try{
      if(target==='memos'){
        const data=await api('memos?'+params+'&source=current');
        if(!current()||params!==memoParams()||document.hidden)return;
        // shortcut: loaded archive rows refresh on manual reload; add archive polling if that source becomes active.
        const archived=rows.filter(row=>row.source==='official');
        rows=[...data.memos,...archived].sort((a,b)=>memoModifiedTime(b)-memoModifiedTime(a)||String(a.id).localeCompare(String(b.id)));
        hasMore=data.hasMore||(archived.length>0&&hasMore);
        const list=document.getElementById('memo-live-list');
        const html=memoListHTML();
        const focusedId=document.activeElement?.dataset?.memoSelect,focusedPage=Boolean(document.activeElement?.dataset?.memoSelectPage);
        if(list){if(list.innerHTML!==html)list.innerHTML=html;updateMemoSelectionControls();if(focusedId)Array.from(list.querySelectorAll?.('[data-memo-select]')||[]).find(node=>node.dataset.memoSelect===focusedId)?.focus();else if(focusedPage)document.getElementById('memo-select-page')?.focus();}else renderMemos();
      }else{
        const data=await api('snapshot');
        if(!current()||document.hidden||dialog.open||document.activeElement?.matches?.('input,textarea,select'))return;
        snapshot=data;renderSnapshot();
      }
      const last=document.getElementById('last-updated');if(last)last.textContent='آخر تحديث: '+date(new Date().toISOString());
    }catch{
      if(current()){
        const last=document.getElementById('last-updated');
        if(last)last.textContent='تعذر التحديث التلقائي؛ البيانات المعروضة محفوظة وستتم إعادة المحاولة.';
      }
    }finally{autoRefreshBusy=false;}
  }
  setInterval(()=>{if(section==='memos')return refreshLive();},5_000);
  setInterval(()=>void repairPump(),2_000);
  setInterval(()=>{if(section!=='memos')return refreshLive();},45_000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)return refreshLive();});
  void boot();
})();

