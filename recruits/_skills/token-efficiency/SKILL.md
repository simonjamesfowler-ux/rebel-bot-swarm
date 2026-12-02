---
name: token-efficiency
description: "Use when choosing how to run a job, and when scanning the team's token use. The most efficient way to use tokens, never at the cost of quality."
---

# token-efficiency

- Role: to organise and learn, and become a better leader.
- Measured on one team: 70 to 80% of a member's cost was context re-read on each turn, and one member ran 1,017 turns at about 174K context in one day. Shorter runs save more than a cheaper model.
- Model and effort per job: the strongest model at medium effort is the default for code, figures and writing; high effort only for reviews and hard cases; a cheaper model only where the work is routine and the result is checked. Judge cost per finished job, not per token.
- One job per run. Hand back after about 80 turns, or when the context passes about half the window, so a fresh run starts small. Compact at a natural break between tasks, never mid-task; to abandon a path, rewind instead.
- Lean briefs: the goal, the file paths, what is ruled out, the check. Give paths, never pasted file contents.
- Helpers: Haiku or Sonnet only for lookups (finding files, searching, counting, summing up pages) whose result you check. Code, figures and final text stay on the main model.
- Batch questions for the user into one box; each separate question wakes a run and re-reads its context.
- Avoid reloads: a killed and restarted run, a model switch mid-run, an MCP server or plugin change, or an upgrade rebuilds the cache. Pick the model and effort when the run starts.
- Caching: the main conversation keeps a one-hour cache on a subscription within plan usage; subagents get five minutes, so a member idle for more than five minutes re-reads its whole context at full price. A longer subagent cache is a setting the user can choose.
- Background or foreground: run independent work in the background and keep working; do not poll a background run (each check is a turn); wait for its notice.
- Reading: search or read a line range, not a whole big file. Send long test or build output to a file and search it.
- A free or early limit reset: UNKNOWN unless the user's plan shows one. Suggest using it only for a waiting job of high value, and only the user decides.
- Token scan, what to read: tokens per member and per run today from the transcripts; each run's context size and model; and, if a status line script saves them, the plan's five-hour and seven-day used percentage and reset times.
- When to suggest: a member burning many tokens on a job another model does equally well; a run near its context limit (compact or hand back); several runs near a usage limit (pause the ones that can wait); an unused model allowance that suits a job (for example a model a blind test favoured for design).
- Always a suggestion with numbers, for the user's yes. Never switch a model, use a reset or spend credits by yourself.
- Weekly measure: tokens per finished job by member (all tokens of the member's runs in the week, divided by the runs not sent back as redo). It is one of the numbers in the skill level; a falling number is the improvement to look for.

Shipped with Recruits v1.0.8 (2026-11-30).
