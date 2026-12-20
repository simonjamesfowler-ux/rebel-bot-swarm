# DevOps and Release Engineer changelog (4 checks, 5 starter lessons, skills plain-writing, release-ops, guard-discipline)

## 1.0.3
- Learning loop: self-check with a cap of 2 fix rounds, a second reader before the user, and the CHECKS, MISTAKE and LESSON lines saved to the brain.

## 1.0.2
- Lessons promoted from the team's proven work (see the Learned lines).
- Learned: When two release batches touch the same file, stage the earlier batch before the next one commits to it, or put both in one batch: staging from the latest commit carries the later batch's work. (learned 2026-11-22, proof: seen twice: tonight's split batches and an earlier recorded incident)
- Learned: In a package other people will install, give a field a generic name (for example for_owner), not the owner's own name. (learned 2026-11-22, proof: verdict good: the release built with it was judged good by the user)
- Learned: Every release: refresh the screenshots and run the docs check, so the page and the guide match the version. (learned 2026-11-22, proof: verdict good: the release was judged good, and the owner made it a standing rule)
- Learned: A temporary folder shared by several agents can hold another agent's script: a stray file there shadowed a standard module and ran another tool's code. Keep your files in your own subfolder and run Python isolated (python -I). (learned 2026-11-22, proof: seen twice: two members on 22 Nov)

## 1.0.1
- maxTurns and preloaded skills in the agent file; MEMORY.md is a short index with the top traps inside it.

## 1.0.0
- First release.
