import { listReadyForms, readyFormCatalog, storeReference } from "@/lib/ready-forms";
import { engineeringPathStatus } from "@/lib/engineering-paths";
import { siteAction, servicesAction, bookingsAction } from "@/lib/site-controls";
import { listManagedUsers, updateManagedUser } from "@/lib/user-management";
import { managementAccounts } from "@/lib/management-password";
import { requestManagementRecovery, finishManagementRecovery } from "@/lib/management-password-recovery";
import { mailboxAction } from "@/lib/management-mailboxes";
import { sadadManagement } from "@/lib/sadad-payments";
import { programmerAction } from "@/lib/management-programmer";
import { searchImportedEdition } from "@/lib/legislation-edition-import";
import { getAuditFile } from "@/lib/legislation-audit";
import { legislationWorkbench, archiveArticles, archiveAsset } from "@/lib/legislation-workbench";
import { getD1 } from "@/db";
import { assertManagementOrigin, assertManagerAction, exchangeManagerCode, managementJson, managementCorsResponse, managerLogin, managerProfile, passwordManagerLogin, requireManager } from "@/lib/management-auth";
import { bridgeKeys, managerInbox, managerMemos, managerSnapshot, managerUpdates } from "@/lib/management-data";
import { readMemoRevision, saveMemoRevision } from "@/lib/management-memo-revisions";
import { mailAction, operationEvent, whatsappAction } from "@/lib/management-integrations";
import { verificationEmailAction } from "@/lib/verification-email-settings";
import { metaProviderAction } from "@/lib/text-provider-settings";
import { sendTestEmail } from "@/lib/email";
import { gmailAction, gmailSettings } from "@/lib/gmail";
import { cleanMultiline, cleanString, enforceRateLimit, readJsonObject, RequestError } from "@/lib/request-security";

export const dynamic = "force-dynamic";
function actionPath(request: Request) { return new URL(request.url).pathname.replace(/^\/api\/management\//, ""); }
function failure(error: unknown) { return managementJson({ error: error instanceof RequestError ? error.message : "تعذر إكمال طلب الإدارة. أعد المحاولة.", code: error instanceof RequestError ? "request_rejected" : "service_unavailable" }, error instanceof RequestError ? error.status : 503); }
async function managementOptions(request: Request) {
  try { assertManagementOrigin(request); return new Response(null, { status: 204, headers: { "Access-Control-Allow-Origin": "https://q8-ux.github.io", "Access-Control-Allow-Methods": "GET, POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type, Authorization", "Access-Control-Max-Age": "600", Vary: "Origin" } }); }
  catch (error) { return failure(error); }
}
async function managementGet(request: Request) {
  try {
    const action = actionPath(request);
    if (action === "login") { await enforceRateLimit(request, "management-login", 20); return await managerLogin(request); }
    if (action === "jwks") { const keys = await bridgeKeys(); return managementJson({ keys: [keys.publicKey] }); }
    const manager = await requireManager(request), url = new URL(request.url);
    assertManagerAction(manager, action, "GET");
    if (action === "gmail") return managementJson(await gmailSettings());
    if (action === "control-accounts") return managementJson(await managementAccounts(null, manager));
    if (action === "verification-email") return managementJson(await verificationEmailAction(null, manager.email));
    if (action === "text-provider") return managementJson(await metaProviderAction(null, manager.email));
    if (action === "site") return managementJson(await siteAction(null, manager.email));
    if (action === "services") return managementJson(await servicesAction(null));
    if (action === "bookings") return managementJson(await bookingsAction(null));
    if (action === "users") return managementJson(await listManagedUsers(url, 50));
    if (action === "legislation") return managementJson(await searchImportedEdition(url));
    if (action === "legislation-workbench") return managementJson(await legislationWorkbench());
    if (action === "legislation-articles") return managementJson(await archiveArticles(url));
    if (action === "legislation-asset") return archiveAsset(url,"https://q8-ux.github.io");
    if (action === "legislation-report") return getAuditFile(url.searchParams.get("id") || "", "https://q8-ux.github.io");
    if (action === "paths") return managementJson(await engineeringPathStatus());
    if (action === "programmer") return managementJson(await programmerAction(null, manager.email));
    if (action === "payments") return managementJson(await sadadManagement(null, manager.email));
    if (action === "mailboxes") return managementJson(await mailboxAction(null, manager.email, Number(url.searchParams.get("offset") || 0)));
    if (action === "session") return managementJson({ manager: managerProfile(manager) });
    if (action === "snapshot") return managementJson(await managerSnapshot(manager.email));
    if (action === "ready-forms") return managementJson({ forms: await listReadyForms() });
    if (action === "memos") return managementJson(await managerMemos(url));
    if (action === "memo-revision") return managementJson(await readMemoRevision(url));
    if (action === "inbox") return managementJson(await managerInbox(url));
    if (action === "updates") return managementJson(await managerUpdates());
    if (action === "whatsapp") return managementJson(await whatsappAction(null, manager.email));
    if (action === "mail") return managementJson(await mailAction(null, manager.email));
    if (action === "commands") return managementJson({ commands: (await getD1().prepare("SELECT * FROM management_commands ORDER BY created_at DESC LIMIT 200").all()).results });
    throw new RequestError("القسم غير موجود.", 404);
  } catch (error) { return failure(error); }
}
async function managementPost(request: Request) {
  try {
    assertManagementOrigin(request);
    const action = actionPath(request);
    if(action==="form-reference"){
      const editor=await requireManager(request);
      assertManagerAction(editor,action,"POST");
      await enforceRateLimit(request,"office-form-reference",10);
      const body=await readJsonObject(request,7_100_000);
      const id=String(body.id||""),version=Number(body.revision);
      if(!readyFormCatalog.some(x=>x.id===id)||!Number.isSafeInteger(version)||version<0||typeof body.file!=="string"||!body.file||body.file.length>6990508||!/^[A-Za-z0-9+/]+={0,2}$/.test(body.file))throw new RequestError("بيانات النموذج غير صحيحة.",400);
      let data:string;
      try{data=atob(body.file);}catch{throw new RequestError("تعذرت قراءة الملف.",400);}
      if(data.length>5242880)throw new RequestError("الحد الأقصى ٥ ميغابايت.",413);
      const bytes=Uint8Array.from(data,c=>c.charCodeAt(0));
      const ext=data.startsWith("%PDF-")?"pdf":data.startsWith("PK\x03\x04")&&data.includes("word/document.xml")?"docx":body.type==="txt"&&!data.includes("\0")?"txt":"";
      if(!ext||ext!==body.type)throw new RequestError("اختر ملف PDF أو DOCX أو TXT صالحاً.",415);
      let text="";
      if(ext==="txt")text=new TextDecoder().decode(bytes);
      else {
        const {analyzeLegalDocuments}=await import("@/lib/openai");
        const analysis=await analyzeLegalDocuments([new File([bytes],"sample."+ext,{type:ext==="pdf"?"application/pdf":"application/vnd.openxmlformats-officedocument.wordprocessingml.document"})],true,request.signal);
        if(analysis.documentReadability?.[0]?.status!=="readable")throw new RequestError("لم تكتمل قراءة المستند. استخدم نسخة نصية مفرغة.",422);
        text=analysis.reviewText||"";
      }
      const saved=await storeReference(id,text,version);
      const row=(await listReadyForms()).find(item=>item.id===id);
      return managementJson({...saved,content:row?.content,order:row?.officeOrder??saved.order,revision:row?.officeRevision??saved.revision});
    }
    const data = await readJsonObject(request, action === "password-login" ? 4_096 : action === "memo-revision" ? 500_000 : action === "site" ? 200_000 : 20_000);
    if (action === "exchange") { await enforceRateLimit(request, "management-exchange", 30); return managementJson(await exchangeManagerCode(data)); }
    if (action === "password-login") return managementJson(await passwordManagerLogin(request, data));
    if (action === "password-recovery-request") {
      await enforceRateLimit(request, "management-recovery-request", 6);
      return managementJson(await requestManagementRecovery(data));
    }
    if (action === "password-recovery-confirm") {
      await enforceRateLimit(request, "management-recovery-confirm", 10);
      return managementJson(await finishManagementRecovery(data));
    }
    const manager = await requireManager(request);
    assertManagerAction(manager, action, "POST");
    await enforceRateLimit(request, "management-write", 150);
    if (action === "text-provider") {
      await enforceRateLimit(request, "management-meta-provider", 8);
      return managementJson(await metaProviderAction(data, manager.email, request.signal));
    }
    if (action === "memo-revision") return managementJson(await saveMemoRevision(data, manager.email));
    if (action === "gmail") {
      await enforceRateLimit(request, data.action === "send-test" ? "gmail-test" : "gmail-management", data.action === "send-test" ? 5 : 30);
      return managementJson(await gmailAction(data, manager.email, request));
    }
    if (action === "control-accounts") return managementJson(await managementAccounts(data, manager));
    if (action === "site") return managementJson(await siteAction(data, manager.email));
    if (action === "services") return managementJson(await servicesAction(data));
    if (action === "bookings") return managementJson(await bookingsAction(data));
    if (action === "programmer") {
      if (data.action === "run") await enforceRateLimit(request, "management-programmer", 20);
      return managementJson(await programmerAction(data, manager.email, request.signal));
    }
    if (action === "logout") { await getD1().prepare("DELETE FROM management_sessions WHERE token_hash = ?").bind(manager.hash).run(); return managementJson({ ok: true }); }
    if (action === "users") { const result = await updateManagedUser(data, manager.email); await operationEvent("admin", "user-updated", "تم تحديث حساب مستخدم وخدماته"); return managementJson(result); }
    if (action === "payments") return managementJson(await sadadManagement(data, manager.email));
    if (action === "mailboxes") return managementJson(await mailboxAction(data, manager.email));
    if (action === "whatsapp") return managementJson(await whatsappAction(data, manager.email));
    if (action === "verification-email") {
      if (data.action === "check" || data.action === "send-test") {
        const rateHeaders = new Headers(request.headers);
        rateHeaders.set("user-agent", "sabeq-management-email");
        await enforceRateLimit(new Request(request.url, { headers: rateHeaders }), data.action === "check" ? "management-email-check" : "management-email-send-test", data.action === "check" ? 20 : 5);
      }
      if (data.action === "send-test") {
        return managementJson(await sendTestEmail(data.to, data.expectedFromEmail));
      }
      return managementJson(await verificationEmailAction(data, manager.email));
    }
    if (action === "mail") return managementJson(await mailAction(data, manager.email));
    if (action === "read") {
      if (!Array.isArray(data.ids) || data.ids.length > 100 || data.ids.some(id => typeof id !== "string" || id.length > 200)) throw new RequestError("قائمة التنبيهات غير صحيحة.");
      if (data.ids.length) await getD1().batch(data.ids.map(id => getD1().prepare("INSERT INTO management_read_states (id, email, event_id) VALUES (?, ?, ?) ON CONFLICT(email, event_id) DO NOTHING").bind(crypto.randomUUID(), manager.email, id)));
      return managementJson({ ok: true });
    }
    if (action === "inbox") {
      const id = cleanString(data.id, "معرف الرسالة", { max: 100 }), status = cleanString(data.status, "الحالة", { max: 20 });
      if (!["new", "read", "archived"].includes(status)) throw new RequestError("حالة الرسالة غير صحيحة.");
      if (id.startsWith("official:")) throw new RequestError("حالة رسائل المصدر الرسمي تعرض حالياً من مصدرها دون تعديل.", 409);
      const result = id.startsWith("contact:") ? await getD1().prepare("UPDATE contact_messages SET status = ? WHERE id = ?").bind(status, id.slice(8)).run() : await getD1().prepare("UPDATE management_emails SET status = ? WHERE id = ?").bind(status, id).run();
      if (!result.meta.changes) throw new RequestError("الرسالة غير موجودة.", 404);
      return managementJson({ ok: true });
    }
    if (action === "commands") {
      const id = cleanString(data.id, "معرف الأمر", { max: 80, required: false });
      const status = cleanString(data.status || "pending", "الحالة", { max: 30 });
      if (!["pending", "running", "completed", "blocked"].includes(status)) throw new RequestError("حالة الأمر غير صحيحة.");
      if (id) {
        const result = await getD1().prepare("UPDATE management_commands SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?").bind(status, id).run();
        if (!result.meta.changes) throw new RequestError("الأمر غير موجود.", 404);
      } else {
        const title = cleanString(data.title, "عنوان الأمر", { min: 3, max: 240 }), details = cleanMultiline(data.details, "التفاصيل", { max: 6000, required: false });
        const priority = data.priority === "urgent" ? "urgent" : "normal";
        await getD1().prepare("INSERT INTO management_commands (id, title, details, status, priority, created_by) VALUES (?, ?, ?, ?, ?, ?)").bind(crypto.randomUUID(), title, details, status, priority, manager.email).run();
      }
      await operationEvent("admin", "command", id ? "تم تحديث حالة أمر متابعة" : "تم تسجيل أمر متابعة جديد");
      return managementJson({ ok: true });
    }
    throw new RequestError("العملية غير موجودة.", 404);
  } catch (error) { return failure(error); }
}

export async function OPTIONS(request: Request) { return managementCorsResponse(request, await managementOptions(request)); }
export async function GET(request: Request) { return managementCorsResponse(request, await managementGet(request)); }
export async function POST(request: Request) { return managementCorsResponse(request, await managementPost(request)); }
