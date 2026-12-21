/* Public customer catalogue and WhatsApp handoff for Oman Fruits.
   No access to private customer, employee or accounting data. */
(function () {
"use strict";
const DESTINATION="96597797428", BASE="/saad/oman-fruits-commerce/";
// Optional employee inbox sync. WhatsApp sending remains available when the sync API is offline.
const SYNC_ENDPOINT="https://br-shiny-bar-bai0acic-omanapi.compute.c-8.eu-central-1.aws.neon.tech"; // Verified Neon API attached to Oman database.
const $=id=>document.getElementById(id);
const esc=value=>String(value??"").replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
const money=fils=>(Number(fils||0)/1000).toFixed(3)+" د.ك";
const groupFor=name=>/بامية|بطاطا|ذرة/.test(name)?"vegetables":/لوز|فستق/.test(name)?"nuts":/حلوى/.test(name)?"sweets":"fruits";
const categoryLabels={all:"الكل",fruits:"الفواكه",vegetables:"الخضروات",nuts:"المكسرات",sweets:"الحلويات"};
const PAYMENT={
 cash_on_delivery:{label:"نقداً عند الاستلام (كاش)",note:"يتم الدفع نقداً عند استلام الطلب."},
 knet_on_delivery:{label:"كي نت / بطاقة عند الاستلام",note:"الدفع بجهاز كي نت أو البطاقة عند الاستلام حسب توفره لدى الشركة."},
 bank_transfer:{label:"تحويل بنكي",note:"يرسل موظف عمان تفاصيل الحساب بعد تأكيد الإجمالي. لا تحوّل قبل تأكيد الطلب."},
 payment_link:{label:"رابط دفع إلكتروني (كي نت / بطاقة)",note:"يطلب الموظف إرسال رابط الدفع الرسمي بعد تأكيد المبلغ. لا يتم تحصيل أي مبلغ هنا."}
};
const CART_KEY="oman_customer_cart_v2";
let products=[],section="all",phrase="",cart=[],payment="cash_on_delivery",orderRef="",orderKey="",sending=false;
try{const saved=JSON.parse(localStorage.getItem(CART_KEY)||"null");if(saved&&Array.isArray(saved.items)){cart=saved.items.filter(x=>x&&typeof x.pId==="string"&&Number.isInteger(x.vId)&&Number.isInteger(x.qty)&&x.qty>=1&&x.qty<=99).slice(0,25);payment=PAYMENT[saved.payment]?saved.payment:payment;orderRef=typeof saved.orderRef==="string"?saved.orderRef:"";orderKey=typeof saved.orderKey==="string"?saved.orderKey:""}}catch{}
function persist(){try{localStorage.setItem(CART_KEY,JSON.stringify({items:cart,payment,orderRef,orderKey}))}catch{}}
function invalidateOrder(){orderRef="";orderKey=""}
function getTotal(){return cart.reduce((s,x)=>s+(find(x.pId,x.vId)?.v.price_fils||0)*x.qty,0)}
function paymentNote(){ $("payment-method").value=payment;$("payment-note").textContent=PAYMENT[payment].note }
function updateActions(){const empty=!cart.length;["send-cart","payment-method","print-cart","print-invoice"].forEach(id=>$(id).disabled=empty||sending);$("cart-jump").hidden=empty;$("jump-count").textContent=cart.reduce((s,x)=>s+x.qty,0);paymentNote()}
function printCart(invoice){
 if(!cart.length)return;
 const lines=cart.map(x=>{const {p,v}=find(x.pId,x.vId);return '<tr><td>'+esc(p.name_ar)+'</td><td>'+esc(v.unit)+'</td><td>'+x.qty+'</td><td>'+money(v.price_fils)+'</td><td>'+money(v.price_fils*x.qty)+'</td></tr>'}).join("");
 $("print-root").innerHTML='<h1>شركة عمان للفواكه والخضروات</h1><h2>'+(invoice?'فاتورة طلب مبدئية':'ملخص سلة الطلب')+'</h2><p>التاريخ: '+esc(new Date().toLocaleString("ar-KW",{timeZone:"Asia/Kuwait"}))+'</p>'+(orderRef?'<p>رقم الطلب: '+esc(orderRef)+'</p>':'<p>لم يتم تأكيد الطلب بعد</p>')+'<table><thead><tr><th>الصنف</th><th>الوحدة</th><th>الكمية</th><th>سعر الوحدة</th><th>الإجمالي</th></tr></thead><tbody>'+lines+'</tbody></table><p class="print-total">إجمالي الأصناف: '+money(getTotal())+'</p><p>طريقة الدفع: '+esc(PAYMENT[payment].label)+'</p><p>حالة الدفع: غير مؤكدة — لا يمثل هذا المستند إيصال سداد.</p><p>رسوم التوصيل والتوفر والمبلغ النهائي يتم تأكيدهم من الشركة.</p>';
 window.print();
}
function approved(p){return (p.variants||[]).map((v,i)=>({...v,index:i})).filter(v=>v.confirmed===true&&v.active===true&&v.price_fils!==null&&Number.isFinite(Number(v.price_fils))&&Number(v.price_fils)>=0)}
function find(pId,vId){const p=products.find(p=>p.id===pId);if(!p)return null;const v=approved(p).find(v=>v.index===vId);return v?{p,v}:null}
function photo(p){
const n=Number((p.id.match(/^oman-(\d+)$/)||[])[1]);
if(!Number.isInteger(n)||n<1||n>36)return '<div class="fruit-fallback">🥬</div>';
const i=n-1;
return '<div class="fruit-photo" role="img" aria-label="'+esc(p.name_ar)+'" style="background-position:'+((i%6)*20)+'% '+(Math.floor(i/6)*20)+'%"></div>';
}
function drawCatalog(){
const filtered=products.filter(p=>approved(p).length>0&&(section==="all"||groupFor(p.name_ar)===section)&&(!phrase||(p.name_ar+" "+(p.origin||"")).includes(phrase)));
$("product-count").textContent=filtered.length+" صنف";
$("products").innerHTML=filtered.map(p=>{
const vs=approved(p),v=vs[0];
return '<article class="fruit-card"><div class="fruit-visual">'+photo(p)+'</div><div class="fruit-info"><div class="origin">'+esc(p.origin||"منتج طازج")+'</div><h3>'+esc(p.name_ar)+'</h3><div class="price" data-card-price="'+esc(p.id)+'">'+money(v.price_fils)+'</div><label class="unit-label">وحدة البيع<select data-unit="'+esc(p.id)+'">'+vs.map(x=>'<option value="'+x.index+'">'+esc(x.unit)+' — '+money(x.price_fils)+'</option>').join("")+'</select></label><button type="button" class="add" data-add="'+esc(p.id)+'">+ إضافة للسلة</button></div></article>';
}).join("")||'<div class="empty-products">لا توجد أصناف مطابقة. جرّب بحثًا آخر.</div>';
}
function drawCart(){
const previous=cart.length;cart=cart.filter(x=>x.qty>0&&find(x.pId,x.vId));if(cart.length!==previous)invalidateOrder();
$("cart-items").innerHTML=cart.length?cart.map((x,i)=>{
const {p,v}=find(x.pId,x.vId);
return '<div class="line"><div class="line-info"><strong>'+esc(p.name_ar)+'</strong><small>'+esc(v.unit)+' • '+money(v.price_fils)+'</small></div><div class="line-controls"><button type="button" aria-label="إنقاص" data-minus="'+i+'">−</button><b>'+x.qty+'</b><button type="button" aria-label="زيادة" data-plus="'+i+'">+</button></div><strong class="line-sum">'+money(x.qty*v.price_fils)+'</strong><button type="button" class="remove" aria-label="حذف الصنف" data-remove="'+i+'">×</button></div>';
}).join(""):'<div class="empty-cart">🧺<p>سلتك فارغة</p><small>اختر المنتجات أولًا، ثم أرسل الطلب إلى واتساب عمان.</small></div>';
$("cart-count").textContent=cart.reduce((s,x)=>s+x.qty,0);
$("cart-total").textContent=money(cart.reduce((sum,x)=>{const found=find(x.pId,x.vId);return sum+(found?found.v.price_fils*x.qty:0)},0));
updateActions();persist();
}
function makeMessage(){
let total=0;
const lines=cart.map(x=>{const data=find(x.pId,x.vId);if(!data)return "";const {p,v}=data;const cost=v.price_fils*x.qty;total+=cost;return "• "+p.name_ar+" — "+v.unit+" × "+x.qty+" — "+money(cost)}).filter(Boolean);
return "السلام عليكم، أريد طلب المنتجات التالية من شركة عمان للفواكه والخضروات:\n\n"+lines.join("\n")+"\n\nالإجمالي التقديري للأصناف: "+money(total)+"\nطريقة الدفع: "+PAYMENT[payment].label+"\nأرجو تأكيد التوفر وسعر التوصيل وموعد التسليم."+(payment==="payment_link"?"\nأرجو إرسال رابط الدفع الرسمي بعد تأكيد المبلغ.":payment==="bank_transfer"?"\nأرجو تزويدي بتفاصيل التحويل بعد تأكيد المبلغ.":"");
}
$("product-search").addEventListener("input",e=>{phrase=e.target.value.trim();drawCatalog()});
$("categories").addEventListener("click",e=>{const b=e.target.closest("[data-category]");if(!b)return;section=b.dataset.category;document.querySelectorAll("[data-category]").forEach(x=>{x.classList.toggle("active",x===b);x.setAttribute("aria-pressed",String(x===b))});drawCatalog()});
$("products").addEventListener("change",e=>{const select=e.target.closest("[data-unit]");if(!select)return;const p=products.find(x=>x.id===select.dataset.unit);const v=p&&approved(p).find(x=>x.index===Number(select.value));const element=document.querySelector('[data-card-price="'+select.dataset.unit+'"]');if(v&&element)element.textContent=money(v.price_fils)});
$("products").addEventListener("click",e=>{
const b=e.target.closest("[data-add]");if(!b)return;
const pId=b.dataset.add,select=document.querySelector('[data-unit="'+pId+'"]');if(!select)return;
const vId=Number(select.value);if(!find(pId,vId))return;
const row=cart.find(x=>x.pId===pId&&x.vId===vId);
if(row&&row.qty>=99){$("cart-status").textContent="الحد الأقصى لهذا الصنف 99 وحدة.";return}if(!row&&cart.length>=25){$("cart-status").textContent="يمكن إضافة حتى 25 صنفاً مختلفاً في الطلب.";return}if(row)row.qty++;else cart.push({pId,vId,qty:1});invalidateOrder();
drawCart();
$("cart-status").textContent="تمت إضافة الصنف إلى السلة";
});
$("cart-items").addEventListener("click",e=>{
const b=e.target.closest("button");if(!b)return;
const key=b.hasAttribute("data-minus")?"minus":b.hasAttribute("data-plus")?"plus":b.hasAttribute("data-remove")?"remove":null;if(!key)return;
const index=Number(b.dataset[key]);if(!Number.isInteger(index)||!cart[index])return;
if(key==="plus"&&cart[index].qty>=99)return;if(key==="minus")cart[index].qty--;else if(key==="plus")cart[index].qty++;else cart.splice(index,1);invalidateOrder();drawCart();
});
$("payment-method").addEventListener("change",e=>{if(PAYMENT[e.target.value]&&!sending){payment=e.target.value;invalidateOrder();paymentNote();persist()}});
$("print-cart").addEventListener("click",()=>printCart(false));
$("print-invoice").addEventListener("click",()=>printCart(true));
$("send-cart").addEventListener("click",()=>{
if(!cart.length||sending)return;
// Create a provisional employee-inbox order without customer PII. Never delay or block WhatsApp itself.
const uuid=orderKey||((typeof crypto!=="undefined"&&crypto.randomUUID)?crypto.randomUUID():null);orderKey=uuid||"";persist();
if(uuid&&SYNC_ENDPOINT){
 const itemSnapshots=cart.map(x=>({product_id:x.pId,variant_index:x.vId,qty:x.qty}));const selectedPayment=payment;sending=true;updateActions();
 fetch(SYNC_ENDPOINT+"/api/public/orders",{method:"POST",mode:"cors",keepalive:true,headers:{"Content-Type":"application/json"},body:JSON.stringify({idempotency_key:uuid,items:itemSnapshots,payment_method:selectedPayment})})
  .then(async r=>{const data=await r.json().catch(()=>({}));if(!r.ok)throw Error(data.error||"sync unavailable");if(orderKey===uuid){orderRef=data.order_ref||"";persist()}$("cart-status").textContent="تم تسجيل طلب مبدئي في نظام موظف عمان برقم "+data.order_ref+". أرسل رسالة واتساب الآن لتأكيد الطلب."})
  .catch(()=>{$("cart-status").textContent="تم تجهيز رسالة واتساب. الربط التلقائي بالموظف غير متاح الآن؛ تأكد من إرسال الرسالة ليصل الطلب."}).finally(()=>{sending=false;updateActions()});
}
const url="https://wa.me/"+DESTINATION+"?text="+encodeURIComponent(makeMessage());
const a=document.createElement("a");a.href=url;a.target="_blank";a.rel="noopener noreferrer";a.setAttribute("aria-label","فتح طلب عمان في واتساب");document.body.appendChild(a);a.click();a.remove();
});
$("clear-cart").addEventListener("click",()=>{if(!cart.length)return;if(!confirm("هل تريد إفراغ السلة؟"))return;cart=[];invalidateOrder();drawCart()});
const categories=[["all","جميع الأصناف"],["fruits","🍎 الفواكه"],["vegetables","🥬 الخضروات"],["nuts","🥜 المكسرات"],["sweets","🍬 الحلويات"]];
$("categories").innerHTML=categories.map(([key,label])=>'<button type="button" data-category="'+key+'" aria-pressed="'+(key==="all"?"true":"false")+'" class="'+(key==="all"?"active":"")+'">'+label+'</button>').join("");
fetch(BASE+"catalog.json",{cache:"no-store"}).then(r=>{if(!r.ok)throw Error("تعذر قراءة المنتجات");return r.json()}).then(data=>{
if(!Array.isArray(data.products))throw Error("الكتالوج غير صالح");
products=data.products;
$("load-note").hidden=true;
drawCatalog();drawCart();
}).catch(err=>{
$("load-note").textContent="تعذر تحميل قائمة المنتجات حاليًا. يمكنك التواصل معنا مباشرة عبر واتساب عمان.";
$("load-note").hidden=false;
console.error("Oman public catalog:",err);
});
})();