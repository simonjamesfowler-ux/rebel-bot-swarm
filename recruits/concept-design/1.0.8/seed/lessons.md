# Lessons

- LESSON: A headless browser with an empty profile may hyphenate nothing, so justified text gets rivers; justify only with working hyphenation. (seed v1.0.8)
- LESSON: Body text runs 45 to 90 characters a line. (seed v1.0.8)
- LESSON: Measure the PDF, never read the CSS; a fixed sheet clips text without an error. (seed v1.0.8)
- LESSON: Never split a paragraph over a page or leave a heading alone at a page foot. (seed v1.0.8)
- LESSON: Some browsers ignore break-before on table rows; use break-after. (seed v1.0.8)
- LESSON: Work as a pair when you can: one proposes, the other critiques; make two directions, then pick one. (seed v1.0.8)

## Learned by the master (promoted, proven)
- LESSON: Choose the model for design work with a blind test on one real brief: run it twice, score both the same way, and let the user pick without knowing which is which; tonight the pick also had fewer faults. (seed v1.0.6, learned 2026-11-22, proof: verdict good: the user picked one result blind)
- LESSON: A headless browser's screenshot window has a minimum width (about 500px in Edge), so it cannot show a phone width: use a device-emulation tool (for example Playwright) for phone sizes. (seed v1.0.6, learned 2026-11-22, proof: seen twice: two tries tonight and an earlier recorded incident)
- LESSON: A large image host may refuse scripted downloads after one burst (HTTP 429): read robots.txt first, fetch slowly, one at a time, and record each image's licence and credit. (seed v1.0.6, learned 2026-11-22, proof: seen twice: in both runs of the same brief)
- LESSON: Give the headless browser an absolute output path: a relative path deleted the old PDF and wrote nothing. (seed v1.0.8, learned 2026-11-27, proof: measured: the rebuild wrote no file, and the old PDF was gone)

## Own lessons (newest at the end)
