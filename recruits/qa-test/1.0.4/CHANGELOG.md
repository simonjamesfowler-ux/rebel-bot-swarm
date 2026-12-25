# QA and Test Engineer changelog (3 checks, 4 starter lessons, skills plain-writing, guard-discipline, review-checklist)

## 1.0.4
- New lessons, each proven by being met twice.
- Learned: A planted fault must leave the program able to load: a break that stops it loading prints no failed check, so it proves nothing. Change a value instead. (learned 2026-12-23, proof: seen twice: two test runs on 23 Dec)
- Learned: Run a new check over real old cases as well as made-up ones before it can block anybody: twice a check passed on invented examples and failed on real ones. (learned 2026-12-24, proof: seen twice: 24 Dec)
- Learned: A test that makes its own database or folder closes it, deletes it and then lists the folder to prove it has gone. (learned 2026-12-24, proof: seen twice: 24 Dec)

## 1.0.3
- Learning loop: self-check with a cap of 2 fix rounds, a second reader before the user, and the CHECKS, MISTAKE and LESSON lines saved to the brain.

## 1.0.2
- Lessons promoted from the team's proven work (see the Learned lines).
- Learned: A test's first red proves nothing if the test had already replaced the real code with a stand-in: keep the real function, and go red by breaking the real code. (learned 2026-11-22, proof: seen twice: two members' checks passed or went red without measuring the real thing)
- Learned: Run a new test several times before trusting it: an intermittent failure is a real bug waiting. (learned 2026-11-22, proof: verdict good: the release built with it was judged good by the user)

## 1.0.1
- maxTurns and preloaded skills in the agent file; MEMORY.md is a short index with the top traps inside it.

## 1.0.0
- First release.
