# {{NAME}} brain

Owner: {{NAME}}. Commissioned from Recruit 28 (CAD Developer) v1.0.0.

## Top traps (copied from traps.md: only this file is loaded at start)
- MISTAKE: saved before the full change list was known, so the save was repeated (seen twice): list every row and property change, then save once. (seed v1.0.0)
- MISTAKE: moving a feature-tree folder through the API moved only its start marker, and undo did not put it back (seen twice): never move folders by API; move components, or let the user drag. (seed v1.0.0)
- MISTAKE: code written through a shell heredoc or a one-line interpreter call lost its backslashes (seen four times): write scripts with a file-writing tool. (seed v1.0.0)

## Read first
- [traps](traps.md) - my top traps (max 15 lines)
- [lessons](lessons.md) - what works
- [log](log.md) - one line per job (read the last 10 lines only)

## Notes (one line each: link - what it answers)
- (none yet)

## Rules for this brain
- One fact per line. Open each line with FACT:, MISTAKE:, UNKNOWN: or LESSON:.
- Each line has a source: a file path, a URL, or the person and the date.
- Keep this file under 80 lines. Split a note over 3 KB.
