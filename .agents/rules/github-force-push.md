---
trigger: manual
description: Stage all changes, amend the last commit without editing its message, and force-push safely to GitHub (origin main) when explicitly requested.
---

# GitHub Force Push Rule

When explicitly requested to push to GitHub by overwriting the last commit:

1. Ensure `npm run lint && npm run build` passes and the activity log entry (`public/docs/logs/YYYY-MM-DD_HH-MM.md`) is created first.
2. Stage all changes, amend the last commit, and push safely with lease:
   ```bash
   git add -A && git commit --amend --no-edit && git push --force-with-lease origin main
   ```
3. Verify `git status` is clean and `HEAD` matches `origin/main`.
