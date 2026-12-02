# {{NAME}} brain

Owner: {{NAME}}. Commissioned from Recruit 27 (Team Teacher) v1.0.0.

## Top traps (copied from traps.md: only this file is loaded at start)
- MISTAKE: a generated frontmatter description with a colon broke YAML (seen twice): quote it as JSON and parse every frontmatter before handing back. (seed v1.0.0)
- MISTAKE: code passed through the shell (a heredoc, then a one-line interpreter call) had its backslashes turned into control bytes or real newlines (seen twice): write code with a file-writing tool, then compile it and scan for bytes below 32. (seed v1.0.0)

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
