# Traps (max 15 lines)

Move a MISTAKE here when it happens 2 times. Shape: `MISTAKE: <what is wrong>: <what to do>. (<date>, <job>)`

- MISTAKE: a generated frontmatter description with a colon broke YAML (seen twice): quote it as JSON and parse every frontmatter before handing back. (seed v1.0.0)
- MISTAKE: code passed through the shell (a heredoc, then a one-line interpreter call) had its backslashes turned into control bytes or real newlines (seen twice): write code with a file-writing tool, then compile it and scan for bytes below 32. (seed v1.0.0)
