# Rollback for the P0 "consulta" PR

Reviewed 2026-12-07 after QA finding M2 (2026-12-05). Do **not** revert the service-worker commit (`09e1b78`, "fix(pwa): make service worker installable…") on its own. That would restore `main`'s old worker, which installs under SPA-fallback hosting and serves a cached `/` cache-first indefinitely: the app goes blank after any later deploy that changes asset hashes.

Pick the smallest step that solves the problem.

## 1. Hide the feature (default, no code change)

Leave `VITE_FEATURE_CONSULTA` unset (or anything other than `true`) and redeploy. `/consulta` routes redirect to `/`, `/mvp` shows no link, and nothing is written to `ovira.consulta.v1`. The new service worker stays, which is safe.

## 2. Remove the feature code, keep the new worker

Revert the PR, then put this PR's worker back before committing:

```bash
git revert -m 1 <merge-commit>          # or the squash commit, without -m 1
git checkout <merge-commit> -- public/sw.js
git commit --amend --no-edit
```

## 3. Remove the service worker entirely

Replace `public/sw.js` with [`sw-killswitch.js`](sw-killswitch.js) and deploy. It deletes every cache and unregisters itself; the next load comes from the network. Keep it deployed for at least a few weeks, because browsers only pick it up when they revisit. Removing the registration in `src/main.tsx` is optional and only after that period.

Verified 2026-12-07 (Chromium, `vite preview` with SPA fallback): after a session controlled by `ovira-shell-v2`, swapping in the kill switch left `caches.keys()` empty after the next reload, `/mvp` rendered, and no page errors.

## Data

The feature stores only in the browser under `ovira.consulta.v1`. Rolling back code does not delete it; the in-app "Delete all" does. No server-side data exists to roll back.
