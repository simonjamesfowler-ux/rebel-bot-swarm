# Software Developer changelog (4 checks, 4 starter lessons, skills plain-writing, code-check, guard-discipline)

## 1.0.9
- Learning loop: self-check with a cap of 2 fix rounds, a second reader before the user, and the CHECKS, MISTAKE and LESSON lines saved to the brain.

## 1.0.8
- Each Recruit has a speciality (2 or 3 words) for the install list. Lessons promoted from the team's proven work, where a Recruit has a Learned line below; otherwise no change.

## 1.0.7
- Swarm Leader: the OWN part's wiki line fixed to {{WIKI}} (was four braces), and a Wiki hub page line (setting rebelBotSwarm.wikiHub). No change to the other Recruits.

## 1.0.6
- Lessons promoted from the team's proven work, where a Recruit has a Learned line below; otherwise no change.
- Learned: Write code and patch scripts with a file-writing tool, never through a shell heredoc, sed or a one-line interpreter: backslashes and newlines get mangled. Compile the result and scan it for control bytes before running it. (learned 2026-11-22, proof: seen twice: three members hit it on 21 and 22 Nov)
- Learned: A temporary folder shared by several agents can hold another agent's script: a stray file there shadowed a standard module and ran another tool's code. Keep your files in your own subfolder and run Python isolated (python -I). (learned 2026-11-22, proof: seen twice: two members on 22 Nov)
- Learned: In a working tree that other agents share, never leave a change staged: commit a deletion at once through a temporary index (read the tree, remove, write the tree, commit), or the next agent's commit carries it. (learned 2026-11-22, proof: seen twice: in tonight's work and in an earlier recorded incident)

## 1.0.5
- Swarm Leader: the wiki path lives in the OWN part (extension setting rebelBotSwarm.wikiFolder), and the starter-wiki rules. Index: starter teams by area.

## 1.0.4
- Swarm Leader: the user's own wiki setting and the knowledge-wiki skill. No change to the other Recruits.

## 1.0.3
- maxTurns and preloaded skills in the agent file; MEMORY.md is a short index with the top traps inside it.

## 1.0.2
- Added the token-efficiency skill, and the token scan in the organising and how-ai-works skills.

## 1.0.10
- New lessons, each proven by being met twice.
- Learned: Before you insert a line by script, read the line ending from the bytes of the target file and write with the same one; chain the commit so that it runs only if the edit worked. (learned 2026-12-23, proof: seen twice: 23 Dec)

## 1.0.1
- Added the accounts list (what each account is for, and what works without it) and the default avatar drawing.

## 1.0.0
- First release.
