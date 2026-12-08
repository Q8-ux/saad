import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { load } from "./template-harness.mjs";

const workflow = load("../lib/memo-workflow.ts");

test("memo workflow exposes only the fixed ordered stages with localized operational labels", () => {
  assert.equal(Array.from(workflow.memoWorkflowStages).join(","), "init,sources,generate,review,save");
  for (const stage of workflow.memoWorkflowStages) {
    assert.equal(workflow.publicMemoWorkflowStage(stage), stage);
    for (const language of ["ar", "en", "ur"]) assert.ok(workflow.memoWorkflowCopy(language).labels[stage]);
  }
  for (const value of ["", "payment", "<script>", null, 1]) assert.equal(workflow.publicMemoWorkflowStage(value), "unknown");
});

test("workflow migration preserves existing requests and classifies terminal history as saved", () => {
  const sqlite = new DatabaseSync(":memory:");
  try {
    sqlite.exec(`CREATE TABLE management_memo_requests (
      id text PRIMARY KEY NOT NULL,
      status text NOT NULL
    );
    INSERT INTO management_memo_requests (id,status) VALUES ('running-request','running'),('failed-request','failed'),('review-request','needs_review');`);
    sqlite.exec(readFileSync(new URL("../drizzle/0012_memo_workflow_stage.sql", import.meta.url), "utf8"));
    assert.equal(sqlite.prepare("SELECT workflow_stage FROM management_memo_requests WHERE id='running-request'").get().workflow_stage, "init");
    assert.equal(sqlite.prepare("SELECT workflow_stage FROM management_memo_requests WHERE id='failed-request'").get().workflow_stage, "save");
    assert.equal(sqlite.prepare("SELECT workflow_stage FROM management_memo_requests WHERE id='review-request'").get().workflow_stage, "save");
    sqlite.prepare("INSERT INTO management_memo_requests (id,status) VALUES ('new-request','running')").run();
    assert.equal(sqlite.prepare("SELECT workflow_stage FROM management_memo_requests WHERE id='new-request'").get().workflow_stage, "init");
    assert.throws(() => sqlite.prepare("UPDATE management_memo_requests SET workflow_stage='invented' WHERE id='new-request'").run());
  } finally { sqlite.close(); }
});
