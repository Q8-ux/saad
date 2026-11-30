# مسار التطوير والتشغيل الذكي

Registered project-specific skills: 10. Source mappings are in projects.json; unmapped projects have a skill but no claimed deployment. Claude Code loads project skills and project plugin settings when the checkout is trusted. Inspect third-party code and pin reviewed versions before production. No provider keys are included.

- Skills: https://github.com/anthropics/skills
- Plugins: https://github.com/anthropics/claude-plugins-official
- Review: https://github.com/anthropics/claude-code-action
- Examples: https://github.com/anthropics/claude-cookbooks

Use /masar-development-operations or the relevant project skill in Claude Code. Plugin download/activation requires a real Claude Code session, network access and marketplace trust. The review workflow is opt-in, requires Claude GitHub app and ANTHROPIC_API_KEY in GitHub secrets, plus MASAR_CLAUDE_REVIEW_ENABLED=true and the masar-claude-review PR label; only same-repository non-draft PRs. Review external processing of repository source before enabling. No automatic deployment or merge. Existing CI is preserved. This route is development tooling, not production app functionality.

Cookbook recipes: see COOKBOOK.md. Costs are not measured until an authorized run. Do not copy confidential data into this repository.
