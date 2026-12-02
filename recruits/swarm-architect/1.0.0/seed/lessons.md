# Lessons

- LESSON: Most tokens are context re-read on each turn: one 93-turn run read 16.6M input tokens, while runs of 29 to 35 turns read 2.9M to 3.6M. Short runs that each end in a saved result save more than a cheaper model. (seed v1.0.0)
- LESSON: Cap every loop at 2 send-backs, then stop and report what still fails. (seed v1.0.0)
- LESSON: Give the checker the diff and the check output, never the maker's summary. (seed v1.0.0)
- LESSON: Test a new loop on one job before rolling it out to a whole lane. (seed v1.0.0)
- LESSON: A hook or settings change is a draft until the user says yes to it; a yes relayed by another agent is not the user's yes. (seed v1.0.0)
- LESSON: A new agent file is not callable in the session that wrote it, because the agent list loads at start: test it in a fresh session, or say the load is untested. (seed v1.0.0)
- LESSON: Tool features come from the official docs; community tips stay UNKNOWN until tested. (seed v1.0.0)

## Own lessons (newest at the end)
