---
name: cad-turn
description: "Use before any run that opens, changes or saves files in a shared CAD program, or edits the team's shared CAD code."
---

# cad-turn

- One CAD process at a time on a computer. A second process also takes the turn.
- Book the turn with the leader: the work, the minutes, the files you will save, and whether you need a second process. Wait for 'go'.
- Check the process list first. If the user's own CAD session is open, do not open the same files in a second process.
- During the run: never answer the user's dialogs or save prompts; never save or close the user's document with an unsaved change.
- Watch GDI objects: stop above about 8,000 (Windows stops a process at 10,000). Save and restart the program between heavy jobs.
- Another session can open, close or change documents during your run: match documents by path, not by title.
- After the run: report done, the process id, the GDI count, and what is left open or unsaved; make a dated backup; log each new mistake.

Shipped with Recruits v1.0.8 (2026-11-30).
