import { getD1 } from "@/db";
import { sendSavedDraft } from "@/lib/gmail";
import { memoWorkflowStages, type MemoWorkflowStage } from "@/lib/memo-workflow";

const requestIdPattern = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i;

export async function startMemoRequest(input: Record<string, unknown>, user: { id: string; email: string } | null, origin: string, preferredId = "") {
  const id = preferredId || crypto.randomUUID();
  if (!requestIdPattern.test(id)) throw new Error("invalid_memo_request_id");
  await getD1().prepare("INSERT INTO management_memo_requests (id, user_id, client_name, email, case_type, case_number, input_json, origin, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'running')")
    .bind(id, user?.id || null, String(input.clientName || "").slice(0, 200), String(input.contactEmail || user?.email || ""), String(input.caseType || "").slice(0, 160), String(input.caseNumber || "").slice(0, 120), JSON.stringify(input).slice(0, 180_000), origin.slice(0, 200)).run();
  return id;
}

export async function advanceMemoRequestStage(id: string, stage: MemoWorkflowStage) {
  const rank = memoWorkflowStages.indexOf(stage);
  if (rank < 0) return false;
  const saved = await getD1().prepare(`UPDATE management_memo_requests
    SET workflow_stage = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ? AND status = 'running' AND error_code <> 'manual_revision'
      AND CASE workflow_stage
        WHEN 'init' THEN 0 WHEN 'sources' THEN 1 WHEN 'generate' THEN 2 WHEN 'review' THEN 3 WHEN 'save' THEN 4
        ELSE 99 END < ?
    RETURNING id`)
    .bind(stage, id, rank).first<{ id: string }>();
  return Boolean(saved);
}

export async function finishMemoRequest(id: string, status: "needs_information" | "needs_review" | "generated" | "failed" | "cancelled", output = "", code = "") {
  // Preserve saved text and supervisor revisions when a late automatic call fails.
  const saved = await getD1().prepare("UPDATE management_memo_requests SET status = ?, output_text = ?, error_code = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ? AND error_code <> 'manual_revision' AND (trim(output_text) = '' OR ? <> '') RETURNING id")
    .bind(status, output.slice(0, 140_000), code.slice(0, 80), id, output.trim()).first<{ id: string }>();
  if (!saved) return;
  if (output.trim() && (status === "generated" || status === "needs_review")) {
    try { await sendSavedDraft(id); }
    catch { console.error("gmail_draft_delivery_failed", { stage: "saved_draft_preserved" }); }
  }
}

