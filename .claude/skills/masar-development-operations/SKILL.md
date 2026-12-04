---
name: masar-development-operations
description: Route development, testing, debugging, review and operations across the registered projects.
---
# masar-development-operations

Read existing project-specific AGENTS.md, CLAUDE.md and specifications first. Scope changes and tests to the selected project. Use synthetic fixtures, never secrets, private case or patient data, real customer details or unpublished manuscripts in external services. Do not deploy, publish, pay, merge or change permissions automatically. Report actual executed tests, failures and unknowns; distinguish proposed from verified. Use existing test suites; add regression tests before declaring fixed.

Read `agent-paths/development-operations/projects.json` and load the corresponding `masar-<project-id>` skill. If the project has no verified path, stop edits and identify its source. Define acceptance tests, reproduce bugs, make minimal changes, run tests, review diff, report cost evidence and rollback steps. Use the existing Spec Kit and Sabeq skills only in their defined scopes. Use official document and example skills when applicable; inspect plugin trust and versions first. For external PR reviews use the opt-in workflow only.
