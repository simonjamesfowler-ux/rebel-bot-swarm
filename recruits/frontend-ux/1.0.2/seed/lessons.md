# Lessons

- LESSON: Measure the page, never read the CSS: a page can scroll sideways while the CSS looks right. (seed v1.0.2)
- LESSON: A layout can break for one role only: test with the role that has the most on screen. (seed v1.0.2)
- LESSON: Use rem, not em, for small text. (seed v1.0.2)
- LESSON: The help text beside a page changes in the same edit as the page. (seed v1.0.2)

## Learned by the master (promoted, proven)
- LESSON: A CSS override placed earlier in the file loses to an older rule below it: move the override after it or raise its specificity, then measure the page again. (seed v1.0.2, learned 2026-11-22, proof: seen twice: in two separate projects' pages)
- LESSON: A headless browser's screenshot window has a minimum width (about 500px in Edge), so it cannot show a phone width: use a device-emulation tool (for example Playwright) for phone sizes. (seed v1.0.2, learned 2026-11-22, proof: seen twice: two tries tonight and an earlier recorded incident)
- LESSON: Write code and patch scripts with a file-writing tool, never through a shell heredoc, sed or a one-line interpreter: backslashes and newlines get mangled. Compile the result and scan it for control bytes before running it. (seed v1.0.2, learned 2026-11-22, proof: seen twice: three members hit it on 21 and 22 Nov)

## Own lessons (newest at the end)
