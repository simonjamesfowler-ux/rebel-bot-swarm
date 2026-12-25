# Changelog

## 0.8.0
0.7.11, 0.7.12 and 0.7.13 were not on the Marketplace: coming from 0.7.10, all four are new to you.
- **Write a reply on a job.** Each of your own jobs in the To do pane has a box beside **Done**. Done sends your words with the press. **Send**, or Enter, sends them and leaves the job on the list, which then says that your leader is reading it. Up to 2,000 letters, with new lines. What you type is kept on this computer until it has gone: through a change of the list, a closed panel, or a send that fails.
- **Start a list with one press.** With no list set, the To do pane says so in one line and offers **Start a list...**: choose where to keep it. A file that is there already is used as it is. Your leader gets one line about the list in its agent file, so that it keeps the list and hears of what you add, mark done, move or write.
- **Your leader is told how.** What the panel reports in your leader's chat now says where the list is, the shape of a line, and what to write when it has dealt with something, so no program of your own is needed.
- **Recruit 53, Field Organiser.** Plans door-to-door rounds for any cause or business: the walk (one side of the road at a time, pairs, time by daylight), the briefing read before setting off, a plain line beside each door made only from recorded facts, and the debrief after, which changes the next plan. It never guesses, scores or labels a person, and it only plans and writes: people do the knocking.
- **New skill `door-to-door`**: before, at the door and after, in nine lines. A sheet holds facts with their dates, and "do not call again" is kept for good.
- **New skill `walking-maps`**: which side of the road each home is on, the order of the doors, sharing an area out fairly, a paper map that reads in black and white, eight checks before anybody walks it, and free UK map data with its limits and the credit lines it needs (Ordnance Survey, Office for National Statistics, OpenStreetMap). The Field Organiser uses it.
- **New skill `cross-platform-layout`**: one page that fits phones, tablets, laptops and big monitors, with the CSS to start from and the sizes to test.
- **New skill `smooth-motion`**: why a page jitters while you scroll and the cure for each cause, a tested bar that appears without pushing the page, and how to prove it from the frames.
- **Three page Recruits use both layout skills**: Front-end and UX Developer 1.0.4, Web Designer 1.0.4, HTML and CSS Developer 1.0.2.
- **Eight new lessons from real work**, each met at least twice: QA and Test Engineer 1.0.4 (planted faults, real old cases, clearing up after a test), Architect 1.0.10 (a commit-by point in every build brief), Software Developer 1.0.10 (line endings), Researcher 1.0.10 (a site's refusal stops the whole site; look figures up before writing them), Video Director 1.0.2 (scroll before you point the camera).

## 0.7.13
- **An order you can change.** In the To do pane, every group whose name starts with "Next" or "For you" has small arrows on each job: **to the top**, **up one** and **down one**. You can also drag a job by its number. Jobs under "Next" show their place: 1, 2, 3. The move shows at once and the job is marked for a moment. Quick presses in one spot all count for the same job. The keys work too.
- **Your order is kept.** Set `rebelBotSwarm.todoTool` to the program that keeps your list, and the panel runs `<program> order <number> <number> ...`: the new order is in the list at once. With no program set, your leader gets the order and puts it in. Either way your leader hears once for a run of presses, 10 seconds after the last one (`TODO MOVE <time>.json`, reported by DECIDE WATCH). A new job goes to the bottom and does not undo your order. This is the only setting that lets the panel run a program; it is empty by default, and a workspace cannot set it.
- **Web addresses in the list are links.** An address that starts with https:// or http:// opens in your browser. A full stop or bracket after it is not part of the link. Paths still open as before.
- **The groups in the list fold away.** Press a group's heading to fold it or open it; a folded heading still says how many jobs it holds. The first time, "For you today", "The team is on ..." and the groups that start with "Next" are open and the others are folded. A list with none of those names starts with every group open. What you fold is remembered on this computer. A folded group opens by itself when it holds a job you have just moved or marked Done.
- **"nobody on this now".** On the dashboard, a job under "The team is on ..." says so in small grey words when every member it names has a card and none of them is working. Never for your leader, or for a name with no card.
- **Every box on the dashboard folds away.** Press its heading to fold it or open it. A folded box still says how many things are in it. What you folded is remembered on this computer.
- **Agent cards are 10% smaller**, in Network view and in the plain grid. Your saved places stay. In the grid, a long name goes on two lines instead of being cut.
- **The "+1 lesson" label is on top**, just above the picture, clear of every face and name. Before, the picture covered it.
- **One card for each member.** Your leader's chat no longer makes a second leader card when its title changes, and a member's own chats (`sessions` and `sessionTitles` in the members file) join that member's card. Two cards can never share one id. If you have the Swarm Leader Recruit and a leader of another name, the leader keeps one card.
- **A private job with no words is private too.** Before, a job of a member in `privateMembers` showed its title when it had no words after the title.

## 0.7.12
- **A To do pane.** Set `rebelBotSwarm.todoFile` to a Markdown list that your leader keeps, and its open jobs show at the top right of the dashboard, group by group, with number, title, words and who has each. The pane follows the file within a few seconds. It reads the list and never writes it. No list set: no pane.
- **The list in its own tab**, to keep beside the chat: the command "To do list", or the button on the pane.
- **Add a new thing, or press Done.** One box: type, press Enter, and it goes to your leader's chat. Done, beside each of your own jobs, tells your leader, who checks it before it is ticked off. Both are saved as `TODO ADD <time>.json` or `TODO DONE <time>.json` in the requests folder, and the mark goes when your leader writes `handled_at` in that file.
- **DECIDE WATCH reports these too.** One watch for Decide, new things and Done. A request sent while no watch ran is not lost: the next watch reports it. A watch from an older version hands over.
- **Paths in the list are links.** Documents open. Anything that could run opens its folder and never runs. Server paths and web addresses are not links.
- **Private jobs stay private.** A job whose "who" is in `privateMembers` shows as "Private", with no words.
- **A panel that stopped starts again by itself.** When VS Code restarted its extensions (it does so by itself after an extension updates), the open dashboard stayed on the screen with nothing behind it: old lights, dead buttons. Now a new tab takes its place in a few seconds. If a page gets nothing for 30 seconds it says so and offers "Start it again" (also a command).
- **Board log: newest first**, by each line's own date, wherever your board adds new lines.

## 0.7.11
- **Training stages in place of the skill line.** Five pieces around each picture, one filled for each stage reached; thin dots mean too few jobs to judge. The card shows the stage, the date each stage was reached, what the next stage needs with the numbers so far, and when it was last measured ("Not measured since" when that is more than eight days ago). The levels still come only from your skill levels file. Three new columns are optional: `rule` (only the newest rule's rows are shown, so two ways of measuring never read as one climb), `measured_to` (the last day counted) and `needs` (what the next stage needs).
- **Stage names** are a setting (`rebelBotSwarm.stageNames`): five names of your own, lowest first.
- **Working is a green glow**, waiting for you an amber one, and the leader has its badge alone, so nothing competes with the stage ring.
- **New members are easy to spot.** Full colour and a "new" mark for the first seven days. In Network view, a member or team with no saved place goes into its own team's column; saved places never move. Resting members are less faded.
- **Recruit 52, Realtime Data Engineer.** Builds the live market data path for a system where the trading platform places the trades and Python analyses the data as it arrives: getting ticks and bars out fast, storing them (columnar files, embedded and time-series databases, in-memory ring buffers, server time against UTC), checking them as they arrive (gaps, a stale feed, spikes) and showing them fast (live charts and dashboards, latency measured end to end). It tests code on recorded copies and never connects code to a live trading terminal without your yes. It joins the trading-analysis Recruits; the Trading analysis starter team stays at five. The shared skill `financial-management` names it in the team's flow.
- **Recruit 51, MQL5 Developer.** Reads and writes MQL5 code (expert advisors, include files, indicators, scripts), reads tester reports, set files and chart inputs, builds the platform side of a bridge to Python, and makes an expert advisor ready for another broker. It writes code as text on a copy; you compile it. It joins the trading-analysis Recruits; the Trading analysis starter team stays at five. The shared skill `financial-management` names it in the team's flow.
- **Five new Recruits, and a Trading analysis starter team.** Recruit 46, **Quant Analyst** (the lead), 47 **Macro Strategist**, 48 **Trade Data Engineer**, 49 **Trading Systems Developer** and 50 **Risk Manager** study your own past trades and published data, and test ideas on history. They never trade, never change a platform setting, never log in to a broker, and never give advice. A trading computer is read-only to them, and your trading data stays on your computer. New shared skill `financial-management` holds these rules and the honest-test method.
- **Every Recruit has a learning loop.** Before a member hands back, it runs its own numbered checks, fixes what failed and checks again (at most 2 rounds). A second reader sees the result before you do: the checker its job names, else your leader. Its CHECKS, MISTAKE and LESSON lines are saved to its brain, and the weekly round turns repeats into lessons. Each Recruit moves up one patch version for this. Each Recruit also carries a `card_role` for its card's chip (the Language Checker's is "Language Admin" and the Team Admin's is "Team Checker"); the panel does not read it yet.
- **Two new Recruits, and an Administration starter team.** Recruit 44, **Language Checker**: makes AI-sounding text read as plain, spoken English before it reaches people outside your team, without changing a fact, figure, quotation or name. It fixes drafts at once and shows each change, proposes changes to published documents for your yes, keeps a log of what it checked and re-tests a sample each week. New skill `humanize`: 36 tells in six families, each with a before and after, in our own words; the sources and their licences come with it. It never removes an "AI-drafted" label and is not made to get past AI detectors. Recruit 45, **Team Admin**: a weekly round over every member (agent files, brains, the week's mistakes and redone work), new lessons from the records, a one-page report, a token cap per round. New skill `team-round`.
- **Recruits: Swarm Leader 1.0.9.** Your leader splits every brief into **Must**, **Should**, **Could** and **Won't (this time)**, and each member hands back which group it reached and what is left, so a member that stops early leaves the Musts done. The `organising` and `loops-and-gates` skills carry the same rule.
- **Skills you already have are brought up to date.** When the extension starts after an update, each shared skill it installed is refreshed to the new copy. A skill you edited yourself is never changed: the new copy goes beside it as `SKILL (new from Rebel Bot Swarm).md`. A line in the panel says, once, which skills each member learned, updated or kept.

## 0.7.10
- **OPEN starts a new chat when your leader's chat is closed.** Before, OPEN brought back the last recorded chat even
  when you had closed it. Now OPEN shows that chat only while it is really running; a tab that VS Code restored after
  a restart does not count. Otherwise a new chat opens beside the dashboard and becomes your leader's chat.
- **Bring back the last chat**: a button in the notice when OPEN starts a new chat. It opens the last chat again and
  makes it your leader's chat again.
- **New chat** button beside OPEN, in the side panel, and as a command: always a fresh leader chat. A team window does
  not show it, because OPEN there always starts a new chat.
- **Decide saves the whole question** as a readable `DECIDE <time>.md` beside the request file: the full item, who raised
  it, the board file, line and section, the files the item names, what you want, and how to record the answer. The
  default question now offers "Decide later".
- **Decide reaches your leader.** No leader chat running: a new chat opens with the question in its box. Running, but not
  known to watch the requests folder: the question is copied, that chat comes to the front, and the message says to
  paste it (before, it said "Sent" and nothing happened). A leader that watches the folder works as before: no tab
  opens. Decide on a git note or a token suggestion, and Ask for figures, go the same way.
- Your own `rebelBotSwarm.decidePrompt` still works. With `{item}` in it, your text alone is the prompt, as before;
  without `{item}`, your text now comes under the full question.
- The OPEN tooltip says what the button does.

## 0.7.9
- **Ask for figures.** When the newest usage figures are over 1 hour old, or there are none, a small link shows
  beside "updated hh:mm". A click sends your leader's chat a request (a DECIDE file, the same route as Decide) to
  paste the Account and usage figures, and the link becomes "asked hh:mm" until newer figures arrive.
- The refresh, "updated hh:mm" and Ask for figures now sit at the start of the usage strip, and the strip wraps
  onto a second line on windows under 1280px, so every part of it is on screen (before, its end was cut off at
  800px and had to be scrolled sideways).

## 0.7.8
- **Read usage now.** A refresh button at the end of the usage strip reads the usage file again at once, and
  "updated hh:mm" shows beside it. A click on the routing rule line does the same (before, it looked like a
  button but did nothing). The message says how old the newest figures in the file are; new figures come only
  when your usage reader writes the file again. Nothing is estimated.

## 0.7.7
- **Dashboard tab restored after a restart now works.** When VS Code reopens the Rebel Bot Swarm tab by itself
  (after a restart or a crash), the extension now wires the page again: Decide and every other button work.
  Before, the page showed but no button reached the extension until you closed the tab and ran
  "Rebel Bot Swarm: Show". A second restored tab is closed, so there is still one dashboard.

## 0.7.6
- **Usage strip** at the top of the dashboard: three bars, Session (5 hr), Opus week and Fable week, each with the
  percentage used and its reset time. Green under 70%, amber from 70 to 90%, red above. The figures come only from
  the file a usage reader of your own writes (setting `rebelBotSwarm.usageFile`, else `REPORTS/usage_now.json`); they
  are never estimated. With no file the strip says "Usage not read yet". A bar with no figure, or with a figure from
  before its reset time, says "unknown" (never 0%). A reading over 1 hour old (session) or 6 hours old (week) shows
  as "at least N%". The strip also says when the usage was read and how (for example "pasted").
- **Routing rule** in one line beside the bars, when the usage reader writes a `routing` line in the file (for
  example "Above 80% of the Opus week: new jobs on Fable"). When the Opus week is unknown the line says so. The
  extension shows the line; it never changes a model.
- **Model tag** on each member card: the model in the member's agent file (opus, fable, sonnet or haiku). In the
  Network view the model stays on the hover card.
- **Last 24 hours by member** in the Tokens pop-out: jobs, turns and turns per model, read from a metrics file
  (setting `rebelBotSwarm.metricsFile`, else `REPORTS/team_metrics.csv`). The model of a job is read from a `model`
  column, or from `model=<name>` at the start of the row's text; a job with neither shows as "not recorded". When no
  job in the file carries a model, the list is left out.
- One more Recruit to choose from: Character and Meme Artist (character sheets with their masters and records, stills
  and meme images with every figure cited; drafts only, you publish), with the new character-design skill.

## 0.7.5
- **Pixel** style in Botify, now the default: the avatar is a pixel-art copy of what is inside the circle. The
  circle's square is averaged down to a grid of 24, 32 or 48 cells, the colours are cut to a palette of 8 to 32
  (median cut, then k-means), and the cells are drawn back up with crisp edges. The preview follows the circle and
  every setting as you change them.
- **Dithering** (off by default) blends neighbouring colours; **Drop background** leaves out the plain area around
  the face, found from the four corners of the square (Background match sets how close a colour must be).
- The cartoon face stays as the second style: choose **Cartoon**, then press Botify as before.
- As before, the photo never leaves the page; only the drawing is saved, as a new BOTIFY file in the avatars folder.
  Existing avatars and BOTIFY files are not changed.

## 0.7.4
- Four more Recruits: JavaScript Developer, HTML and CSS Developer and Python Developer (each learns from the official
  docs and current open-source projects, read only), and a Video Director (scripts, shot lists and edit plans; never
  films, posts or buys). New Developers starter team.
- Six new Recruits to choose from: Planning and Building Control, Health and Safety (CDM), Estimator and Quantity
  Surveyor, Insurance and Warranties, Grants and Funding, Marketing and Social, each with first study notes; two new
  starter teams (Building business, Growing the business).
- Recruits 1.1.0: Tax and Accounts is now the HMRC specialist, with first study notes; Legal Researcher adds tax law,
  land and property with the Land Registry, and civil law, with first study notes.
- Installing a Recruit now copies its notes and knowledge into the new member's brain (before, a Recruit with a notes
  folder could not be installed, and the Legal Researcher's map of the law was left out).

## 0.7.3
- **Fit** (Network view): a small button beside **Arrange**. One click makes the whole team, its cards and lines,
  smaller so all of it shows in the Team panel without scrolling, with a small margin. A small team is made larger to
  fill the panel, up to 1.5 times full size. The card shown when the mouse is over a member keeps its size. Fit stays on until you click it again, and it fits again when the window changes size.
  **Arrange** still works while Fit is on.
- Recruits 1.0.8: 10 new Recruits to choose from (Swarm Architect, Outside Attacks and Inside Breakages Specialists
  under the Security Expert, Design Checker, Team Teacher, CAD Developer, CAD Drawings Drafter, Structural Calculations
  Checker, Catalogue and Pricing Specialist, Trade Parts Buyer), none preinstalled. Every Recruit shows a short
  speciality. Proven lessons added to the Security Expert, Senior Engineer, Architect and Concept and Design.
- When a Recruit works under another Recruit you already have (the two Security Specialists under the Security
  Expert), Commission puts it in that member's team to start with.

## 0.7.2
- Member cards at 80% of their size: cards 140px wide (were 176px), 44 to 51px high (were 54 to 64px), pictures 32px
  (were 40px), smaller gaps, so more members fit on screen (all 26 of a real team in a 1280x720 window). Names, status
  and tags stay at 10px so they read well. The card shown when the mouse is over a member keeps its size, and the
  Network view is unchanged.

## 0.7.1
- Top bar half the size: OPEN and the buttons beside it are 22px high (were 32px), their icons 11px (were 16px), and the
  figure boxes below (Working, Waiting for you and the rest) 22px high (were 30px). No text is under 11px.
- Network view fits smaller screens: pictures 28px (were 40px), names 12px (were 13px), narrower nodes, and narrower
  still in a narrow panel. The whole team fits a 1280x720 or 1024x720 window.
- Network view tidy layout: your leader on the top row, each team leader on the row below, and each team's members in
  even columns under its own leader, so the chain of command reads from the top down. A team inside another team sits
  beside it.
- **Arrange** (Network view): one click turns it on, and you can drag members to new places. They snap to a 10px grid,
  stay inside the panel, and the lines follow. Arrow keys move the selected member one step. One click turns it off, so
  nothing moves by accident. Your places are saved per user (`layout.json` beside `members.json`, kept through
  upgrades), one set per team view. **Reset layout** goes back to the tidy layout. **Save team** includes your places,
  and **Restore team** puts them back.

## 0.7.0
- Network view: every line and pulse stays inside the Team panel. A line that had to go round other members could
  run down over Waiting for you; the curve's bend points are now held inside the drawing area, and the drawing area
  clips what it draws.

## 0.6.9
- Recruits 1.0.7: a new Swarm Leader now gets its wiki folder right. Its agent file reads `Wiki folder: <folder>` (1.0.5
  and 1.0.6 shipped the line with four braces), and `Wiki hub page: <page>` when you confirmed a hub page (setting
  `rebelBotSwarm.wikiHub`). The knowledge-wiki skill reads the named hub page first.
- Recruits 1.0.7: the Swarm Leader and nine Recruits 1.0.7, five at 1.0.2, the others 1.0.1. No other change.

## 0.6.8
- **Connect your wiki** in first set-up (Start here): pick a folder of markdown notes (an Obsidian vault, a Notion
  export, a docs folder) and confirm its hub page (index.md, README.md or Home.md, else the most-linked page). The panel
  shows `Wiki connected: <n> pages` with a Change button, and the leader's hover card shows the same line. Setting
  `rebelBotSwarm.wikiFolder` (and `rebelBotSwarm.wikiHub`); command **Rebel Bot Swarm: Connect your wiki**.
- **No wiki yet? Start one**: only on your click, in the folder you choose (default `Documents/Swarm Wiki`): a Home hub
  page with empty sections and a "How this wiki works" page, in plain markdown. Never over a folder with notes.
- The Swarm Leader gets its wiki as the line `Wiki folder: <folder>` in the OWN part of its agent file. The wiki is read
  only: the leader proposes edits for your yes.
- Recruits 1.0.6: the Swarm Leader and nine Recruits 1.0.6, five at 1.0.2, the others 1.0.1.

## 0.6.7
- **Git news in the feed.** A git watch script can write `GITNEWS <time>.json` reports into the requests folder. The
  feed then shows each new commit (who pushed what), each note added or changed under `WAITING_FOR_*` folders, and
  local commits not pushed. A note for you has a **Decide** button that sends it to your leader's chat.

## 0.6.6
- **21 Recruits to choose from** (Recruits format 2): 12 new ones, each with its own picture and accounts list.
- **Turn limit on the hover card.** Beside the model and effort, a member's maximum turns per run (`maxTurns` in its agent
  file), when it has one. Recruits now set one.
- The guide's pictures load from a separate public media repository, so the page keeps its pictures if the code
  repository is private.

## 0.6.5
- **Swarm Leader ready on first run.** When nobody leads yet, the extension commissions the Swarm Leader from its
  package and makes it the leader card. It never replaces a leader, agent file or brain you already have. It is no
  longer in the + Recruit list.
- **Plan limits in Tokens.** Your five-hour and weekly limits, with their reset times, when a status line script
  saves them (setting `rebelBotSwarm.planLimitsFile`); never estimated, greyed when over 15 minutes old.
- **Suggestions in Tokens.** A large chat, a long run, much re-read context, rising tokens per job or a limit near
  full each give a suggestion with its numbers, and a Decide button that sends it to your leader's chat.
- **Recruits 1.0.2.**
- The guide is shorter, with new screenshots from a demo team.

## 0.6.4
- **Chain of command in Network view.** Each live run draws a line from whoever really started it: a team lead's run
  that starts its members' runs draws leader -> lead, then lead -> member. The starter lights, and a team lead lights
  while any of its team's runs are live. A run the swarm leader started directly for a member of a team with a lead is
  drawn leader -> lead -> member, with the lead -> member part dimmer (the lead did not start it).
- **One card per commissioned member.** A new member's card is keyed to its agent file name, so a name with a space
  no longer makes a second card. Commission refuses a name that differs from an existing card, member or agent only by
  spaces, hyphens, underscores or case.

## 0.6.3
- **Working in background stays lit.** A member counts as working from the start of its run until it hands back or
  the run ends: a tool call with no result yet, or a background task with no completion notice, keeps it lit however
  quiet. Quiet for over a minute shows "working · in background" with a slower pulse, and the live line from whoever
  gave the job stays. It goes dark when the run finishes, or after 30 minutes with nothing open (6 hours if a call is
  still open).

## 0.6.2
- **Every active member lights up.** A card is working when any of its chats is busy or wrote in the last minute: its
  own chat, the leader's chat named in LEADER WATCH, or a chat in its `sessions`. A card that started a running helper
  lights too.
- **Live lines.** While a helper runs, a line flows from the member that started it to the helper's card, for as long
  as it runs (hover the line for the job). Team lines move only when both ends are working.

## 0.6.1
- **10 Recruits (1.0.1)**, with the new **Swarm Leader**. Each Recruit has its own picture, shown on its card and offered
  first at Commission (copied into your avatars folder as a new file the member keeps; Undo removes it), and its own
  list of accounts it can use.
- Fixed: the "last lesson" could show an instruction line that only names the LESSON tag (shown as "."); only real
  lesson lines are counted and shown now.

## 0.6.0
- **Recruits.** "+ Recruit" opens a wide pop-out with pre-trained Recruits (9 to start: Personal Assistant, FOI Officer,
  Concept and Design, Software Developer, Senior Engineer, Architect, Security Expert, Researcher and Data Analyst,
  Document Writer). Pick one, then Commission it: a name (checked free), model and effort, an avatar (your pictures,
  a drawing, Botify or Upload), a team and a colour, and the accounts it may use (each optional; connected by you in
  Claude Code and never stored by the panel). It writes the agent file, the seed brain and any skills this computer
  lacks, never over a file; the new card glows, and Undo removes exactly what was written. "Make your own" opens Add
  team member.
- **Brain and skill on every card.** The hover card and the full view show when the brain last changed, the last
  lesson, the skill level from the weekly skill levels file (Recruit, Trained, Skilled, Expert, Master; "not measured"
  until the member has a row) with a weekly line once there are 2 weeks, and "+1 lesson" when a lesson arrives.
  Setting `rebelBotSwarm.skillLevelsFile`.

## 0.5.9
- **A member's own chats draw its lines.** In the members file, `sessions` (chat session ids) and `sessionTitles`
  (the start of the chat's tab title) on a member make that chat speak for its card, so its messages and briefs draw
  lines in Network view. The id survives a rename; the title is the fallback when the chat is restarted. Kept by the
  edit panel's Save and by Save team / Restore team.

## 0.5.8
- **Comms flow in Network view is back, with bursts.** Each message, brief or hand-back sends a glowing burst along
  its line from sender to receiver in the sender's team colour; the line then glows and flows and fades over 15
  seconds, as before. Team lines to a member who is working carry a steady moving current; idle lines stay still and
  dim. Paused while the dashboard is hidden; still with reduced motion.
- Fixed: the lines had stopped because the leader's chat was not linked to the leader's card (its tab name is not
  the leader's name). The chat named in LEADER WATCH now speaks for the leader's card.

## 0.5.7
- **Hover card.** Rest the mouse on a card (or tab to it) and a larger card opens over it, with nothing moving:
  the model and effort from the agent file (and today's model if different), a one-line brief, the current job,
  today's tokens and the chat's context size. It stays inside the window. Click it for the full view.
- **Compact** in the hover card (the Condense action) when a chat needs it: 150K+ context or the job is done, and
  only when it is safe. Those cards also get a soft gold glow, with "Needs compacting: ...K context" as the tooltip.

## 0.5.6
- **One leader tab.** Decide never opens a tab or pre-fills a prompt while "LEADER WATCH.json" in the requests
  folder names the leader's chat: it only writes the DECIDE file, and the leader picks it up in its own tab. If that
  chat is not running (for example after a window reload, until its tab is clicked), Decide says so instead of
  opening another tab. **OPEN** shows the leader's own tab when the note names it; with no note it opens a new chat
  and records it as the leader's tab. A new chat for Decide only when there is no note and no leader chat running.

## 0.5.5
- **A helper that is given more work lights up again.** A helper woken with a new message after its report used to
  stay "finished" for good, because its old report was still in its record. Now a report counts only when it is
  the last thing the helper did.

## 0.5.4
- **Decide goes to your leader's own chat.** While the leader's chat is running, Decide opens no tab: it writes
  "DECIDE <time>.json" in the requests folder (item, raised_by, the board line as its id, board, section, time); the
  leader watches that folder, asks you, and sends the answer to whoever raised the item. The item shows "Sent to
  <leader>". The leader marks its running chat with "LEADER WATCH.json" {"sessionId": "..."} in the requests folder.
  With no leader chat running, Decide opens a new chat with the question and says so.
- **Tokens: the model each member used** (for example Opus 5.5) beside the row; hover for the tokens per model and
  the effort level the transcript records.

## 0.5.3
- **Helpers light their card wherever they were started.** A helper (subagent) started from a session in any
  project folder now lights its member's card, not only one started in this window's folders. As in this window's
  own folders, a helper with Claude Code's record stays lit for 15 minutes between writes (long steps), one without
  it for 2 minutes. Other folders are only read for helpers inside that time, so the dashboard stays quick.
- **Helpers are named from Claude Code's own record.** The card is found from the helper's agent type (for example
  `ada-lovelace` lights the card Ada), so the brief no longer has to start "You are ...". That line is still used
  when there is no record.
- **The card says what the helper is doing.** A working card's tooltip shows the helper's task, then its latest step.

## 0.5.2
- **OPEN button.** The leader button reads OPEN and the name on the leader's card (for example OPEN COORDINATOR)
  and follows a rename at once. It always shows the full name: when the row is short of room the other buttons
  become icons (with tooltips), then the row wraps, and only then does the name break onto two lines.
  What it does is unchanged.
- **Botify.** In a member's avatar list, **Create...** makes a cartoon avatar from a photo or screen grab: paste,
  drop or choose a picture, drag the circle onto the face, press Botify, adjust skin, hair, beard, eyes and glasses,
  then Save as new avatar. The picture is read inside the dashboard and never leaves the computer; only the drawing
  is saved (a new BOTIFY file in the avatars folder).
- **Network view.** Nodes never overlap; each team bar is only as wide as the name; lines run under the nodes, end at
  the bar and are routed around every face; names stay readable.
- **Save.** A pop-out closes only once the save has landed, with a "Saved" note; an error keeps it open. Changing a
  setting no longer reloads the page. Save and Close sit at the top of the member pop-out only, always visible.
- **Brain Folder** link in each member pop-out (tooltip: the full path) opens the brain folder, making it first
  with an empty MEMORY.md when needed.
- Team and Role boxes match the theme.
- **Saved settings with no card** are kept and listed at the top of a member's edit box; choose the card each one
  belongs to and press Use for this card (members.json is backed up first).
- **Smaller top buttons.** 32px tall with 12px text; OPEN is the only filled button. When the row is short of room
  the other buttons become icons (tooltips keep the names), then the row wraps.
- **Tokens button.** Opens a small pop-out with each member's token use today and the team total, with a bar each.
  The figures are the `usage` fields Claude Code writes in the transcripts (the member's open chat and its helpers),
  each reply counted once. A member with no transcript today shows "not known". Hover a row for the split.
- The figure boxes under the top row wrap on narrow windows: nothing on the dashboard scrolls sideways (360px and up).
- Updating keeps your data: members, teams, avatars (including Botify ones) and brains live outside the extension's
  install folder, and an upgrade test checks them before each release.

## 0.5.1
- **Smaller cards.** A card now shows only the picture, the name, the status and the role or TEAM LEAD tag. The job,
  the files booked, the shared-slot note and the Condense button moved to the full view (click the card).
- **Add team member shows the new card at once** (as ready). It is kept in the members file (`added`) until your
  board has a row for it. A name whose first word another card already uses is refused, because cards are keyed by it.
- **A colour per team.** Create team asks for a colour (12 colours or your own #rrggbb). Change it later with
  **Team ▾ > Change team colour...** or the command **Rebel Bot Swarm: Change team colour**. Each team card carries a
  stripe in its team colour. Setting `rebelBotSwarm.teams` takes an optional `color`.
- **Delete team** (Team ▾ menu or command): the team goes and its members leave it. No card is deleted; its
  sub-teams become teams of their own.
- **Sub-teams** (one level). Create team asks **Is it part of another team?**; a sub-team shows under its parent
  (dashed header, "part of ..."), can take members from its parent, and shows in the parent team's window. Its
  leader links to the parent's leader in Network view. Setting `teams` takes an optional `parent`.
- Fixed: the hand-over lines of Network view stayed drawn on the cards after switching back to card view. Lines now
  show in Network view only.
- Save team / Restore team keep the new `added` cards, team colours and sub-teams.

## 0.5.0
- **Create team... and Team ▾ buttons** at the top, beside Save team and Restore team. Create team asks for the
  name, lets you tick its members (cards with no team yet; members of other teams are not moved), its leader and its
  scope, then can show the new team in this window. **Team ▾** (shown once a team exists) switches the window between
  the whole swarm and one team. The commands are now **Create team** and **Switch team**.
- **Teams inside the swarm.** New user setting `rebelBotSwarm.teams` (`[{name, leader, scope}]`, max 12) and command
  **Rebel Bot Swarm: Add team**. Each card's edit panel has a **Team** and a **Role** box (roles: Team leader + the new
  setting `rebelBotSwarm.roles`). The dashboard groups the cards: swarm leader first (above all teams), then each team
  with its leader first and its scope line on the header, then No team. Cards show a TEAM LEAD badge or their role.
  Network view: swarm leader in the middle, team leaders on an inner ring, each team's members together, dotted team
  lines in the team colour.
- **One team per window.** New workspace setting `rebelBotSwarm.team` and command **Rebel Bot Swarm: Show one team in
  this window**: that window shows the swarm leader + one team, and **Spark** starts that team's leader.
- **Several windows, one team file.** A member save is refused if another window saved the same member since the card
  was opened. Each window writes members.json through its own temp file.

## 0.4.2
- **Spark opens beside the dashboard.** The new Claude Code chat now opens in the editor group to the RIGHT of the
  dashboard, so the dashboard stays in view. If that group is there already, it is used again (no new split on each
  click). Decide uses the same place when it opens the leader's chat. If the dashboard is not open, or the Claude
  Code command fails, the chat opens in Claude Code's default place.
- **Condense button on each card** (cards with an open chat). It works only when the chat is safe to condense or
  restart: idle, no helper it started still running, nothing waiting, no open board item names the member, board job not still running (the tooltip says
  why when it is off). The card shows the chat's context size; the button is orange and pulses when the chat is large
  (new setting `rebelBotSwarm.condenseTokens`, default 250000) or the board job says done. Click: choose **Condense**
  (`/compact`) or **Restart** (new chat). The member first saves its lessons to its brain: the BRAIN SAVE prompt (new
  setting `rebelBotSwarm.condensePrompt`) goes on the clipboard and the member's chat comes to the front; a
  `CONDENSE <time>.json` request file goes to the requests folder.

## 0.4.1
- **Decide button fixed (request file first, toast, output channel).** A click now writes the `DECIDE <time>.json`
  request file FIRST, then tries to open the leader's chat. Every click shows one VS Code notice: `Decide sent to
  <leader> ...` or the exact error. Errors and each Decide step go to the new output channel **Rebel Bot Swarm**.
  The page shows "sending..." and, if the extension gives no answer in 4 seconds, tells you to reload the window.
- Board items are compared without markdown marks, extra spaces, CR or a trailing full stop.
- If the extension files change on disk after VS Code loaded them (a new install of the same version), the panel
  tells you to run **Developer: Reload Window**.

## 0.4.0
- **Compact summary row:** the summary tiles are one 30 px row that does not wrap (on a narrow panel the row scrolls).
  The shared-slot tile shows a short text (for example "Free · 21 Nov 10:15"); the full text is in its tooltip. Click a
  tile (or press Enter on it) to go to its section. The Network view now fills the height that is left.
- **Waiting for you** counts only the open top-level bullets in the board's "Waiting for" section (sub-lines, struck
  `~~…~~`, `[x]` and DONE items are not counted). Each item has a **Decide ▸** button (left of the item, in one
  column): it puts `DECIDE: <item>` in your leader's OWN chat (new setting `rebelBotSwarm.leaderSessionId`, else the
  newest chat whose tab title starts with the leader name) and always writes a `DECIDE <time>.json` request file. If no
  leader chat is found, it opens a new chat with a decision prompt (new setting `rebelBotSwarm.decidePrompt`).
- Header: Spark, Save team, Restore team and Add team member are one compact button group on the header row.
- New setting `rebelBotSwarm.showUnnamedSessions` (default off): sessions that still have their default title (the
  folder name) and are not on the board get no card.
- **Spark** (big button at the top of the dashboard, command **Rebel Bot Swarm: Spark a new chat**): opens a new
  Claude Code chat with a starter prompt in the chat box (you press Enter to send it). The default prompt makes the
  chat a front desk that hands the task to a matching subagent or writes a request file for your coordinator, then
  tells you that you can close the tab. New setting `rebelBotSwarm.sparkPrompt`. If the Claude Code commands do not
  work, the prompt goes on the clipboard and the Claude Code side bar opens.
- **Open and close:** the **Swarm** status-bar button now opens the dashboard, or closes it when it is in front. New
  command **Rebel Bot Swarm: Toggle dashboard** (keys Ctrl+Alt+S on Windows and Linux). New **Rebel Bot Swarm** icon in the
  activity bar: Open dashboard, Spark and Save team buttons and a 3-line status (working, waiting for you, idle or ready).
- **Team leader:** new settings `rebelBotSwarm.leaderName` (default "Coordinator") and `rebelBotSwarm.leaderRole`, and
  command **Rebel Bot Swarm: Set leader name**. Spark opens the chat as the leader ("Hi, I'm (leader name). What would
  you like to do?"); a custom `sparkPrompt` can use `{leader}` and `{leaderRole}`. The Spark button shows the name.
  The leader card has a violet border, a left bar and a LEAD badge (a violet ring in Network view), also when idle.
- **New users:** a VS Code walkthrough "Start here: Rebel Bot Swarm" (Help > Get Started) and a small **Start here**
  drop-down in the dashboard header with the same four steps and the box for the leader name: open on first run,
  closed after "Got it", open again from the header at any time (the open or closed state is kept). README: "Start
  here" at the top.

## 0.3.1 (not released; part of 0.4.0)
- **Save team...** (button at the top of the panel, command **Rebel Bot Swarm: Save team**): one `.zip` file where
  you choose, with your members file, pictures, panel brains, `rebelBotSwarm.*` settings and a manifest. Optional
  groups, all off by default: Claude Code member brains, agent files, skills (not `synced`) and project memory (with
  a privacy warning). Private members' brains are left out unless you tick "Include private members' brains".
  Never saved: Claude Code settings, credentials, `.env` files, keys, tokens, transcripts.
- **Restore team...** (button and command): from a Save team `.zip` file or folder. Checks file names (no path
  tricks), file types (pictures by their first bytes, text files) and sizes; shows what is new and what it replaces;
  asks first; keeps a dated copy of each replaced file and setting in VS Code's storage folder (`restore backups`).
- A one-time tip when your team is in VS Code's storage folder (it can be deleted when you uninstall).
- README: new section "Keep your team safe".
## 0.3.0
- **Dashboard look:** a strip of summary tiles (working, waiting for you, idle or ready, jobs done today, messages
  today, shared slot), panels with headers, colours from your VS Code theme (light, dark and high contrast), and a
  layout that stacks on narrow panels.
- **Smaller member cards** (half the size), so more members fit. Idle, ready and closed members stay grey.
- **Working window** on the right: who is working now and the current step, recent progress lines, the messages
  between members (briefs from the coordinator, reports back, and messages), and the board's `## Log` lines. Read from
  the helper (subagent) transcripts that Claude Code writes, so it works with any team. Private members show their
  status only.
- **Comms lines:** a glowing line with a moving pulse from sender to receiver for each new hand-over, fading after
  about 15 seconds; recent links stay as faint lines. **Network view** shows the members as nodes on a ring with the
  busiest one in the middle. A static line when your system asks for reduced motion.
- **Edit panel:** Save and Close at the top (and still at the bottom); the avatar choices are in a dropdown with
  thumbnails (keyboard: arrows, Home, End, Escape); **Upload picture...** copies a PNG, JPEG or WebP (max 2 MB) into
  the avatars folder and selects it.
- **Rebel crew avatars:** 12 new original flat geometric faces and bots (pilot, mechanic, CAD engineer, drafter,
  coordinator, admin, researcher, teacher, personal assistant, navigator, helper droid, scout bot).
- **Role instructions** match more agent files: by file name, the `name:` line, the leading name in the `description:`
  line, or an `"agent"` value in the members file.
- **Brain:** the edit panel shows the member's own Markdown notes: Claude Code's subagent memory
  (`memory: user | project | local` in the agent file, file `MEMORY.md`) if there is one, else `<member>.md` in the new
  `rebelBotSwarm.brainsFolder`. **Open** it in VS Code, or make an empty one.
- **Digest:** give a member a text, a link or a file to learn. The panel saves one `DIGEST <time>.json` request (and a
  copy of the file) for your coordinator session. The panel never edits agent files or brains.
- No avatars folder set: your pictures now go to VS Code's storage folder for this extension.

## 0.2.0
- Click a card to edit the member: the name on the panel, the avatar (14 drawn styles or your own pictures), a next
  task and role instructions. The name and avatar are kept in a members file. The task and role instructions are
  saved as one request file ("EDIT MEMBER <time>.json") for your coordinator session. The panel never edits agent files.
- The role instructions box is filled from the member's agent file in `~/.claude/agents/` (read only), if there is one.
- Idle, ready and closed members show as grey cards, so the busy members stand out.
- "Add team member" now always shows. With no requests folder set, requests go to VS Code's storage folder for this
  extension. New command: **Rebel Bot Swarm: Open requests folder**.
- New settings: `rebelBotSwarm.membersFile` (where names and avatars are kept) and `rebelBotSwarm.agentCards`
  (a ready card for each agent file that has no card yet; default off).
- Ready for the VS Code Marketplace: updates now come from the Marketplace.

## 0.1.1
- Members with no open tab now show as "ready" (idle, available through the coordinator) instead of "closed". A member whose background helper (subagent transcript written in the last 2 minutes) is running shows as "working".

## 0.1.0
- First version: team cards with original avatars and status, shared slot, waiting list, message feed, optional own pictures, optional "Add team member" request file.
