import http from 'node:http';
import crypto from 'node:crypto';
import {Pool,Client} from 'pg';
const DATABASE_URL=process.env.DATABASE_URL, SECRET=process.env.SESSION_SECRET, PASSWORD=process.env.BOOTSTRAP_PASSWORD;
const STAFF=process.env.BOOTSTRAP_USERNAME||'oman-staff', PORT=Number(process.env.PORT||10000);
if(!DATABASE_URL||!SECRET||!PASSWORD){console.error('Required: DATABASE_URL SESSION_SECRET BOOTSTRAP_PASSWORD');process.exit(1)}
const pool=new Pool({connectionString:DATABASE_URL,max:5,connectionTimeoutMillis:10000});
const WEBSITE='https://q8-ux.github.io',PUBLIC_ORIGINS=new Set([WEBSITE,'http://127.0.0.1:8765','http://localhost:8765']);
const ORIGINS=new Set([...PUBLIC_ORIGINS,'null']);
const CATALOG='https://raw.githubusercontent.com/Q8-ux/saad/main/oman-fruits-commerce/catalog.json';
const listeners=new Set(),rates=new Map(),loginRates=new Map();
const GRANTABLE_PERMISSIONS=new Set(['orders.read','orders.create','orders.edit_status','customers.read','reports.read']);
const DEFAULT_PERMISSIONS={supervisor:['orders.read','orders.create','orders.edit_status','customers.read','reports.read'],receptionist:['orders.read','orders.create','customers.read'],viewer:['orders.read']};
const publicPermissions=account=>account.role==='owner'?[...GRANTABLE_PERMISSIONS,'users.manage']:Array.isArray(account.permissions)?account.permissions.filter(p=>GRANTABLE_PERMISSIONS.has(p)):[];
const hasPermission=(account,permission)=>account.role==='owner'||publicPermissions(account).includes(permission);
const canGrant=(arr)=>Array.isArray(arr)&&arr.length<=GRANTABLE_PERMISSIONS.size&&arr.every(x=>typeof x==='string'&&GRANTABLE_PERMISSIONS.has(x))&&new Set(arr).size===arr.length;
let cached=null,cachedAt=0;
function respond(res,status,data){res.writeHead(status,{'content-type':'application/json; charset=utf-8','cache-control':'no-store'});res.end(JSON.stringify(data))}
function bad(status,message){throw Object.assign(new Error(message),{status})}
const trim=(v,n=160)=>typeof v==='string'?v.trim().slice(0,n):'';
const phone=v=>{const s=trim(v,25).replace(/[^\d+]/g,'');return /^\+?\d{7,15}$/.test(s)?s:null};
async function body(req,max=15000){let length=0,parts=[];for await(const p of req){length+=p.length;if(length>max)bad(413,'request too large');parts.push(p)}try{return JSON.parse(Buffer.concat(parts).toString('utf8'))}catch{bad(400,'invalid JSON')}}
function hash(password,salt){return crypto.scryptSync(password,salt,64).toString('hex')}
const sign=t=>crypto.createHmac('sha256',SECRET).update(t).digest('base64url');
function token(name,version){const b=Buffer.from(JSON.stringify({user:name,ver:Number(version),exp:Date.now()+43200000})).toString('base64url');return b+'.'+sign(b)}
function auth(req){const m=/^Bearer (\S+)$/.exec(req.headers.authorization||'');if(!m)bad(401,'authentication required');const [b,s]=m[1].split('.');if(!b||!s)bad(401,'bad token');const expected=Buffer.from(sign(b)),provided=Buffer.from(s);if(provided.length!==expected.length||!crypto.timingSafeEqual(provided,expected))bad(401,'bad token');let p;try{p=JSON.parse(Buffer.from(b,'base64url').toString())}catch{bad(401,'bad token')}if(!p.user||!p.exp||p.exp<Date.now()||!Number.isInteger(p.ver))bad(401,'expired session');return p}
async function bootstrap(){const found=await pool.query('SELECT username FROM oman_staff_accounts WHERE username=$1',[STAFF]);if(found.rowCount)return;const salt=crypto.randomBytes(32).toString('hex');await pool.query("INSERT INTO oman_staff_accounts(username,password_salt,password_hash,display_name,role,permissions) VALUES($1,$2,$3,$4,'owner','[]'::jsonb) ON CONFLICT(username) DO NOTHING",[STAFF,salt,hash(PASSWORD,salt),'مالك النظام']);}
async function catalog(){if(cached&&Date.now()-cachedAt<300000)return cached;const r=await fetch(CATALOG,{signal:AbortSignal.timeout(12000)});if(!r.ok)bad(503,'catalogue temporarily unavailable');const data=await r.json();if(!Array.isArray(data.products))bad(503,'catalogue invalid');cached=data.products;cachedAt=Date.now();return cached}
async function priced(items){if(!Array.isArray(items)||items.length<1||items.length>25)bad(400,'1 to 25 product lines required');const products=await catalog();let total=0;const lines=items.map(x=>{const p=products.find(v=>v.id===x.product_id),i=Number(x.variant_index),qty=Number(x.qty);if(!p||!Number.isInteger(i)||i<0||!Number.isInteger(qty)||qty<1||qty>99)bad(400,'invalid product or quantity');const v=p.variants?.[i];if(!v||v.confirmed!==true||v.active!==true||!Number.isInteger(v.price_fils)||v.price_fils<0)bad(400,'product or price unavailable');total+=qty*v.price_fils;return {product_id:p.id,name:p.name_ar,unit:v.unit,variant_index:i,qty,unit_price_fils:v.price_fils,line_total_fils:qty*v.price_fils}});if(total>100000000)bad(400,'order too large');return {lines,total}}
async function addOrder(source,payload){const {lines,total}=await priced(payload.items);const idem=source==='website_whatsapp'?trim(payload.idempotency_key,100):null;if(idem&&!/^[\w-]{12,100}$/.test(idem))bad(400,'bad idempotency key');const method=trim(payload.payment_method,40);if(method&&!['cash_on_delivery','knet_on_delivery','bank_transfer','payment_link'].includes(method))bad(400,'invalid payment method');const ref='OM-'+crypto.randomBytes(5).toString('hex').toUpperCase();const stmt='INSERT INTO oman_phone_orders(order_ref,idempotency_key,source,status,customer_name,customer_phone,delivery_address,items,subtotal_fils,payment_method) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) ON CONFLICT(idempotency_key) DO NOTHING RETURNING id,order_ref,status,subtotal_fils,payment_method';const args=[ref,idem,source,source==='website_whatsapp'?'pending_whatsapp':'received',trim(payload.customer_name,120)||null,phone(payload.customer_phone),trim(payload.delivery_address,350)||null,JSON.stringify(lines),total,method||null];const inserted=await pool.query(stmt,args);let value=inserted.rows[0];if(!value&&idem)value=(await pool.query('SELECT id,order_ref,status,subtotal_fils,payment_method FROM oman_phone_orders WHERE idempotency_key=$1',[idem])).rows[0];if(!value)bad(500,'could not store order');if(inserted.rowCount)await pool.query("SELECT pg_notify('oman_orders',$1)",[String(value.id)]);return value}
function notify(id){for(const res of listeners)try{res.write('data: '+JSON.stringify({type:'order',id})+'\n\n')}catch{listeners.delete(res)}}
async function listen(){try{const c=new Client({connectionString:DATABASE_URL});await c.connect();await c.query('LISTEN oman_orders');c.on('notification',n=>notify(Number(n.payload)));c.on('error',e=>{console.error('listener lost',e.message);setTimeout(listen,8000).unref()})}catch(e){console.error('listener offline',e.message);setTimeout(listen,8000).unref()}}

async function adminRoute(req,res,path,actor){
  if(req.method==='GET'&&path==='/api/admin/users'){
    const rows=await pool.query('SELECT username,display_name,role,permissions,active,created_at,updated_at FROM oman_staff_accounts ORDER BY created_at ASC,username ASC');
    return respond(res,200,{users:rows.rows.map(u=>({...u,permissions:publicPermissions(u)})),permissions:[...GRANTABLE_PERMISSIONS],roles:['owner','supervisor','receptionist','viewer']});
  }
  if(req.method==='GET'&&path==='/api/admin/audit'){
    const rows=await pool.query('SELECT id,actor_username,target_username,action,details,created_at FROM oman_staff_audit ORDER BY id DESC LIMIT 50');
    return respond(res,200,{events:rows.rows});
  }
  if(req.method==='POST'&&path==='/api/admin/users'){
    const p=await body(req,6000),username=trim(p.username,50),display=trim(p.display_name,100);
    const role=trim(p.role,30)||'receptionist',password=String(p.password||'');
    if(!/^[a-zA-Z0-9_.-]{3,50}$/.test(username))bad(400,'username requires 3-50 Latin letters, numbers, dot, dash or underscore');
    if(display.length<2)bad(400,'display name must be at least 2 characters');
    if(!['supervisor','receptionist','viewer'].includes(role))bad(400,'only non-owner staff accounts may be created');
    if(password.length<12||password.length>128)bad(400,'employee password must contain 12-128 characters');
    const permissions=p.permissions===undefined?DEFAULT_PERMISSIONS[role]:p.permissions;
    if(!canGrant(permissions))bad(400,'invalid permissions');
    const salt=crypto.randomBytes(32).toString('hex');
    try{
      const row=await pool.query('INSERT INTO oman_staff_accounts(username,password_salt,password_hash,display_name,role,permissions,active) VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING username,display_name,role,permissions,active',[username,salt,hash(password,salt),display,role,JSON.stringify(permissions),true]);
      await pool.query('INSERT INTO oman_staff_audit(actor_username,target_username,action,details) VALUES($1,$2,$3,$4)',[actor,username,'create',JSON.stringify({role,permissions})]);
      return respond(res,201,{user:row.rows[0]});
    }catch(e){if(e.code==='23505')return respond(res,409,{error:'username already exists'});throw e}
  }
  const match=/^\/api\/admin\/users\/([a-zA-Z0-9_.-]{3,50})$/.exec(path);
  if(match&&req.method==='PATCH'){
    const name=match[1];
    const current=(await pool.query('SELECT username,display_name,role,permissions,active FROM oman_staff_accounts WHERE username=$1',[name])).rows[0];
    if(!current)bad(404,'user not found');
    if(current.role==='owner')bad(403,'owner account is protected; change its password via staff settings');
    if(name===actor)bad(403,'cannot edit own access through this route');
    const p=await body(req,6000);
    const display=p.display_name===undefined?current.display_name:trim(p.display_name,100);
    const role=p.role===undefined?current.role:trim(p.role,30);
    const permissions=p.permissions===undefined?current.permissions:p.permissions;
    const enabled=p.active===undefined?current.active:p.active;
    const password=p.password===undefined?null:String(p.password);
    if(display.length<2||!['supervisor','receptionist','viewer'].includes(role)||!canGrant(permissions)||typeof enabled!=='boolean')bad(400,'invalid account update');
    if(password!==null&&(password.length<12||password.length>128))bad(400,'password requires 12-128 characters');
    const salt=password===null?null:crypto.randomBytes(32).toString('hex');
    const updated=await pool.query(
      'UPDATE oman_staff_accounts SET display_name=$1,role=$2,permissions=$3,active=$4,password_salt=COALESCE($5,password_salt),password_hash=COALESCE($6,password_hash),session_version=session_version+1,updated_at=now() WHERE username=$7 AND role<>$8 RETURNING username,display_name,role,permissions,active',
      [display,role,JSON.stringify(permissions),enabled,salt,salt===null?null:hash(password,salt),name,'owner']
    );
    if(!updated.rowCount)bad(409,'owner account is protected');
    await pool.query('INSERT INTO oman_staff_audit(actor_username,target_username,action,details) VALUES($1,$2,$3,$4)',[actor,name,'update',JSON.stringify({role,permissions,active:enabled,password_reset:password!==null})]);
    return respond(res,200,{user:updated.rows[0],sessions_revoked:true});
  }
  return respond(res,404,{error:'admin operation not found'});
}

async function route(req,res){
 const origin=req.headers.origin;
 if(origin&&!ORIGINS.has(origin))return respond(res,403,{error:'origin not permitted'});
 if(origin){res.setHeader('Access-Control-Allow-Origin',origin);res.setHeader('Vary','Origin');res.setHeader('Access-Control-Allow-Headers','Authorization,Content-Type');res.setHeader('Access-Control-Allow-Methods','GET,POST,PATCH,OPTIONS')}
 if(req.method==='OPTIONS'){res.writeHead(204);res.end();return}
 const url=new URL(req.url,'http://localhost'),path=url.pathname;
 if(req.method==='GET'&&path==='/health'){try{await pool.query('SELECT 1');return respond(res,200,{ok:true,database:'connected',service:'oman-order-sync'})}catch{return respond(res,503,{ok:false})}}
 if(req.method==='GET'&&path==='/api/catalog')return respond(res,200,{products:await catalog()});
 if(req.method==='POST'&&path==='/api/public/orders'){
  if(!PUBLIC_ORIGINS.has(origin))return respond(res,403,{error:'official website required'});
  const ip=String(req.headers['x-forwarded-for']||req.socket.remoteAddress||'unknown').split(',')[0];
  const now=Date.now(),list=(rates.get(ip)||[]).filter(t=>now-t<60000);
  if(list.length>=6)return respond(res,429,{error:'request limit exceeded'});
  list.push(now);rates.set(ip,list);
  const order=await addOrder('website_whatsapp',await body(req));
  return respond(res,201,{order_ref:order.order_ref,status:order.status,subtotal_fils:order.subtotal_fils});
 }
 if(req.method==='POST'&&path==='/api/staff/login'){
  const p=await body(req,4000),username=trim(p.username,100);
  const key=String(req.headers['x-forwarded-for']||req.socket.remoteAddress||'unknown').split(',')[0];
  const now=Date.now(),attempts=(loginRates.get(key)||[]).filter(t=>now-t<600000);
  if(attempts.length>=12)return respond(res,429,{error:'too many login attempts'});
  attempts.push(now);loginRates.set(key,attempts);
  const result=await pool.query('SELECT username,password_hash,password_salt,display_name,role,permissions,session_version FROM oman_staff_accounts WHERE username=$1 AND active=TRUE',[username]);const account=result.rows[0];
  const trial=Buffer.from(hash(String(p.password||''),account?.password_salt||'0123456789abcdef'),'hex'),expected=Buffer.from(account?.password_hash||'0'.repeat(128),'hex');
  if(!account||trial.length!==expected.length||!crypto.timingSafeEqual(trial,expected))return respond(res,401,{error:'incorrect login'});
  return respond(res,200,{token:token(username,account.session_version),username,display_name:account.display_name,role:account.role,permissions:publicPermissions(account),expires_in_seconds:43200});
 }
 const session=auth(req),username=session.user;
 const accountResult=await pool.query('SELECT username,display_name,role,permissions,session_version,active FROM oman_staff_accounts WHERE username=$1',[username]);
 const staff=accountResult.rows[0];
 if(!staff?.active||Number(staff.session_version)!==session.ver)return respond(res,401,{error:'session revoked or employee inactive'});
 if(path.startsWith('/api/admin/')){
   if(staff.role!=='owner')return respond(res,403,{error:'owner authorization required'});
   return adminRoute(req,res,path,username);
 }
 if(req.method==='GET'&&path==='/api/staff/me')return respond(res,200,{username,role:staff.role,display_name:staff.display_name,permissions:publicPermissions(staff)});
 if(req.method==='GET'&&path==='/api/staff/orders'){
  if(!hasPermission(staff,'orders.read'))bad(403,'missing orders.read permission');
  const since=Number(url.searchParams.get('since')||0);
  const valid=Number.isSafeInteger(since)&&since>0;
  const result=valid?await pool.query('SELECT * FROM oman_phone_orders WHERE id>$1 ORDER BY id ASC LIMIT 200',[since]):await pool.query('SELECT * FROM oman_phone_orders ORDER BY id DESC LIMIT 150');
  return respond(res,200,{orders:result.rows});
 }
 if(req.method==='GET'&&path==='/api/staff/customers'){
  if(!hasPermission(staff,'customers.read'))bad(403,'missing customers.read permission');
  const p=phone(url.searchParams.get('phone'));if(!p)bad(400,'valid phone required');
  const orders=await pool.query('SELECT id,order_ref,customer_name,customer_phone,delivery_address,items,subtotal_fils,created_at,status,payment_method FROM oman_phone_orders WHERE customer_phone=$1 ORDER BY id DESC LIMIT 15',[p]);return respond(res,200,{orders:orders.rows});
 }
 if(req.method==='POST'&&path==='/api/staff/orders'){if(!hasPermission(staff,'orders.create'))bad(403,'missing orders.create permission');return respond(res,201,await addOrder('phone_staff',await body(req)))}
 const m=/^\/api\/staff\/orders\/(\d+)\/status$/.exec(path);
 if(req.method==='PATCH'&&m){if(!hasPermission(staff,'orders.edit_status'))bad(403,'missing orders.edit_status permission');const p=await body(req,1000);if(!['received','processing','delivered','cancelled'].includes(p.status))bad(400,'bad status');const r=await pool.query('UPDATE oman_phone_orders SET status=$1,updated_at=now() WHERE id=$2 RETURNING id,status',[p.status,m[1]]);if(!r.rowCount)bad(404,'order not found');await pool.query("SELECT pg_notify('oman_orders',$1)",[String(r.rows[0].id)]);return respond(res,200,r.rows[0])}
 if(req.method==='GET'&&path==='/api/staff/events'){if(!hasPermission(staff,'orders.read'))bad(403,'missing orders.read permission');res.writeHead(200,{'Content-Type':'text/event-stream; charset=utf-8','Cache-Control':'no-cache,no-transform','Connection':'keep-alive','X-Accel-Buffering':'no'});res.write('retry: 5000\n\n');listeners.add(res);const timer=setInterval(()=>{try{res.write(': ping\n\n')}catch{}},18000);req.on('close',()=>{clearInterval(timer);listeners.delete(res)});return}
 if(req.method==='POST'&&path==='/api/staff/change-password'){const p=await body(req,4000);const next=String(p.new_password||''),current=String(p.current_password||'');if(next.length<12||next.length>128)bad(400,'password requires 12-128 chars');const r=await pool.query('SELECT password_hash,password_salt FROM oman_staff_accounts WHERE username=$1',[username]);const a=Buffer.from(hash(current,r.rows[0].password_salt),'hex'),b=Buffer.from(r.rows[0].password_hash,'hex');if(!crypto.timingSafeEqual(a,b))bad(403,'incorrect password');const salt=crypto.randomBytes(32).toString('hex');await pool.query('UPDATE oman_staff_accounts SET password_salt=$1,password_hash=$2,session_version=session_version+1,updated_at=now() WHERE username=$3',[salt,hash(next,salt),username]);return respond(res,200,{ok:true,session_revoked:true})}
 return respond(res,404,{error:'not found'});
}
http.createServer((req,res)=>{route(req,res).catch(e=>{console.error('API error',e.message);if(!res.headersSent)respond(res,e.status||500,{error:e.status?e.message:'server unavailable'});else res.end()})}).listen(PORT,'0.0.0.0',()=>console.log('Oman API listening on',PORT));
bootstrap().then(listen).catch(e=>{console.error('Bootstrap failed',e.message);process.exit(1)});
