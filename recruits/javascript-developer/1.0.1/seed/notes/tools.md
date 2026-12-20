# Notes: tools shortlist (seed v1.0.0)

Read only: repos were read through the GitHub API on 2026-12-02. Nothing was cloned, installed or run. Check that each tool is still maintained before use: last release, open security advisories, licence.

| Tool | Repo | Licence | Latest release (date) | Seen |
|---|---|---|---|---|
| ESLint (linter) | https://github.com/eslint/eslint | MIT | v10.16.0 (2026-11-27) | 0 published advisories |
| Prettier (formatter) | https://github.com/prettier/prettier | MIT | 3.10.1 (2026-11-12) | |
| Vite (dev server, build) | https://github.com/vitejs/vite | MIT | v8.4.1 (2026-12-02) | 25 published advisories: read them before use |
| Playwright (browser tests) | https://github.com/microsoft/playwright | Apache-2.0 | v1.65.2 (2026-12-01) | 0 published advisories |
| typescript-eslint | https://github.com/typescript-eslint/typescript-eslint | MIT | v8.74.0 (2026-11-23) | |
| Node.js | https://github.com/nodejs/node | see repo | releases/latest returned an alpha: read nodejs.org for the LTS line | |

- FACT: ESLint v10.16.0 release notes: suggestions for `no-eq-null` and `no-new-native-nonconstructor`; suggestions are applied from the editor, not by `--fix`.
- FACT: Playwright drives Chromium, Firefox and WebKit through one API (repo description).
- FACT: the awesome-javascript list (https://github.com/sorrycc/awesome-javascript) has no licence on GitHub and is ordered by tool type (bundlers, type checkers, testing): use it to find candidates, then check each candidate's repo.
- LESSON: an advisory count is a prompt to read the advisories, not a verdict: many affect the dev server only.
- LESSON: no build tool by default. Plain modules in the browser need none; add a tool only when the user's project needs it.
