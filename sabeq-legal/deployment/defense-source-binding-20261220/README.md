# Sabeq — defense source binding
Published native production version 290 on 2026-12-20.
Native baseline v289: bd1f5e1958011bec8ddb8027fbf8228350bdd5f1; deployed native commit: 8404e0b3ab890336d26b5813aac5b3c6283dcba8.
Deployment status: succeeded. Live /api/health returned ok:true, defenseRevision: grounded-defenses-5, primary: openai, mandatorySourceChecks:true; before publication it returned grounded-defenses-4.

## Change
The patch isolates audit source selections by issue, requires eligible and actually cited source markers, keeps independent semantic and server validation, and feeds exact per-issue options into the existing correction step. This is the actual native-source diff, adapted to the current checkpoint and Meta ordering. No change to payments, access, notification recipients, real case records, provider settings, or approval policy.

## Verification
- Reproduced the original failure in the native baseline regression; corrected implementation passed 45 focused source/audit tests and 56 route/cycle/protection tests.
- Preserved 87 protected baselines, verified exact pre/post hashes, and passed all 12 dashboard quality groups.
- Official internal release checks passed: sources 49/49, memo 393/393, access 126/126 (568 total). Production vinext build and both built-provider tests passed. Existing unrelated TypeScript diagnostics are unchanged; standalone typecheck is not claimed to pass.
- Live synthetic unpaid request after publication returned HTTP 400 at source_review, diagnostic validation message, checkpointSaved:true; it did not deliver a completed memo or confirm email. The new runtime revision is verified, but actual successful end-to-end generation is not yet demonstrated. Code inspection found that defense_research_pending can reach the diagnostic writer without being in its reason-code allowlist; the actual rejected reason/count was not persisted and is not proven. Secondary Meta configuration remains false; no settings changed.

The official published website links to the historical GitHub Pages interface; main's api-router.js points to the same verified native origin. No front-end change is necessary for this backend-only patch. Publication of the native version is separate from merging this GitHub audit record. No actual client data or credentials are included. Do not treat a saved checkpoint as a reviewed memorandum.
