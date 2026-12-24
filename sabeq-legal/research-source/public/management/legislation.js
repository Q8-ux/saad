(() => {
 'use strict';
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const n=v=>new Intl.NumberFormat('ar-KW').format(Number(v||0));
 const panel=(title,body)=>`<section class="panel"><div class="panel-head"><h3>${esc(title)}</h3></div><div class="panel-body">${body}</div></section>`;
 const parsed=v=>typeof v==='string'?JSON.parse(v):v||[];
 const fieldLabels={chemical_name:'الاسم أو الوصف الكيميائي',alternate_names_arabic:'الأسماء العربية البديلة',arabic_parenthetical_alias_exact_spelling:'الاسم العربي بين قوسين',chemical_name_source_bracket_and_locant_after_imidazol:'الأقواس والرقم في الوصف الكيميائي',arabic_word_after_الوحدة_الدوائية:'كلمة في الوصف العربي',first_parenthetical_legacy_alias_in_N4_8:'اسم بديل بين قوسين'};
 const code=v=>String(v||'').replace(/[٠-٩]/g,c=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(c)));
 const sourceLink=page=>`https://q8-ux.github.io/saad/sabeq-legal/source.html?edition=2026-04-01&page=${Number(page)}`;
 const url=value=>{try{const u=new URL(value);return u.protocol==='https:'?u.href:'';}catch{return '';}};
 const accessLabel=s=>/unavailable|no_digital_text/.test(s||'')?'النص الكامل لم يتاح':/indexed|excerpt|search/.test(s||'')?'مقتطف أو محتوى مفهرس':'مرجع رسمي فُتح؛ اكتمال سلسلة التعديلات غير مثبت';
 const sectionStatus=s=>/effective_date_unresolved/.test(s)?'تشريع لاحق؛ موعد النفاذ يحتاج استكمالًا':/post_edition_amendment_confirmed|later_amendment_found/.test(s)?'تعديل لاحق لنسخة أبريل':/proposal/.test(s)?'مشروع تعديل؛ صدوره النهائي غير مثبت':/regulatory/.test(s)?'تغيير متعلق باللائحة':/constitutional|suspension/.test(s)?'أثر دستوري يحتاج مراجعة':/lead/.test(s)?'قرينة بحث تحتاج نصًا رسميًا':'سلسلة التعديلات والنفاذ غير مكتملة';
 let root,api,fileApi,notify,controller,stamp=0,data,search,sectionId='',query='',page='',pageOffset=0,articles,article,articleNumber='',articleOffset=0,view,objectUrl='',working=false;
 let registry=null,registryError='',registryOffset=0;
 function leave(){stamp++;controller?.abort();if(objectUrl)URL.revokeObjectURL(objectUrl);objectUrl='';root=null;data=null;search=null;articles=null;article=null;view=null;registry=null;registryError='';registryOffset=0;working=false;}
 function renderRegistry(){
  if(registryError)return `<p role="alert" class="banner error">${esc(registryError)}</p><button type="button" data-leg-act="judgments-retry">إعادة قراءة سجل الأحكام</button>`;
  if(!registry)return '<p role="status">جارٍ قراءة سجل أحكام التمييز…</p>';
  const form=`<details id="leg-judgment-create"><summary>إضافة حكم تمييز</summary>
   <form data-leg-form="judgment-create" class="toolbar">
    <label class="field"><span>رقم الطعن</span><input name="appealNumber" inputmode="numeric" maxlength="9" required></label>
    <label class="field"><span>سنة الطعن</span><input name="appealYear" inputmode="numeric" maxlength="4" required></label>
    <label class="field"><span>الدائرة</span><input name="chamber" minlength="2" maxlength="80" placeholder="مثل مدني/2 أو إداري" required></label>
    <label class="field"><span>تاريخ الجلسة</span><input name="decisionDate" type="date" required></label>
    <label class="field"><span>عنوان المرجع الرسمي</span><input name="sourceBook" minlength="3" maxlength="200" required></label>
    <label class="field"><span>رابط المرجع الرسمي</span><input name="sourceUrl" type="url" maxlength="2000" dir="ltr" required></label>
    <label class="field"><span>رقم صفحة PDF</span><input name="pdfPage" type="number" min="1" max="20000" required></label>
    <label class="field"><span>موضوعان على الأقل، بينهما فاصلة</span><input name="issueTags" maxlength="620" required></label>
    <label class="field"><span>المقتطف الحرفي المطابق للصفحة الرسمية</span><textarea name="quote" rows="5" minlength="40" maxlength="4000" required></textarea></label>
    <button class="primary" type="submit">حفظ للمراجعة</button><p role="status" data-leg-status></p>
   </form></details>`;
  const rows=registry.judgments.map(row=>{
   const href=url(row.sourceUrl);
   return `<details class="leg-result"><summary>طعن <bdi>${esc(row.appealNumber)}/${esc(row.appealYear)}</bdi> · ${esc(row.chamber)} · <bdi>${esc(row.decisionDate)}</bdi> — ${row.status==='reviewed'?'تمت مراجعة المرجع':'بانتظار المراجعة'}</summary>
    <p>${href?`<a href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(row.sourceBook)} – صفحة ${esc(row.pdfPage)}</a>`:esc(row.sourceBook)}</p>
    <pre class="leg-quote">${esc(row.quote)}</pre>
    ${row.status==='pending'?`<form data-leg-form="judgment-review"><input type="hidden" name="id" value="${esc(row.id)}"><label><input name="confirmed" type="checkbox" required> طابقت رقم الطعن والدائرة والجلسة والمقتطف مع الصفحة الرسمية.</label><button type="submit">تأكيد مراجعة المرجع</button><p role="status" data-leg-status></p></form>`:`<p class="service-status">مرجع قابل للاختيار؛ انطباقه على القضية يحتاج مراجعة مستقلة.</p>`}
   </details>`;
  }).join('');
  return form+(rows||'<p>لا توجد أحكام مسجلة في هذا السجل.</p>')+(registryOffset||registry.hasMore?`<div class="pager"><button type="button" data-leg-act="judgments-previous" ${registryOffset?'':'disabled'}>السابق</button><button type="button" data-leg-act="judgments-next" ${registry.hasMore?'':'disabled'}>التالي</button></div>`:'');
 }
 function paintRegistry(){const target=root?.querySelector('#leg-judgments');if(target)target.innerHTML=renderRegistry();}
 async function loadRegistry(saved,offset=registryOffset){
  try{
   const result=await api('judgments?'+new URLSearchParams({offset:String(offset)}),undefined,undefined,controller.signal);
   if(!root||saved!==stamp)return;
   registry=result;registryError='';registryOffset=offset;
  }catch(e){if(!root||saved!==stamp||e.name==='AbortError')return;registryError=e.message||'تعذرت قراءة سجل الأحكام.';}
  paintRegistry();
 }
 function render(){
  if(!root||!data)return;
  const s=data.source,summary=data.review.summary,selected=data.sections.find(s=>s.id===sectionId),images=data.images;
  const stats=[['صفحات الأصل',s.pageCount],['أقسام مفهرسة',s.sectionCount],['صور روجعت',summary.reviewed_image_pages],['حقول تحتاج أصلًا أوضح',summary.unresolved_image_fields]];
  root.innerHTML=`<div class="section-intro"><div><h2>التشريعات ومراجعة المصادر</h2><p>تصفّح إصدار أبريل وأدلته، وحدد مواضع المراجعة قبل الاستناد.</p></div></div><div class="stats">${stats.map(([t,v])=>`<div class="stat"><span class="stat-label">${esc(t)}</span><b>${n(v)}</b></div>`).join('')}</div>`+
   panel('سجل أحكام التمييز',`<div id="leg-judgments">${renderRegistry()}</div>`)+
   panel('المصدران واستخدامهما',`<div class="table-scroll" tabindex="0" role="region" aria-label="مقارنة مصادر التشريعات"><table><thead><tr><th>المصدر</th><th>تاريخ النسخة</th><th>الصفحات</th><th>الاستخدام الحالي</th></tr></thead><tbody><tr><td>الأرشيف المراجع</td><td><bdi class="leg-nowrap">${esc(s.editionClaim)}</bdi></td><td>${n(s.pageCount)}</td><td>تصفح وبحث؛ حقول الصور المطابقة متاحة لبحث المساعد</td></tr><tr><td>مصدر التوليد الحالي</td><td><bdi class="leg-nowrap">${esc(data.comparison.active.editionClaim)}</bdi></td><td>${n(data.comparison.active.pages)}</td><td>المساعد ومولد المذكرات؛ اكتمال السريان يحتاج مراجعة</td></tr></tbody></table></div><p class="service-status">تاريخ النسخة لا يثبت سريان كل نص. المقارنة هنا لهوية الفهرسة، ولا تعني تطابق مواد الإصدارين. ${n(s.articleUnits)} وحدة مواد في الأرشيف، وحدودها ومحارفها تحتاج المراجعة.</p><div class="actions"><button data-leg-act="source">تنزيل ملف التشريعات الأصلي</button>${data.reports.map(r=>`<button class="primary" data-leg-report="${esc(r.id)}">تنزيل تقرير المراجعة</button>`).join('')}</div>`)+
   `<div class="banner">حقول الصور المطابقة تدخل بحث المساعد للشرح من الملف مع الصفحة والإصدار. لا تعتمد تلقائيًا في المذكرات، وتبقى الحقول غير المحسومة وOCR خارج النص الموثوق.</div>`+
   panel('البحث في الأرشيف',`<form data-leg-form="search" class="toolbar"><label class="field"><span>الكلمة أو الاسم أو الرمز</span><input name="q" value="${esc(query)}" maxlength="200" placeholder="مثل ALLOBARBITAL أو P4-1"></label><label class="field"><span>صفحة PDF اختيارية</span><input name="page" value="${esc(page)}" inputmode="numeric" type="number" min="1" max="1549"></label><button type="submit" class="primary">بحث</button>${sectionId?'<button type="button" data-leg-act="all">البحث في كل الأقسام</button>':''}</form>${selected?`<p>القسم المحدد: <strong>${esc(selected.title)}</strong></p>`:''}<div id="leg-search">${renderSearch()}</div>`)+
   (view?renderPage(view):'')+(selected?renderSection(selected):'')+
   panel('الأقسام التشريعية',`<div class="table-scroll leg-directory" tabindex="0" role="region" aria-label="أقسام التشريعات"><table><thead><tr><th>التشريع أو الملحق</th><th>صفحات PDF</th><th>حالة التحقق</th></tr></thead><tbody>${data.sections.map(s=>`<tr><td><button class="text-button" data-leg-section="${esc(s.id)}">${esc(s.title)}</button>${s.identity?.number?`<small><bdi>${esc(s.identity.number)}/${esc(s.identity.year)}</bdi></small>`:''}</td><td><bdi>${s.start_page}-${s.end_page}</bdi></td><td>${esc(sectionStatus(s.status))}</td></tr>`).join('')}</tbody></table></div>`)+
   panel('قائمة مراجعة الصور',`<p>اكتمل تفريغ الحقول في ${n(summary.full_image_transcription_pages)} صورة، وبقي تفريغ ${n(summary.partially_transcribed_image_pages.length)} صورة جزئيًا. الخانات الثلاث غير المطبوعة موثقة منفصلة عن الحقول غير المقروءة.</p><div class="table-scroll leg-directory" tabindex="0" role="region" aria-label="مراجعة صور المصدر"><table><thead><tr><th>صفحة PDF</th><th>التفريغ</th><th>الحقول المتبقية</th><th>المراجعة</th></tr></thead><tbody>${[...images].sort((a,b)=>Number(a.fullTranscriptionVerified)-Number(b.fullTranscriptionVerified)||a.pdf_page-b.pdf_page).map(i=>`<tr><td><button class="text-button" data-leg-page="${i.pdf_page}">${n(i.pdf_page)}</button></td><td>${i.fullTranscriptionVerified?'اكتملت حقول الصورة':'تفريغ جزئي'}</td><td>${i.unresolvedFields.length?i.unresolvedFields.map(f=>`<bdi dir="ltr">${esc(code(f.source_code))}</bdi>: ${esc(fieldLabels[f.field]||'حقل غير محسوم')}`).join('<br>'):'لا يوجد حقل مستبعد'}</td><td><button data-leg-page="${i.pdf_page}">عرض النص والأصل</button></td></tr>`).join('')}</tbody></table></div>`);
 }
 function renderSearch(){
  if(!search)return '<p class="muted">ابحث بكلمة، أو افتح صفحة، أو اختر قسمًا من القائمة.</p>';
  if(!search.results.length)return '<p role="status">لم يعثر البحث على تطابق في نطاق الأرشيف المحدد. الحقول المستبعدة ليست نصًا قابلًا للاقتباس.</p>';
  return search.results.map(r=>`<article class="leg-result"><h3><button class="text-button" data-leg-page="${r.pdf_page}">${esc(r.section_title||'غلاف المجموعة')} — صفحة ${n(r.pdf_page)}</button></h3><p>${esc((r.reviewed_image_text||r.text).slice(0,450))}</p><small>مصدر محفوظ؛ السريان الكامل غير مثبت.</small></article>`).join('')+`<div class="pager"><button data-leg-search-page="previous" ${pageOffset?'':'disabled'}>السابق</button><span>صفحة نتائج ${n(pageOffset/20+1)}</span><button data-leg-search-page="next" ${search.hasMore?'':'disabled'}>التالي</button></div>`;
 }
 function renderPage(r){
  const image=data.images.find(i=>i.pdf_page===r.pdf_page),unresolved=parsed(r.unresolved_image_fields);
  return panel(`قراءة صفحة PDF ${r.pdf_page}`,`<p><strong>${esc(r.section_title||'غلاف المجموعة')}</strong> · إصدار <bdi>${esc(data.source.editionClaim)}</bdi></p><div class="actions"><a href="${sourceLink(r.pdf_page)}" target="_blank" rel="noopener noreferrer">فتح قارئ المصدر</a>${image?`<button data-leg-image="${r.pdf_page}">عرض الصورة الأصلية</button>`:''}<button data-leg-act="close-page">إغلاق القراءة</button></div><div id="leg-image"></div><h3>النص الرقمي كما استخرج</h3><pre class="leg-quote">${esc(r.text)}</pre>${r.reviewed_image_text?`<h3>حقول الصورة المطابقة بصريًا</h3><pre class="leg-quote">${esc(r.reviewed_image_text)}</pre><p class="service-status">${unresolved.length?'بقيت '+n(unresolved.length)+' حقول مستبعدة؛ راجع مواضعها في قائمة الصور.':'اكتملت حقول هذه الصورة.'} مطابقة الصورة لا تثبت سريان الجدول.</p>`:''}<p class="service-status">بصمة النص الرقمي: <bdi class="leg-hash">${esc(r.text_sha256)}</bdi></p>`);
 }
 function renderSection(s){
  const outstanding=s.findings?.outstanding||[],sources=s.officialSources||[];
  return panel(s.title,`<p><strong>${esc(sectionStatus(s.status))}</strong></p>${outstanding.length?`<ul>${outstanding.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}<div class="leg-sources">${sources.map(ref=>{const href=url(ref.url);return `<p>${href?`<a href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(ref.title||'مرجع رسمي')}</a>`:esc(ref.title)}<br><small>${esc(ref.findings||'')}<br>${esc(accessLabel(ref.access_level))} · ${esc(ref.date||'تاريخ النشر غير محدد')}</small></p>`;}).join('')}</div><h3>مواضع المواد في هذا القسم</h3><form class="toolbar" data-leg-form="articles"><label class="field"><span>رقم المادة اختياري</span><input name="number" value="${esc(articleNumber)}" maxlength="60" placeholder="مثل ٣ أو ٥١٩ مكرر ج"></label><button class="primary" type="submit">عرض مواضع المواد</button></form>${renderArticles()}`);
 }
 function renderArticles(){
  if(article)return `<p>المادة ${esc(article.number)}؛ صفحات <bdi>${article.start_page}-${article.end_page}</bdi></p><p class="service-status">وحدة مستخرجة؛ حدود المادة ومحارفها وسريانها غير معتمدة بالكامل.</p><pre class="leg-quote">${esc(article.text)}</pre><div class="actions"><button data-leg-act="article-list">العودة إلى المواضع</button><button data-leg-page="${article.start_page}">صفحة الأصل</button></div>`;
  if(!articles)return '<p class="muted">اختر العرض لتصفح الوحدات المستخرجة. لا يستبدل التشابه في الرقم تحديد التشريع وموضعه.</p>';
  if(!articles.articles.length)return '<p role="status">هذا الرقم غير موجود ضمن وحدات القسم المفهرسة؛ راجع صفحة المصدر قبل استنتاج غياب الحكم.</p>';
  return (articles.requiresArticleSelection?'<div class="banner">لرقم المادة أكثر من موضع. اختر المكوّن والصفحة المقصودين؛ لم يدمج البحث النصوص المتشابهة في الرقم.</div>':'')+`<div class="table-scroll"><table><thead><tr><th>رقم المادة</th><th>صفحات PDF</th><th>مكوّن النص</th><th>القراءة</th></tr></thead><tbody>${articles.articles.map(a=>`<tr><td>${esc(a.number)}</td><td><bdi>${a.start_page}-${a.end_page}</bdi></td><td><small><bdi>${esc(a.component_id)}</bdi></small></td><td><button data-leg-article="${esc(a.id)}">عرض النص</button></td></tr>`).join('')}</tbody></table></div><div class="pager"><button data-leg-article-page="previous" ${articleOffset?'':'disabled'}>السابق</button><span>${n(articles.total)} موضعًا</span><button data-leg-article-page="next" ${articles.hasMore?'':'disabled'}>التالي</button></div>`;
 }
 async function loadSearch(){const p=new URLSearchParams({q:query,offset:String(pageOffset)});if(sectionId)p.set('section',sectionId);if(page)p.set('page',page);search=await api('legislation?'+p,undefined,undefined,controller.signal);}
 async function loadArticles(){articles=await api('legislation-articles?'+new URLSearchParams({section:sectionId,number:articleNumber,offset:String(articleOffset)}),undefined,undefined,controller.signal);article=null;}
 async function readPage(number){const r=await api('legislation?'+new URLSearchParams({page:String(number)}),undefined,undefined,controller.signal);if(!r.results.length)throw Error('تعذر العثور على الصفحة.');view=r.results[0];}
 async function bytes(path,expected){const r=await fileApi(path,controller.signal),b=await r.arrayBuffer();const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('');if(hash!==expected)throw Error('بصمة الملف غير مطابقة؛ لم يعرض الملف.');return {b,type:r.headers.get('Content-Type')||'application/octet-stream'};}
 async function download(path,filename,expected){const {b,type}=await bytes(path,expected),u=URL.createObjectURL(new Blob([b],{type})),a=document.createElement('a');a.href=u;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),10000);}
 async function showImage(page){const m=data.images.find(i=>i.pdf_page===page);if(!m)return;const {b,type}=await bytes('legislation-asset?'+new URLSearchParams({kind:'image',page:String(page)}),m.sourceImageSha256);if(!root)return;if(objectUrl)URL.revokeObjectURL(objectUrl);objectUrl=URL.createObjectURL(new Blob([b],{type}));const image=document.createElement('img');image.src=objectUrl;image.alt='صورة المصدر الأصلية للصفحة '+page;image.className='leg-source-image';root.querySelector('#leg-image')?.replaceChildren(image);}
 async function action(event){const b=event.target.closest('button');if(!b)return;event.stopPropagation();if(b.type==='submit'&&b.form)return;if(working)return;const saved=stamp;working=true;b.disabled=true;try{
  if(b.dataset.legAct==='retry'){await loadDashboard();return;}
  if(b.dataset.legAct==='judgments-retry'){await loadRegistry(saved);return;}
  if(b.dataset.legAct==='judgments-next'||b.dataset.legAct==='judgments-previous'){const direction=b.dataset.legAct.endsWith('next')?1:-1;await loadRegistry(saved,Math.max(0,registryOffset+direction*25));return;}
  if(b.dataset.legReport){const r=data.reports.find(r=>r.id===b.dataset.legReport);if(r)await download('legislation-report?'+new URLSearchParams({id:r.id}),r.filename,r.sha256);return;}
  if(b.dataset.legAct==='source'){await download('legislation-asset?kind=source','Sabeq_Legislation_20260401.pdf',data.source.sourceSha256);return;}
  if(b.dataset.legImage){await showImage(Number(b.dataset.legImage));return;}
  if(b.dataset.legPage)await readPage(Number(b.dataset.legPage));
  if(b.dataset.legSection){sectionId=b.dataset.legSection;page='';query='';pageOffset=0;view=null;articles=null;article=null;articleNumber='';await loadSearch();}
  if(b.dataset.legAct==='all'){sectionId='';articles=null;article=null;pageOffset=0;await loadSearch();}
  if(b.dataset.legAct==='close-page')view=null;
  if(b.dataset.legAct==='article-list')article=null;
  if(b.dataset.legArticle){const r=await api('legislation-articles?'+new URLSearchParams({id:b.dataset.legArticle}),undefined,undefined,controller.signal);article=r.article;}
  if(b.dataset.legSearchPage){pageOffset=Math.max(0,pageOffset+(b.dataset.legSearchPage==='next'?20:-20));await loadSearch();}
  if(b.dataset.legArticlePage){articleOffset=Math.max(0,articleOffset+(b.dataset.legArticlePage==='next'?30:-30));await loadArticles();}
  if(root&&stamp===saved){render();if(b.dataset.legPage)root.querySelector('#leg-image')?.closest('section')?.scrollIntoView({behavior:'smooth',block:'start'});}
 }catch(e){if(root&&stamp===saved&&e.name!=='AbortError')notify(e.message||'تعذر إكمال القراءة.');}finally{if(stamp===saved)working=false;b.disabled=false;}}
 async function submit(event){if(!event.target.matches('[data-leg-form]'))return;event.preventDefault();event.stopPropagation();if(working)return;const saved=stamp,form=event.target,values=new FormData(form),kind=form.dataset.legForm;working=true;try{
  if(kind==='judgment-create'||kind==='judgment-review'){
   const button=form.querySelector('button[type="submit"]'),status=form.querySelector('[data-leg-status]');
   const create=kind==='judgment-create';
   if(!create&&!values.has('confirmed')){status.textContent='أكّد مطابقة المرجع أولًا.';return;}
   button.disabled=true;status.textContent='جارٍ الحفظ في الخادم…';
   try{
    const payload=create?{...Object.fromEntries(values),action:'create'}:{action:'review',id:Number(values.get('id')),confirmed:true};
    const receipt=await api('judgments',payload,'POST',controller.signal);
    if(!receipt.judgment?.id)throw Error('تعذر تأكيد حفظ الحكم. راجع السجل قبل إعادة المحاولة.');
    if(!root||stamp!==saved)return;
    await loadRegistry(saved,create?0:registryOffset);
    if(root&&stamp===saved)notify(create?'حُفظ الحكم بانتظار المراجعة.':'حُفظت مراجعة المرجع.');
   }catch(e){if(root&&stamp===saved&&e.name!=='AbortError')status.textContent=e.message||'لم تُحفظ البيانات.';}
   finally{button.disabled=false;}
   return;
  }
  if(event.target.dataset.legForm==='search'){query=String(values.get('q')||'').trim();page=String(values.get('page')||'').trim();pageOffset=0;view=null;await loadSearch();}
  if(event.target.dataset.legForm==='articles'){articleNumber=String(values.get('number')||'').trim();articleOffset=0;await loadArticles();}
  if(root&&stamp===saved)render();
 }catch(e){if(root&&stamp===saved&&e.name!=='AbortError')notify(e.message||'تعذر البحث.');}finally{if(stamp===saved)working=false;}}
 async function loadDashboard(){const saved=stamp;try{const result=await api('legislation-workbench',undefined,undefined,controller.signal);if(root&&saved===stamp){data=result;render();}}catch(e){if(root&&saved===stamp)root.innerHTML=panel('سجل أحكام التمييز',`<div id="leg-judgments">${renderRegistry()}</div>`)+`<div class="banner error" role="alert">${esc(e.message||'تعذر قراءة الأرشيف. لم تعرض بيانات بديلة.')}</div><button data-leg-act="retry">إعادة المحاولة</button>`;}}
 async function mount(node,callApi,getFile,toast){leave();root=node;api=callApi;fileApi=getFile;notify=toast;controller=new AbortController();sectionId='';query='';page='';pageOffset=0;articleNumber='';articleOffset=0;root.addEventListener('click',action,{signal:controller.signal});root.addEventListener('submit',submit,{signal:controller.signal});root.innerHTML='<div class="skeleton" role="status">جارٍ قراءة الأرشيف ومراجعاته…</div>';await Promise.all([loadDashboard(),loadRegistry(stamp)]);}
 globalThis.SabeqLegislation={mount,leave};
})();
