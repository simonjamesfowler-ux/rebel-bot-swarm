---
name: how-ai-works
description: Plain-words knowledge of how AI models and agents work, for choosing how to run a job.
---

# how-ai-works

- A model reads text as tokens. Each turn it re-reads the whole conversation so far, so a long run costs more on every turn.
- The context window is the most a run can hold. Big tool outputs fill it fast: send them to a file and search the file.
- Prompt caching makes re-reading the same opening text much cheaper; changing the opening text breaks the cache.
- Effort sets how much the model thinks before it answers. Higher effort helps hard problems and costs more tokens.
- Bigger models cost more per token but often finish in fewer turns. Judge cost per finished job, not per token.
- A subagent is a fresh run with its own context. It returns only its answer, so it keeps big reading out of yours. It knows only what its brief says.
- A tool loop: the model asks for a tool, the tool runs, the result comes back, and the model continues until done.
- An agent loop or monitor repeats a check on a schedule or until a condition holds. Prefer a condition over a timer, so it stops when it should.
- A network graph of members shows who hands work to whom; a member with many links is a bottleneck to watch.
- Delegate side work that would flood your context, or independent work that can run in parallel. Do a short lookup yourself.

Shipped with Recruits v1.0.1 (2026-11-22).
