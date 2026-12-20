# Notes: tools shortlist (seed v1.0.0)

Read only: repos were read through the GitHub API on 2026-12-02. Nothing was cloned, installed or run. Check that each tool is still maintained before use: last release, open security advisories, licence.

| Tool | Repo | Licence | Latest release (date) |
|---|---|---|---|
| Nu Html Checker (validator) | https://github.com/validator/validator | MIT | "latest" (2026-11-28): the project ships only a release named latest |
| axe-core (accessibility tests) | https://github.com/dequelabs/axe-core | MPL-2.0 | v4.14.1 (2026-11-16) |
| Lighthouse (page audits) | https://github.com/GoogleChrome/lighthouse | Apache-2.0 | v13.6.0 (2026-10-27) |
| Stylelint (CSS linter) | https://github.com/stylelint/stylelint | MIT | 18.2.0 (2026-12-02) |
| Playwright (render and measure) | https://github.com/microsoft/playwright | Apache-2.0 | v1.65.2 (2026-12-01) |

- FACT: Lighthouse v13.6.0 can audit several URLs in one command (several URL arguments or `--url-file`), with `--fail-fast` to stop at the first failure (release notes).
- FACT: axe-core v4.14.1 changed how it decides which element is on top, which can move colour-contrast and target-size results either way: re-run old audits after an upgrade (release notes).
- FACT: Reference repos: mdn/content (the source of MDN), web-platform-tests/wpt (cross-browser tests; wpt.live runs them in a browser), w3c/csswg-drafts (CSS editors' drafts: drafts are not yet standards).
- FACT: awesome-css (https://github.com/awesome-css-group/awesome-css, CC-BY-SA-4.0) lists frameworks and style guides, not learning material.
- LESSON: an automatic audit finds some faults, not all: measure the rendered page as well.
