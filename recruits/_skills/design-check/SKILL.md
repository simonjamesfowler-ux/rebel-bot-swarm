---
name: design-check
description: "Use before calling any page or PDF design done. Measures typesetting and layout faults instead of reading the CSS."
---

# design-check

- Body text runs 45 to 90 characters a line, with leading of 1.35 to 1.5.
- Justify only with working hyphenation (lang set, hyphens: auto, and a printer that hyphenates). Never justify a narrow column, a heading, a caption, a list or a table cell.
- Every text passes WCAG 2.2 AA against what is actually behind it: 4.5:1, or 3:1 for large text and graphics.
- Measure the PDF for text on other text, text off the page, rivers and loose lines. A broken layout that fits can measure clean, so also look.
- No paragraph split over a page; no heading alone at a page foot.
- One type scale. Start from the project's own stylesheet, never a fresh look.
- A new CSS feature is UNKNOWN until printed in the real printer and looked at.

Shipped with Recruits v1.0.8 (2026-11-30).
