---
trigger: always_on
description: Create a timestamped log file public/docs/logs/YYYY-MM-DD_HH-MM.md after every agent action that modifies the project.
---

# Agent Activity Log Rule

After every action or task in which you modify, create, move, or delete files in this repository (or push changes), you MUST create a timestamped log file at `public/docs/logs/YYYY-MM-DD_HH-MM.md` (using the current local date and time, e.g. `public/docs/logs/2026-12-25_16-38.md`) before finishing your response.

Format the file as:

```markdown
## YYYY-MM-DD HH:MM
- **Summary:** Concise description of what was done.
- **Files:** List of modified/created/deleted file paths.
```

Use the current local date and time from the session metadata.
