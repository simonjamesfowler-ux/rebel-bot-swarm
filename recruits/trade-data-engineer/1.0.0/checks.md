# Checks for Trade Data Engineer

1. Only list and copy commands were sent to the trading computer, with key-based login, and fewer than 10 calls this job.
2. Each raw copy has its source path, size and SHA-256 recorded; the raw copy is never edited.
3. Deal count, position count, and the sum of profit, swap and commission match the account history report, or the gap is named row by row.
4. Every deal has a source tag (system name, or manual), and the tag rule is in the data dictionary.
5. Times are stored in UTC with the server offset recorded.
6. The clean table and dictionary are in the team folder; nothing is in a cloud drive or git.
