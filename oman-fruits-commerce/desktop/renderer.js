'use strict';
const $=id=>document.getElementById(id);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const kd=fils=>(Number(fils||0)/1000).toFixed(3)+' د.ك';
const paymentLabels={cash_on_delivery:'نقداً عند الاستلام',knet_on_delivery:'كي نت / بطاقة عند الاستلام',bank_transfer:'تحويل بنكي',payment_link:'رابط دفع إلكتروني'};
const labelStatus={pending_whatsapp:'بانتظار تأكيد واتساب',received:'مستلم',processing:'جاري التجهيز',delivered:'تم التسليم',cancelled:'ملغي'};
const statusOptions=Object.keys(labelStatus);
const SELECT_STATUS='<option value="pending_whatsapp" disabled>بانتظار تأكيد واتساب</option>'+statusOptions.filter(s=>s!=='pending_whatsapp').map(s=>'<option value="'+s+'">'+labelStatus[s]+'</option>').join('');
let api='',token='',catalog=[],cart=[],orders=[],category='all',search='',loadedOnce=false,seenOrderIds=new Set(),lastOrder=null,lastSync=0,streamAbort=null,active=true,refreshTimer=null;
const categoryOf=p=>/بامية|بطاطا|ذرة/.test(p.name_ar)?'vegetables':/لوز|فستق/.test(p.name_ar)?'nuts':/حلوى/.test(p.name_ar)?'sweets':'fruits';
const variants=p=>(p.variants||[]).map((v,i)=>({...v,index:i})).filter(v=>v.confirmed===true&&v.active===true&&Number.isInteger(v.price_fils)&&v.price_fils>=0);
const product=id=>catalog.find(p=>p.id===id);
function setMessage(message='',kind=''){const el=$('message');el.textContent=message;el.className=message?'message show '+kind:'message';}
function connection(ok,text){const el=$('online-state');el.className='connection '+(ok?'online':'offline');el.textContent=(ok?'● ':'● ')+(text|| (ok?'متصل بالخادم':'غير متصل'))}
function clearDraft(){cart=[];renderCart()}
async function request(path,options={}){
 if(!api||!api.startsWith('https://'))throw Error('خدمة المزامنة غير مهيأة. افتح الإعدادات وأدخل رابط الخدمة الرسمية بعد تفعيلها.');
 const headers={'Content-Type':'application/json',...(options.headers||{})};
 if(token)headers.Authorization='Bearer '+token;
 let response;
 try{response=await fetch(api+path,{...options,headers,signal:options.signal||AbortSignal.timeout(12000),cache:'no-store'})}
 catch(e){connection(false,'تعذر الاتصال بالخادم');throw Error('خدمة مزامنة عمان غير متاحة، لا يمكن حفظ طلب فعلي')}
 const data=await response.json().catch(()=>({error:'استجابة غير صالحة'}));
 if(!response.ok)throw Error(data.error||'خطأ بالخادم: '+response.status);
 return data;
}
const total=()=>cart.reduce((sum,x)=>{const v=variants(product(x.product_id)||{}).find(v=>v.index===x.variant_index);return sum+(v?v.price_fils*x.qty:0)},0);
function renderProducts(){
 const active=catalog.filter(p=>variants(p).length&&(category==='all'||categoryOf(p)===category)&&(!search||(p.name_ar+' '+(p.origin||'')).includes(search)));
 $('product-count').textContent=active.length+' صنف';
 $('products').innerHTML=active.map(p=>{
  const vv=variants(p),v=vv[0],n=Number((p.id.match(/^oman-(\d+)$/)||[])[1]),valid=n>=1&&n<=36;
  const image=valid?'<div class="photo-atlas" role="img" aria-label="'+esc(p.name_ar)+'" style="background-position:'+(((n-1)%6)*20)+'% '+(Math.floor((n-1)/6)*20)+'%"></div>':'<div class="fallback">🥬</div>';
  return '<article class="product"><div class="product-visual">'+image+'</div><div class="product-body"><span class="origin">'+esc(p.origin||'منتج طازج')+'</span><h3>'+esc(p.name_ar)+'</h3><div class="price" data-price="'+esc(p.id)+'">'+kd(v.price_fils)+'</div><select aria-label="وحدة البيع" data-variant="'+esc(p.id)+'">'+vv.map(t=>'<option value="'+t.index+'">'+esc(t.unit)+' — '+kd(t.price_fils)+'</option>').join('')+'</select><button data-add="'+esc(p.id)+'">+ إضافة للسلة</button></div></article>';
 }).join('')||'<div class="empty">لا توجد أصناف مطابقة</div>';
}
function renderCart(){
 cart=cart.filter(x=>x.qty>0&&variants(product(x.product_id)||{}).some(v=>v.index===x.variant_index));
 $('cart-items').innerHTML=cart.length?cart.map((x,i)=>{
  const p=product(x.product_id),v=variants(p).find(t=>t.index===x.variant_index);
  return '<div class="cart-row"><div class="cart-name">'+esc(p.name_ar)+'<small>'+esc(v.unit)+' × '+kd(v.price_fils)+'</small></div><div class="qty-control"><button type="button" data-minus="'+i+'">−</button><b>'+x.qty+'</b><button type="button" data-plus="'+i+'">+</button></div><div class="cart-sum"><strong>'+kd(x.qty*v.price_fils)+'</strong><button class="cart-remove" type="button" data-remove="'+i+'">حذف</button></div></div>';
 }).join(''):'<div class="empty">🧺<p>السلة فارغة</p>اختر صنفًا من المنتجات.</div>';
 $('cart-total').textContent=kd(total());
 $('save-order').disabled=!cart.length||!token;
 $('print-order').disabled=!lastOrder;
}
function renderInbox(){
 $('orders-count').textContent=orders.length;
 $('pending-count').textContent=orders.filter(x=>x.status==='pending_whatsapp').length;
 $('last-sync').textContent=lastSync?new Date(lastSync).toLocaleTimeString('ar-KW',{hour:'2-digit',minute:'2-digit'}):'—';
 $('inbox').innerHTML=orders.length?orders.map(o=>{
  const lines=Array.isArray(o.items)?o.items:[];
  const desc=lines.slice(0,3).map(t=>t.name+' × '+t.qty).join('، ')+(lines.length>3?'…':'');
  return '<div class="order-card" data-id="'+esc(o.id)+'"><div><div class="order-ref">'+esc(o.order_ref)+'</div><div class="order-date">'+new Date(o.created_at).toLocaleString('ar-KW')+'</div></div><div class="order-detail"><strong>'+esc(o.source==='website_whatsapp'?'طلب موقع العميل (واتساب)':'طلب هاتفي من الموظف')+'</strong><small>'+esc(desc)+'</small><small>'+esc(o.customer_phone||'لا يوجد هاتف مسجل')+' — '+kd(o.subtotal_fils)+'</small>'+(paymentLabels[o.payment_method]?'<small>الدفع المطلوب: '+esc(paymentLabels[o.payment_method])+'</small>':'')+'</div><span class="order-status '+esc(o.status)+'">'+esc(labelStatus[o.status]||o.status)+'</span><select data-status="'+esc(o.id)+'" aria-label="حالة الطلب">'+SELECT_STATUS+'</select></div>';
 }).join(''):'<div class="empty">لا توجد طلبات محفوظة في قاعدة البيانات حتى الآن.</div>';
 document.querySelectorAll('select[data-status]').forEach(sel=>{
  const o=orders.find(x=>String(x.id)===sel.dataset.status);if(o)sel.value=o.status;
 });
}
function renderHistory(list){
 $('history-items').innerHTML=list.length?list.map((o,i)=>'<div class="history-row"><strong>'+esc(o.order_ref)+' — '+kd(o.subtotal_fils)+'</strong><small>'+new Date(o.created_at).toLocaleString('ar-KW')+'</small><button type="button" class="btn outline" data-repeat="'+i+'">↻ إعادة الأصناف بأسعار اليوم</button></div>').join(''):'<div class="muted">لا توجد طلبات مرتبطة بهذا الرقم في قاعدة البيانات الجديدة.</div>';
 window.__phoneHistory=list;
}
async function syncOrders(notifyNew=false){
 if(!token||!api)return;
 try{
  const data=await request('/api/staff/orders');
  const incoming=data.orders||[];
  if(loadedOnce&&notifyNew){
   const added=incoming.filter(o=>!seenOrderIds.has(String(o.id))&&o.source==='website_whatsapp');
   if(added.length)window.omanApp.notify(added.length===1?'وصل طلب عميل جديد '+added[0].order_ref:'وصل '+added.length+' طلبات جديدة');
  }
  orders=incoming;
  seenOrderIds=new Set(orders.map(o=>String(o.id)));
  loadedOnce=true;
  lastSync=Date.now();connection(true,'متصل — المزامنة تعمل');renderInbox();
 }catch(e){setMessage(e.message,'error')}
}
async function streamEvents(){
 if(!token||!active)return;
 const controller=new AbortController();streamAbort=controller;
 try{
  const response=await fetch(api+'/api/staff/events',{headers:{Authorization:'Bearer '+token},signal:controller.signal,cache:'no-store'});
  if(!response.ok||!response.body)throw Error('stream not ready');
  const reader=response.body.getReader(),decoder=new TextDecoder();let buffer='';
  while(active&&!controller.signal.aborted){
   const {done,value}=await reader.read();if(done)break;
   buffer+=decoder.decode(value,{stream:true});
   const events=buffer.split('\n\n');buffer=events.pop()||'';
   for(const frame of events)if(frame.includes('data: ')&&!frame.includes('"connected"'))await syncOrders(true);
  }
 }catch(e){if(!controller.signal.aborted)console.warn('Realtime reconnect:',e.message)}
 finally{if(active&&token){setTimeout(()=>{if(active&&token)streamEvents()},5000)}}
}
function beginRealtime(){
 if(refreshTimer)clearInterval(refreshTimer);
 if(streamAbort)streamAbort.abort();
 syncOrders(false);
 refreshTimer=setInterval(()=>syncOrders(true),7000);
 streamEvents();
}
function showWorkspace(name){
 $('access').hidden=true;$('workspace').hidden=false;$('logout').hidden=false;
 $('current-user').textContent='👤 الموظف: '+name;
 beginRealtime();
}
async function tryResume(){
 const existing=await window.omanApp.readSession();if(!existing)return;
 token=existing;
 try{const data=await request('/api/staff/me');showWorkspace(data.username);setMessage('تم استعادة الجلسة الآمنة','success')}
 catch{token='';await window.omanApp.saveSession('');}
}
async function loadCatalog(){
 try{const data=await request('/api/catalog');catalog=data.products||[];renderProducts()}
 catch{const data=await window.omanApp.bundledCatalog();catalog=data.products||[];renderProducts();setMessage('يتم عرض كتالوج محلي مؤقت؛ لا تحفظ الطلبات حتى يعود الخادم.','error')}
}
function printTwoCopies(){
 if(!lastOrder){setMessage('احفظ الطلب أولًا قبل الطباعة','error');return}
 const name=esc($('customer-name').value||'عميل عمان'),phone=esc($('customer-phone').value||'—');
 const address=esc($('customer-address').value||'—');
 const lines=lastOrder.items||[];
 const one=label=>'<section class="receipt copy"><h2>شركة عمان للفواكه والخضروات</h2><p>فاتورة طلب — '+label+'</p><div>العميل: '+name+'</div><div>الهاتف: '+phone+'</div><div>العنوان: '+address+'</div><table><thead><tr><th>الصنف</th><th>الكمية</th><th>السعر</th></tr></thead><tbody>'+lines.map(x=>'<tr><td>'+esc(x.name)+'</td><td>'+x.qty+'</td><td>'+kd(x.line_total_fils)+'</td></tr>').join('')+'</tbody></table><h3>إجمالي الأصناف: '+kd(lastOrder.subtotal_fils)+'</h3><small>رسوم التوصيل والتوفر تحتاج تأكيدًا من المكتب.</small></section>';
 $('print-doc').innerHTML=one('نسخة المكتب')+one('نسخة العميل');$('print-doc').hidden=false;window.print();$('print-doc').hidden=true;
}
async function boot(){
 const config=await window.omanApp.settings();api=config.url;
 $('api-url').value=api;
 $('categories').innerHTML=[['all','كل المنتجات'],['fruits','🍎 الفواكه'],['vegetables','🥬 الخضروات'],['nuts','🥜 المكسرات'],['sweets','🍬 الحلويات']].map(([id,title],i)=>'<button type="button" class="'+(i===0?'active':'')+'" data-cat="'+id+'">'+title+'</button>').join('');
 $('categories').addEventListener('click',e=>{const b=e.target.closest('[data-cat]');if(!b)return;category=b.dataset.cat;document.querySelectorAll('[data-cat]').forEach(x=>x.classList.toggle('active',x===b));renderProducts()});
 $('search').addEventListener('input',e=>{search=e.target.value.trim();renderProducts()});
 $('products').addEventListener('change',e=>{const el=e.target.closest('[data-variant]');if(!el)return;const p=product(el.dataset.variant),v=variants(p).find(t=>t.index===Number(el.value)),out=document.querySelector('[data-price="'+el.dataset.variant+'"]');if(v&&out)out.textContent=kd(v.price_fils)});
 $('products').addEventListener('click',e=>{const btn=e.target.closest('[data-add]');if(!btn)return;const id=btn.dataset.add,select=document.querySelector('[data-variant="'+id+'"]');if(!select)return;const vi=Number(select.value),p=product(id);if(!variants(p).some(v=>v.index===vi))return;const row=cart.find(x=>x.product_id===id&&x.variant_index===vi);if(row)row.qty++;else cart.push({product_id:id,variant_index:vi,qty:1});renderCart()});
 $('cart-items').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;let key=b.hasAttribute('data-minus')?'minus':b.hasAttribute('data-plus')?'plus':b.hasAttribute('data-remove')?'remove':null;if(!key)return;const n=Number(b.dataset[key]);if(!Number.isInteger(n)||!cart[n])return;if(key==='minus')cart[n].qty--;else if(key==='plus')cart[n].qty++;else cart.splice(n,1);renderCart()});
 $('login-form').addEventListener('submit',async e=>{e.preventDefault();try{const data=await request('/api/staff/login',{method:'POST',body:JSON.stringify({username:$('login-name').value.trim(),password:$('login-pass').value})});token=data.token;$('login-pass').value='';await window.omanApp.saveSession(token);showWorkspace(data.username);setMessage('تم تسجيل الدخول. يجري متابعة الطلبات الجديدة.','success')}catch(e){setMessage(e.message,'error')}});
 $('find-customer').addEventListener('click',async()=>{try{const raw=$('customer-phone').value.trim();if(!/^\+?\d{7,15}$/.test(raw.replace(/\s/g,''))){setMessage('أدخل رقم هاتف صحيحًا للبحث','error');return}const data=await request('/api/staff/customers?phone='+encodeURIComponent(raw.replace(/\s/g,'')));renderHistory(data.orders||[]);if(data.orders?.length){const recent=data.orders[0];$('customer-name').value=recent.customer_name||'';$('customer-address').value=recent.delivery_address||'';setMessage('تم استرجاع '+data.orders.length+' طلبات للعميل','success')}}catch(e){setMessage(e.message,'error')}});
 $('history-items').addEventListener('click',e=>{const b=e.target.closest('[data-repeat]');if(!b)return;const order=window.__phoneHistory?.[Number(b.dataset.repeat)];if(!order)return;const items=Array.isArray(order.items)?order.items:[];cart=items.map(x=>({product_id:x.product_id,variant_index:x.variant_index,qty:x.qty})).filter(x=>product(x.product_id)&&variants(product(x.product_id)).some(v=>v.index===x.variant_index));renderCart();setMessage('أعدنا أصناف الطلب السابق بأسعار عمان الحالية','success')});
 $('save-order').addEventListener('click',async()=>{if(!cart.length)return;const raw=$('customer-phone').value.replace(/\s/g,'');if(raw&&!/^\+?\d{7,15}$/.test(raw)){setMessage('يرجى تصحيح رقم الهاتف','error');return}try{const data=await request('/api/staff/orders',{method:'POST',body:JSON.stringify({customer_name:$('customer-name').value,customer_phone:raw,delivery_address:$('customer-address').value,items:cart})});lastOrder={...data,items:cart.map(x=>{const p=product(x.product_id),v=variants(p).find(z=>z.index===x.variant_index);return {name:p.name_ar,qty:x.qty,line_total_fils:x.qty*v.price_fils}}),subtotal_fils:total()};clearDraft();$('print-order').disabled=false;setMessage('تم حفظ الطلب بنجاح: '+data.order_ref,'success');await syncOrders(false)}catch(e){setMessage(e.message,'error')}});
 $('print-order').addEventListener('click',printTwoCopies);
 $('inbox').addEventListener('change',async e=>{const sel=e.target.closest('[data-status]');if(!sel)return;try{await request('/api/staff/orders/'+sel.dataset.status+'/status',{method:'PATCH',body:JSON.stringify({status:sel.value})});setMessage('تم تحديث حالة الطلب','success');await syncOrders(false)}catch(e){setMessage(e.message,'error');await syncOrders(false)}});
 $('refresh-orders').addEventListener('click',()=>syncOrders(false));
 $('settings-open').addEventListener('click',()=>{$('settings-overlay').hidden=false;$('api-url').value=api});
 $('settings-cancel').addEventListener('click',()=>{$('settings-overlay').hidden=true});
 $('settings-form').addEventListener('submit',async e=>{e.preventDefault();try{api=await window.omanApp.setApiUrl($('api-url').value.trim());token='';if(refreshTimer)clearInterval(refreshTimer);if(streamAbort)streamAbort.abort();active=false;$('settings-overlay').hidden=true;$('workspace').hidden=true;$('access').hidden=false;$('logout').hidden=true;loadedOnce=false;active=true;connection(false,'إعادة الربط');await loadCatalog();setMessage('تم تغيير خادم المزامنة؛ سجّل دخول الموظف مجددًا.','success')}catch(e){setMessage(e.message,'error')}});
 $('logout').addEventListener('click',async()=>{token='';await window.omanApp.saveSession('');if(streamAbort)streamAbort.abort();if(refreshTimer)clearInterval(refreshTimer);$('workspace').hidden=true;$('access').hidden=false;$('logout').hidden=true;connection(false,'تم تسجيل الخروج')});
 $('website-link').addEventListener('click',()=>window.omanApp.external('https://q8-ux.github.io/saad/oman-fruits-commerce/'));
 renderCart();await loadCatalog();await tryResume();
}
boot().catch(e=>setMessage(e.message,'error'));
