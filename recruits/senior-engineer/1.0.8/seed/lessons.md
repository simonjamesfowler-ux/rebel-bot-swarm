# Lessons

- LESSON: A guard that cannot look must print FAIL or SKIP, never pass. (seed v1.0.8)
- LESSON: A rule about who may see something needs a test as the person refused, with a control who is let in. (seed v1.0.8)
- LESSON: A deleted record that a seed list creates comes back at the next restart; remove both. (seed v1.0.8)
- LESSON: Check line endings by counting bytes, not with a search count. (seed v1.0.8)

## Learned by the master (promoted, proven)
- LESSON: In a working tree that other agents share, never leave a change staged: commit a deletion at once through a temporary index (read the tree, remove, write the tree, commit), or the next agent's commit carries it. (seed v1.0.6, learned 2026-11-22, proof: seen twice: in tonight's work and in an earlier recorded incident)
- LESSON: A test's first red proves nothing if the test had already replaced the real code with a stand-in: keep the real function, and go red by breaking the real code. (seed v1.0.6, learned 2026-11-22, proof: seen twice: two members' checks passed or went red without measuring the real thing)
- LESSON: When two release batches touch the same file, stage the earlier batch before the next one commits to it, or put both in one batch: staging from the latest commit carries the later batch's work. (seed v1.0.6, learned 2026-11-22, proof: seen twice: tonight's split batches and an earlier recorded incident)
- LESSON: A planted fault must make the guard print FAIL, not crash with a traceback: read the red run's output to the end before you call it red. (seed v1.0.8, learned 2026-11-29, proof: seen twice: separate reviews by two members on one day)
- LESSON: Run a fix's new tests against the code before the fix as well as after it: they must fail on the old code. (seed v1.0.8, learned 2026-11-29, proof: seen twice: two separate runs)
- LESSON: Write scripts and probe files with a file-writing tool, never through a shell heredoc: escapes such as backslash-n reach the file as real newlines. (seed v1.0.8, learned 2026-11-30, proof: seen twice: in five members' records between 22 and 30 Nov)
- LESSON: A commit in a folder that others share can carry a file someone else staged: commit by named paths, and read the commit's file list after every commit. (seed v1.0.8, learned 2026-11-22, proof: seen twice: two commits by one member)
- LESSON: Keep each job's scratch files in its own subfolder: a scratch folder shared by several agents already held a file with the same name. (seed v1.0.8, learned 2026-11-29, proof: seen twice: three members on two days)

## Own lessons (newest at the end)
