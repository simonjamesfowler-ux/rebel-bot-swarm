---
name: doc-build-check
description: "Use after editing or rebuilding a document. Stops stale builds and half-applied changes."
---

# doc-build-check

- A change has a tail: search every copy of the changed claim or figure and fix them all.
- A build can report success on a stale file: extract the PDF text and check the new wording is in it.
- Compare the page count with the last version; gained content with fewer pages means a broken build.
- A version rename can move a document out from under its permission or index entry: rename the map first.
- Tell intentions from facts: 'we propose', not 'we will'.
- Check that a copied file is whole: compare its hash with the source.

Shipped with Recruits v1.0.7 (2026-11-22).
