# Traps (max 15 lines)

Move a MISTAKE here when it happens 2 times. Shape: `MISTAKE: <what is wrong>: <what to do>. (<date>, <job>)`

- MISTAKE: saved before the full change list was known, so the save was repeated (seen twice): list every row and property change, then save once. (seed v1.0.0)
- MISTAKE: moving a feature-tree folder through the API moved only its start marker, and undo did not put it back (seen twice): never move folders by API; move components, or let the user drag. (seed v1.0.0)
- MISTAKE: code written through a shell heredoc or a one-line interpreter call lost its backslashes (seen four times): write scripts with a file-writing tool. (seed v1.0.0)
