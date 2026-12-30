import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const read = path => readFileSync(join(root, path), "utf8");
const service = read("lib/management-lawyer-memo-notes.ts");
const route = read("app/api/management/[...path]/route.ts");
const auth = read("lib/management-auth.ts");
const schema = read("db/schema.ts");
const migration = read("drizzle/0012_lawyer_memo_notes.sql");
const admin = read("../../sabeq-admin-preview/admin.js");

test("lawyer memo notes are private, authenticated, and bound to the exact request", () => {
  assert.match(route, /action === "memo-lawyer-notes"/);
  assert.match(route, /action === "memo-lawyer-notes-transcribe"/);
  assert.match(auth, /"memo-lawyer-notes"/);
  assert.match(auth, /"memo-lawyer-notes-transcribe"/);
  assert.match(service, /memoRequestId/);
  assert.match(service, /expectedHash/);
  assert.match(service, /expectedRevision/);
  assert.match(service, /WHERE id = \?/);
  assert.match(service, /request_id = \?/);
});

test("voice input is bounded and raw audio is not stored", () => {
  assert.match(service, /MAX_AUDIO_BYTES/);
  assert.match(service, /validAudioContainer/);
  assert.match(service, /transcribeArabicLegalAudio/);
  assert.match(service, /formData/);
  assert.doesNotMatch(service, /INSERT INTO[^;]+audio/i);
  assert.doesNotMatch(service, /console\.(log|info|debug)\s*\([^)]*(note|audio|output|input)/i);
});

test("applied notes preserve the old text and require human review", () => {
  assert.match(service, /before_text/);
  assert.match(service, /after_text/);
  assert.match(service, /status = 'needs_review'/);
  assert.match(service, /originalPreserved: true/);
  assert.match(service, /waiting_for_draft/);
  assert.match(service, /outputPassesSafetyChecks/);
  assert.match(service, /sourceMarkers/);
});

test("schema and migration define the durable note audit trail", () => {
  assert.match(schema, /managementMemoLawyerNotes/);
  assert.match(schema, /management_memo_lawyer_notes/);
  assert.match(migration, /CREATE TABLE IF NOT EXISTS/);
  assert.match(migration, /combined_text/);
  assert.match(migration, /transcript_text/);
  assert.match(migration, /before_hash/);
  assert.match(migration, /before_revision/);
});

test("admin uses one chat composer for typed text and transcription", () => {
  assert.match(admin, /data-form="memo-lawyer-notes"/);
  assert.match(admin, /name="noteText"/);
  assert.match(admin, /name="transcriptText"/);
  assert.match(admin, /data-lawyer-notes-record/);
  assert.match(admin, /memo-lawyer-notes-transcribe/);
  assert.match(admin, /field\.value=field\.value\.trim\(\)\?field\.value\.trim\(\)+'\\\\n\\\\n'\+transcript/);
});
