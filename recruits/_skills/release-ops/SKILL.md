---
name: release-ops
description: "Use for deploys, releases, rollback, monitoring and backups."
---

# release-ops

- Prefer a scheduled release window with a queue over daytime pushes; a daytime push needs the owner's word.
- Take a lock (a lease with a time limit) before deploying; release it as soon as you are done.
- Every release has a tested rollback: save the live copies first, and put them back on any failure.
- A file that changed on live after staging holds the release: never install over someone's fix.
- After a restart, poll until the site answers before releasing the lock.
- Backups: test a restore on a copy, on a schedule. A backup never tested is not a backup.
- Compare deployed files with their source by hash, not by size.

Shipped with Recruits v1.0.6 (2026-11-22).
