# Notes: Python (seed v1.0.0)

Docs read on 2026-12-02 document Python 3.15.2. State the Python version the user runs before using a newer feature.

## Which versions are supported?
- Source: Status of Python versions - https://devguide.python.org/versions/
- Read 2026-12-02.
- FACT: Bugfix: 3.15 (released 9 Oct 2026) and 3.14. Security fixes only: 3.13 (end 2029-10), 3.12 (2028-10), 3.11 (2027-10). End of life: 3.10 (2026-10-01) and older.

## Default text encoding, and the Windows trap
- Source: PEP 686 - https://peps.python.org/pep-0686/ (Final; read twice, 2026-12-02) ; os, "Python UTF-8 Mode" - https://docs.python.org/3/library/os.html#utf8-mode ; PEP 597 - https://peps.python.org/pep-0597/
- FACT: "Python will enable UTF-8 mode by default from Python 3.15." Before 3.15, `open()` without an encoding uses the locale encoding (on many Windows machines a legacy code page).
- FACT: PEP 597 adds EncodingWarning for `open()` with no encoding; switch it on with `-X warn_default_encoding`.
- LESSON: always pass `encoding="utf-8"` to open(), read_text() and write_text(): the code then behaves the same on every version and machine.

## Newlines
- Source: Built-in functions, open() - https://docs.python.org/3/library/functions.html#open
- FACT: Reading with the default `newline=None` turns `\r\n` and `\r` into `\n`. With `newline=''` line endings come back untranslated. Writing in text mode turns `\n` into the system's line ending unless `newline=''` or `'\n'`.
- LESSON: to keep a file's own line endings, read and write bytes, or use `newline=''` both ways; detect the endings from the bytes.

## sqlite3 safely
- Source: sqlite3 - https://docs.python.org/3/library/sqlite3.html ; SQLite "Write-Ahead Logging" - https://sqlite.org/wal.html
- Read 2026-12-02.
- FACT: Pass values as parameters with `?` placeholders, never by string formatting (SQL injection).
- FACT: "The context manager neither implicitly opens a new transaction on entry nor closes the connection": `with conn:` commits or rolls back; close with `contextlib.closing()`.
- FACT: `PRAGMA journal_mode=WAL` persists; it adds -wal and -shm files; it does not work over a network file system.

## Command-line scripts and tests
- Source: argparse - https://docs.python.org/3/library/argparse.html ; unittest - https://docs.python.org/3/library/unittest.html ; assert statement - https://docs.python.org/3/reference/simple_stmts.html#the-assert-statement ; subprocess - https://docs.python.org/3/library/subprocess.html ; py_compile - https://docs.python.org/3/library/py_compile.html
- Read 2026-12-02.
- FACT: `add_mutually_exclusive_group()` allows only one of a set of flags. `python -m unittest` runs discovery of `test*.py`.
- FACT: Python "emits no code for an assert statement when optimization is requested": never use assert for a check that must always run.
- FACT: `subprocess.run([...], check=True)` raises on a non-zero exit; `shell=True` leaves quoting to you and opens shell injection.
- FACT: `py_compile.compile(file, doraise=True)` raises on a syntax error; with the default it only prints.

## Typing and logging
- Source: typing - https://docs.python.org/3/library/typing.html ; PEP 695 (3.12) ; PEP 604 (3.10) ; Logging HOWTO - https://docs.python.org/3/howto/logging.html
- FACT: "The Python runtime does not enforce function and variable type annotations." 3.12 adds `def f[T](x: T) -> T` and `type Alias = ...`; `X | None` replaces Optional[X].
- FACT: Use `logging.getLogger(__name__)` in modules and `basicConfig()` once; the default level is WARNING. print() stays for a script's normal output.

## venv
- Source: venv - https://docs.python.org/3/library/venv.html ; pip user guide - https://pip.pypa.io/en/stable/user_guide/
- FACT: `python -m venv .venv`; activate with `.venv/bin/activate` (POSIX) or `.venv\Scripts\Activate.ps1` (PowerShell); `python -m pip install -r requirements.txt`.
