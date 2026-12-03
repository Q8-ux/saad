# Verification evidence

- 9 Node model tests passed: allowed draft transitions, missing fields, LOTO preparation requirements, expiry, invalid scores, time overlaps, filters, defensive import and formula-safe CSV.
- Python publisher test passed: only work-permits changes; unrelated files stay byte-identical.
- GitHub Actions run 47002493344 completed successfully, including source validation, preservation, deployment and live release verification.
- Live browser opened https://q8-ux.github.io/saad/work-permits/ and rendered the Arabic workspace.
- Created an explicitly synthetic pump-maintenance draft through the UI, saved it as WP-2026-0001, moved it to local review, and verified that incomplete risk/checklist preparation blocks the prepared state.
- Reloaded the page and observed the saved draft and state. Switched the UI to English and back to Arabic.
- Desktop screenshot reviewed. Real mobile devices, mobile viewport emulation, file transfers and print output were not exercised in this run.
- A follow-up fixes the save button caption after transitions; no safety rules or database schema changed.

No operational records, real approvals, live plant integrations or server authentication were tested. No existing institutional system was modified.
