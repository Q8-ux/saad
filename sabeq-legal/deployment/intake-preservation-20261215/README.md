# Intake preservation repair — 15 December 2026

Scope: a bounded defect repair based on the public preparation source and the office-completion native patch. Not a production release.

- Retain the complete extraction context within existing HTTP request limits.
- Keep original narrative/document text when structured extraction is unavailable.
- Match Arabic/Latin numeral forms for evidence checks without overriding explicit identities.
- Include documentContext in office intake; do not request an existing case number for an explicitly new claim.
- Do not invent a missing court, case number, party or requested relief.
- Remove unconditional office.analysis task; retain actual missing fields and conflicts.

Apply native-source.patch to the original hosted source only after checking its context. Port the memo-preparation.ts diff from this PR too; the public mirror alone does not deploy the backend. The native patch test reads the recorded historical source and validates every patch context line.

Validation: 5 isolated Node tests using synthetic procedural/model dependencies. Four tests failed before repair, all five passed after. These tests do not validate legal classification accuracy or end-to-end generation.

Live source checkout failed TLS certificate-chain verification in this session. No bypass attempted. No records modified, generation rerun, mail sent or model billed. Production env indicates OpenAI is primary; this is not evidence of an operational Muse review. Audio attachment was not transcribed and no claim about its contents is made.
