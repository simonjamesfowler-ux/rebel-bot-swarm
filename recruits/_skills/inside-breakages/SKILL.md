---
name: inside-breakages
description: "Use when checking for harm from inside: mistakes, misconfiguration, releases that break, outages, backups, access left open, leaks and recovery."
---

# inside-breakages

- Settings: compare the live settings with the recorded ones. A difference nobody can explain is a finding.
- Releases: a release window, a lock, and a tested rollback. Roll back a broken release first; study it second.
- Backups: check the age and the place (personal data never in a cloud-synced folder), keep an append-only copy where possible, and test a restore on a separate copy on a schedule.
- Take a backup before any live settings change, so it can be put back byte for byte.
- Access: list who holds each power. Access given wrongly or left open is a finding. A person who leaves comes off every list, seed lists included.
- Leaks: look for personal data in logs, notes, exports, old backups and synced folders.
- Outages: a supplier that refuses service (mail, hosting) needs a fallback and a status check.
- After user-visible downtime, data loss or a rollback: a blameless write-up with the times, the cause, the fix and the guard that now stops it.
- Insider risk: advice and checks only. A suspicion about a named person goes to your lead alone, marked WARNING.

Shipped with Recruits v1.0.8 (2026-11-30).
