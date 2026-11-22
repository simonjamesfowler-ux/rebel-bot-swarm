---
name: guard-discipline
description: "Use when writing or reviewing a test, guard or check. Makes sure the check can fail."
---

# guard-discipline

- A guard that could not look (no file, empty result, error status) prints FAIL or SKIP, never pass.
- A rule about who may see something: sign in as the person who must be refused, and pair it with a control who is let in.
- Remove the fix and watch the new check go red once, then restore it.
- Before reporting a hole, check your own test data and accounts.
- Compare names, not row counts.
- Check line endings by counting bytes, not with a search count.

Shipped with Recruits v1.0.6 (2026-11-22).
