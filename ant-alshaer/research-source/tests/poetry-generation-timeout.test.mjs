import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("starts a bounded poem request and validates its poetic contract", async () => {
  const routeUrl = new URL("../app/api/poetry/route.ts", import.meta.url);
  const source = await readFile(routeUrl, "utf8");

  assert.match(source, /const FAST_MODEL = "gpt-5\.4-mini"/);
  assert.match(source, /timeout:\s*REQUEST_TIMEOUT_MS/);
  assert.match(source, /reasoning:\s*\{ effort: "low" \}/);
  assert.match(source, /max_output_tokens:\s*MAX_OUTPUT_TOKENS/);
  assert.match(source, /function poemReference\(/);
  assert.match(source, /MAX_STORY_CHARS_FOR_GENERATION/);
  assert.match(source, /maxRetries:\s*0/);
  assert.match(source, /async function writePoem\(/);
  assert.match(source, /async function enforcePoemContract\(/);
  assert.match(source, /function editorialContract\(/);
  assert.match(source, /validatePoemQuality\(/);
  assert.match(source, /const rhymeSeedGuide = RHYME_FAMILIES\.map/);
  assert.match(source, /function logPoetryFailure\(/);
  assert.match(source, /error\.status === 401 \|\| error\.status === 403 \|\| error\.status === 404/);
  assert.match(source, /function withReviewNotes\(/);
  assert.match(source, /function completePoemDraft\(/);
  assert.match(source, /format: zodTextFormat\(DraftSchema, "nabati_poem_draft"\)/);
  assert.match(source, /إذا كان طلب التعديل يحدد رقم بيت أو كلمة أو اسمًا/);
  assert.doesNotMatch(source, /throw new PoemContractError/);
  assert.match(source, /const AnalysisSchema = AnalysisBaseSchema\.extend\(\{[\s\S]*editorial_brief: EditorialBriefSchema,[\s\S]*rhyme_seed: RhymeSeedSchema,[\s\S]*\}\);/);
  assert.match(source, /analysis: AnalysisInputSchema\.optional\(\)/);
  assert.match(source, /const draft = await writePoem\(/);
  assert.match(source, /const final = await enforcePoemContract\(/);
  assert.doesNotMatch(source, /const draft = await createDraft\(/);
});
