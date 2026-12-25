import {phases,buildCoverage,blankShot,makePlan,summarize,changePhase,framePrompt,restorePlan,upgradePlan,sidecar,applySidecar} from './production-engine.mjs';
import {advancedTools,storyboardControls} from './production-advanced.mjs';
let dialog,controller,activeRequest,crewTimer;
let activeSave=null;
const cache=new Map(); // Memory only, cleared on sign-out. No screenplay in browser persistence.
const el=(tag,text='',cls='')=>{const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n};
const button=(label,fn,cls='')=>{let b=el('button',label,cls);b.type='button';b.onclick=fn;return b};
const field=(label,value,fn,tag='input',type='text')=>{let w=el('label',label),n=el(tag);if(tag==='input')n.type=type;n.value=value??'';n.oninput=()=>fn(n.value);w.append(n);return w};
function dl(name,txt,type){const url=URL.createObjectURL(new Blob([txt],{type}));let a=el('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
function filename(plan){return 'production-'+plan.work+'-r'+plan.revision}
function notice(panel,s){panel.textContent=s}
async function openPrint(plan,day,printImages=new Map(),api){
 const selected=plan.scenes.filter(s=>!day||s.day===day).sort((a,b)=>(a.day+' '+a.call).localeCompare(b.day+' '+b.call));
 const win=window.open('','_blank');if(!win)throw Error('اسمح بفتح نافذة الطباعة.');
 win.opener=null;win.document.title='خطة الإنتاج — '+plan.title;win.document.documentElement.dir='rtl';
 const append=(tag,text)=>{let n=win.document.createElement(tag);n.textContent=text;win.document.body.append(n)};
 for(const s of selected)for(const x of s.shots)if(x.imageId&&!printImages.has(x.imageId)&&api){try{const r=await api('asset-read',{id:x.imageId});printImages.set(x.imageId,r.data)}catch{}}
 append('h1','خطة الإنتاج — '+plan.title);append('p','نسخة المخطوط '+plan.revision+' | '+(day||'جميع الأيام'));
 for(const s of selected){append('h2',s.title);append('p',[s.day,s.call,s.location,s.time,phases[s.phase]].filter(Boolean).join(' • '));append('p','الشخصيات: '+s.cast.join('، ')+' | الطاقم: '+s.crew+' | الملابس: '+s.wardrobe+' | الديكور والمعدات: '+s.props);
 for(const [i,x] of s.shots.entries()){append('p',(i+1)+'. '+x.size+' — '+x.angle+' — '+x.movement+' — '+x.action);if(x.image||printImages.has(x.imageId)){const img=win.document.createElement('img');img.src=x.image||printImages.get(x.imageId);img.width=320;win.document.body.append(img)}else if(x.imageId)append('p','لم يتوفر الرسم عند الطباعة.')}}
 const imgs=[...win.document.images];Promise.all(imgs.map(i=>i.complete?Promise.resolve():new Promise(r=>{i.onload=r;i.onerror=r}))).then(()=>win.print());
}
async function request(path,options={}){
 if(!window.__STUDIO_SESSION__||typeof activeRequest!=='function')throw Error('انتهت جلسة الدخول.');
 const response=await activeRequest(path,{...options,signal:controller.signal});
 if(response.status===401){window.dispatchEvent(new Event('studio-session-expired'));throw Error('انتهت جلسة الدخول.')}
 const data=await response.json();if(!response.ok)throw Error(data.error||'تعذر تنفيذ الطلب.');return data;
}
function close(clear=false){if(!clear&&activeSave?.dirty()&&!confirm('هناك تعديلات إنتاج لم تُحفظ. أغلق مع الاحتفاظ بها مؤقتًا في الذاكرة؟'))return;clearInterval(crewTimer);crewTimer=null;activeSave?.dispose();activeSave=null;controller?.abort();controller=null;activeRequest=null;dialog?.remove();dialog=null;if(clear)cache.clear()}
function productionApi(work,action,payload={}){
 return request('/api/scenarist/refine?studioProduction=owner&work='+encodeURIComponent(work),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,...payload})});
}
function render(plan,doc,backend={available:false,planRevision:0}){
 upgradePlan(plan);
 const api=(action,payload)=>productionApi(plan.work,action,payload);
 const images=new Map();let saving=false,saveTimer,conflicted=!!backend.conflicted,last=backend.needsWrite?"":JSON.stringify(sidecar(plan));
 const dirty=()=>JSON.stringify(sidecar(plan))!==last;
 const saveNow=async()=>{
   if(!backend.available)throw Error('الحفظ السحابي غير متاح؛ احفظ نسخة JSON محلية.');
   if(conflicted)throw Error('توجد خطة أحدث؛ صدّر مسودتك وافتح العمل مجددًا قبل الدمج.');
   if(saving)throw Error('جار الحفظ؛ انتظر قليلاً.');
   if(!dirty()&&backend.planRevision>0)return;
   saving=true;let sent='';
   try{for(const s of plan.scenes)for(const x of s.shots)if(x.image&&!x.imageId){const r=await api('asset-upload',{data:x.image});x.imageId=r.id;images.set(r.id,x.image);x.image=''}const payload=sidecar(plan);sent=JSON.stringify(payload);const receipt=await api('save',{sourceRevision:plan.revision,planRevision:backend.planRevision,plan:payload});backend.planRevision=receipt.planRevision;last=sent;notice(status,'حُفظت الخطة سحابيًا · نسخة '+receipt.planRevision)}
   catch(e){if(/أحدث|تغير إصدار|تغير المخطوط/.test(e.message))conflicted=true;notice(status,e.message);throw e}finally{saving=false;if(!conflicted&&dirty()&&last===sent)scheduleSave();}
 };
 const scheduleSave=()=>{if(!backend.available||conflicted||!dirty())return;clearTimeout(saveTimer);saveTimer=setTimeout(()=>{saveNow().catch(()=>{});},1200)};
 activeSave={dirty,dispose:()=>{clearTimeout(saveTimer);Object.defineProperty(plan,'_pendingLocal',{value:dirty(),writable:true,configurable:true});Object.defineProperty(plan,'_baseCloudRevision',{value:backend.planRevision,writable:true,configurable:true})}};
 const assetPreview=(id,alt)=>{const wrap=el('div','','pd-frame');const mine=dialog;const show=data=>{if(dialog!==mine)return;const im=el('img');im.src=data;im.alt=alt;wrap.replaceChildren(im)};if(images.has(id))show(images.get(id));else{wrap.append(el('small','تحميل الرسم…'));api('asset-read',{id}).then(r=>{images.set(id,r.data);show(r.data)}).catch(e=>wrap.replaceChildren(el('small',e.message)))}return wrap};
 const upload=async(file)=>{if(!backend.available)throw Error('الأرشيف السحابي غير متاح');if(!file||!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>4_000_000)throw Error('اختر صورة PNG أو JPEG أو WebP تصل إلى 4 ميغابايت');const data=await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(file)});let r=await api('asset-upload',{data});images.set(r.id,data);return r.id};

 if(!dialog)return;
 const body=dialog.querySelector('.pd-body');body.replaceChildren();
 let sceneIndex=0,tab='shots',day='',pointKind='camera';
 const status=el('p','','pd-status');status.setAttribute('role','status');
 const bar=el('div','','pd-bar');const title=el('div','','pd-title');title.append(el('strong',plan.title),el('small','إصدار '+plan.revision+' · قراءة فقط من المخطوط'));
 const select=el('select');select.setAttribute('aria-label','اختيار المشهد');plan.scenes.forEach((s,i)=>{let o=el('option',(i+1)+' · '+(s.title||s.location||'مشهد'));o.value=String(i);select.append(o)});
 const file=el('input');file.type='file';file.accept='.json,application/json';file.hidden=true;
 bar.append(title,button('حفظ سحابي الآن',()=>saveNow().catch(e=>notice(status,e.message)),'pd-primary'),button('حفظ خطة JSON',()=>{dl(filename(plan)+'.json',JSON.stringify(plan,null,2),'application/json');notice(status,'تم تجهيز نسخة الخطة على جهازك.')}),button('استعادة خطة',()=>file.click()),file,button('طباعة / PDF',()=>{openPrint(plan,day,images,api).catch(e=>notice(status,e.message))}));
 const tabs=el('nav','','pd-tabs');const nav=[['shots','اللقطات'],['breakdown','التفريغ الإنتاجي'],['story','الستوري بورد'],['map','خريطة الكاميرا'],['continuity','الاستمرارية والشخصيات'],['locations','المواقع والطقس'],['resources','المعدات والميزانية'],['schedule','الجدول وأمر التصوير'],['live','يوم التصوير'],['crew','غرفة الطاقم'],['reports','التقارير والإصدارات'],['ai','المساعد الذكي']];
 const metrics=el('div','','pd-metrics'),panel=el('section','','pd-panel');
 function stats(){let m=summarize(plan);metrics.replaceChildren(...[['المشاهد',m.scenes],['اللقطات',m.shots],['دقائق اللقطات',Math.ceil(m.seconds/60)],['المكتملة',m.complete]].map(([l,v])=>{let box=el('div');box.append(el('strong',String(v)),el('small',l));return box}))}
 let buttons=nav.map(([key,label])=>button(label,()=>{tab=key;draw()}));
 tabs.append(...buttons);
 select.onchange=()=>{sceneIndex=Number(select.value);draw()};
 file.onchange=async()=>{try{if(!file.files[0])return;let blank=makePlan(plan.account,plan.work,plan.revision,doc);let imported=restorePlan(await file.files[0].text(),blank);for(const k of ['people','locations','gear','budget','rules','notice','noticeId'])if(imported[k]!==undefined)plan[k]=imported[k];plan.scenes=imported.scenes;notice(status,'تمت الاستعادة لنفس الحساب والعمل والإصدار.');draw()}catch(e){notice(status,e.message)}finally{file.value=''}};
 body.append(bar,metrics,tabs,select,status,panel);body.addEventListener('input',scheduleSave);body.addEventListener('change',scheduleSave);
 function draw(){
  stats();panel.replaceChildren();scheduleSave();buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(nav[i][0]===tab)));
  const s=plan.scenes[sceneIndex];if(!s){panel.append(el('p','لا توجد مشاهد في هذا العمل.'));return}
  upgradePlan(plan);
  const ctx={plan,scene:s,panel,tab,el,button,field,notice:m=>notice(status,m),draw,saveNow,api,assetPreview,upload,server:backend,doc};
  if(['continuity','locations','resources','crew','reports'].includes(tab)){advancedTools(ctx);return}
  if(tab==='shots'){
   const actions=el('div','','pd-actions');const blocks=el('select');blocks.setAttribute('aria-label','اختر فقرة المصدر');s.blocks.forEach((b,i)=>{let o=el('option',(i+1)+': '+b.text.slice(0,90));o.value=String(i);blocks.append(o)});
   actions.append(button('اقتراح تغطية المشهد',()=>{if(s.shots.length&&!confirm('إضافة تغطية مقترحة إلى اللقطات الحالية؟'))return;s.shots.push(...buildCoverage(s));draw()},'pd-primary'),blocks,button('إضافة لقطة من النص',()=>{s.shots.push(blankShot(s.blocks[Number(blocks.value)]));draw()}));
   panel.append(el('p','اقتراح محلي قابل للتعديل؛ لا يغير وصف المشهد أو الحوار.'),actions);
   s.shots.forEach((x,i)=>{const card=el('article','','pd-shot');const head=el('div','','pd-actions');head.append(el('strong','لقطة '+(i+1)),button('↑',()=>{if(i>0)[s.shots[i-1],s.shots[i]]=[x,s.shots[i-1]];draw()}),button('↓',()=>{if(i<s.shots.length-1)[s.shots[i+1],s.shots[i]]=[x,s.shots[i+1]];draw()}),button('حذف',()=>{if(confirm('حذف اللقطة من خطة التصوير فقط؟')){s.shots.splice(i,1);draw()}}));
   const grid=el('div','','pd-fields');for(const [k,l] of [['character','الشخصيات'],['size','حجم الكادر'],['angle','الزاوية'],['movement','الحركة'],['lens','العدسة'],['sound','الصوت'],['light','الإضاءة'],['notes','ملاحظات الاستمرارية'],['equipment','المعدات']])grid.append(field(l,x[k],v=>x[k]=v));
   grid.append(field('المدة بالثواني',x.duration,v=>{x.duration=Math.max(0,Math.min(86400,Number(v)||0));stats()},'input','number'));
   const done=el('label','تم تصوير اللقطة');const check=el('input');check.type='checkbox';check.checked=!!x.done;check.onchange=()=>{x.done=check.checked;scheduleSave()};done.append(check);card.append(head,field('الفعل أو النص المرجعي',x.action,v=>x.action=v,'textarea'),grid,done);panel.append(card)})
  }else if(tab==='breakdown'){
   panel.append(el('h3',s.title||'تفريغ المشهد'),el('p',[s.location,s.time].filter(Boolean).join(' · ')),el('p','الشخصيات من الحوار: '+(s.cast.join('، ')||'تحتاج مراجعة')));
   const grid=el('div','','pd-fields');for(const [k,l] of [['props','الإكسسوارات والديكور والمعدات والمؤثرات'],['wardrobe','الأزياء'],['makeup','المكياج'],['continuity','مرجع الشخصية والموقع والاستمرارية'],['crew','الطاقم حسب القسم'],['vehicles','المركبات'],['stunts','الحركات الخاصة والمخاطر'],['equipment','معدات المشهد']])grid.append(field(l,s[k],v=>s[k]=v,'textarea'));grid.append(field('مدة تنفيذ المشهد بالدقائق',s.shootMinutes,v=>s.shootMinutes=Number(v),'input','number'));panel.append(grid);
   const details=el('details');details.append(el('summary','النص الأصلي للمرجعية'),...s.blocks.map(b=>el('p',(b.speaker?b.speaker+' — ':'')+b.text)));panel.append(details)
  }else if(tab==='story'){
   panel.append(el('p','توليد الصور عند الطلب فقط. تُستخدم المراجع المعتمدة من دليل الاستمرارية والمواقع.'));
   const grid=el('div','','pd-boards');
   for(const [i,x] of s.shots.entries()){let card=el('article','','pd-shot'),frame=el('div','','pd-frame');
   if(x.image){let im=el('img');im.src=x.image;im.alt='إطار اللقطة '+(i+1);frame.append(im)}else frame.append(el('span','إطار '+(i+1)+' · '+x.size));
   let upload=el('input');upload.type='file';upload.accept='image/png,image/jpeg,image/webp';upload.onchange=async()=>{let f=upload.files[0];if(!f)return;if(!['image/png','image/jpeg','image/webp'].includes(f.type)||f.size>4e6){notice(status,'اختر PNG أو JPG أو WebP حتى 4 ميغابايت.');return}if(backend.available){try{x.imageId=await ctx.upload(f);x.image='';draw()}catch(e){notice(status,e.message)}}else{let reader=new FileReader();reader.onload=()=>{if(!dialog)return;x.image=String(reader.result);draw()};reader.readAsDataURL(f)}};
   const prompt=el('textarea');prompt.readOnly=true;prompt.value=framePrompt(plan,s,x);prompt.setAttribute('aria-label','وصف توليد اللقطة '+(i+1));
   card.append(frame,el('strong','لقطة '+(i+1)),el('p',x.action),upload,button('حذف الرسم',()=>{x.image='';x.imageId='';draw()}),prompt,button('نسخ وصف التوليد',async()=>{try{await navigator.clipboard.writeText(prompt.value);notice(status,'تم نسخ الوصف.')}catch{prompt.select();notice(status,'حدد الوصف وانسخه يدويًا.')}}));storyboardControls({...ctx,shot:x,card,notice:m=>notice(status,m)});grid.append(card)}
   panel.append(grid)
  }else if(tab==='map'){
   panel.append(el('h3','توزيع الكاميرات والممثلين'),el('p','مخطط علوي تقريبي، اضغط لتثبيت موضع. لا يمثل خريطة جغرافية.'));
   const modes=el('div','','pd-actions');modes.append(button('كاميرا',()=>{pointKind='camera';notice(status,'وضع الكاميرا')},'pd-primary'),button('ممثل',()=>{pointKind='actor';notice(status,'وضع الممثل')}),button('تراجع',()=>{s.cameraMap.pop();draw()}));
   const map=el('div','','pd-map');map.setAttribute('aria-label','خريطة تموضع الكاميرا');
   map.onclick=e=>{let r=map.getBoundingClientRect();s.cameraMap.push({kind:pointKind,x:(e.clientX-r.left)/r.width*100,y:(e.clientY-r.top)/r.height*100});draw()};
   for(const [i,p] of s.cameraMap.entries()){let marker=el('span',p.kind==='camera'?'ك'+(i+1):'م'+(i+1),'pd-marker '+p.kind);marker.style.left=p.x+'%';marker.style.top=p.y+'%';map.append(marker)}
   panel.append(modes,map,el('small','ك = كاميرا · م = ممثل'))
  }else if(tab==='schedule'){
   advancedTools(ctx);
   const filter=field('يوم أمر التصوير (فارغ: الكل)',day,v=>day=v,'input','date');
   panel.append(filter,button('عرض / فرز حسب اليوم',()=>draw()),button('طباعة أمر التصوير',()=>{openPrint(plan,day,images,api).catch(e=>notice(status,e.message))}));
   const list=[...plan.scenes].filter(s=>!day||s.day===day).sort((a,b)=>(a.day+' '+a.call).localeCompare(b.day+' '+b.call));
   for(const scene of list){const row=el('article','','pd-shot');row.append(el('strong',scene.title||'مشهد'),el('small',[scene.location,scene.cast.join('، ')].join(' · ')),field('يوم التصوير',scene.day,v=>scene.day=v,'input','date'),field('وقت النداء',scene.call,v=>scene.call=v,'input','time'),field('الطاقم',scene.crew,v=>scene.crew=v),field('مدة التصوير بالدقائق',scene.shootMinutes,v=>scene.shootMinutes=Number(v),'input','number'));panel.append(row)}
  }else if(tab==='live'){
   panel.append(el('h3','لوحة متابعة يوم التصوير'),el('p',backend.available?'تُحفظ المراحل سحابيًا وتظهر للطاقم عند التحديث الدوري.':'الحالة محلية حتى يكتمل اتصال الخادم.'));
   const Speech=window.SpeechRecognition||window.webkitSpeechRecognition;
   if(Speech)panel.append(button('أمر مرحلة بالصوت',()=>{if(!confirm('استخدام ميكروفون المتصفح للتعرف على أمر المرحلة؛ قد يعالج المتصفح الصوت عبر خدمته. متابعة؟'))return;const rec=new Speech();rec.lang='ar-KW';rec.onresult=e=>{let t=e.results[0][0].transcript;const i=phases.findIndex(p=>t.includes(p));if(i>=0&&confirm('تعيين المشهد المختار إلى: '+phases[i]+'؟')){changePhase(s,i);draw()}else notice(status,'لم يُعتمد أمر المرحلة.');};rec.onerror=()=>notice(status,'تعذر التعرف على الصوت، استخدم الأزرار.');rec.start()}));

   for(const scene of [...plan.scenes].sort((a,b)=>(a.day+' '+a.call).localeCompare(b.day+' '+b.call))){const row=el('article','','pd-shot');row.append(el('strong',scene.title),el('p',[scene.day,scene.call,phases[scene.phase]].filter(Boolean).join(' · ')));
   const actions=el('div','','pd-actions');phases.forEach((p,i)=>actions.append(button(p,()=>{changePhase(scene,i);draw()},scene.phase===i?'pd-primary':'')));row.append(actions,...scene.log.map(l=>el('small',phases[l.phase]+' — '+new Date(l.at).toLocaleString('ar-KW',{timeZone:'Asia/Kuwait'}))));panel.append(row)}
  }else if(tab==='ai'){
   advancedTools(ctx);
   const reply=el('textarea');reply.rows=15;reply.value=s.ai;reply.oninput=()=>s.ai=reply.value;
   const go=button('طلب تحليل إنتاجي من السينارست',async()=>{if(!confirm('سيستخدم السينارست الحالي وقد يستهلك رصيد المزود. متابعة؟'))return;go.disabled=true;notice(status,'جارٍ طلب مقترح مستقل…');try{
   let data=await request('/api/scenarist?work='+encodeURIComponent(plan.work),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({doc,sceneId:s.sceneId,selectedBlockId:null,stage:'scene',message:'اقترح خطة إنتاج لهذا المشهد فقط: قائمة اللقطات بترتيب النص، كادر وزاوية وحركة وعدسة وصوت وإضاءة، تفريغ الشخصيات والديكور والملابس والمعدات والموقع، ومخاطر الاستمرارية. لا تعِد كتابة المخطوط ولا تنفذ تعديلات عليه. أجب بتقرير واضح في الرد فقط.',history:[],scope:['production',plan.work,s.sceneId,plan.revision].join('|').slice(0,250)})});
   if(typeof data.answer?.reply!=='string'||!data.answer.reply.trim())throw Error('لم يُرجع السينارست تقريرًا نصيًا صالحًا.');s.ai=data.answer.reply;reply.value=s.ai;notice(status,'وصلت مسودة للتحقق؛ لا تغييرات في المخطوط.');
   }catch(e){notice(status,e.message)}finally{go.disabled=false}},'pd-primary');
   panel.append(el('p','يستخدم الاستشارة الحالية عند طلبك، ولا يحفظ تعديلات في السيناريو. راجع الاقتراح قبل نقله إلى الخطة.'),go,reply)
  }
 }
 draw();
 notice(status,conflicted?'توجد خطة أحدث؛ لا يُسمح بالاستبدال. صدّر مسودتك قبل إعادة الفتح.':backend.available?'الحفظ السحابي مفعّل؛ التعديلات تُحفظ تلقائيًا بعد التوقف عن التحرير.':'الخدمة الخلفية لم تُثبت بعد؛ احفظ JSON محليًا حتى لا تفقد التعديلات.');
}
async function open(){
 if(dialog||!window.__STUDIO_SESSION__||typeof window.__STUDIO_REQUEST__!=='function')return;
 const work=new URL(location.href).searchParams.get('work');
 if(!work||!/^[a-z0-9_-]{1,100}$/i.test(work)){alert('اختر مشروع سيناريو محدد من أعمالي أولاً.');return}
 controller=new AbortController();activeRequest=window.__STUDIO_REQUEST__;
 dialog=el('dialog','','pd-dialog');dialog.dir='rtl';dialog.setAttribute('aria-label','استوديو الإخراج والإنتاج');
 const header=el('header','','pd-header');header.append(el('strong','استوديو الإخراج والإنتاج'),button('إغلاق',()=>close()));
 const body=el('div','','pd-body');body.append(el('p','جارٍ التحقق من العمل ونسخته المحفوظة…'));dialog.append(header,body);document.body.append(dialog);dialog.addEventListener('cancel',e=>{e.preventDefault();close()});dialog.showModal();
 let localDialog=dialog,localController=controller;
 try{const catalogue=await request('/api/projects');if(!catalogue.account?.id||!Array.isArray(catalogue.projects)||!catalogue.projects.some(p=>p.id===work&&!p.archivedAt&&!p.deletedAt))throw Error('لم يتم التحقق من ملكية هذا العمل.');
 if(dialog!==localDialog||controller!==localController||localController.signal.aborted)return;
 const {doc,revision}=await request('/api/manuscript?work='+encodeURIComponent(work));
 if(dialog!==localDialog||controller!==localController||window.__STUDIO_REQUEST__!==activeRequest||new URL(location.href).searchParams.get('work')!==work)return;
 const key=JSON.stringify([catalogue.account.id,work,revision]);let plan=cache.get(key);
 if(!plan){plan=upgradePlan(makePlan(catalogue.account.id,work,revision,doc));cache.set(key,plan)}
 let backend={available:false,planRevision:0};
 try{const status=await productionApi(work,'status');const saved=await productionApi(work,'load');backend={...status,available:status.storage===true,planRevision:saved.planRevision};
  if(saved.plan){if(saved.sourceRevision===revision){if(plan._pendingLocal){if(plan._baseCloudRevision!==saved.planRevision){backend.conflicted=true;notice(body,'توجد تعديلات محلية وخطة أحدث؛ صدّر نسخة JSON قبل إعادة فتح العمل.');}else if(confirm('توجد تعديلات محلية غير محفوظة. اعتماد متابعة النسخة المحلية وحفظها سحابيًا؟'))backend.needsWrite=true;else applySidecar(plan,saved.plan);}else applySidecar(plan,saved.plan);}else{const check=applySidecar(upgradePlan(makePlan(catalogue.account.id,work,revision,doc)),saved.plan,{rebase:true});if(confirm('تغير إصدار السيناريو. تُحفظ الخطة السابقة في سجل الإصدارات. اعتماد نقل '+check.preserved.length+' مشهدًا مطابقًا مع ترك '+check.conflicts.length+' مشهدًا تغير للمراجعة؟')){plan=check.plan;backend.needsWrite=true;cache.set(key,plan)}else backend.conflicted=true;}}
 }catch(e){backend.available=false;}
 if(dialog!==localDialog||controller!==localController||localController.signal.aborted)return;
 render(plan,doc,backend)
 }catch(e){if(dialog===localDialog)body.replaceChildren(el('p',e.message))}
}
function openCrew(){
 if(dialog||!window.__STUDIO_SESSION__||typeof window.__STUDIO_REQUEST__!=='function')return;
 controller=new AbortController();activeRequest=window.__STUDIO_REQUEST__;dialog=el('dialog','','pd-dialog');dialog.dataset.crew='true';dialog.dir='rtl';dialog.setAttribute('aria-label','لوحة فريق التصوير');
 const header=el('header','','pd-header');header.append(el('strong','لوحة فريق التصوير'),button('إغلاق',()=>close()));const body=el('div','','pd-body');dialog.append(header,body);document.body.append(dialog);dialog.addEventListener('cancel',e=>{e.preventDefault();close()});dialog.showModal();
 let token='',lastNotice='',dataPanel=el('div','','pd-panel'),sidesPanel=el('div','','pd-panel'),status=el('p','','pd-status');status.setAttribute('role','status');
 const fetchCrew=async(action='read',payload={})=>{try{const d=await request('/api/scenarist/refine?studioProduction=crew',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token,action,...payload})});if(!dialog?.dataset.crew)return;dataPanel.replaceChildren(el('h3',d.label),el('p','الحالة: '+d.readiness),el('p',d.notice||'لا يوجد إعلان حالي'));
 if(d.noticeId){dataPanel.append(button('تأكيد قراءة الإعلان',()=>fetchCrew('ack',{noticeId:d.noticeId})));if(lastNotice&&lastNotice!==d.noticeId&&typeof Notification!=='undefined'&&Notification.permission==='granted'){try{new Notification('إعلان جديد من المخرج',{body:'افتح لوحة فريق التصوير للاطلاع'})}catch{}}lastNotice=d.noticeId;}
 const actions=el('div','','pd-actions');for(const [v,l] of [['waiting','في الانتظار'],['makeup','المكياج'],['ready','جاهز'],['on-set','في الموقع'],['wrapped','انتهى']])actions.append(button(l,()=>fetchCrew('status',{readiness:v})));dataPanel.append(actions,...d.scenes.map(s=>{const c=el('article','','pd-shot');c.append(el('strong',s.title),el('p',[s.day,s.call,s.location,phases[s.phase],s.doneShots+'/'+s.totalShots].join(' · ')));if(d.allowSides)c.append(button('عرض نص المشهد المصرح به',async()=>{try{const r=await request('/api/scenarist/refine?studioProduction=crew',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token,action:'sides',sceneId:s.sceneId})});sidesPanel.replaceChildren(el('h3',r.title),...r.blocks.map(b=>el('p',(b.speaker?b.speaker+' — ':'')+b.text)),button('إخفاء النص',()=>sidesPanel.replaceChildren()))}catch(e){sidesPanel.replaceChildren();notice(status,e.message)}}));return c}));if(!d.allowSides)sidesPanel.replaceChildren();notice(status,'آخر تحديث: '+new Date().toLocaleTimeString('ar-KW')); }catch(e){sidesPanel.replaceChildren();notice(status,e.message);clearInterval(crewTimer);crewTimer=null;}};
 body.append(field('رمز الدعوة الذي أرسله المخرج',token,v=>token=v.trim()),button('الانضمام وتحديث الحالة',()=>{clearInterval(crewTimer);sidesPanel.replaceChildren();lastNotice='';fetchCrew();crewTimer=setInterval(()=>fetchCrew(),15000)},'pd-primary'),status,dataPanel,sidesPanel);if(typeof Notification!=='undefined')body.append(button('السماح بتنبيهات المتصفح أثناء فتح اللوحة',()=>Notification.requestPermission()));
}
function attach(){
 const workspace=document.querySelector('.workspace-header');if(workspace&&window.__STUDIO_SESSION__&&!workspace.querySelector('[data-production-crew]')){const b=button('لوحة فريق التصوير',openCrew,'button');b.dataset.productionCrew='true';workspace.append(b)}
 const actions=document.querySelector('.topbar .top-actions');if(dialog&&(!window.__STUDIO_SESSION__||window.__STUDIO_REQUEST__!==activeRequest))close(true);else if(dialog&&!actions&&!dialog.dataset.crew){activeSave?.dispose();activeSave=null;controller?.abort();controller=null;activeRequest=null;dialog.remove();dialog=null;}
 if(!actions||!window.__STUDIO_SESSION__||document.querySelector('.book-studio')||actions.querySelector('[data-production-launch]'))return;
 const b=button('استوديو الإخراج والإنتاج',open,'button pd-launch');b.dataset.productionLaunch='true';b.dataset.commandGroup='write';actions.append(b)
}
if(typeof document!=='undefined'){
 for(const e of ['studio-session-expired','studio-sign-out'])window.addEventListener(e,()=>close(true));
 new MutationObserver(attach).observe(document.getElementById('root')||document.body,{childList:true,subtree:true});attach()
}

