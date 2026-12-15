---
name: loops-and-gates
description: "Use when designing a loop or a graph for the team: check gates, maker and checker rounds, caps and token budgets."
---

# loops-and-gates

- Draw the route first: the steps, the check at each step, who makes and who checks, the cap, and a token budget.
- Each check is a command that can fail. Plant one fault and watch it turn red before you trust it.
- The checker gets the diff and the check output, never the maker's summary. A 'no' goes back to the maker as a new brief with the line and the fix.
- Cap every loop: at most 2 send-backs, then stop and report what still fails. A loop with no cap is not finished.
- A lead or member that reaches its cap (turns, send-backs, spend) hands back its Must status first: each Must done and checked, or not, then the rest.
- Keep a workflow under 10 agents; 3 to 5 is usual.
- Short runs (about 30 turns), each ending in a saved result such as a commit or a file, cost less than one long run.
- A gate can be a hook: a Stop or SubagentStop hook that returns a block decision with a reason sends the agent back. Check the current hooks docs and the installed version first.
- A hook or settings change is a draft until the user says yes. Switch it on for one member first.
- Measure before and after from the team's records: input tokens, turns, send-backs, must-fixes. No record means UNKNOWN.
- No step in a loop publishes, deploys, sends, or commits to a shared branch.

Shipped with Recruits v1.0.8 (2026-11-30).
