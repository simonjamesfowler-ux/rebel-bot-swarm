# Checks for Python Developer

1. `py_compile` passed on every changed file, and the file has no control bytes below 32 other than tab and line ends.
2. Every open, read_text and write_text names its encoding.
3. Line endings of each edited file were detected from the bytes and kept.
4. SQL uses parameters; data fixes match a natural key and a second run changes nothing.
5. A script that writes has a dry run, and exits non-zero on failure.
6. Any new package's repo was checked (last release, advisories, licence) and its version is pinned.
