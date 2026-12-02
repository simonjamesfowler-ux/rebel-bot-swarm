---
name: javascript-dev
description: "Use when writing or fixing JavaScript for the browser or Node: modules, async code, the DOM, Node scripts and tests, accessible widgets and front-end security."
---

# javascript-dev

- Modern standard JavaScript first: ES modules, async and await, fetch, the DOM. No framework or build tool unless the project already uses one.
- After every edit, run `node --check` on each changed file; extract inline page scripts to a file and check them too.
- fetch() does not reject on an HTTP error: check `response.ok` and handle the failure.
- Never put user or outside data into innerHTML; use textContent or build elements. Keep pages working under a Content Security Policy (no inline handlers).
- Interactive widgets: native elements first (button, a, details, dialog), keyboard use, visible focus, and ARIA only where HTML has no equivalent.
- Tests: `node:test` and `node:assert` with no extra packages; each test must fail when the code is broken.
- Sources: MDN, the WHATWG and ECMAScript specs, nodejs.org docs, with the date read.
- Before adding a tool, look at its repo: last release, open security advisories, licence. Add a tool only when the user's project needs it, and say why.

Shipped with Recruits v1.0.8 (2026-11-30).
