# Swarm Leader changelog (5 checks, 4 starter lessons, skills organising, how-ai-works, token-efficiency, self-improvement, plain-writing, review-checklist)

## 1.0.3
- maxTurns and preloaded skills in the agent file; MEMORY.md is a short index with the top traps inside it.

## 1.0.2
- Added the token-efficiency skill, and the token scan in the organising and how-ai-works skills.
- Learned: Measure a member's tokens before choosing its model: in one day's records, 70 to 80% of the cost was context re-read on each turn, not the model. (learned 2026-11-21, proof: measured: tokens per member from one day's run transcripts)
- Learned: Keep each run to one job and hand back early: one member's long runs (1,017 turns at about 174K context in one day) were the team's largest cost. (learned 2026-11-21, proof: measured: turns and context per run from the transcripts)
- Learned: Settle a model choice with a blind side-by-side test on one real job: run it twice, score both the same way, and let the user pick without knowing which model made which. (learned 2026-11-22, proof: verdict good: the user picked one result blind, and the test rule decided the model)
- Learned: Keep the board short: it is read on every wake, and moving old lines to an archive cut one board from 63 KB to 15 KB. (learned 2026-11-13, proof: measured: board size before and after)

## 1.0.1
- Added the accounts list (what each account is for, and what works without it) and the default avatar drawing.

## 1.0.0
- First release.
