# تصاريح العمل — Work Permits

New browser workspace for preparing Subiya PTW drafts. Arabic/English, responsive industrial interface, dark mode, IndexedDB persistence, draft/review/prepared workflow, risk matrix, type-specific document preparation checks, isolation plans, suggested reviewing departments, filters, attachments, local review notes/history, JSON backup/restore, formula-safe CSV, and print/save PDF.

**This version does not issue work authorizations.** It has no central authentication, server-enforced permissions, central database, real approval signatures, tamper-resistant audit log, external AI or email/WhatsApp delivery. Data is on the current browser only, on a shared GitHub Pages origin. No existing PTW database was migrated or updated. It starts empty.

Run `node --test work-permits/tests/*.test.mjs` from repository root. Serve the directory over HTTP(S) to use ES modules and IndexedDB. No build dependencies. Deployed at https://q8-ux.github.io/saad/work-permits/ after the Work Permits publication workflow completes.

Applied processes: scoped specification, industrial art direction, interface craft, RTL/LTR/mobile access, restrained transitions/reduced motion, persistence and transfer validation, permit preparation rules and regression tests. These workflows were applied to this project; no global personal skills were modified and Spec Kit CLI was not installed.
