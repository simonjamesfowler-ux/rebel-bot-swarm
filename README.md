# Rebel Bot Swarm

A dashboard in VS Code that shows your Claude Code sessions and their helpers as one team: who is working, who is
waiting for you, who talked to whom, and what it costs.

> **Unofficial add-on.** Rebel Bot Swarm is not made by, endorsed by or affiliated with Anthropic. It reads Claude
> Code's local session files, which are not a public interface and may change in any Claude Code update.

**What's new in 0.8.0** (everything since 0.7.10): a **To do pane** shows the list that your leader keeps, on the dashboard or in its own tab. Press **Start a list...** and it is there. **Add** a thing, press **Done**, **write a reply** on a job, or change the **order**, and your leader hears of it in its chat. **Training stages**: five pieces around each picture show how far a member has climbed, and its card says what the next stage needs. **Every box folds away**, cards are 10% smaller, a working member glows green, and a new member is easy to spot. A **panel that stopped** starts again by itself. **Ten new Recruits** and seven new skills, among them a **Field Organiser** with the skills `door-to-door` and `walking-maps`; three page Recruits use both new layout skills, `cross-platform-layout` and `smooth-motion`; eight new lessons from real work; a **learning loop** in every Recruit, and **skills you already have are brought up to date** after an update.

In 0.7.10: **OPEN starts a new chat** when your leader's last chat is closed (before, the old chat came back), with a button to bring the last chat back. **New chat** beside OPEN always starts a fresh one. **Decide saves the whole question** and puts it in your leader's chat, or on the clipboard when that chat is already open. In 0.7.9: **Ask for figures**: when the newest usage figures are over 1 hour old, a small link at the start of the usage strip sends your leader a request (the same route as Decide) to paste the Account and usage figures; it then shows "asked hh:mm". In 0.7.8: **Read usage now**: the refresh button in the usage strip, or a click on the routing rule line, reads the usage file at once and shows "updated hh:mm" (before, the routing line did nothing when clicked). In 0.7.7: after VS Code restarts and reopens the dashboard tab by itself, every button works (before, the page showed but **Decide** and the other buttons did nothing until you closed the tab and ran **Rebel Bot Swarm: Show**). In 0.7.6: a **usage strip** at the top of the dashboard (Session (5 hr), Opus week and Fable week, each with its reset time; green, amber, red), the **routing rule** in one line beside it, a **model tag** on each member card, **Last 24 hours by member** in the Tokens pop-out, and one more Recruit, the Character and Meme Artist. In 0.7.5: Botify **Pixel** style, now the default: the avatar is a pixel-art copy of the picture inside the circle (grid of 24, 32 or 48 cells, 8 to 32 colours, optional dithering and **Drop background**), with a live preview; the cartoon stays as the second style. In 0.7.4: Four more Recruits: JavaScript Developer, HTML and CSS Developer and Python Developer (each learns from the official docs and current open-source projects, read only), and a Video Director (scripts, shot lists and edit plans; never films, posts or buys). New Developers starter team. Six new Recruits to choose from: Planning and Building Control, Health and Safety (CDM), Estimator and Quantity Surveyor, Insurance and Warranties, Grants and Funding, Marketing and Social, each with first study notes; two new starter teams. Recruits 1.1.0: Tax and Accounts is now the HMRC specialist, with first study notes; Legal Researcher adds tax law, land and property with the Land Registry, and civil law, with first study notes; installing a Recruit now copies its notes and knowledge. In 0.7.3: **Fit** in the Network view sizes the whole team to fill the panel, all of it in view (a small team up to 1.5 times larger). Recruits 1.0.8: 10 new Recruits, and each Recruit shows a short speciality. In 0.7.2: member cards at 80% of their size, so more of your team fits on screen (the card shown when the mouse is over a member keeps its size). In 0.7.1: a top bar half the size, a Network view that fits smaller screens with a tidy layout (leader, team leaders, then each team under its leader), and **Arrange** to drag members where you want them. In 0.7.0: Network view lines stay inside the Team panel. In 0.6.9: Recruits 1.0.7: a new Swarm Leader gets your wiki folder and hub page right. In 0.6.8:
connect your wiki or notes in first set-up, or start a new wiki: your Swarm Leader reads it and proposes edits for your
yes. See the Changelog tab.

## Install

1. Install **Claude Code** for VS Code.
2. Install **Rebel Bot Swarm** from the Extensions view.
3. Click **Swarm** in the status bar (bottom left), the **Rebel Bot Swarm** icon in the activity bar, or press
   **Ctrl+Alt+S** (command **Rebel Bot Swarm: Toggle dashboard**).

## First run: your Swarm Leader is already there

On first run the extension commissions a **Swarm Leader** for you: a team leader that routes jobs to members, keeps
the board, asks you one clear question at a time, and learns from its records. It has its own card, above all
teams. Click the card to rename it or pick its picture. If you already have a leader, nothing is changed.

Press **OPEN SWARM LEADER** (the button shows your leader's name) to talk to it in its own chat. **New chat** beside it
always starts a fresh one.

### Connect your wiki, or start one

**Start here** (top left of the dashboard) has a second step, **Your wiki or notes**. It is optional: skip it, and
connect one later from the same place.

- **Connect your wiki...**: pick a folder of markdown notes, for example an Obsidian vault, a Notion export or a docs
  folder. The panel finds the hub page (index.md, README.md or Home.md, else the most-linked page) and asks you to
  confirm it. It then shows `Wiki connected: <n> pages`, with a **Change...** button.
- **No wiki yet? Start one...**: only when you click it. You choose the folder; the default is `Documents/Swarm Wiki`.
  It writes two plain markdown pages that Obsidian opens: **Home** (the hub, with empty sections Team, How we work,
  Lessons learned, Tools and Projects) and **How this wiki works**. Why: your team remembers across sessions and gets
  better. It never writes into a folder that already holds notes.

The folder is saved in the setting `rebelBotSwarm.wikiFolder` and the hub page in `rebelBotSwarm.wikiHub`. The
Swarm Leader gets the line `Wiki folder: <folder>` in the OWN part of its agent file (the part updates never touch),
and its hover card shows `Wiki connected: <n> pages`. The wiki is read only: the leader reads it and proposes each
new page or change for your yes. **Change...** > **Disconnect the wiki** removes the setting and keeps the pages.

![Start here with a wiki connected](docs/wiki-light.png)

## The dashboard: OPEN and Decide

![The dashboard](docs/dashboard-light.png)
*The dashboard: the usage strip, OPEN your leader, the team with each member's model, and Decide on what waits for you.*

- The **usage strip** above the tiles has two bars, as Claude's Usage panel shows them: **Session** (the 5-hour
  window) and **This week**, both for every model, each with the percentage used and its reset time. A third bar,
  **Fable week**, shows only when the file has a Fable figure. A bar is green under
  70%, amber from 70 to 90% and red above. The figures come only from the file a usage reader of your own writes
  (setting `rebelBotSwarm.usageFile`); they are never estimated. With no file the strip says "Usage not read yet".
  A bar with no figure, or with a figure from before its reset time, says "unknown". A figure with no reset time
  that was read longer ago than its window (5 hours for the session, 7 days for a week) also says "unknown", with
  "last read <date>" and no bar. A reading over 1 hour old (session) or 6 hours old (week) shows as "at least N%".
  After **Ask for figures** the strip says what to do next: paste the figures from Claude's Account and usage panel
  into your leader's chat. The file is JSON with `opus_session_pct`, `opus_week_pct`
  and `fable_week_pct` (0 to 100, or `null`), a `_resets_at` time for each, `read_at`, `source`, and an optional
  `routing` line.
- The **routing rule** line beside the bars shows the rule's state, as the usage reader wrote it in `routing` (for
  example "Above 80% of the Opus week: new jobs on Fable"). With no `routing` line it says "Routing rule: not read
  yet". The extension only shows it; it never changes a model.
- **Read usage now**: the refresh button (&#8635;) at the end of the strip, or a click on the routing rule line,
  reads the usage file again at once and shows "updated hh:mm" beside it. It reads the same file as the strip:
  new figures come only when your usage reader writes the file again, and the message says how old they are.
- **Ask for figures** shows beside it when the newest figures are over 1 hour old (or there are none). A click
  asks your leader, the same way as Decide, to have you paste the figures from Claude's Account and
  usage panel. It then shows "asked hh:mm" until newer figures arrive. The refresh, "updated hh:mm" and this
  link sit at the start of the strip, and the strip wraps onto a second line on windows under 1280px.
- Each card carries a **model tag**: the model in the member's agent file (opus, fable, sonnet or haiku).
- **OPEN** shows your leader's chat if it is running. If it is closed, OPEN starts a new chat beside the dashboard with
  the starter prompt in its box, and the notice has a **Bring back the last chat** button. **New chat** always starts a
  fresh leader chat. The newest one is your leader's chat from then on.
- **Waiting for you** lists open questions from your board. **Decide** saves the whole question in the requests folder
  as `DECIDE <time>.md` (the item, who raised it, where it is on the board, the files it names and what you want), with
  a `DECIDE <time>.json` beside it. Then one of three things happens, and the message says which:
  - no leader chat is running: a new chat opens with the question in its box. Press Enter.
  - your leader's chat is running: the question is on the clipboard and that chat comes to the front. Click in its box,
    press Ctrl+V (Cmd+V on a Mac), then Enter. Claude Code fills the box only for a chat that is not open yet.
  - your leader's chat runs **DECIDE WATCH**: the question appears in that chat at once and no tab opens. The message
    says "Delivered to <leader>'s chat". To run it, the leader's chat starts this as a background command and starts it
    again after each question: `node "<requests folder>/decide_watch.js" "<requests folder>"` (the extension puts
    `decide_watch.js` in the requests folder; it needs Node.js). While it waits, it keeps `DECIDE WATCH.json` there.
  - If the question did not reach the chat, the message starts "Not delivered:" and says why. The request file is still
    saved, and the question is on the clipboard to paste.
- Decide on a git note or a token suggestion, and Ask for figures, go the same way.
- Cards light up while a member works, including work running in the background ("working · in background").
- **Git news in the feed** (optional): a git watch script of your own writes `GITNEWS <time>.json` into the requests
  folder. The feed then lists new commits (who pushed what, as a "push"), notes added or changed under
  `WAITING_FOR_*` folders (a "note"), and local commits not pushed. A note marked `for_owner` in the report has a
  **Decide** button that sends it to your leader's chat. The extension only reads these files; it never runs git.

## To do: the list your leader keeps

![To do](docs/todo-light.png)
*The To do list in its own tab: add a thing, press Done, write a reply, or change the order.*

**No list yet?** The pane says so. Press **Start a list...** and choose where to keep it. The panel makes the file (never over one that is
there), saves its place in the setting `rebelBotSwarm.todoFile`, and puts one line about it in your leader's agent file. Open a new chat
with your leader, and it keeps the list from then on. You can also point the setting at a Markdown file of your own. Its shape:

```
# To do

## For you today

- [ ] **12. Sign the form.** It is here: C:\Forms\form.pdf. · Ada
```

Each `##` heading is a group, and the order in the file is the order in the pane. Every job needs a number and a title; the
words and the name after ` · ` can be left out. Groups that start with "For you" or "Have you done" are yours: their jobs have a
**Done** button. Finished jobs go to `<list> - DONE.md` beside the list (`## Thursday 24 December 2026`, then
`- [x] **12. Sign the form.** 09:12: sent`), and today's show folded at the bottom.

**Reply on a job.** Each of your own jobs has a box beside **Done**. Write in it and press Done: the job goes to your leader as done, with
your words. Press **Send**, or Enter, and the words go but the job stays; it says "Reply sent" until your leader has dealt with it. Shift
and Enter makes a new line. Up to 2,000 letters. What you type is kept on this computer until it has gone.

**Links and folds.** A full path opens the document, and an address that starts with https:// or http:// opens in your browser. VS Code
may ask once before it opens a new website. Press a group's heading to fold it or open it. The first time, "For you today", "The team is
on ..." and the groups that start with "Next" are open and the others are folded; what you fold is remembered on this computer. A folded
group opens by itself when it holds a job you have just moved or marked Done. On the dashboard, a job under "The team is on ..." says
"nobody on this now" when every member it names has a card and none of them is working.

**The order.** Groups that start with "Next" or "For you" have arrows on each job (to the top, up one, down one), and you can drag a
job by its number. Jobs under "Next" show their place: 1, 2, 3. A run of presses is reported to your leader once, 10 seconds after
the last one. To have the new order in the list at once, set `rebelBotSwarm.todoTool` to the program that keeps your list
(`.py` or `.js`). The panel runs `<program> order <number> <number> ...` with the numbers of one group in their new order. The program
must put those jobs in that order and change nothing else; a job that it is not told of goes to the bottom of its group. No program
set: your leader puts the order in.

The panel reads the list and never changes it itself. A new thing, a Done or a reply is saved in the requests folder and reported by **DECIDE
WATCH** in your leader's chat. Your leader changes the list, then writes `"handled_at": "<time>"` into the request file; until
then the pane says that the new thing is being read, or that the job is being checked.

## Network view: the chain of command

![Network view](docs/network-dark.png)
*Network view: who briefed whom, lit cards, live lines from the member who started each run.*

Tick **Network view**. Each live job draws a flowing line from the member who started it to the member doing it
(leader → team lead → member). A message sends a bright pulse along its line. Lines run under the cards and never
cross a face.

The tidy layout puts your leader on the top row, each team leader on the row below, and each team's members in even
columns under its own leader. Click **Arrange** to move members yourself: drag a card (it snaps to a 10px grid and
stays inside the panel) or use the arrow keys, and the lines follow. Click **Arrange** again to stop, so nothing moves
by accident. Your places are saved for you (`layout.json` beside `members.json`, kept through upgrades), one set per
team view. **Reset layout** goes back to the tidy layout. **Save team** includes your places, and **Restore team**
puts them back.

Click **Fit** to make the whole team, cards and lines, smaller so all of it shows in the panel without scrolling. A
small team is made larger instead, up to 1.5 times full size. The card shown when the mouse is over a member keeps its
size. Click **Fit** again for full size.

## Hover a card

![Hover card](docs/hover-light.png)
*Hover a card: model and effort, training stage, brain and the latest lesson, tokens and context.*

Rest the mouse on a card (or tab to it) for its model, effort and turn limit, a one-line description, its current job, today's
tokens and context size, its **training stage** (from your weekly skill levels file; "not measured" until there is
data), with the dates each stage was reached, what the next one needs, and "Not measured since" when the newest measure is
more than eight days old, when its brain last changed with the latest lesson, and **+1 lesson** when it learns something. **Compact**
appears when a chat needs it, and such cards glow gold.

## Tokens: use, plan limits and suggestions

![Tokens pop-out](docs/tokens-light.png)
*Tokens: today's use per member and model, your plan limits, suggestions to decide on, and the last 24 hours by member.*

**Tokens** shows today's tokens per member, read from the usage Claude Code writes in its transcripts, with the
model each used. Your **five-hour and weekly limits** show only if a status line script saves them to a file
(setting `rebelBotSwarm.planLimitsFile`); they are never estimated, and they grey out when older than 15 minutes.
**Suggestions** (a large chat, a long run, much re-read context, rising tokens per job, a limit near full) each carry
their numbers and a **Decide** button. **Last 24 hours by member** lists jobs, turns and turns per model from a
metrics file (setting `rebelBotSwarm.metricsFile`: a CSV with `time`, `agent`, `kind` and `turns`, and each job's
model in a `model` column or as `model=<name>` at the start of `text`); when no job carries a model the list is
left out.

## + Recruit and Commission

![Recruit list](docs/recruit-light.png)
*+ Recruit: pick a pre-trained team member.*

![Commission](docs/commission-light.png)
*Commission: name, picture, team, colour and the accounts it may use.*

**+ Recruit** lists 52 pre-trained Recruits besides your Swarm Leader, from a Personal Assistant, Software Developer or Security Expert to a
Tax and Accounts helper or a CAD Rendering artist. Pick one, then
**Commission** it: a name (checked free), model and effort, a picture, a team and a colour, and the accounts it may
use. Accounts are connected by you in Claude Code; the panel never stores them. Commission writes the agent file, a
seed brain and any missing skills, never over a file; **Undo** removes exactly what it wrote. **Make your own** sends
a request to your leader instead.

## Botify

![Botify](docs/botify-light.png)
*Botify: a pixel-art avatar from the picture inside the circle, made on your computer.*

In a member's avatar list choose **Create…**: paste, drop or choose a photo, and drag the circle onto the face.
Two styles:

- **Pixel** (the default): what is inside the circle, as pixel art. The preview follows the circle as you move it.
  Choose a grid of 24, 32 or 48 cells and 8 to 32 colours; tick **Dithering** for a speckled blend, or **Drop
  background** to leave out the plain area around the face (move **Background match** if it takes too much or too
  little).
- **Cartoon**: press **Botify** for a flat cartoon face, then adjust skin, hair, beard, eyes and glasses.

Press **Save as new avatar**. The photo never leaves the page; only the drawing is saved, as a new BOTIFY file in
the avatars folder.

## Teams, brains and safety

- **Teams:** **Create team**, a colour per team, sub-teams, and **Switch team** for a window that shows one team.
- **Brains:** each member's notes; the full view has a **Brain Folder** link.
- **Save team / Restore team** keep your members, pictures, brains and settings in one .zip. Updating the extension
  keeps all of them: nothing of yours lives in the install folder.
- **Nothing leaves your computer:** the panel reads local files and writes only its own members file, pictures and
  request files.

## Commands

| Command | What it does |
|---|---|
| `rebelBotSwarm.show` | Show the dashboard |
| `rebelBotSwarm.toggle` | Open or close the dashboard (Ctrl+Alt+S) |
| `rebelBotSwarm.spark` | OPEN: your leader's chat (a new one if it is not running) |
| `rebelBotSwarm.newChat` | New chat: always a new chat with your leader |
| `rebelBotSwarm.todo` | The To do list in its own tab |
| `rebelBotSwarm.startAgain` | Start the panel again when it has stopped |
| `rebelBotSwarm.openRequests` | Open the requests folder |
| `rebelBotSwarm.saveTeam` / `rebelBotSwarm.restoreTeam` | Save or restore your team |
| `rebelBotSwarm.setLeader` | Set the leader's name |
| `rebelBotSwarm.addTeam` / `rebelBotSwarm.showTeam` | Create a team / choose the team this window shows |
| `rebelBotSwarm.teamColour` / `rebelBotSwarm.deleteTeam` | Change a team's colour / delete a team |
| `rebelBotSwarm.connectWiki` | Connect your wiki, start one, or disconnect it |

## Settings

| Setting | What it is |
|---|---|
| `rebelBotSwarm.leaderName`, `rebelBotSwarm.leaderRole` | Your leader's name and role (set for you on first run) |
| `rebelBotSwarm.leaderSessionId` | Your leader's chat, if you want to fix it |
| `rebelBotSwarm.wikiFolder`, `rebelBotSwarm.wikiHub` | Your wiki or notes folder and its hub page (set with Start here > Connect your wiki) |
| `rebelBotSwarm.membersFile`, `rebelBotSwarm.avatarsFolder`, `rebelBotSwarm.requestsFolder`, `rebelBotSwarm.brainsFolder` | Where the panel keeps its files (empty = VS Code's storage) |
| `rebelBotSwarm.boardFile` | An optional team board (Markdown) |
| `rebelBotSwarm.todoFile` | An optional to-do list (Markdown) for the To do pane. Empty = the pane offers to start one |
| `rebelBotSwarm.todoTool` | An optional program that keeps that list, so that a new order is in it at once. Empty = your leader does it |
| `rebelBotSwarm.scope`, `rebelBotSwarm.showUnnamedSessions`, `rebelBotSwarm.agentCards` | Which sessions and agent files make cards |
| `rebelBotSwarm.privateMembers` | Members whose messages are hidden |
| `rebelBotSwarm.teams`, `rebelBotSwarm.roles`, `rebelBotSwarm.team` | Teams, roles, and the one team a window shows |
| `rebelBotSwarm.refreshSeconds` | How often the dashboard reads |
| `rebelBotSwarm.condenseTokens`, `rebelBotSwarm.condensePrompt` | When Compact is suggested, and its prompt |
| `rebelBotSwarm.decidePrompt`, `rebelBotSwarm.sparkPrompt` | The Decide and OPEN starter prompts |
| `rebelBotSwarm.skillLevelsFile`, `rebelBotSwarm.planLimitsFile` | The weekly skill levels file and the plan limits file (never estimated) |
| `rebelBotSwarm.stageNames` | Your own names for the five training stages, lowest first |
| `rebelBotSwarm.usageFile`, `rebelBotSwarm.metricsFile` | The usage file for the usage strip and the metrics file for Last 24 hours by member (never estimated) |

## Licence

MIT-style licence: see the LICENCE file in the extension.
