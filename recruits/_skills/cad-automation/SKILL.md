---
name: cad-automation
description: "Use when building or changing parametric CAD models and configurators through the CAD program's API."
---

# cad-automation

- Reuse the team's helper library for API calls; do not write new low-level helpers.
- Check the active document by path before each change. Activate it before exporting an image.
- Test each change on a copy first, never on the user's open documents.
- Read back each change two ways, the numbers and a screenshot you look at, before any save. Check what a call returns on success (True, None or 0) before you call it a failure.
- After a sketch is closed, select it by name before a feature call.
- Fetch components and dimension objects again after a configuration or suppression change: the old objects go stale.
- A bounding box is in document units and loose on curved faces. Measure faces for exact sizes.
- List every change first, then save once. Save an assembly so that rebuilt parts are saved too, and list anything still unsaved.
- Never move feature-tree folders by API: move components, or ask the user to drag.
- Move or rename CAD files only with the CAD program's own tools; a file-manager move breaks references.

Shipped with Recruits v1.0.8 (2026-11-30).
