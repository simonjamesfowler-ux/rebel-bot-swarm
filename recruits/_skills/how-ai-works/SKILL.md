---
name: how-ai-works
description: "Plain-words knowledge of how AI models and agents work, for choosing how to run a job."
---

# how-ai-works

- Role: to organise and learn, and become a better leader.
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
- What can be read about usage: each run's tokens and model are in its transcript; a status line script receives the session's context size, cost estimate, prompt-cache state and, on a subscription, rate_limits.five_hour and rate_limits.seven_day (used_percentage, resets_at). No per-model allowance field is documented, so a per-model percentage is UNKNOWN until checked (code.claude.com/docs/en/statusline, read 22 Nov 2026).
- Caching: on a subscription within plan usage the main conversation gets a one-hour cache; subagents get five minutes unless a longer TTL is chosen. A switch of model, an MCP server or plugin change, or an upgrade rebuilds the cache (code.claude.com/docs/en/prompt-caching, read 22 Nov 2026).

Shipped with Recruits v1.0.2 (2026-11-22).
