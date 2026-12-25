# Front-end and UX Developer changelog (3 checks, 4 starter lessons, skills plain-writing, frontend-ux, code-check, cross-platform-layout, smooth-motion)

## 1.0.4
- Two new skills: cross-platform-layout (phones, tablets, laptops, monitors) and smooth-motion (nothing jumps while scrolling).

## 1.0.3
- Learning loop: self-check with a cap of 2 fix rounds, a second reader before the user, and the CHECKS, MISTAKE and LESSON lines saved to the brain.

## 1.0.2
- Lessons promoted from the team's proven work (see the Learned lines).
- Learned: A CSS override placed earlier in the file loses to an older rule below it: move the override after it or raise its specificity, then measure the page again. (learned 2026-11-22, proof: seen twice: in two separate projects' pages)
- Learned: A headless browser's screenshot window has a minimum width (about 500px in Edge), so it cannot show a phone width: use a device-emulation tool (for example Playwright) for phone sizes. (learned 2026-11-22, proof: seen twice: two tries tonight and an earlier recorded incident)
- Learned: Write code and patch scripts with a file-writing tool, never through a shell heredoc, sed or a one-line interpreter: backslashes and newlines get mangled. Compile the result and scan it for control bytes before running it. (learned 2026-11-22, proof: seen twice: three members hit it on 21 and 22 Nov)

## 1.0.1
- maxTurns and preloaded skills in the agent file; MEMORY.md is a short index with the top traps inside it.

## 1.0.0
- First release.
