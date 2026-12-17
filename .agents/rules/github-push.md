---
trigger: manual
description: Push verified local changes to GitHub after completing a task (disabled by default; enable or set trigger to always_on when desired).
---

# GitHub Push Rule

After completing changes and verifying `npm run lint && npm run build`, stage and push the updates to `origin main` (either as a new commit or by amending the last commit if explicitly requested).
