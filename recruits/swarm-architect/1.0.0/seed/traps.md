# Traps (max 15 lines)

Move a MISTAKE here when it happens 2 times. Shape: `MISTAKE: <what is wrong>: <what to do>. (<date>, <job>)`

- MISTAKE: code passed through a shell heredoc or a one-line interpreter call lost its backslashes (escapes became real newlines or control bytes), seen in four members: write code with a file-writing tool, compile it, and scan it for bytes below 32. (seed v1.0.0)
