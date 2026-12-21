import crypto from 'node:crypto';
import {Pool} from 'pg';
import {attachDatabasePool} from '@neon/functions';
const db=new Pool({connectionString:process.env.DATABASE_URL,max:5,connectionTimeoutMillis:12000});
attachDatabasePool(db);
const key=process.env.SESSION_SECRET,OWNER=process.env.BOOTSTRAP_USERNAME||'oman-owner',BOOT=process.env.BOOTSTRAP_PASSWORD;
const origins=new Set(['https://q8-ux.github.io','null','http://localhost:8765','http://127.0.0.1:8765']);
const CATALOG='https://raw.githubusercontent.com/Q8-ux/saad/main/oman-fruits-commerce/catalog.json';
const grantable=['orders.read','orders.create','orders.edit_status','customers.read','reports.read'];
const profiles={viewer:['orders.read'],receptionist:['orders.read','orders.create','customers.read'],supervisor:[...grantable]};
const limit=new Map();let cached=null,cacheAt=0,seeded=false;
const text=(s,n=200)=>typeof s==='string'?s.trim().slice(0,n):'';
function reply(obj,status=200){return new Response(JSON.stringify(obj),{status,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store'}})}
function reject(status,message){throw Object.assign(new Error(message),{status})}
const hash=(p,s)=>crypto.scryptSync(String(p),s,64).toString('hex');
const signed=s=>crypto.createHmac('sha256',key).update(s).digest('base64url');
function equal(a,b){const x=Buffer.from(String(a||'')),y=Buffer.from(String(b||''));return x.length===y.length&&crypto.timingSafeEqual(x,y)}
const token=(u,v)=>{const body=Buffer.from(JSON.stringify({sub:u,ver:Number(v),exp:Date.now()+43200000})).toString('base64url');return body+'.'+signed(body)};
function readToken(req){
 const m=/^Bearer ([A-Za-z0-9_.-]+)$/.exec(req.headers.get('authorization')||'');if(!m)reject(401,'authentication required');
 const [b,s]=m[1].split('.');if(!b||!s||!equal(s,signed(b)))reject(401,'invalid session');
 let p;try{p=JSON.parse(Buffer.from(b,'base64url').toString())}catch{reject(401,'invalid session')}
 if(!p.sub||!Number.isInteger(p.ver)||p.exp<Date.now())reject(401,'session expired');return p;
}
async function payload(req,max=15000){const raw=await req.text();if(raw.length>max)reject(413,'request too large');try{return JSON.parse(raw)}catch{reject(400,'invalid JSON')}}
function permissions(u){return u.role==='owner'?[...grantable,'users.manage']:Array.isArray(u.permissions)?u.permissions.filter(p=>grantable.includes(p)):[]}
const allowed=(u,right)=>u.role==='owner'||permissions(u).includes(right);
const legalPerms=p=>Array.isArray(p)&&p.length<=grantable.length&&new Set(p).size===p.length&&p.every(x=>grantable.includes(x));
const phone=p=>{const s=text(p,30).replace(/[^\d+]/g,'');return /^\+?\d{7,15}$/.test(s)?s:null};
function throttle(req,tag,n,span){const ip=text(req.headers.get('cf-connecting-ip')||req.headers.get('x-forwarded-for')||'unknown').split(',')[0],k=tag+ip,now=Date.now(),q=(limit.get(k)||[]).filter(t=>now-t<span);if(q.length>=n)reject(429,'too many requests');q.push(now);limit.set(k,q);if(limit.size>20000)limit.clear()}
async function seed(){
 if(seeded)return;if(!key||!BOOT||BOOT.length<12)reject(503,'server not configured');
 const r=await db.query("SELECT username FROM oman_staff_accounts WHERE role='owner' LIMIT 1");
 if(!r.rowCount){const salt=crypto.randomBytes(32).toString('hex');await db.query("INSERT INTO oman_staff_accounts(username,password_salt,password_hash,display_name,role,permissions) VALUES($1,$2,$3,$4,'owner','[]'::jsonb) ON CONFLICT(username) DO NOTHING",[OWNER,salt,hash(BOOT,salt),'مالك نظام عمان']);}
 seeded=true;
}
async function auth(req){const s=readToken(req);const r=await db.query('SELECT username,display_name,role,permissions,active,session_version FROM oman_staff_accounts WHERE username=$1',[s.sub]);const u=r.rows[0];if(!u?.active||Number(u.session_version)!==s.ver)reject(401,'session revoked or inactive');return u;}
async function catalog(){if(cached&&Date.now()-cacheAt<240000)return cached;const r=await fetch(CATALOG,{signal:AbortSignal.timeout(10000)});if(!r.ok)reject(503,'catalogue offline');const d=await r.json();if(!Array.isArray(d.products))reject(503,'invalid catalogue');cached=d.products;cacheAt=Date.now();return cached}
async function price(items){
 if(!Array.isArray(items)||items.length<1||items.length>25)reject(400,'invalid product count');
 const ps=await catalog();let subtotal=0;
 const lines=items.map(x=>{const p=ps.find(p=>p.id===x.product_id),i=Number(x.variant_index),qty=Number(x.qty);if(!p||!Number.isInteger(i)||i<0||!Number.isInteger(qty)||qty<1||qty>99)reject(400,'invalid item');const v=p.variants?.[i];if(!v||!v.confirmed||!v.active||!Number.isInteger(v.price_fils)||v.price_fils<0)reject(400,'product unavailable');subtotal+=qty*v.price_fils;return {product_id:p.id,name:p.name_ar,unit:v.unit,variant_index:i,qty,unit_price_fils:v.price_fils,line_total_fils:qty*v.price_fils}});
 if(subtotal>100000000)reject(400,'total too high');return {lines,subtotal};
}
async function addOrder(source,input){
 const {lines,subtotal}=await price(input.items),idem=source==='website_whatsapp'?text(input.idempotency_key,100):null;
 if(idem&&!/^[\w-]{12,100}$/.test(idem))reject(400,'invalid order key');
 const method=text(input.payment_method,40);if(method&&!['cash_on_delivery','knet_on_delivery','bank_transfer','payment_link'].includes(method))reject(400,'invalid payment method');
 const id='OM-'+crypto.randomBytes(5).toString('hex').toUpperCase();
 const sql='INSERT INTO oman_phone_orders(order_ref,idempotency_key,source,status,customer_name,customer_phone,delivery_address,items,subtotal_fils,payment_method) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) ON CONFLICT(idempotency_key) DO NOTHING RETURNING id,order_ref,status,subtotal_fils,payment_method';
 const q=await db.query(sql,[id,idem,source,source==='website_whatsapp'?'pending_whatsapp':'received',text(input.customer_name,120)||null,phone(input.customer_phone),text(input.delivery_address,350)||null,JSON.stringify(lines),subtotal,method||null]);
 let v=q.rows[0];if(!v&&idem)v=(await db.query('SELECT id,order_ref,status,subtotal_fils,payment_method FROM oman_phone_orders WHERE idempotency_key=$1',[idem])).rows[0];if(!v)reject(500,'order save error');return v;
}
async function admin(req,path,owner){
 if(owner.role!=='owner')reject(403,'owner only');
 if(req.method==='GET'&&path==='/api/admin/users'){
  const r=await db.query('SELECT username,display_name,role,permissions,active,created_at,updated_at FROM oman_staff_accounts ORDER BY created_at,username');
  return reply({users:r.rows.map(u=>({...u,permissions:permissions(u)})),permissions:grantable,roles:['owner',...Object.keys(profiles)]});
 }
 if(req.method==='GET'&&path==='/api/admin/audit'){const r=await db.query('SELECT id,actor_username,target_username,action,details,created_at FROM oman_staff_audit ORDER BY id DESC LIMIT 50');return reply({events:r.rows})}
 if(req.method==='POST'&&path==='/api/admin/users'){
  const p=await payload(req,6000),username=text(p.username,50),name=text(p.display_name,100),role=text(p.role)||'receptionist',pw=String(p.password||''),perms=p.permissions===undefined?profiles[role]:p.permissions;
  if(!/^[a-zA-Z0-9_.-]{3,50}$/.test(username)||name.length<2||!profiles[role]||!legalPerms(perms)||pw.length<12||pw.length>128)reject(400,'invalid employee fields');
  const salt=crypto.randomBytes(32).toString('hex');
  try{
   const r=await db.query('INSERT INTO oman_staff_accounts(username,password_salt,password_hash,display_name,role,permissions,active) VALUES($1,$2,$3,$4,$5,$6,true) RETURNING username,display_name,role,permissions,active',[username,salt,hash(pw,salt),name,role,JSON.stringify(perms)]);
   await db.query('INSERT INTO oman_staff_audit(actor_username,target_username,action,details) VALUES($1,$2,$3,$4)',[owner.username,username,'create',JSON.stringify({role,permissions:perms})]);
   return reply({user:r.rows[0]},201);
  }catch(e){if(e.code==='23505')reject(409,'username already exists');throw e}
 }
 const match=/^\/api\/admin\/users\/([a-zA-Z0-9_.-]{3,50})$/.exec(path);
 if(req.method==='PATCH'&&match){
  const username=match[1],current=(await db.query('SELECT username,display_name,role,permissions,active FROM oman_staff_accounts WHERE username=$1',[username])).rows[0];
  if(!current)reject(404,'user not found');if(current.role==='owner'||username===owner.username)reject(403,'owner protected');
  const p=await payload(req,6000),name=p.display_name===undefined?current.display_name:text(p.display_name,100),role=p.role===undefined?current.role:text(p.role),perms=p.permissions===undefined?current.permissions:p.permissions,active=p.active===undefined?current.active:p.active,pw=p.password===undefined?null:String(p.password);
  if(name.length<2||!profiles[role]||!legalPerms(perms)||typeof active!=='boolean'||pw!==null&&(pw.length<12||pw.length>128))reject(400,'invalid account update');
  const salt=pw===null?null:crypto.randomBytes(32).toString('hex');
  const sql="UPDATE oman_staff_accounts SET display_name=$1,role=$2,permissions=$3,active=$4,password_salt=COALESCE($5,password_salt),password_hash=COALESCE($6,password_hash),session_version=session_version+1,updated_at=now() WHERE username=$7 AND role<>'owner' RETURNING username,display_name,role,permissions,active";
  const q=await db.query(sql,[name,role,JSON.stringify(perms),active,salt,salt?hash(pw,salt):null,username]);
  if(!q.rowCount)reject(403,'owner account protected');
  await db.query('INSERT INTO oman_staff_audit(actor_username,target_username,action,details) VALUES($1,$2,$3,$4)',[owner.username,username,'update',JSON.stringify({role,permissions:perms,active,password_reset:pw!==null})]);
  return reply({user:q.rows[0],sessions_revoked:true});
 }
 return reply({error:'route not found'},404);
}
function streamEvents(req){
 let timer,closed=false,prev='';
 const stream=new ReadableStream({start(controller){
  controller.enqueue('retry: 6000\n\ndata: {"type":"connected"}\n\n');
  const tick=async()=>{if(closed)return;try{const r=await db.query("SELECT coalesce(max(updated_at),'2000-01-01'::timestamptz)::text AS version FROM oman_phone_orders");const v=r.rows[0].version;if(prev&&v!==prev)controller.enqueue('data: {"type":"order"}\n\n');prev=v;controller.enqueue(': ping\n\n');}catch{}};
  timer=setInterval(tick,7000);tick();
 },cancel(){closed=true;clearInterval(timer)}});
 req.signal.addEventListener('abort',()=>{closed=true;clearInterval(timer)},{once:true});
 return new Response(stream,{headers:{'content-type':'text/event-stream; charset=utf-8','cache-control':'no-cache,no-transform'}});
}
async function route(req,path,origin){
 if(req.method==='GET'&&path==='/health'){try{await db.query('SELECT 1');return reply({ok:true,database:'connected',service:'oman-order-sync'})}catch{return reply({ok:false,database:'unavailable'},503)}}
 if(req.method==='GET'&&path==='/api/catalog')return reply({products:await catalog()});
 if(req.method==='POST'&&path==='/api/public/orders'){
  if(origin!=='https://q8-ux.github.io'&&!/^http:\/\/(localhost|127\.0\.0\.1):8765$/.test(origin))reject(403,'website origin required');
  throttle(req,'public',6,60000);const o=await addOrder('website_whatsapp',await payload(req));return reply({order_ref:o.order_ref,status:o.status,subtotal_fils:o.subtotal_fils,payment_method:o.payment_method},201);
 }
 if(req.method==='POST'&&path==='/api/staff/login'){
  throttle(req,'login',12,600000);await seed();const p=await payload(req,4000),username=text(p.username,100);
  const u=(await db.query('SELECT username,password_hash,password_salt,display_name,role,permissions,session_version FROM oman_staff_accounts WHERE username=$1 AND active=true',[username])).rows[0];
  if(!u||!equal(hash(p.password||'',u.password_salt),u.password_hash))reject(401,'incorrect credentials');
  return reply({token:token(u.username,u.session_version),username:u.username,display_name:u.display_name,role:u.role,permissions:permissions(u),expires_in_seconds:43200});
 }
 const u=await auth(req);
 if(path.startsWith('/api/admin/'))return admin(req,path,u);
 if(req.method==='GET'&&path==='/api/staff/me')return reply({username:u.username,role:u.role,display_name:u.display_name,permissions:permissions(u)});
 if(req.method==='GET'&&path==='/api/staff/orders'){
  if(!allowed(u,'orders.read'))reject(403,'missing orders.read');const since=Number(new URL(req.url).searchParams.get('since')||0),valid=Number.isSafeInteger(since)&&since>0;
  const r=valid?await db.query('SELECT * FROM oman_phone_orders WHERE id>$1 ORDER BY id ASC LIMIT 200',[since]):await db.query('SELECT * FROM oman_phone_orders ORDER BY id DESC LIMIT 150');
  return reply({orders:r.rows});
 }
 if(req.method==='GET'&&path==='/api/staff/customers'){
  if(!allowed(u,'customers.read'))reject(403,'missing customers.read');const p=phone(new URL(req.url).searchParams.get('phone'));if(!p)reject(400,'valid phone required');const r=await db.query('SELECT id,order_ref,customer_name,customer_phone,delivery_address,items,subtotal_fils,created_at,status,payment_method FROM oman_phone_orders WHERE customer_phone=$1 ORDER BY id DESC LIMIT 15',[p]);return reply({orders:r.rows});
 }
 if(req.method==='POST'&&path==='/api/staff/orders'){if(!allowed(u,'orders.create'))reject(403,'missing orders.create');return reply(await addOrder('phone_staff',await payload(req)),201)}
 const m=/^\/api\/staff\/orders\/(\d+)\/status$/.exec(path);
 if(req.method==='PATCH'&&m){if(!allowed(u,'orders.edit_status'))reject(403,'missing orders.edit_status');const p=await payload(req,1000);if(!['received','processing','delivered','cancelled'].includes(p.status))reject(400,'invalid status');const r=await db.query('UPDATE oman_phone_orders SET status=$1,updated_at=now() WHERE id=$2 RETURNING id,status',[p.status,m[1]]);if(!r.rowCount)reject(404,'order not found');return reply(r.rows[0])}
 if(req.method==='GET'&&path==='/api/staff/events'){if(!allowed(u,'orders.read'))reject(403,'missing orders.read');return streamEvents(req)}
 if(req.method==='POST'&&path==='/api/staff/change-password'){const p=await payload(req,4000),pw=String(p.new_password||'');if(pw.length<12||pw.length>128)reject(400,'password requires 12-128 chars');const old=(await db.query('SELECT password_salt,password_hash FROM oman_staff_accounts WHERE username=$1',[u.username])).rows[0];if(!equal(hash(p.current_password||'',old.password_salt),old.password_hash))reject(403,'wrong password');const salt=crypto.randomBytes(32).toString('hex');await db.query('UPDATE oman_staff_accounts SET password_salt=$1,password_hash=$2,session_version=session_version+1,updated_at=now() WHERE username=$3',[salt,hash(pw,salt),u.username]);return reply({ok:true,session_revoked:true})}
 return reply({error:'not found'},404);
}
export default {async fetch(req){
 const origin=req.headers.get('origin')||'',cors={};
 if(origin&&!origins.has(origin))return reply({error:'origin not allowed'},403);
 if(origin){cors['Access-Control-Allow-Origin']=origin;cors['Vary']='Origin';cors['Access-Control-Allow-Headers']='Authorization,Content-Type';cors['Access-Control-Allow-Methods']='GET,POST,PATCH,OPTIONS';}
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers:cors});
 let response;try{response=await route(req,new URL(req.url).pathname,origin)}catch(e){console.error('Oman API error:',e.message);response=reply({error:e.status?e.message:'internal service error'},e.status||500)}
 for(const [k,v] of Object.entries(cors))response.headers.set(k,v);
 return response;
}};
