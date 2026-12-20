import {autoSchedule,productionReport,framePrompt} from './production-engine.mjs';
export function advancedTools(ctx){
 const {plan,scene,panel,tab,el,button,field,notice,draw,saveNow,api,assetPreview,upload,server,doc}=ctx;
 const grid=()=>el('div','','pd-fields');
 const error=e=>notice(e?.message||'تعذر إكمال العملية');
 const doAsync=(label,fn,cls='')=>{const b=button(label,async()=>{b.disabled=true;try{await fn()}catch(e){error(e)}finally{b.disabled=false}},cls);return b};
 const arrayCards=(records,fields,empty)=>{const wrap=el('div','','pd-panel');wrap.append(button('إضافة سجل',()=>{records.push({...empty,id:crypto.randomUUID()});draw()}));records.forEach((r,i)=>{let card=el('article','','pd-shot'),g=grid();for(const [k,label,type] of fields)g.append(field(label,r[k],v=>r[k]=type==='number'?Number(v):v,'input',type||'text'));card.append(g,button('حذف السجل',()=>{if(confirm('حذف السجل؟')){records.splice(i,1);draw()}}));wrap.append(card)});return wrap}
 if(tab==='continuity'){
  panel.append(el('h3','دليل الاستمرارية البصرية'),el('p','مرجع ثابت لكل شخصية أو موقع؛ لا تُرسل صورة إلى المزود إلا عند طلب التوليد.'));
  const add=button('إحضار أسماء الشخصيات من المخطوط',()=>{for(const c of doc.characters||[])if(c.name&&!plan.people.some(p=>p.name===c.name))plan.people.push({id:crypto.randomUUID(),name:c.name,role:'ممثل',appearance:'',wardrobe:'',referenceId:'',unavailable:'',contact:''});draw()});
  panel.append(add,button('إضافة شخصية أو عضو طاقم',()=>{plan.people.push({id:crypto.randomUUID(),name:'',role:'طاقم',appearance:'',wardrobe:'',referenceId:'',unavailable:'',contact:''});draw()}));
  for(const [i,p] of plan.people.entries()){
   const card=el('article','','pd-shot'),g=grid();
   for(const [k,l] of [['name','الاسم / الشخصية'],['role','الدور أو القسم'],['appearance','العمر والملامح والهوية البصرية'],['wardrobe','الملابس والإكسسوارات'],['contact','بيانات اتصال خاصة'],['unavailable','تواريخ عدم التوافر (YYYY-MM-DD)']])g.append(field(l,p[k],v=>p[k]=v));
   card.append(g);if(p.referenceId)card.append(assetPreview(p.referenceId,'مرجع '+p.name));
   const file=el('input');file.type='file';file.accept='image/png,image/jpeg,image/webp';file.onchange=async()=>{try{p.referenceId=await upload(file.files[0]);draw()}catch(e){error(e)}};
   card.append(el('label','صورة مرجعية معتمدة'),file,button('إزالة المرجع',()=>{p.referenceId='';draw()}),button('إزالة السجل',()=>{if(confirm('إزالة سجل الاستمرارية؟')){plan.people.splice(i,1);draw()}}));panel.append(card);
  }
  panel.append(el('h3','استمرارية المشهد'),field('وصف الموقع والديكور والحالة الزمنية',scene.continuity,v=>scene.continuity=v,'textarea'))
 } else if(tab==='locations'){
  panel.append(el('h3','المواقع والتصاريح والطقس'),el('small','توقعات الطقس من Open-Meteo؛ تُراجع قبل التصوير.'),button('إضافة موقع',()=>{plan.locations.push({id:crypto.randomUUID(),name:'',address:'',lat:'',lon:'',parking:'',base:'',hospital:'',permit:'',unavailable:'',referenceId:'',weatherDate:'',weather:null});draw()}),button('استخراج أسماء المواقع من السيناريو',()=>{for(const name of new Set(plan.scenes.map(s=>s.location).filter(Boolean)))if(!plan.locations.some(l=>l.name===name))plan.locations.push({id:crypto.randomUUID(),name,address:'',lat:'',lon:'',parking:'',base:'',hospital:'',permit:'',unavailable:'',referenceId:'',weatherDate:'',weather:null});draw()}));
  for(const [i,l] of plan.locations.entries()){
   let card=el('article','','pd-shot'),g=grid();
   for(const [k,label] of [['name','اسم الموقع'],['address','العنوان'],['lat','خط العرض'],['lon','خط الطول'],['parking','مواقف الطاقم'],['base','قاعدة الإنتاج'],['hospital','أقرب مستشفى (تحقق ميداني)'],['permit','التصريح وحالة الحجز'],['unavailable','التواريخ غير المتاحة']])g.append(field(label,l[k],v=>l[k]=v));
   card.append(g,field('تاريخ توقع الطقس',l.weatherDate,v=>l.weatherDate=v,'input','date'),button('فتح خريطة حقيقية',()=>{if(l.lat===''||l.lon===''||!Number.isFinite(Number(l.lat))||!Number.isFinite(Number(l.lon))||Math.abs(Number(l.lat))>90||Math.abs(Number(l.lon))>180)return notice('أدخل إحداثيات صحيحة أولًا.');window.open('https://www.openstreetmap.org/?mlat='+encodeURIComponent(l.lat)+'&mlon='+encodeURIComponent(l.lon)+'#map=17/'+encodeURIComponent(l.lat)+'/'+encodeURIComponent(l.lon),'_blank','noopener,noreferrer')}));
   card.append(doAsync('تحديث الطقس لهذا الموقع',async()=>{if(!server.available)throw Error('خدمة الطقس تحتاج الاتصال بالخادم');if(!confirm('إرسال إحداثيات موقع التصوير وتاريخه إلى خدمة الطقس؟'))return;if(l.lat===''||l.lon==='')throw Error('أدخل الإحداثيات أولًا');let r=await api('weather',{lat:Number(l.lat),lon:Number(l.lon),date:l.weatherDate});l.weather=r.daily;draw()}));
   if(l.weather)card.append(el('p','الحرارة: '+(l.weather.temperature_2m_min?.[0]??'—')+' إلى '+(l.weather.temperature_2m_max?.[0]??'—')+'°C · شروق '+(l.weather.sunrise?.[0]??'—')+' · غروب '+(l.weather.sunset?.[0]??'—')+' · احتمال المطر '+(l.weather.precipitation_probability_max?.[0]??'—')+'%'));
   let file=el('input');file.type='file';file.accept='image/png,image/jpeg,image/webp';file.onchange=async()=>{try{l.referenceId=await upload(file.files[0]);draw()}catch(e){error(e)}};
   card.append(el('label','صورة الموقع المرجعية'),file);if(l.referenceId)card.append(assetPreview(l.referenceId,'مرجع الموقع'));
   card.append(button('حذف الموقع',()=>{if(confirm('حذف سجل الموقع؟')){plan.locations.splice(i,1);draw()}}));panel.append(card)
  }
 }else if(tab==='resources'){
  panel.append(el('h3','المعدات والحجز'),arrayCards(plan.gear,[['name','المعدة'],['supplier','المورد'],['department','القسم'],['status','حالة الحجز'],['unavailable','تواريخ عدم التوافر']],{name:'',supplier:'',department:'',status:'غير محجوز',unavailable:''}),el('h3','ميزانية الإنتاج التقديرية بالدينار الكويتي'),arrayCards(plan.budget,[['name','البند'],['quantity','الكمية','number'],['unitCost','تكلفة الوحدة (د.ك)','number']],{name:'',quantity:1,unitCost:0}));
 }else if(tab==='crew'){
  panel.append(el('h3','غرفة الطاقم'),el('p','الدعوة تمنح عرض أمر التصوير لحساب استوديو مصادق عليه، وتُربط بأول حساب يستخدمها. النص محجوب افتراضيًا. لا ترسل رسالة خارجية تلقائية.'));
  let inviteName='',scopeDay='';const sides=el('input');sides.type='checkbox';const sidesLabel=el('label','السماح صراحة بقراءة نص المشاهد المجدولة');sidesLabel.append(sides);panel.append(field('اسم العضو',inviteName,v=>inviteName=v),field('يوم الدعوة (فارغ: جميع الأيام)',scopeDay,v=>scopeDay=v,'input','date'),sidesLabel,doAsync('إنشاء رمز دعوة لمدة 7 أيام',async()=>{let r=await api('invite',{label:inviteName,scopeDay,allowSides:sides.checked});const t=el('textarea');t.value=r.token;t.readOnly=true;panel.append(t,button('نسخ رمز الدعوة',()=>navigator.clipboard.writeText(r.token)));notice('أرسل الرمز للعضو المصرح به؛ سيظهر مرة واحدة.')}));
  panel.append(field('إعلان داخلي للطاقم',plan.notice,v=>plan.notice=v,'textarea'),doAsync('حفظ الإعلان وإتاحته للطاقم',async()=>{plan.noticeId=crypto.randomUUID();await saveNow();notice('تم نشر الإعلان داخل خطة العمل؛ لا رسائل خارجية.')}),doAsync('تحديث حضور وقراءة الطاقم',async()=>{let r=await api('crew-list');const list=el('div','','pd-panel');for(const p of r.crew){const c=el('article','','pd-shot');c.append(el('strong',p.label),el('p',(p.revoked?'ملغاة':p.readiness)+' · '+(p.lastSeen||'لم يسجل حضورًا')+' · '+(p.readNotice===plan.noticeId&&plan.noticeId?'قرأ الإعلان':'لم يؤكد القراءة')),doAsync('إلغاء الدعوة',async()=>{await api('revoke',{grantId:p.grantId});c.append(el('p','أُلغيت الدعوة'))}));list.append(c)}panel.append(list)}));
 }else if(tab==='reports'){
  const r=productionReport(plan);panel.append(el('h3','تقارير الإنتاج'),el('p','أيام التصوير: '+r.days.length+' · اللقطات المنجزة: '+r.doneShots+' · دقائق التحضير والتصوير المقدرة: '+r.shootMinutes+' · الميزانية التقديرية: '+r.totalBudget.toFixed(3)+' د.ك'));
  const people=el('div','','pd-shot');people.append(el('h4','Day Out of Days — أيام عمل الشخصيات والطاقم'),...r.people.map(p=>el('p',p.name+' · '+p.role+' · '+p.days.join('، '))));const gear=el('div','','pd-shot');gear.append(el('h4','تقرير المعدات حسب الأيام'),...r.gear.map(g=>el('p',g.name+' · '+g.status+' · '+g.days.join('، '))));
  panel.append(people,gear,doAsync('سجل طلبات الذكاء واسترجاع الصور',async()=>{const r=await api('ai-history');for(const v of r.requests){const c=el('article','','pd-shot');c.append(el('p',v.kind+' · '+v.state+' · '+v.createdAt));if(v.assetId){c.append(assetPreview(v.assetId,'رسم محفوظ'));c.append(button('ربط الرسم بأول لقطة للمشهد المختار',()=>{if(!scene.shots.length)return notice('أضف لقطة أولًا');if(confirm('ربط الصورة بأول لقطة في المشهد المختار؟')){scene.shots[0].imageId=v.assetId;scene.shots[0].image='';draw()}}))}panel.append(c)}}),doAsync('عرض سجل إصدارات خطة الإنتاج',async()=>{let r=await api('versions');for(const v of r.versions)panel.append(el('p','خطة '+v.planRevision+' · مخطوط '+v.sourceRevision+' · '+v.createdAt),doAsync('معاينة نسخة '+v.planRevision,async()=>{let prior=await api('version',{planRevision:v.planRevision});const pre=el('pre',JSON.stringify(prior.plan,null,2));panel.append(pre)}))}));
 }else if(tab==='schedule'){
  const g=grid();for(const [k,l,t] of [['startDate','بداية التصوير','date'],['startTime','بداية اليوم','time'],['days','عدد الأيام','number'],['dailyMinutes','الدقائق المتاحة يوميًا','number'],['breakMinutes','استراحة يومية بالدقائق','number'],['restMinutes','راحة بين الأيام بالدقائق','number']])g.append(field(l,plan.rules[k],v=>plan.rules[k]=t==='number'?Number(v):v,'input',t));
  panel.append(el('h3','الجدولة الذكية وفق التوافر والراحة'),g,button('اقتراح جدول آلي',()=>{try{const r=autoSchedule(plan,plan.rules);const summary=el('article','','pd-shot');summary.append(el('strong','مقترح: '+r.assignments.length+' مجدول، '+r.unplaced.length+' يحتاج مراجعة'),...r.unplaced.map(x=>el('p',(plan.scenes.find(s=>s.sceneId===x.sceneId)?.title||x.sceneId)+' — '+x.reason)),button('اعتماد المواعيد المقترحة',()=>{for(const a of r.assignments){const s=plan.scenes.find(s=>s.sceneId===a.sceneId);s.day=a.day;s.call=a.call}draw()}));panel.append(summary)}catch(e){error(e)}},'pd-primary'))
 }else if(tab==='ai'){
  panel.append(el('h3','اقتراح منظم قابل للقبول'),el('p','سيستخدم المحرك الحالي لتحليل المشهد المحفوظ ويُرجع حقولًا ولقطات مقترحة. لن يغيّر السيناريو.'));
  panel.append(doAsync('تحليل المشهد إلى متطلبات ولقطات',async()=>{if(!server.analysis)throw Error('المحرك غير متاح أو لم يُختبر اتصاله.');if(!confirm('طلب تحليل واحد قد يستهلك رصيد المزود. متابعة؟'))return;
   let {proposal}=await api('analyze',{sceneId:scene.sceneId,sourceRevision:plan.revision,requestId:crypto.randomUUID(),continuity:scene.continuity});
   let card=el('article','','pd-shot');card.append(el('h4','مقترح السينارست — غير معتمد'),el('p',proposal.props),...proposal.shots.map((s,i)=>el('p',(i+1)+'. '+s.size+' — '+s.action)));
   card.append(button('اعتماد الاقتراح في الخطة فقط',()=>{for(const k of ['props','wardrobe','makeup','continuity','crew','vehicles','stunts','equipment','shootMinutes'])scene[k]=proposal[k];scene.shots.push(...proposal.shots.map(x=>({...x,id:crypto.randomUUID(),image:'',imageId:'',done:false,referenceIds:[]})));draw()}));panel.append(card);
  },'pd-primary'));
 }
}
export function storyboardControls({plan,scene,shot,card,el,button,notice,draw,api,server,assetPreview,upload}){
 const relevant=plan.people.filter(p=>p.name&&(scene.cast.includes(p.name)||String(shot.character).includes(p.name)));
 const loc=plan.locations.find(l=>l.name===scene.location);
 const ids=[...new Set([...relevant.map(p=>p.referenceId),loc?.referenceId,...(scene.referenceIds||[]),...(shot.referenceIds||[])].filter(Boolean))].slice(0,4);
 const prompt=framePrompt(plan,scene,shot)+' | APPROVED identity: '+relevant.map(p=>[p.name,p.appearance,p.wardrobe].join(' — ')).join('; ');
 if(shot.imageId)card.append(assetPreview(shot.imageId,'رسم اللقطة المحفوظ'));
 const b=button('توليد رسم AI من المراجع',async()=>{if(!server.image){notice('محرك الصور غير متاح في الخدمة الحالية.');return}if(!confirm('توليد صورة واحدة عبر '+server.imageModel+' قد يستهلك الرصيد. المراجع: '+ids.length+'. متابعة؟'))return;b.disabled=true;try{
  const r=await api('image',{sceneId:scene.sceneId,sourceRevision:plan.revision,prompt,referenceIds:ids,requestId:crypto.randomUUID()});shot.imageId=r.assetId;shot.image='';draw();notice('تم حفظ الصورة في أرشيف العمل؛ راجع اتساق الهوية قبل اعتمادها.');
 }catch(e){notice(e.message)}finally{b.disabled=false}},'pd-primary');
 card.append(el('small','المراجع المرفقة: '+ids.length+' · رسم واحد لكل طلب'),b);
 const ref=el('input');ref.type='file';ref.accept='image/png,image/jpeg,image/webp';ref.onchange=async()=>{try{shot.referenceIds??=[];if(shot.referenceIds.length>=4)throw Error('الحد أربعة مراجع للقطة');shot.referenceIds.push(await upload(ref.files[0]));draw()}catch(e){notice(e.message)}};
 card.append(el('label','إضافة مرجع خاص بهذه اللقطة'),ref);
}
