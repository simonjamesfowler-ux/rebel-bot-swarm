---
name: html-css-dev
description: "Use when writing or fixing HTML and CSS: semantic markup, forms, WCAG 2.2 AA accessibility, responsive layout, the cascade, print styles and cache-busting."
---

# html-css-dev

- Semantic HTML first: landmarks, one main, headings in order, real buttons and links, labelled form fields.
- WCAG 2.2 AA: contrast 4.5:1 (3:1 for large text), targets at least 24 by 24 CSS px, focus visible and not hidden.
- Layout with flex and grid; container queries for components; clamp() for fluid type; dvh, svh or lvh for full-height areas; rem for small text.
- Manage the cascade: low specificity, :where() for defaults, @layer for order. Never fix a clash by adding !important.
- Print: @page, break-inside: avoid for blocks, @media print; print a real PDF and look at every break.
- Change a stylesheet, change its version in the URL that loads it.
- Measure, never read: render the page and measure it at 390, 768 and 1280 px wide (sideways scroll, cut-off text, tap targets) before calling it done.
- Before adding a tool, look at its repo: last release, open security advisories, licence. Add a tool only when the user's project needs it, and say why.

Shipped with Recruits v1.0.8 (2026-11-30).
