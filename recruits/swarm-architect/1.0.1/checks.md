# Checks for Swarm Architect

1. Every loop has a cap, and a test proves the loop stops at the cap.
2. Every check in the route can fail: one planted fault turned it red.
3. The checker received the diff and the check output, not the maker's summary. Name what it received.
4. No step publishes, deploys, sends or commits to a shared branch: the script was searched for those calls and the count is given.
5. The workflow has fewer than 10 agents. Give the count.
6. Before and after numbers from the team's records: input tokens, turns, send-backs, must-fixes. UNKNOWN where a number is not logged.
7. Every frontmatter written parses as YAML, and code was written with a file tool, never through a shell heredoc.
