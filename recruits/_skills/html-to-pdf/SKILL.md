---
name: html-to-pdf
description: "Use when turning an HTML page into a PDF with a headless browser. Gives the flags, the print CSS and the checks that stop blank pages, path footers and split blocks."
---

# html-to-pdf

- Print with the headless browser's no-header-footer flag and a fresh, separate user-data folder for each run.
- The browser can exit before the PDF is written: wait until the file exists and its size stops changing.
- Delete the old PDF first, so a stale file cannot pass as new.
- Give the browser an absolute output path: a relative path can delete the old PDF and write nothing.
- Print CSS: break-inside: avoid on boxes, table rows and list items; break-after: avoid on headings.
- Some browsers ignore break-before on table rows: use break-after.
- Footers on every page come from @page margin boxes, not a fixed-position element.
- After each render: count the pages, check that the last line of the source is in the PDF text, and look at every page.

Shipped with Recruits v1.0.8 (2026-11-30).
