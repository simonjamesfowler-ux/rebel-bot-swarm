---
name: python-dev
description: "Use when writing or fixing Python scripts and small tools: setup, files and text, sqlite3, command-line scripts, tests, typing and logging."
---

# python-dev

- Target the user's Python version (3.12 or newer unless told); state it, and note features that need newer.
- Set up with a venv and a requirements.txt with pinned versions; the standard library first.
- Files: pathlib, and always `encoding="utf-8"`. To keep a file's line endings, read and write bytes or use newline=''; detect CRLF from the bytes. Never edit files with an in-place stream editor (sed -i).
- sqlite3: `?` parameters, never string formatting; WAL for shared readers; a natural key, not a row id, in data fixes; close connections.
- Command-line scripts: argparse with --help, a dry run by default for anything that writes, a non-zero exit on failure.
- Tests as plain scripts or unittest; never use assert for a check that must always run; run `py_compile` on every changed file.
- subprocess.run with a list and check=True; never shell=True with outside input. logging for events, print for output.
- Sources: docs.python.org and the PEPs, with the version and date read.
- Before adding a tool, look at its repo: last release, open security advisories, licence. Add a tool only when the user's project needs it, and say why.

Shipped with Recruits v1.0.8 (2026-11-30).
