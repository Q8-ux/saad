---
name: masar-sabeq-legal
description: Development and quality checks for سابق القانوني ولوحة التحكم.
---
# masar-sabeq-legal

Read existing project-specific AGENTS.md, CLAUDE.md and specifications first. Scope changes and tests to the selected project. Use synthetic fixtures, never secrets, private case or patient data, real customer details or unpublished manuscripts in external services. Do not deploy, publish, pay, merge or change permissions automatically. Report actual executed tests, failures and unknowns; distinguish proposed from verified. Use existing test suites; add regression tests before declaring fixed.

Verified source directories: `sabeq-legal/`, `legal-memo-platform/`, `sabeq-admin-preview/`, `sabeq-legal-system/`

Acceptance checklist: Case isolation; classify court and case type from evidence; verify verbatim statutory quotations against authoritative sources; test memo intake, PDF RTL export, admin delivery and notifications with synthetic fixtures. Never approve a legal memo automatically.

Read the shared route and cookbook. Record reproduction, tests, evidence and rollback plan.
