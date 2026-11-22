---
name: database-care
description: "Use for schema changes, migrations, queries, backups and privacy of stored data."
---

# database-care

- A migration only adds (tables, columns) unless the owner says yes to a change or removal of data.
- Match rows on a natural key, never on row id: ids differ between copies.
- Run a data fix twice on a copy: the second run must change nothing.
- Queries take parameters; never build SQL from strings.
- A copy of personal data never goes into a cloud-synced folder; snapshots are kept only until the change has settled.
- A record a seed list creates comes back at the next restart unless the seed is removed too.

Shipped with Recruits v1.0.3 (2026-11-22).
