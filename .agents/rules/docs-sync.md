---
trigger: always_on
description: Keep README.md and bilingual architecture guides synchronized after any structural, config, routing, or asset-path update.
---

# Documentation Sync Rule

After any change to the project's folder structure, file names or locations, configuration files (`src/config/*`), content paths (`src/content/*`), routing (`src/utils/urlRouting.ts`), or public assets (`public/*`), you MUST update all three documentation files accordingly before finishing the task:

1. `README.md`
2. `public/docs/architecture-guide-en.html`
3. `public/docs/architecture-guide-he.html`

Keep file trees, file-map tables, configuration descriptions, and maintenance runbook paths accurate in both English and Hebrew guides, and run `npm run lint && npm run build` after updating them.
