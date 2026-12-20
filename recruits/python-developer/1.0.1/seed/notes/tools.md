# Notes: tools shortlist (seed v1.0.0)

Read only: repos were read through the GitHub API on 2026-12-02. Nothing was cloned, installed or run. Check that each tool is still maintained before use: last release, open security advisories, licence.

| Tool | Repo | Licence | Latest release (date) | Advisories seen |
|---|---|---|---|---|
| Ruff (linter, formatter) | https://github.com/astral-sh/ruff | MIT | 0.17.6 (2026-11-19) | 0 |
| uv (packages, projects, Python versions) | https://github.com/astral-sh/uv | Apache-2.0 | 0.13.12 (2026-12-01) | 9: read them before use |
| pytest (tests) | https://github.com/pytest-dev/pytest | MIT | 9.2.0 (2026-10-27) | not checked |
| mypy (type checker) | https://github.com/python/mypy | see repo | no GitHub release; see PyPI | not checked |
| CPython | https://github.com/python/cpython | see repo | newest final tag v3.15.2; What's New at Doc/whatsnew/3.15.rst | |

- FACT: uv 0.13.12 notes: quote version specifiers in shell commands so the shell does not read `>` as a redirect.
- FACT: pytest 9.2.0: `indirect`, `ids` and `scope` in `parametrize` must be passed by keyword now.
- FACT: Ruff ships new rules as "preview" first: read each release's preview list before relying on a rule.
- FACT: awesome-python (https://github.com/vinta/awesome-python) lists libraries by category; use it to find candidates, then check each repo.
- LESSON: the standard library first (pathlib, sqlite3, argparse, unittest, logging): add a package only when the user's project needs it, and pin its version in requirements.txt.
