import { getD1 } from "@/db";
import { sendSavedDraft } from "@/lib/gmail";

import { RequestError } from "@/lib/request-security";

// Count UTF-8 bytes, not characters. Leave room for the complete request row,
// journal copies, and before/after revisions under D1's 2,000,000-byte row limit.
const MAX_INPUT_BYTES = 500_000;
const MAX_OUTPUT_BYTES = 750_000;
const byteLength = (value: string) => new TextEncoder().encode(value).byteLength;

export async function startMemoRequest(input: Record<string, unknown>, user: { id: string; email: string } | null, origin: string) {
  const inputJson = JSON.stringify(input);
  if (byteLength(inputJson) > MAX_INPUT_BYTES) {
    throw new RequestError("بيانات طلب المذكرة أكبر من الحد الآمن للحفظ. لم يُحفظ طلب ناقص.", 413);
  }
  const id = crypto.randomUUID();
  await getD1().prepare("INSERT INTO management_memo_requests (id, user_id, client_name, email, case_type, case_number, input_json, origin, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'running')")
    .bind(id, user?.id || null, String(input.clientName || "").slice(0, 200), String(input.contactEmail || user?.email || ""), String(input.caseType || "").slice(0, 160), String(input.caseNumber || "").slice(0, 120), inputJson, origin.slice(0, 200)).run();
  return id;
}
export async function finishMemoRequest(id: string, status: "needs_information" | "needs_review" | "generated" | "failed" | "cancelled", output = "", code = "") {
  if (byteLength(output) > MAX_OUTPUT_BYTES) {
    throw new RequestError("تعذر حفظ المذكرة كاملة لأن حجم النص أكبر من الحد الآمن. بيانات الطلب محفوظة ولم تُسلّم نسخة ناقصة.", 413);
  }
  // Preserve saved text and supervisor revisions when a late automatic call fails.
  const saved = await getD1().prepare("UPDATE management_memo_requests SET status = ?, output_text = ?, error_code = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ? AND error_code <> 'manual_revision' AND (trim(output_text) = '' OR ? = 1) RETURNING id")
    .bind(status, output, code.slice(0, 80), id, output.trim() ? 1 : 0).first<{ id: string }>();
  if (!saved) return;
  if (output.trim() && (status === "generated" || status === "needs_review")) {
    try { await sendSavedDraft(id); }
    catch { console.error("gmail_draft_delivery_failed", { stage: "saved_draft_preserved" }); }
  }
}

