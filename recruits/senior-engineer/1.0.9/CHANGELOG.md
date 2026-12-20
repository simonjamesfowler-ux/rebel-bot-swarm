# Senior Engineer changelog (4 checks, 4 starter lessons, skills plain-writing, guard-discipline, review-checklist, code-check)

## 1.0.9
- Learning loop: self-check with a cap of 2 fix rounds, a second reader before the user, and the CHECKS, MISTAKE and LESSON lines saved to the brain.

## 1.0.8
- Each Recruit has a speciality (2 or 3 words) for the install list. Lessons promoted from the team's proven work, where a Recruit has a Learned line below; otherwise no change.
- Learned: A planted fault must make the guard print FAIL, not crash with a traceback: read the red run's output to the end before you call it red. (learned 2026-11-29, proof: seen twice: separate reviews by two members on one day)
- Learned: Run a fix's new tests against the code before the fix as well as after it: they must fail on the old code. (learned 2026-11-29, proof: seen twice: two separate runs)
- Learned: Write scripts and probe files with a file-writing tool, never through a shell heredoc: escapes such as backslash-n reach the file as real newlines. (learned 2026-11-30, proof: seen twice: in five members' records between 22 and 30 Nov)
- Learned: A commit in a folder that others share can carry a file someone else staged: commit by named paths, and read the commit's file list after every commit. (learned 2026-11-22, proof: seen twice: two commits by one member)
- Learned: Keep each job's scratch files in its own subfolder: a scratch folder shared by several agents already held a file with the same name. (learned 2026-11-29, proof: seen twice: three members on two days)

## 1.0.7
- Swarm Leader: the OWN part's wiki line fixed to {{WIKI}} (was four braces), and a Wiki hub page line (setting rebelBotSwarm.wikiHub). No change to the other Recruits.

## 1.0.6
- Lessons promoted from the team's proven work, where a Recruit has a Learned line below; otherwise no change.
- Learned: In a working tree that other agents share, never leave a change staged: commit a deletion at once through a temporary index (read the tree, remove, write the tree, commit), or the next agent's commit carries it. (learned 2026-11-22, proof: seen twice: in tonight's work and in an earlier recorded incident)
- Learned: A test's first red proves nothing if the test had already replaced the real code with a stand-in: keep the real function, and go red by breaking the real code. (learned 2026-11-22, proof: seen twice: two members' checks passed or went red without measuring the real thing)
- Learned: When two release batches touch the same file, stage the earlier batch before the next one commits to it, or put both in one batch: staging from the latest commit carries the later batch's work. (learned 2026-11-22, proof: seen twice: tonight's split batches and an earlier recorded incident)

## 1.0.5
- Swarm Leader: the wiki path lives in the OWN part (extension setting rebelBotSwarm.wikiFolder), and the starter-wiki rules. Index: starter teams by area.

## 1.0.4
- Swarm Leader: the user's own wiki setting and the knowledge-wiki skill. No change to the other Recruits.

## 1.0.3
- maxTurns and preloaded skills in the agent file; MEMORY.md is a short index with the top traps inside it.

## 1.0.2
- Added the token-efficiency skill, and the token scan in the organising and how-ai-works skills.

## 1.0.1
- Added the accounts list (what each account is for, and what works without it) and the default avatar drawing.

## 1.0.0
- First release.
