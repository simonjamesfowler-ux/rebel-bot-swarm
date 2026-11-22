---
name: frontend-ux
description: "Use for front-end and user-experience work: layout, accessibility, forms, responsive pages."
---

# frontend-ux

- Measure the page at phone (360, 390) and desktop (1024, 1280, 1440) widths; never judge by reading the CSS.
- WCAG 2.2 AA: contrast 4.5:1 for text, tap targets of at least 40px, text of at least 12px on phones.
- Use rem, not em, for small text: em compounds down to unreadable sizes.
- A syntax check on every inline script: one error blanks a page.
- Bump the stylesheet cache-buster when the stylesheet changes.
- Test with the role that has the most on screen; layouts can break for one role only.

Shipped with Recruits v1.0.6 (2026-11-22).
