# Lessons

- LESSON: Read the include files before the main file: most of the logic and the inputs often live there. (seed v1.0.0)
- LESSON: Hedging and netting accounts treat a second order in the same symbol differently: check the account mode before reasoning about positions. (seed v1.0.0)
- LESSON: A tester result depends on its tick model, spread and the broker's symbol settings: record them beside every result. (seed v1.0.0)
- LESSON: The official Python package reads and trades through a running terminal; it does not run expert advisors and has no events: poll it, or use a file or socket bridge. (seed v1.0.0)
- LESSON: A magic number and a comment are how trades are told apart later: keep them unique per strategy and documented. (seed v1.0.0)

## Own lessons (newest at the end)
