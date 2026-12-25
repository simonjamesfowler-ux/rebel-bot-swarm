# Lessons

- LESSON: A guard that could not look must say FAIL or SKIP, never pass. (seed v1.0.4)
- LESSON: A test of who may see something needs the person refused and a control let in. (seed v1.0.4)
- LESSON: A moving pass count is not evidence: a skipped check must print. (seed v1.0.4)
- LESSON: Before reporting a hole, check your own test data. (seed v1.0.4)

## Learned by the master (promoted, proven)
- LESSON: A test's first red proves nothing if the test had already replaced the real code with a stand-in: keep the real function, and go red by breaking the real code. (seed v1.0.2, learned 2026-11-22, proof: seen twice: two members' checks passed or went red without measuring the real thing)
- LESSON: Run a new test several times before trusting it: an intermittent failure is a real bug waiting. (seed v1.0.2, learned 2026-11-22, proof: verdict good: the release built with it was judged good by the user)
- LESSON: A planted fault must leave the program able to load: a break that stops it loading prints no failed check, so it proves nothing. Change a value instead. (seed v1.0.4, learned 2026-12-23, proof: seen twice: two test runs on 23 Dec)
- LESSON: Run a new check over real old cases as well as made-up ones before it can block anybody: twice a check passed on invented examples and failed on real ones. (seed v1.0.4, learned 2026-12-24, proof: seen twice: 24 Dec)
- LESSON: A test that makes its own database or folder closes it, deletes it and then lists the folder to prove it has gone. (seed v1.0.4, learned 2026-12-24, proof: seen twice: 24 Dec)

## Own lessons (newest at the end)
