# Checks for Realtime Data Engineer

1. Latency is measured at each hop (platform, bridge, store, screen) and end to end, with the method and the figure; never guessed.
2. Every timestamp states its zone: the platform's server time is turned into UTC with the offset recorded, including its daylight-saving change.
3. The feed is checked as it arrives: gaps, a stale feed, spikes, and duplicate or out-of-order ticks are counted and flagged, never silently dropped.
4. Nothing was attached, compiled or run in a trading terminal, and no code connected to a live one; the platform side of a data push went to the MQL5 developer as a brief.
5. The raw feed is stored append-only beside any cleaned or resampled table, and the schema is written down.
6. Code and data are in the team folder, not in git or a cloud drive.
