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
let products=[],section="all",phrase="",cart=[];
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
cart=cart.filter(x=>x.qty>0&&find(x.pId,x.vId));
$("cart-items").innerHTML=cart.length?cart.map((x,i)=>{
const {p,v}=find(x.pId,x.vId);
return '<div class="line"><div class="line-info"><strong>'+esc(p.name_ar)+'</strong><small>'+esc(v.unit)+' • '+money(v.price_fils)+'</small></div><div class="line-controls"><button type="button" aria-label="إنقاص" data-minus="'+i+'">−</button><b>'+x.qty+'</b><button type="button" aria-label="زيادة" data-plus="'+i+'">+</button></div><strong class="line-sum">'+money(x.qty*v.price_fils)+'</strong><button type="button" class="remove" aria-label="حذف الصنف" data-remove="'+i+'">×</button></div>';
}).join(""):'<div class="empty-cart">🧺<p>سلتك فارغة</p><small>اختر المنتجات أولًا، ثم أرسل الطلب إلى واتساب عمان.</small></div>';
$("cart-count").textContent=cart.reduce((s,x)=>s+x.qty,0);
$("cart-total").textContent=money(cart.reduce((sum,x)=>{const found=find(x.pId,x.vId);return sum+(found?found.v.price_fils*x.qty:0)},0));
$("send-cart").disabled=!cart.length;
}
function makeMessage(){
let total=0;
const lines=cart.map(x=>{const data=find(x.pId,x.vId);if(!data)return "";const {p,v}=data;const cost=v.price_fils*x.qty;total+=cost;return "• "+p.name_ar+" — "+v.unit+" × "+x.qty+" — "+money(cost)}).filter(Boolean);
return "السلام عليكم، أريد طلب المنتجات التالية من شركة عمان للفواكه والخضروات:\n\n"+lines.join("\n")+"\n\nالإجمالي التقديري للأصناف: "+money(total)+"\nأرجو تأكيد التوفر وسعر التوصيل وموعد التسليم.";
}
$("product-search").addEventListener("input",e=>{phrase=e.target.value.trim();drawCatalog()});
$("categories").addEventListener("click",e=>{const b=e.target.closest("[data-category]");if(!b)return;section=b.dataset.category;document.querySelectorAll("[data-category]").forEach(x=>{x.classList.toggle("active",x===b);x.setAttribute("aria-pressed",String(x===b))});drawCatalog()});
$("products").addEventListener("change",e=>{const select=e.target.closest("[data-unit]");if(!select)return;const p=products.find(x=>x.id===select.dataset.unit);const v=p&&approved(p).find(x=>x.index===Number(select.value));const element=document.querySelector('[data-card-price="'+select.dataset.unit+'"]');if(v&&element)element.textContent=money(v.price_fils)});
$("products").addEventListener("click",e=>{
const b=e.target.closest("[data-add]");if(!b)return;
const pId=b.dataset.add,select=document.querySelector('[data-unit="'+pId+'"]');if(!select)return;
const vId=Number(select.value);if(!find(pId,vId))return;
const row=cart.find(x=>x.pId===pId&&x.vId===vId);
if(row)row.qty++;else cart.push({pId,vId,qty:1});
drawCart();
$("cart-status").textContent="تمت إضافة الصنف إلى السلة";
});
$("cart-items").addEventListener("click",e=>{
const b=e.target.closest("button");if(!b)return;
const key=b.hasAttribute("data-minus")?"minus":b.hasAttribute("data-plus")?"plus":b.hasAttribute("data-remove")?"remove":null;if(!key)return;
const index=Number(b.dataset[key]);if(!Number.isInteger(index)||!cart[index])return;
if(key==="minus")cart[index].qty--;else if(key==="plus")cart[index].qty++;else cart.splice(index,1);drawCart();
});
$("send-cart").addEventListener("click",()=>{
if(!cart.length)return;
// Create a provisional employee-inbox order without customer PII. Never delay or block WhatsApp itself.
const uuid=(typeof crypto!=="undefined"&&crypto.randomUUID)?crypto.randomUUID():null;
if(uuid&&SYNC_ENDPOINT){
 const itemSnapshots=cart.map(x=>({product_id:x.pId,variant_index:x.vId,qty:x.qty}));
 fetch(SYNC_ENDPOINT+"/api/public/orders",{method:"POST",mode:"cors",keepalive:true,headers:{"Content-Type":"application/json"},body:JSON.stringify({idempotency_key:uuid,items:itemSnapshots})})
  .then(async r=>{const data=await r.json().catch(()=>({}));if(!r.ok)throw Error(data.error||"sync unavailable");$("cart-status").textContent="تم تسجيل طلب مبدئي في نظام موظف عمان برقم "+data.order_ref+". أرسل رسالة واتساب الآن لتأكيد الطلب."})
  .catch(()=>{$("cart-status").textContent="تم تجهيز رسالة واتساب. الربط التلقائي بالموظف غير متاح الآن؛ تأكد من إرسال الرسالة ليصل الطلب."});
}
const url="https://wa.me/"+DESTINATION+"?text="+encodeURIComponent(makeMessage());
const a=document.createElement("a");a.href=url;a.target="_blank";a.rel="noopener noreferrer";a.setAttribute("aria-label","فتح طلب عمان في واتساب");document.body.appendChild(a);a.click();a.remove();
});
$("clear-cart").addEventListener("click",()=>{if(!cart.length)return;if(!confirm("هل تريد إفراغ السلة؟"))return;cart=[];drawCart()});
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