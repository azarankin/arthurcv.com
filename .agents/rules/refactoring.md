---
trigger: manual
description: Perform a thorough code and naming refactoring when explicitly requested, covering file names, variable names, typos, deduplication, and full build verification.
---

# Refactoring Rule

When explicitly requested to refactor the codebase:

1. **File Names:** Rename files whose names no longer match their actual responsibility or exports, and update all imports and documentation references (`docs-sync.md`).
2. **Variable & Symbol Names:** Rename unclear, legacy, or inconsistent variables, functions, props, and types to accurately reflect their purpose.
3. **Typo Alerts:** Flag any spelling mistakes found in identifiers, comments, UI strings, or documentation, and fix them (or report ambiguous ones).
4. **Deduplication:** Eliminate unnecessary duplicated logic, repeated Tailwind class strings, or inline render objects by extracting shared helpers, constants, or subcomponents.
5. **Verification:** Run `npm run lint && npm run build` after all changes and confirm zero errors or warnings before finishing.
