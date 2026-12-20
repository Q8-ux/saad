# Sabeq memo language recovery — 20 December 2026

**Source-only evidence; not a release or a deployment.** Apply native-source.patch only to the matching native source base 8c82407bc5355aeb2f75b5646664ff5bd3875486 (deployed v295 at the time of review), using the authorized native source and publication workflow after its certificate validation is restored. Do not apply this patch to the static GitHub preview or merge this as a substitute for native publication.

A review of historical deleted memo failure categories identified a language-validation risk: English medical and document abbreviations in otherwise Arabic prose trigger unnecessary conversion, and a single malformed or invalid translation fails immediately. The original failed translation was unavailable, so this is a reproducible independent defect rather than confirmation of the exact historical cause.

The change preserves enumerated original technical labels, allows one bounded correction from the original fields after a local verification failure, and continues to reject changed protected names/identifiers/numbers or invalid Arabic. Upstream provider errors still propagate. No billing, provider credentials, case records, notification delivery or trash-operation behavior is changed.

Verification against a separate local worktree of the native source:
- 5 new reproduction checks failed before implementation; 83 focused regression checks passed after implementation.
- Internal release gate passed: 49 source, 407 memo and 126 access tests (582 total).
- All 14 dashboard quality check groups passed, including court inference, optional case number, intake durability, trash isolation, authorization and payment after review.
- Exact protected core reverse-restoration proof passed; explorations found four independent stale test assertion/fixture failures already present on unchanged v295.
- No real-provider request, live browser test, new production case, production payment, email delivery or record restoration/deletion performed.

Native source access encountered a TLS certificate validation error. Do not bypass verification. Production deployment and a synthetic end-to-end live-provider test remain open; historical OpenAI billing and secondary provider configuration faults are not established as resolved. 
