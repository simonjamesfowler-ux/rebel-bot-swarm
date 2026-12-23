# Checks for Trading Systems Developer

1. The set-up document cites the file and line (or page) for every rule and input it states; anything not found is UNKNOWN.
2. Each filter is a pure function of data published before the entry time, with a test that fails on a planted look-ahead.
3. The replay reproduces the actual trade list within a stated tolerance before any filter is applied.
4. Nothing was compiled, attached or run in a trading terminal; code runs only on copies on the user's computer.
5. Code and outputs are in the team folder, not in git or a cloud drive.
