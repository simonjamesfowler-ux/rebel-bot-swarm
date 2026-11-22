# Rebel Bot Swarm

A dashboard in VS Code that shows your Claude Code sessions and their helpers as one team: who is working, who is
waiting for you, who talked to whom, and what it costs.

> **Unofficial add-on.** Rebel Bot Swarm is not made by, endorsed by or affiliated with Anthropic. It reads Claude
> Code's local session files, which are not a public interface and may change in any Claude Code update.

**What's new in 0.6.5:** the Swarm Leader is ready on first run; the Tokens pop-out shows your plan limits and
suggestions to decide on. See the [changelog](CHANGELOG.md).

## Install

1. Install **Claude Code** for VS Code.
2. Install **Rebel Bot Swarm** from the Extensions view.
3. Click **Swarm** in the status bar (bottom left), the **Rebel Bot Swarm** icon in the activity bar, or press
   **Ctrl+Alt+S** (command **Rebel Bot Swarm: Toggle dashboard**).

## First run: your Swarm Leader is already there

On first run the extension commissions a **Swarm Leader** for you: a team leader that routes jobs to members, keeps
the board, asks you one clear question at a time, and learns from its records. It has its own card, above all
teams. Click the card to rename it or pick its picture. If you already have a leader, nothing is changed.

Press **OPEN SWARM LEADER** (the button shows your leader's name) to talk to it in its own chat.

## The dashboard: OPEN and Decide

![The dashboard](https://raw.githubusercontent.com/simonjamesfowler-ux/rebel-bot-swarm/main/docs/dashboard-light.png)
*The dashboard: OPEN your leader, the team, and Decide on what waits for you.*

- **OPEN** opens your leader's chat, always the same tab.
- **Waiting for you** lists open questions from your board. **Decide** sends one to your leader's chat (as a
  request file it picks up); the item then shows "Sent to …".
- Cards light up while a member works, including work running in the background ("working · in background").

## Network view: the chain of command

![Network view](https://raw.githubusercontent.com/simonjamesfowler-ux/rebel-bot-swarm/main/docs/network-dark.png)
*Network view: who briefed whom, lit cards, live lines from the member who started each run.*

Tick **Network view**. Each live job draws a flowing line from the member who started it to the member doing it
(leader → team lead → member). A message sends a bright pulse along its line. Lines run under the cards and never
cross a face.

## Hover a card

![Hover card](https://raw.githubusercontent.com/simonjamesfowler-ux/rebel-bot-swarm/main/docs/hover-light.png)
*Hover a card: model and effort, skill level, brain and the latest lesson, tokens and context.*

Rest the mouse on a card (or tab to it) for its model and effort, a one-line description, its current job, today's
tokens and context size, its **skill level** (from your weekly skill levels file; "not measured" until there is
data), when its brain last changed with the latest lesson, and **+1 lesson** when it learns something. **Compact**
appears when a chat needs it, and such cards glow gold.

## Tokens: use, plan limits and suggestions

![Tokens pop-out](https://raw.githubusercontent.com/simonjamesfowler-ux/rebel-bot-swarm/main/docs/tokens-light.png)
*Tokens: today's use per member and model, your plan limits, and suggestions to decide on.*

**Tokens** shows today's tokens per member, read from the usage Claude Code writes in its transcripts, with the
model each used. Your **five-hour and weekly limits** show only if a status line script saves them to a file
(setting `rebelBotSwarm.planLimitsFile`); they are never estimated, and they grey out when older than 15 minutes.
**Suggestions** (a large chat, a long run, much re-read context, rising tokens per job, a limit near full) each carry
their numbers and a **Decide** button.

## + Recruit and Commission

![Recruit list](https://raw.githubusercontent.com/simonjamesfowler-ux/rebel-bot-swarm/main/docs/recruit-light.png)
*+ Recruit: pick a pre-trained team member.*

![Commission](https://raw.githubusercontent.com/simonjamesfowler-ux/rebel-bot-swarm/main/docs/commission-light.png)
*Commission: name, picture, team, colour and the accounts it may use.*

**+ Recruit** lists pre-trained Recruits (Personal Assistant, FOI Officer, Concept and Design, Software Developer,
Senior Engineer, Architect, Security Expert, Researcher and Data Analyst, Document Writer). Pick one, then
**Commission** it: a name (checked free), model and effort, a picture, a team and a colour, and the accounts it may
use. Accounts are connected by you in Claude Code; the panel never stores them. Commission writes the agent file, a
seed brain and any missing skills, never over a file; **Undo** removes exactly what it wrote. **Make your own** sends
a request to your leader instead.

## Botify

![Botify](https://raw.githubusercontent.com/simonjamesfowler-ux/rebel-bot-swarm/main/docs/botify-light.png)
*Botify: a cartoon avatar from a photo, made on your computer.*

In a member's avatar list choose **Create…**: paste, drop or choose a photo, drag the circle onto the face and press
**Botify**. Adjust skin, hair, beard, eyes and glasses, then save. The photo never leaves the page; only the drawing
is saved.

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
| `rebelBotSwarm.spark` | OPEN: your leader's chat |
| `rebelBotSwarm.openRequests` | Open the requests folder |
| `rebelBotSwarm.saveTeam` / `rebelBotSwarm.restoreTeam` | Save or restore your team |
| `rebelBotSwarm.setLeader` | Set the leader's name |
| `rebelBotSwarm.addTeam` / `rebelBotSwarm.showTeam` | Create a team / choose the team this window shows |
| `rebelBotSwarm.teamColour` / `rebelBotSwarm.deleteTeam` | Change a team's colour / delete a team |

## Settings

| Setting | What it is |
|---|---|
| `rebelBotSwarm.leaderName`, `rebelBotSwarm.leaderRole` | Your leader's name and role (set for you on first run) |
| `rebelBotSwarm.leaderSessionId` | Your leader's chat, if you want to fix it |
| `rebelBotSwarm.membersFile`, `rebelBotSwarm.avatarsFolder`, `rebelBotSwarm.requestsFolder`, `rebelBotSwarm.brainsFolder` | Where the panel keeps its files (empty = VS Code's storage) |
| `rebelBotSwarm.boardFile` | An optional team board (Markdown) |
| `rebelBotSwarm.scope`, `rebelBotSwarm.showUnnamedSessions`, `rebelBotSwarm.agentCards` | Which sessions and agent files make cards |
| `rebelBotSwarm.privateMembers` | Members whose messages are hidden |
| `rebelBotSwarm.teams`, `rebelBotSwarm.roles`, `rebelBotSwarm.team` | Teams, roles, and the one team a window shows |
| `rebelBotSwarm.refreshSeconds` | How often the dashboard reads |
| `rebelBotSwarm.condenseTokens`, `rebelBotSwarm.condensePrompt` | When Compact is suggested, and its prompt |
| `rebelBotSwarm.decidePrompt`, `rebelBotSwarm.sparkPrompt` | The Decide and OPEN starter prompts |
| `rebelBotSwarm.skillLevelsFile`, `rebelBotSwarm.planLimitsFile` | The weekly skill levels file and the plan limits file (never estimated) |

## Licence

See [LICENCE.md](LICENCE.md).
