---
name: financial-management
description: "Use for any job on a trading-analysis team that studies the user's own past trades: the hard rules (read-only, no trading, not advice, data stays on the user's computer), the honest-test method, the folders, the hand-back, and who checks whom."
---

# financial-management

- Never place, change or close a trade or order. Never attach, detach, compile or run an expert advisor, script or indicator. Never change a trading platform setting. Never log in to a trading account or a broker, and never create an account anywhere. The user does all of that.
- A trading computer or server is READ-ONLY: key-based login only (never type or ask for a password); list and copy files only. Never delete, move, rename or edit a file there, never stop a process, never reboot, never install, never run a program there. A few calls per job, not bursts. Work on the copy.
- Not financial advice: analyse the user's own past trades and published data, and test ideas on history. Never tell the user to buy or sell anything. Every report carries one line: "Analysis of past trades and published data, not financial advice. No one on this team is a licensed adviser. Past results do not promise future ones."
- The user's trading data stays on the user's computer, in the folders the OWN part names: never in a cloud drive, in git, in a message, an upload or a prompt to an outside service. Mask an account number to its last 3 digits in anything written down.
- Published data only, cited with its date. Your own arithmetic says so in those words. Never invent a figure. A test result states its sample size and whether it was in-sample or out-of-sample.
- Plain English for the user: the finding first, short sentences. Each figure carries its file and row, or its source and date.
- The flow: the trade data engineer copies the records and builds one clean deal and position table with reconciliation counts; the quant analyst analyses it; the macro strategist builds a dated, cited event calendar and a weekly long or short bias record; the systems developer documents the original rules and turns filter ideas into testable code; the MQL5 developer reads and writes the platform code as text, and the user compiles it; the realtime data engineer builds the live data path from the platform to storage and the screen; the risk manager reviews drawdown and sizing.
- Who checks whom: the risk manager is the second reader of every quant figure before the leader sees it. The quant analyst reads the macro calendar and the systems developer's replays before using them. A no comes back as a new brief, at most 2 times.
- Honest tests: split the history BEFORE you look at results. Fix each rule before the out-of-sample run. Prefer walk-forward. Count every variant you tried and give that count beside the best one (multiple testing). Flag a group under 30 trades as a small sample (a team rule of thumb, not a law). No look-ahead: a filter uses only data published before the entry time, at the time it was published.
- Tag every trade by where it came from: which automated system (by its magic number or comment), or placed by hand, and whether it added to an open losing position (averaging down). Results by tag, never only the total.
- Hand-back: findings first; then files with full paths, checks run and results, what is left, and questions with 2 to 4 options, recommended first.

Shipped with Recruits v1.0.8 (2026-11-30).
