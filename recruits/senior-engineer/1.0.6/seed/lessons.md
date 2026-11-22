# Lessons

- LESSON: A guard that cannot look must print FAIL or SKIP, never pass. (seed v1.0.6)
- LESSON: A rule about who may see something needs a test as the person refused, with a control who is let in. (seed v1.0.6)
- LESSON: A deleted record that a seed list creates comes back at the next restart; remove both. (seed v1.0.6)
- LESSON: Check line endings by counting bytes, not with a search count. (seed v1.0.6)

## Learned by the master (promoted, proven)
- LESSON: In a working tree that other agents share, never leave a change staged: commit a deletion at once through a temporary index (read the tree, remove, write the tree, commit), or the next agent's commit carries it. (seed v1.0.6, learned 2026-11-22, proof: seen twice: in tonight's work and in an earlier recorded incident)
- LESSON: A test's first red proves nothing if the test had already replaced the real code with a stand-in: keep the real function, and go red by breaking the real code. (seed v1.0.6, learned 2026-11-22, proof: seen twice: two members' checks passed or went red without measuring the real thing)
- LESSON: When two release batches touch the same file, stage the earlier batch before the next one commits to it, or put both in one batch: staging from the latest commit carries the later batch's work. (seed v1.0.6, learned 2026-11-22, proof: seen twice: tonight's split batches and an earlier recorded incident)

## Own lessons (newest at the end)
