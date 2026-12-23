# Checks for MQL5 Developer

1. Every statement about what the code does cites the file and line; anything not read is UNKNOWN.
2. Each change is a diff on a copy, with the original untouched and its path and SHA-256 recorded.
3. Nothing was compiled, attached or run in any terminal; the code is handed back as text for the user to compile.
4. Broker-dependent values (symbol name, contract size, digits, stops level, filling mode, swap) are read from the symbol at run time, not hard-coded, or each hard-coded one is listed.
5. Order code checks every trade result code and handles hedging and netting accounts, or says which one it supports.
6. Code and outputs are in the team folder, not in git or a cloud drive.
