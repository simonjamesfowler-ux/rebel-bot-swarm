// Rebel Bot Swarm - core reader. Reads Claude Code's local session files and an optional team board. No network.
// READ ONLY: <home>/.claude/sessions/*.json, <home>/.claude/projects/<project>/*.jsonl (tail reads of new bytes only)
// the board file you choose, <home>/.claude/agents/*.md (first bytes and the role text), and the helper (subagent)
// transcripts <project>/<session>/subagents/agent-*.jsonl + .meta.json (first and last bytes) for the working window.
// WRITES, only when you click Save in the panel: members.json (name and avatar on the panel, a backup first) and
// request files ("NEW MEMBER <time>.json", "EDIT MEMBER <time>.json") for your coordinator session. The extension
// passes the folders: VS Code's storage folder for this extension, or the folders you set. "Upload picture" copies one
// picture you choose into the avatars folder (new file name, never over a file). Never the agent files,
// the board or the session files. Works on Windows, macOS and Linux.
"use strict";
const fs = require("fs"), path = require("path"), os = require("os"), crypto = require("crypto");

const CLAUDE = path.join(os.homedir(), ".claude");
const SESSIONS = path.join(CLAUDE, "sessions");
const PROJECTS = path.join(CLAUDE, "projects");
const AGENTS = path.join(CLAUDE, "agents");
const FIRST_TAIL = 3000000, FEED_DAYS = 3, NAME_MAX = 60, JOB_MAX = 200, TASK_MAX = 300, ROLE_MAX = 6000, PIC_MAX = 5000000;
const STYLES = ["crew", "coord", "cad", "draught", "research", "cabinet", "teacher", "family", "books", "kitchen", "fitter", "postbot", "cleanbot", "tablet",
  "rc-pilot", "rc-mechanic", "rc-engineer", "rc-drafter", "rc-commander", "rc-admin", "rc-researcher", "rc-teacher", "rc-assistant", "rc-navigator", "rc-droid", "rc-scout"];   // rc- = Rebel crew
const PIC_TYPES = [".png", ".jpg", ".jpeg", ".webp", ".svg"];
const UPLOAD_TYPES = [".png", ".jpg", ".jpeg", ".webp"], UPLOAD_MAX = 2000000;
const FOLD = process.platform === "win32" || process.platform === "darwin";   // case-insensitive file systems
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const p2 = n => String(n).padStart(2, "0");
const fmt = d => `${p2(d.getDate())} ${MON[d.getMonth()]} ${p2(d.getHours())}:${p2(d.getMinutes())}`;
const normDir = p => { let r = path.resolve(String(p || "")).replace(/[\\/]+$/, ""); return FOLD ? r.toLowerCase() : r; };

const offsets = new Map(), feed = new Map(), titles = new Map(), lastMembers = new Map();

function expandHome(p) {
  p = String(p || "").trim();
  return p === "~" ? os.homedir() : p.startsWith("~/") || p.startsWith("~\\") ? path.join(os.homedir(), p.slice(2)) : p;
}

function pidAlive(pid) {
  try { process.kill(Number(pid), 0); return true; } catch (e) { return e.code === "EPERM"; }
}

function liveSessions() {
  const out = {};
  let names = [];
  try { names = fs.readdirSync(SESSIONS); } catch (e) { return out; }
  for (const n of names) {
    if (!n.endsWith(".json")) continue;
    let d;
    try { d = JSON.parse(fs.readFileSync(path.join(SESSIONS, n), "utf8")); } catch (e) { continue; }
    if (!d || !d.sessionId || !pidAlive(d.pid || 0)) continue;
    out[d.sessionId] = d;
  }
  return out;
}

// Board (optional, Markdown): "## Sessions" (or "## Members") table | name | job |, "## Files being edited" table
// | file | session | since |, a "## ... slot" table with a "Holder" row, and "## Waiting ..." bullet list.
function board(file) {
  const empty = { sessions: [], files: [], holder: "", waiting: [], log: [], found: false };
  if (!file) return empty;
  let text;
  try { text = fs.readFileSync(file, "utf8"); } catch (e) { return empty; }
  const parts = [];
  for (const chunk of ("\n" + text).split(/\r?\n## /).slice(1)) {
    const nl = chunk.indexOf("\n");
    parts.push([(nl < 0 ? chunk : chunk.slice(0, nl)).trim().toLowerCase(), nl < 0 ? "" : chunk.slice(nl + 1)]);
  }
  const section = test => (parts.find(([t]) => test(t)) || ["", ""])[1];
  const table = sec => {
    const rows = [];
    for (const line of sec.split(/\r?\n/)) {
      if (line.startsWith("|") && !/^\|\s*-/.test(line)) rows.push(line.trim().replace(/^\||\|$/g, "").split("|").map(c => c.trim()));
    }
    return rows.slice(1);
  };
  let holder = "";
  for (const c of table(section(t => t.includes("slot")))) if (c.length > 1 && c[0].toLowerCase().startsWith("holder")) holder = c[1];
  if (/^\(?(free|none|empty|-)?\)?$/i.test(holder.trim())) holder = "";
  const waiting = section(t => t.startsWith("waiting")).split(/\r?\n/).filter(l => l.startsWith("- ")).map(l => l.slice(2).trim())
    .filter(w => w && !/^\(?nothing\)?$/i.test(w) && !/^~~/.test(w) && !/^\[x\]/i.test(w) && !/^(done|closed)\b/i.test(w));
  // only top-level "- " bullets count: indented sub-lines, struck (~~), ticked ([x]) and DONE items are not open
  // "## Log": "- 21 Nov 14:05 Name: text" (the time is optional); newest lines last
  const log = [];
  for (const l of section(t => t === "log" || t.startsWith("log ")).split(/\r?\n/)) {
    const m = /^- +(\d{1,2} [A-Za-z]{3}(?: \d{4})?)(?:,? ~?(\d{1,2}:\d{2}))? +([^:]{1,48}?): +(.+)$/.exec(l.trim());
    if (m) log.push({ date: m[1] + (m[2] ? " " + m[2] : ""), who: m[3].trim(), text: m[4].slice(0, 300) });
    else if (l.startsWith("- ")) log.push({ date: "", who: "", text: l.slice(2).trim().slice(0, 300) });
  }
  return { log, sessions: table(section(t => t === "sessions" || t === "members")).filter(c => c.length >= 2),
           files: table(section(t => t.startsWith("files being edited"))).filter(c => c.length >= 3), holder, waiting, found: true };
}

function titleOf(file) {
  const key = Buffer.from('"customTitle":"');
  let fd;
  try {
    fd = fs.openSync(file, "r");
    let end = fs.fstatSync(fd).size;
    while (end > 0) {
      const start = Math.max(0, end - (1 << 20)), len = end - start + Math.min(key.length + 400, fs.fstatSync(fd).size - end);
      const buf = Buffer.alloc(len);
      fs.readSync(fd, buf, 0, len, start);
      const i = buf.lastIndexOf(key);
      if (i >= 0) { const j = buf.indexOf(0x22, i + key.length); if (j > 0) return buf.slice(i + key.length, j).toString("utf8"); }
      end = start;
    }
  } catch (e) { /* no title */ } finally { if (fd !== undefined) fs.closeSync(fd); }
  return "";
}

// Claude Code keeps each project's transcripts in <home>/.claude/projects/<folder path with non-letters as "-">
function projectDirs(scope, folders) {
  let names = [];
  try { names = fs.readdirSync(PROJECTS); } catch (e) { return []; }
  if (scope === "all") return names.map(n => path.join(PROJECTS, n));
  const want = new Set(folders.map(f => path.resolve(f).replace(/[\\/]+$/, "").replace(/[^A-Za-z0-9]/g, "-").toLowerCase()));
  return names.filter(n => want.has(n.toLowerCase())).map(n => path.join(PROJECTS, n));
}

function scanFeed(dirs) {
  const cutoff = Date.now() - FEED_DAYS * 86400000;
  for (const dir of dirs) {
    let names = [];
    try { names = fs.readdirSync(dir); } catch (e) { continue; }
    for (const fn of names) {
      if (!fn.endsWith(".jsonl")) continue;
      const file = path.join(dir, fn);
      let st;
      try { st = fs.statSync(file); } catch (e) { continue; }
      if (st.mtimeMs < cutoff) continue;
      const sid = fn.slice(0, -6);
      let start = offsets.get(file);
      if (start === undefined) { start = Math.max(0, st.size - FIRST_TAIL); titles.set(sid, titleOf(file)); }
      if (st.size <= start) { offsets.set(file, st.size); continue; }
      const buf = Buffer.alloc(st.size - start);
      try { const fd = fs.openSync(file, "r"); try { fs.readSync(fd, buf, 0, buf.length, start); } finally { fs.closeSync(fd); } }
      catch (e) { continue; }
      const lastNl = buf.lastIndexOf(0x0a);
      if (lastNl < 0) continue;
      offsets.set(file, start + lastNl + 1);
      for (const line of buf.slice(0, lastNl).toString("utf8").split("\n")) {
        if (!line.includes('"name":"SendMessage"')) continue;
        let e;
        try { e = JSON.parse(line); } catch (x) { continue; }
        if (e.type !== "assistant" || !e.timestamp) continue;
        for (const item of ((e.message || {}).content || [])) {
          if (item && item.type === "tool_use" && item.name === "SendMessage") {
            const inp = item.input || {}, msg = String(inp.message || "").trim();
            if (msg) feed.set(item.id || e.uuid, { dir, ts: e.timestamp, from_sid: sid, to_raw: String(inp.to || ""), first: msg.split(/\r?\n/)[0].slice(0, 220) });
          }
        }
      }
    }
  }
}

function member(name, job, d, sid, b) {
  let st = "closed", since = "", extra = "";
  if (d) {
    st = { busy: "working", idle: "idle", waiting: "waiting for you" }[d.status] || d.status || "idle";
    since = d.statusUpdatedAt ? fmt(new Date(d.statusUpdatedAt)) : "";
    extra = d.waitingFor || "";
  }
  const first = name.split(" - ")[0].split(" (")[0].toLowerCase();
  const files = b.files.filter(c => first && c[1].toLowerCase().includes(first)).map(c => c[0]);
  const hm = /^\s*\*\*(.+?)\*\*/.exec(b.holder) || /^\s*([A-Za-z][A-Za-z0-9 \-]+)/.exec(b.holder);
  const holder = hm ? hm[1].toLowerCase() : "";
  return { name, status: st, since, extra, job, files, slot: !!(first && holder.startsWith(first)), sid: sid || "",
           colour: "#" + crypto.createHash("md5").update(first).digest("hex").slice(0, 6), pic: "" };
}

function ownPictures(dir) {
  const out = {};
  if (!dir) return out;
  let names = [];
  try { names = fs.readdirSync(dir); } catch (e) { return out; }
  for (const fn of names) {
    const ext = path.extname(fn).toLowerCase(), p = path.join(dir, fn);
    if (!PIC_TYPES.includes(ext)) continue;
    try { const st = fs.lstatSync(p); if (st.isFile() && st.size <= PIC_MAX) out[path.basename(fn, path.extname(fn)).trim().toLowerCase()] = { p, v: Math.floor(st.mtimeMs) }; }
    catch (e) { continue; }
  }
  return out;
}

// ---- agent files <home>/.claude/agents/*.md (first 2000 bytes). A member matches its agent file by (1) "agent" in the
// members file, (2) the file name or its "name:" line, (3) the leading name of its "description:" line
// ("Ada Lovelace, the ..."). Keys are slugs: "Mary-Ann Smith - Drawings" -> "mary-ann-smith" and "mary-ann".
const slug = x => String(x || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
const agentCache = new Map();
function readPart(p, start, len) {
  const fd = fs.openSync(p, "r");
  try { const b = Buffer.alloc(len); return b.slice(0, fs.readSync(fd, b, 0, len, start)).toString("utf8"); } finally { fs.closeSync(fd); }
}
function agentIndex(dir) {
  if (!dir) return [];
  let names = [];
  try { names = fs.readdirSync(dir).filter(f => f.toLowerCase().endsWith(".md")).sort(); } catch (e) { return []; }
  const out = [];
  for (const fn of names) {
    const p = path.join(dir, fn);
    let st;
    try { st = fs.lstatSync(p); if (!st.isFile()) continue; } catch (e) { continue; }
    const c = agentCache.get(p);
    if (c && c.m === st.mtimeMs) { out.push(c.a); continue; }
    let head = "";
    try { head = readPart(p, 0, 2000); } catch (e) { continue; }
    const fm = /^---\r?\n([\s\S]*?)\r?\n---/.exec(head), f = fm ? fm[1] : "";
    const field = k => ((new RegExp("^" + k + ":[ \\t]*(.+)$", "m").exec(f) || [])[1] || "").trim().replace(/^["']|["']$/g, "");
    const base = fn.slice(0, -3), nm = field("name"), desc = field("description");
    const lead = (/^([A-Z0-9][\w'-]*(?: [A-Z0-9][\w'-]*){0,3})(?:,| -| \(| is )/.exec(desc) || [])[1] || "";
    const a = { file: p, base, name: nm || base, lead, desc: desc.slice(0, JOB_MAX), memory: field("memory").toLowerCase(), model: field("model"), effort: field("effort"), maxTurns: Number(field("maxTurns")) || 0,
                keys: [...new Set([slug(base), slug(nm), slug(lead)].filter(Boolean))] };
    agentCache.set(p, { m: st.mtimeMs, a });
    out.push(a);
  }
  return out;
}
function memberKeys(name) {
  const head = String(name).split(" - ")[0].split(" (")[0].trim();
  return [...new Set([slug(head), slug(head.split(/\s+/)[0])].filter(Boolean))];
}
const squeeze = k => k.replace(/-/g, "");
const MATCH_TESTS = [
  (m, k) => m === k,
  (m, k) => m.startsWith(k + "-") || k.startsWith(m + "-"),
  (m, k) => squeeze(m) === squeeze(k),
  (m, k) => { const a = squeeze(m), b = squeeze(k); return Math.min(a.length, b.length) >= 3 && (a.startsWith(b) || b.startsWith(a)); }];
/** The agent file for a member name (or null). wanted = the "agent" value from the members file, if any. */
function matchAgent(name, idx, wanted) {
  if (!idx || !idx.length) return null;
  if (wanted) { const w = slug(String(wanted).replace(/\.md$/i, "")); const a = idx.find(x => x.keys.includes(w)); if (a) return a; }
  const mk = memberKeys(name);
  for (const t of MATCH_TESTS) for (const m of mk) { const a = idx.find(x => x.keys.some(k => t(m, k))); if (a) return a; }
  return null;
}

// ---- working window: helper (subagent) transcripts <project>/<session>/subagents/agent-*.jsonl and their .meta.json
// ({agentType, description, finished}). Read: the first 6000 bytes (the brief) and the last 256 KB (steps, hand-back).
const BG_IDLE = 1800, BG_MAX = 6 * 3600, BG_QUIET = 60;   // 0.6.3 30 min of nothing with nothing open; 6 h cap with a call open; quiet = in background
/** 0.6.3 what a transcript is still waiting for: tool calls with no result yet, and background tasks with no completion
 * notice. tail = the last part of a .jsonl file. Returns { open, bg }. */
function openWork(tail) {
  const calls = new Set(), bgs = new Set();
  for (const line of String(tail || "").split("\n")) {
    if (line.includes('"tool_use"') && line.includes('"type":"assistant"')) { for (const m of line.matchAll(/"type":"tool_use","id":"([^"]+)"/g)) calls.add(m[1]); }
    if (line.includes('"tool_result"')) {
      for (const m of line.matchAll(/"tool_use_id":"([^"]+)"/g)) calls.delete(m[1]);
      for (const m of line.matchAll(/running in background with ID: ([A-Za-z0-9_-]+)/g)) bgs.add(m[1]);
    }
    if (line.includes("task-id")) for (const m of line.matchAll(/<task-id>([A-Za-z0-9_-]+)<\/task-id>[\s\S]{0,400}?<status>(completed|failed|killed|cancelled|stopped)<\/status>/g)) bgs.delete(m[1]);
  }
  return { open: calls.size > 0, bg: bgs.size > 0 };
}
const HELPER_SECS = 120, RUN_SECS = 900, ACT_HOURS = 24, ACT_FILES = 60, ACT_TAIL = 262144, STEP_MAX = 160, LINE_MAX = 220;
const actCache = new Map();
const oneLine = (t, n) => { const l = String(t || "").split(/\r?\n/).map(x => x.trim()).find(Boolean) || ""; return l.length > n ? l.slice(0, n - 1) + "…" : l; };
function jsonString(raw) {
  raw = raw.slice(0, 3000).replace(/\\(u[0-9a-fA-F]{0,3})?$/, "");
  try { return JSON.parse('"' + raw + '"'); } catch (e) { return ""; }
}
function stepText(item) {
  const i = item.input || {};
  if (typeof i.description === "string" && i.description.trim()) return i.description.trim();
  const f = [i.file_path, i.path, i.notebook_path, i.pattern, i.url, i.query].find(x => typeof x === "string" && x);
  return item.name + (f ? " " + (/[\\/]/.test(f) && !/^https?:/.test(f) ? path.basename(f) : f) : "");
}
function helperInfo(p, st) {
  const c = actCache.get(p);
  if (c && c.m === st.mtimeMs && c.s === st.size) return c.i;
  let meta = null;
  try { meta = JSON.parse(fs.readFileSync(p.replace(/\.jsonl$/, ".meta.json"), "utf8")); } catch (e) { meta = null; }
  let head = "", tail = "";
  try { head = readPart(p, 0, 6000); tail = st.size > 6000 ? readPart(p, Math.max(0, st.size - ACT_TAIL), Math.min(ACT_TAIL, st.size)) : head; }
  catch (e) { return null; }
  const bm = /"content":"((?:[^"\\]|\\.)*)/.exec(head), brief = bm ? jsonString(bm[1]) : "";
  const tm = /"timestamp":"([^"]+)"/.exec(head), you = (/\bYou are ([A-Z][\w'-]*(?: [A-Z][\w'-]*)?)/.exec(brief) || [])[1] || "";
  const steps = [];
  let handback = null, lastText = null, lastTs = "", resumeTs = "";
  const lines = tail.split("\n");
  if (st.size > ACT_TAIL) lines.shift();
  for (const line of lines) {
    // 0.5.5: a user line with words (not only tool results) is a new message to the helper: a resume (SendMessage)
    if (!line.includes('"type":"assistant"') && !line.includes('"type":"user"')) continue;
    let e;
    try { e = JSON.parse(line); } catch (x) { continue; }
    if (e && e.type === "user" && e.timestamp) {
      const c = (e.message || {}).content;
      if (typeof c === "string" ? c.trim() : Array.isArray(c) && c.some(x => x && x.type === "text" && String(x.text || "").trim())) resumeTs = e.timestamp;
      continue;
    }
    if (!e || e.type !== "assistant" || !e.timestamp) continue;
    lastTs = e.timestamp;
    for (const item of ((e.message || {}).content || [])) {
      if (!item) continue;
      if (item.type === "tool_use" && item.name === "SubagentHandback") handback = { ts: e.timestamp, text: String((item.input || {}).message || "") };
      else if (item.type === "tool_use") steps.push({ ts: e.timestamp, text: oneLine(stepText(item), STEP_MAX) });
      else if (item.type === "text" && String(item.text || "").trim()) lastText = { ts: e.timestamp, text: item.text };
    }
  }
  const m = meta && typeof meta === "object" ? meta : {};
  const hb = handback || (m.finished === true && lastText) || null;
  // 0.5.5: finished only when the hand-back (or, with meta "finished", the last text) is the LATEST thing: no later
  // step and no later resume. A helper resumed with SendMessage keeps its old hand-backs in the tail and is working.
  const latest = x => !!x && x.ts >= lastTs && !(resumeTs && resumeTs > x.ts);
  const finished = latest(handback) || (m.finished === true && latest(lastText));
  const ow = openWork(tail);
  const i = { open: ow.open, bg: ow.bg, parentAgentId: typeof m.parentAgentId === "string" ? m.parentAgentId : "", agentType: typeof m.agentType === "string" ? m.agentType : "", builtIn: m.isBuiltIn === true, hasMeta: !!meta,
              task: typeof m.description === "string" ? oneLine(m.description, LINE_MAX) : "", finished,
              you, brief: oneLine(brief, LINE_MAX), briefTs: tm ? tm[1] : "", steps: steps.slice(-6), lastTs,
              handback: hb ? { ts: hb.ts, text: oneLine(hb.text, LINE_MAX) } : null };
  actCache.set(p, { m: st.mtimeMs, s: st.size, i });
  return i;
}
function helperFiles(dirs) {
  const out = [], cutoff = Date.now() - ACT_HOURS * 3600000;
  for (const dir of dirs) {
    let sess = [];
    try { sess = fs.readdirSync(dir); } catch (e) { continue; }
    for (const s of sess) {
      const sub = path.join(dir, s, "subagents");
      let files = [];
      try { files = fs.readdirSync(sub); } catch (e) { continue; }
      for (const fn of files) {
        if (!fn.endsWith(".jsonl")) continue;
        const p = path.join(sub, fn);
        try { const st = fs.statSync(p); if (st.isFile() && st.mtimeMs >= cutoff) out.push({ p, st, parent: s }); } catch (e) { continue; }
      }
    }
  }
  return out.sort((a, b) => b.st.mtimeMs - a.st.mtimeMs).slice(0, ACT_FILES);
}
/** 0.5.3: helpers started from a session in ANY other project folder (~/.claude/projects/*), so a card lights
 *  wherever the coordinator's session was started. Stat only; a file is kept (and later read) only when it was
 *  written inside the window: RUN_SECS when Claude Code wrote a .meta.json beside it (seen in the folder listing, no
 *  extra read), else HELPER_SECS. skip = the project folders helperFiles already reads. */
function runningElsewhere(skip) {
  const out = [], now = Date.now();
  let names = [];
  try { names = fs.readdirSync(PROJECTS); } catch (e) { return out; }
  for (const n of names) {
    const dir = path.join(PROJECTS, n);
    if (skip.has(dir)) continue;
    let sess = [];
    try { sess = fs.readdirSync(dir); } catch (e) { continue; }
    for (const s of sess) {
      if (s.endsWith(".jsonl")) continue;
      const sub = path.join(dir, s, "subagents");
      let files = [];
      try { files = fs.readdirSync(sub); } catch (e) { continue; }
      for (const fn of files) {
        if (!fn.endsWith(".jsonl")) continue;
        const p = path.join(sub, fn), secs = files.includes(fn.replace(/\.jsonl$/, ".meta.json")) ? BG_MAX : HELPER_SECS;   // 0.6.3 a quiet run may still be open
        try { const st = fs.statSync(p); if (st.isFile() && st.mtimeMs >= now - secs * 1000) out.push({ p, st, parent: s, elsewhere: true }); } catch (e) { continue; }
      }
    }
  }
  return out;
}
/** The card for a helper's agentType when no agent file matched: the card id equal to the type ("dev-2"), else the
 *  type's first part ("ada-lovelace" -> "ada", "red-leader" -> "red"). */
function cardForType(members, type) {
  const t = String(type || "").trim().toLowerCase();
  if (!t) return null;
  const head = t.split(/[-_\s]+/)[0];
  return members.find(m => memberId(m.name) === t) || (head ? members.find(m => firstWord(m.name) === head) : null) || null;
}
const firstWord = n => (String(n).split(" - ")[0].split(" (")[0].trim().split(/\s+/)[0] || "").toLowerCase();
function addAgentCards(members, mk, idx, wantedOf) {
  for (const a of idx) {
    if (members.some(m => matchAgent(m.name, idx, wantedOf(m.name)) === a)) continue;
    const n = a.base.toLowerCase();
    members.push(mk(n[0].toUpperCase() + n.slice(1), a.desc));
  }
}

/** cfg: {boardFile, privateMembers[], scope: "workspace"|"all", workspaceFolders[], avatarsFolder, membersFile, agentCards}
 *  picUri(path) -> link the webview may load (only inside avatarsFolder). */
/** 0.7.12 board log lines, newest first by their own date (a board may add new lines at the top or at the bottom). A line with no
 * date goes with the line before it; no year = the last time that day came round. */
function sortLog(log, now) {
  const n = new Date(now || Date.now()); let prev = 0;
  return log.map((l, i) => {
    const m = /^(\d{1,2}) ([A-Za-z]{3})(?: (\d{4}))?(?: (\d{1,2}):(\d{2}))?$/.exec(l.date || ""), mon = m ? MON.findIndex(x => x.toLowerCase() === m[2].toLowerCase()) : -1;
    if (mon >= 0) { let d = new Date(m[3] ? +m[3] : n.getFullYear(), mon, +m[1], +(m[4] || 0), +(m[5] || 0)); if (!m[3] && d - n > 86400000) d.setFullYear(d.getFullYear() - 1); prev = d.getTime(); }
    return { l, i, t: prev };
  }).sort((a, b) => b.t - a.t || a.i - b.i).map(x => x.l);
}
function buildState(cfg, picUri) {
  cfg = cfg || {};
  const scope = cfg.scope === "all" ? "all" : "workspace", folders = cfg.workspaceFolders || [];
  const live = liveSessions(), b = board(expandHome(cfg.boardFile));
  const want = new Set(folders.map(normDir)), teamLive = {};
  for (const [sid, d] of Object.entries(live)) if (scope === "all" || want.has(normDir(d.cwd))) teamLive[sid] = d;
  const sockets = {}, names = {};
  for (const [sid, d] of Object.entries(live)) { if (d.messagingSocketPath) sockets[d.messagingSocketPath] = d.name || ""; names[sid] = d.name || ""; }
  const dirs = projectDirs(scope, folders), inScope = new Set(dirs);
  scanFeed(dirs);
  const rows = [], settings = loadSettings(cfg.membersFile);
  // 0.7.13 one card for each member: the leader's chat (LEADER WATCH) and the chats in members.json "sessions" and
  // "sessionTitles" have an owner, so they never make a card of their own, whatever their titles say
  const lname = String(cfg.leaderName || "").trim().slice(0, NAME_MAX), lid = lname ? memberId(lname) : "", note = leaderWatch(cfg.requestsFolder), noteSid = note && lid ? note.sessionId : "";
  const list = x => Array.isArray(x) ? x.filter(y => typeof y === "string" && y.trim()) : [], owners = {};
  for (const sid of Object.keys(teamLive)) {
    const all = Object.entries(settings), t = all.some(([, s]) => list(s.sessionTitles).length) ? String(titles.get(sid) || sessionTitle(sid) || teamLive[sid].name || "").toLowerCase() : "";
    const o = sid === noteSid ? [lid] : all.find(([, s]) => list(s.sessions).includes(sid)) || (t && all.find(([, s]) => list(s.sessionTitles).some(w => t.startsWith(w.trim().toLowerCase()))));
    if (o) owners[sid] = o[0];
  }
  const boardIds = new Set(b.sessions.map(c => memberId(c[0].replace(/\*/g, ""))));
  for (const cells of b.sessions) {
    const label = cells[0].replace(/\*/g, ""), key = label.split(" (")[0].trim();
    if (!key) continue;
    const id = memberId(key), sids = Object.keys(teamLive), free = sid => !owners[sid] || owners[sid] === id || !boardIds.has(owners[sid]);
    const match = (id === lid && sids.find(sid => sid === noteSid)) || sids.find(sid => { const n = teamLive[sid].name; return n && free(sid) && (n === key || label.includes(n)); });
    rows.push([key, cells[1], match, !!match && teamLive[match].name !== key]);
  }
  const keep = new Set(rows.filter(r => r[2] && r[3]).map(r => r[2]));
  const members = [], used = new Set();
  for (const [key, job, match, renamed] of rows) {
    if (match && keep.has(match) && !renamed) continue;
    members.push(member(key, job, teamLive[match], match, b));
    if (match) used.add(match);
  }
  // a session that still has its default title (the folder slug, e.g. "my-project" or "my-project-e4") and is not on
  // the board is hidden unless showUnnamedSessions is on
  const slugs = new Set([...folders, ...Object.values(teamLive).map(d => d.cwd || "")].map(p => path.basename(String(p || "")).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")).filter(Boolean));
  const unnamed = d => { const n = String(d.name || "").trim().toLowerCase(); if (!n) return true; const base = n.replace(/-[0-9a-z]{1,8}$/, ""); return slugs.has(n) || slugs.has(base); };
  const own = (d, sid) => { if (cfg.showUnnamedSessions || !unnamed(d)) members.push(member(d.name || sid.slice(0, 8), b.found ? "(not on the board)" : "", d, sid, b)); };
  for (const [sid, d] of Object.entries(teamLive)) if (!used.has(sid) && !owners[sid]) own(d, sid);
  const idx = agentIndex(cfg.agentsDir === undefined ? AGENTS : cfg.agentsDir);
  const wantedOf = n => { const s = settings[memberId(n)]; return s && typeof s.agent === "string" ? s.agent : ""; };
  if (cfg.agentCards) addAgentCards(members, (n, j) => member(n, j, null, null, b), idx, wantedOf);
  // 0.5.1: a card made with Add team member (members.json "added") shows at once, until the board has a row for it
  for (const [k, s] of Object.entries(settings)) {
    const a = s.added;
    if (!a || typeof a !== "object" || typeof a.name !== "string" || !a.name.trim() || memberId(a.name) !== k) continue;
    if (members.some(m => memberId(m.name) === k)) continue;
    const m = member(a.name.trim().slice(0, NAME_MAX), typeof a.job === "string" ? a.job.slice(0, JOB_MAX) : "", null, null, b);
    m.extra = "new: waiting for your coordinator to set it up"; m.added = true;
    members.push(m);
  }
  // the team leader (setting leaderName): the card with that name or edit-panel name, else the row whose job says
  // coordinator or leader, else a new ready card
  let leader = null;
  if (lid) {
    const shown = m => { const s = settings[memberId(m.name)]; return s && typeof s.name === "string" ? s.name.trim().toLowerCase() : ""; };
    leader = members.find(m => memberId(m.name) === lid || shown(m) === lname.toLowerCase())
      || members.find(m => /coordinat|\bleader\b|\blead\b/i.test(m.job || "")) || null;
    if (!leader) { leader = member(lname, String(cfg.leaderRole || "the team leader and coordinator").slice(0, JOB_MAX), null, null, b); members.unshift(leader); }
  }
  // 0.7.13 a chat with an owner joins that card: as its chat if it has none, else as one more of its chats
  const joined = [];
  const join = (m, sid) => { joined.push([sid, m]); if (m.sid) return; const n = member(m.name, m.job, teamLive[sid], sid, b); m.sid = sid; m.status = n.status; m.since = n.since; m.extra = n.extra || m.extra; };
  for (const [sid, d] of Object.entries(teamLive)) if (!used.has(sid) && owners[sid]) {
    const m = sid === noteSid ? leader : members.find(x => memberId(x.name) === owners[sid]);
    if (m) join(m, sid); else own(d, sid);
  }
  // and never two cards with one id: the first stays, and takes the chat of the other
  const first = new Map();
  for (const m of members.splice(0)) {
    const k = memberId(m.name), f = first.get(k);
    if (!f) { first.set(k, m); members.push(m); continue; }
    if (m.sid && m.sid !== f.sid) join(f, m.sid);
    if (m === leader) leader = f;
  }
  // the agent file of the Swarm Leader Recruit is the leader's own job: no second card, unless it has a row or settings of its own
  const sl = leader ? members.findIndex(m => m !== leader && !m.sid && !m.added && memberId(m.name) === "swarm-leader" && !settings["swarm-leader"] && !boardIds.has("swarm-leader")) : -1;
  if (sl >= 0) members.splice(sl, 1);
  for (const m of members) { m.leader = m === leader; if (m.status === "closed") m.status = "ready"; }
  const teamDefs = teamList(cfg.teams), roleDefs = roleList(cfg.roles, cfg.recruitsDir);
  const avDir = expandHome(cfg.avatarsFolder), pics = ownPictures(avDir), files = picFiles(avDir), choices = [];
  if (picUri) for (const f of Object.keys(files)) choices.push({ file: f, url: picUri(files[f].p) + "?v=" + files[f].v });
  lastMembers.clear();
  for (const m of members) {
    const mid = memberId(m.name), st = settings[mid] || {};
    m.id = mid; m.style = ""; m.display = (typeof st.name === "string" && st.name.length > 0 && st.name.length <= NAME_MAX) ? st.name : "";
    if (/^#[0-9a-f]{6}$/i.test(String(st.colour || ""))) m.colour = st.colour;   // 0.6.0 colour chosen at commissioning
    m.recruit = typeof st.recruit === "string" ? st.recruit : ""; m.accountsPending = Array.isArray(st.accountsPending) ? st.accountsPending.filter(x => typeof x === "string").slice(0, 6) : [];
    const tm = typeof st.team === "string" ? teamDefs.find(t => t.name.toLowerCase() === st.team.toLowerCase()) : null;
    m.team = tm ? tm.name : ""; m.role = typeof st.role === "string" && roleDefs.includes(st.role) ? st.role : ""; m.teamLead = false;
    m.rev = memberRev(settings[mid]);
    const ag = matchAgent(m.name, idx, wantedOf(m.name));
    m.agent = ag ? ag.base : "";
    lastMembers.set(mid, { name: m.name, wanted: wantedOf(m.name) });
    const av = typeof st.avatar === "string" ? st.avatar : "";
    m.avatar = (av.startsWith("style:") && STYLES.includes(av.slice(6))) || (av.startsWith("pic:") && files[av.slice(4)]) ? av : "auto";
    if (m.avatar.startsWith("style:")) { m.style = m.avatar.slice(6); continue; }
    if (m.avatar.startsWith("pic:")) { const c = choices.find(x => x.file === m.avatar.slice(4)); m.pic = c ? c.url : ""; continue; }
    const n = m.name.trim().toLowerCase(), keys = [n, n.split(" - ")[0].split(" (")[0].trim(), n.split(/\s+/)[0]];
    const hit = keys.map(k => k && pics[k]).find(Boolean);
    if (hit && picUri) m.pic = picUri(hit.p) + "?v=" + hit.v;
  }
  const priv = (cfg.privateMembers || []).map(s => String(s).trim().toLowerCase()).filter(Boolean);
  const isPriv = n => priv.some(p => String(n || "").toLowerCase().includes(p));
  for (const m of members) m.private = isPriv(m.name) || isPriv(m.display);
  const teams = teamGroups(members, teamDefs);
  const privSids = new Set(members.filter(m => m.sid && m.private).map(m => m.sid));
  const titleNames = {};
  for (const sid of new Set([...titles.keys(), ...Object.keys(names)])) titleNames[sid] = names[sid] || titles.get(sid) || sid.slice(0, 8);
  for (const m of members) if (m.sid) titleNames[m.sid] = m.name;
  // 0.5.8 the leader's own chat (LEADER WATCH) speaks for the leader's card, whatever its tab is called
  const lw = note, lsid = lw ? lw.sessionId : "", lcard = members.find(m => m.leader) || null;
  if (lsid && lcard) titleNames[lsid] = lcard.display || lcard.name;
  // 0.5.9 a member's own chats (members.json "sessions" ids, "sessionTitles" title starts): they speak for its card
  const chatIds = new Map(), chatTitles = [], titleCache = new Map();
  for (const m of members) {
    const st = settings[m.id] || {};
    for (const sid of Array.isArray(st.sessions) ? st.sessions : []) if (/^[0-9a-f-]{36}$/i.test(String(sid))) chatIds.set(String(sid), m);
    for (const t of Array.isArray(st.sessionTitles) ? st.sessionTitles : []) if (typeof t === "string" && t.trim()) chatTitles.push([t.trim().toLowerCase(), m]);
  }
  for (const [sid, m] of joined) if (!chatIds.has(sid)) chatIds.set(sid, m);
  const chatOwner = sid => {
    if (!sid) return null;
    if (lsid && sid === lsid && lcard) return lcard;
    if (chatIds.has(sid)) return chatIds.get(sid);
    if (!chatTitles.length) return null;
    if (!titleCache.has(sid)) titleCache.set(sid, String(titles.get(sid) || sessionTitle(sid) || "").toLowerCase());
    const t = titleCache.get(sid), hit = t && chatTitles.find(([w]) => t.startsWith(w));
    return hit ? hit[1] : null;
  };
  for (const f of feed.values()) { const o = chatOwner(f.from_sid); if (o) titleNames[f.from_sid] = o.display || o.name; }
  const byName = n => { const f = firstWord(n); return members.find(m => m.name === n || m.display === n) || members.find(m => f && firstWord(m.name) === f) || null; };
  const msgs = gitNewsFeed(cfg.requestsFolder);   // {ts, from, to, text, kind, fromId?, toId?, decide?}
  // helpers (subagents): who works now, their steps, the brief from the coordinator and the hand-back
  const working = [], steps = [], helperIds = {}, busyParents = new Set(), liveLinks = [], liveRuns = [], runCards = {};
  // 0.6.2 a card's own chats light it: busy, or written in the last 60 s (leader chat, members.json "sessions")
  const CHAT_RECENT = 60000, chatFile = sid => { for (const d of dirs) { const f = path.join(d, sid + ".jsonl"); if (fs.existsSync(f)) return f; }
    try { for (const d of fs.readdirSync(PROJECTS)) { const f = path.join(PROJECTS, d, sid + ".jsonl"); if (fs.existsSync(f)) return f; } } catch (e) { /* none */ } return ""; };
  const chatBusy = sid => { const d = live[sid]; if (!d) return 0; if (d.status === "busy") return Date.now();
    try { const f = chatFile(sid), st = fs.statSync(f), t = st.mtimeMs, age = Date.now() - t;
      if (age < CHAT_RECENT) return t;
      if (age < BG_MAX * 1000) { const ow = openWork(readPart(f, Math.max(0, st.size - ACT_TAIL), Math.min(ACT_TAIL, st.size))); if (ow.open || ow.bg) return -t; }   // waiting on its own background work
      return 0; } catch (e) { return 0; } };
  const ownChats = [];
  if (lsid && lcard) ownChats.push([lsid, lcard]);
  for (const [sid, m] of chatIds) ownChats.push([sid, m]);
  for (const [sid, m] of ownChats) {
    const t = chatBusy(sid);
    if (t && (m.status === "ready" || m.status === "idle")) { m.status = "working"; m.since = fmt(new Date(Math.abs(t))); m.bg = t < 0; m.extra = m.extra || (t < 0 ? "its chat waits on background work" : "its chat is working"); }
  }
  const tokHelpers = [];   // 0.5.1 token use: each helper transcript and the card it belongs to ("" = no card)
  for (const { p, st, parent, elsewhere } of [...helperFiles(dirs), ...runningElsewhere(inScope)]) {
    const h = helperInfo(p, st);
    if (!h) continue;
    const a = h.agentType && !h.builtIn ? idx.find(x => x.keys.includes(slug(h.agentType))) : null;
    const m = (a && members.find(x => matchAgent(x.name, idx, wantedOf(x.name)) === a))
      || (h.agentType && !h.builtIn ? cardForType(members, h.agentType) || (sl >= 0 && slug(h.agentType) === "swarm-leader" ? leader : null) : null) || (h.you && byName(h.you)) || null;
    const who = m ? (m.display || m.name) : (h.you || (a ? a.name : h.agentType ? "helper (" + h.agentType + ")" : "helper"));
    const pm = members.find(x => x.sid === parent) || chatOwner(parent), boss = pm ? (pm.display || pm.name) : (titleNames[parent] || "coordinator");
    const hide = (m && m.private) || isPriv(who) || isPriv(h.task) || isPriv(h.you) || isPriv(h.agentType);
    // 0.6.3 working until it hands back or ends: an open call or background task keeps it lit however quiet
    const age = Date.now() - st.mtimeMs, running = !h.finished && age < ((h.open || h.bg) ? BG_MAX : h.hasMeta ? BG_IDLE : HELPER_SECS) * 1000, quiet = age > BG_QUIET * 1000;
    const last = h.steps[h.steps.length - 1];
    helperIds[path.basename(p, ".jsonl").replace(/^agent-/, "")] = { who, id: m ? m.id : "", hide };
    if (m) runCards[path.basename(p, ".jsonl").replace(/^agent-/, "")] = m.id;   // 0.6.4 run id -> its card, for runs started by runs
    if (!elsewhere) tokHelpers.push({ p, id: m ? m.id : "" });
    if (running) {
      busyParents.add(parent);
      working.push({ who, id: m ? m.id : "", task: hide ? "(private)" : h.task, step: hide ? "" : (last ? last.text : "starting"),
                     time: last ? fmt(new Date(last.ts)) : fmt(new Date(st.mtimeMs)), ts: last ? last.ts : new Date(st.mtimeMs).toISOString() });
      // 0.6.4 who started this run: its parent run (meta parentAgentId) when a run started it, else the session's card
      liveRuns.push({ m, pm, parentRun: h.parentAgentId || "", task: hide ? "" : oneLine(h.task || "", 120), t: st.mtimeMs, quiet });
      if (m && (m.status === "ready" || m.status === "idle")) {
        // 0.5.3: the task from .meta.json (description) first, then the latest step
        m.status = "working"; m.since = fmt(new Date(st.mtimeMs)); m.bg = quiet;
        m.extra = hide ? "helper running" : (h.task ? oneLine(h.task + (last ? " · " + last.text : ""), LINE_MAX) : (last ? last.text : "helper running"));
      }
    }
    if (elsewhere) continue;   // 0.5.3: a helper from another project lights its card and the working list only
    if (!hide) for (const s of h.steps) steps.push({ ts: s.ts, time: fmt(new Date(s.ts)), who, text: s.text });
    if (h.briefTs) msgs.push({ ts: h.briefTs, from: boss, to: who, text: hide ? "(private)" : (h.task ? h.task + ": " : "") + h.brief, kind: "brief", fromId: pm ? pm.id : "", toId: m ? m.id : "" });
    if (h.handback) msgs.push({ ts: h.handback.ts, from: who, to: boss, text: hide ? "(private)" : h.handback.text, kind: "report", fromId: m ? m.id : "", toId: pm ? pm.id : "" });
  }
  for (const f of [...feed.values()].filter(x => inScope.has(x.dir))) {
    const raw = f.to_raw.replace("uds:", "");
    let toName = sockets[raw] || (helperIds[raw] ? helperIds[raw].who : raw);
    for (const m of members) if (m.sid && live[m.sid] && live[m.sid].name === toName) toName = m.name;
    const frm = titleNames[f.from_sid] || f.from_sid.slice(0, 8);
    const hide = privSids.has(f.from_sid) || isPriv(toName) || isPriv(frm) || (helperIds[raw] && helperIds[raw].hide);
    msgs.push({ ts: f.ts, from: frm, to: toName, text: hide ? "(private)" : f.first, kind: "message", ...(helperIds[raw] ? { toId: helperIds[raw].id } : {}) });
  }
  const desc = (a, c) => (a.ts < c.ts ? 1 : a.ts > c.ts ? -1 : 0);
  const out = [], links = [], dhow = {}, decided = msgs.some(x => x.decide) ? decidedItems(cfg.requestsFolder, dhow) : {};
  for (const x of msgs.sort(desc).slice(0, 150)) {
    if (x.decide) { out.push({ time: fmt(new Date(x.ts)), ts: x.ts, from: x.from, to: x.to, text: x.text, kind: x.kind, decide: true, how: dhow[normItem(GIT_DECIDE + x.from + ": " + x.text)] || "", sent: decided[normItem(GIT_DECIDE + x.from + ": " + x.text)] || "" }); continue; }
    const d = new Date(x.ts);
    const fm = x.fromId !== undefined ? members.find(m => m.id && m.id === x.fromId) : byName(x.from);
    const tm = x.toId !== undefined ? members.find(m => m.id && m.id === x.toId) : byName(x.to);
    out.push({ time: isNaN(d) ? x.ts : fmt(d), ts: x.ts, from: x.from, to: x.to, text: x.text, kind: x.kind });
    if (fm && tm && fm !== tm && !isNaN(d)) links.push({ from: fm.id, to: tm.id, ts: d.getTime(), kind: x.kind });
  }
  // 0.6.4 CHAIN OF COMMAND: each live run draws a line from whoever really started it (a team lead's run starts its
  // members' runs: parentAgentId). The starter lights, and so does the team lead of every team with a live run.
  // A run the swarm leader started directly for a member of a team that has a lead is drawn leader -> lead -> member,
  // with the lead -> member segment dimmer (the lead did not start it).
  const litBy = (c, r, why) => { if (c && (c.status === "ready" || c.status === "idle")) { c.status = "working"; c.since = fmt(new Date(r.t)); c.bg = r.quiet; c.extra = c.extra || why; } };
  const addLink = l => { if (l.from && l.to && l.from !== l.to && !liveLinks.some(x => x.from === l.from && x.to === l.to)) liveLinks.push(l); };
  for (const r of liveRuns) {
    const starter = r.parentRun ? ((runCards[r.parentRun] && members.find(x => x.id === runCards[r.parentRun])) || r.pm) : r.pm;
    const lead = r.m && r.m.team ? members.find(x => x.teamLead && x.team === r.m.team && x !== r.m) : null;
    if (starter && r.m) {
      if (!r.parentRun && lead && starter.leader && starter !== lead) { addLink({ from: starter.id, to: lead.id, task: r.task }); addLink({ from: lead.id, to: r.m.id, task: r.task, dim: true }); }
      else addLink({ from: starter.id, to: r.m.id, task: r.task });
    }
    litBy(starter, r, "a run it started is working");
    litBy(lead, r, "its team has a run working");
  }
  condenseInfo(members, dirs, b.waiting, cfg.condenseTokens, busyParents);
  // 0.6.0 brain status per card (real data only; the skill level only when measured)
  const slFile = cfg.skillLevelsFile ? expandHome(cfg.skillLevelsFile) : (cfg.membersFile ? path.join(path.dirname(expandHome(cfg.membersFile)), "..", "REPORTS", "skill_levels.csv") : "");
  for (const m of members) { let bs = null; try { bs = m.id ? brainStatus(m.id, { agentsDir: cfg.agentsDir, workspaceFolders: folders, brainsFolder: cfg.brainsFolder, skillLevelsFile: slFile }) : null; } catch (e) { bs = null; } m.brain = bs; }
  // 0.7.11 a member added in the last seven days keeps its colour and carries a "new" mark
  for (const m of members) { const a = (settings[m.id] || {}).added, t = a && typeof a === "object" ? Date.parse(a.time) : NaN; m.isNew = Date.now() - t >= 0 && Date.now() - t < 7 * 864e5; }
  // 0.5.7 hover card: model and effort from the agent file, and a one-line brief (agent description, else the job)
  for (const m of members) { const a = matchAgent(m.name, idx, wantedOf(m.name)); m.agentModel = a ? a.model || "" : ""; m.agentEffort = a ? a.effort || "" : ""; m.agentMaxTurns = a ? a.maxTurns || 0 : 0;
    m.brief = briefOf(a && a.desc ? a.desc : m.job || ""); }
  // 0.5.1 saved settings whose key matches no card: kept in members.json and listed, never dropped
  const cardIds = new Set(members.map(m => m.id)), orphans = Object.entries(settings).filter(([k]) => !cardIds.has(k)).map(([k, v]) => ({ key: k,
    name: typeof v.name === "string" ? v.name : (v.added && typeof v.added.name === "string" ? v.added.name : ""), team: typeof v.team === "string" ? v.team : "",
    role: typeof v.role === "string" ? v.role : "", avatar: typeof v.avatar === "string" ? v.avatar : "" }));
  lastTok = { dirs, helpers: tokHelpers, members: members.map(m => ({ id: m.id, name: m.display || m.name, sid: m.sid || "", team: m.team || "", private: !!m.private })) };
  const log = sortLog(b.log).slice(0, 40).map(l => ({ date: l.date, who: l.who, text: isPriv(l.who) || isPriv(l.text) ? "(private)" : l.text }));
  const now = new Date();
  // a team window (setting team): the swarm leader + that team's cards; the board, feed and log stay swarm-wide
  // a parent team's window also shows its sub-teams
  const vt = viewTeam(teams, cfg.team), subs = vt ? teams.filter(t => t.parent === vt.name) : [];
  const keepIds = vt ? new Set([...vt.ids, ...subs.flatMap(t => t.ids), ...members.filter(m => m.leader).map(m => m.id)]) : null;
  const shownMembers = keepIds ? members.filter(m => keepIds.has(m.id)) : members;
  const shownTeams = vt ? [vt, ...subs] : teams;
  const shownLinks = keepIds ? links.filter(l => keepIds.has(l.from) && keepIds.has(l.to)) : links;
  const shownWorking = keepIds ? working.filter(w => w.id && keepIds.has(w.id)) : working;
  return { updated: `${p2(now.getHours())}:${p2(now.getMinutes())}:${p2(now.getSeconds())}`, now: now.getTime(), holder: b.holder, waiting: b.waiting,
           view: vt ? vt.name : "", viewMissing: !vt && !!String(cfg.team || "").trim() ? String(cfg.team).trim() : "",
           board: b.found, stageNames: stageNames(cfg.stageNames), members: shownMembers, feed: out, links: shownLinks.slice(0, 80), liveLinks: keepIds ? liveLinks.filter(l => keepIds.has(l.from) && keepIds.has(l.to)) : liveLinks, working: shownWorking.sort(desc), steps: steps.sort(desc).slice(0, 40), log,
           recruits: cfg.recruitsDir ? recruitList(cfg.recruitsDir).map(r => ({ ...r, avatarUrl: r.avatarFile && picUri ? picUri(r.avatarFile) : "", avatarFile: undefined })) : [], orphans, ...(() => { const how = {}, d = decidedItems(cfg.requestsFolder, how), key = w => normItem(String(w).replace(/\s+/g, " ").trim().slice(0, 1500)); return { waitingSent: b.waiting.map(w => d[key(w)] || ""), waitingHow: b.waiting.map(w => how[key(w)] || "") }; })(), pics: choices, styles: STYLES, avatarsSet: !!avDir, leaderName: lname, teams: shownTeams, layout: loadLayout(cfg.membersFile, vt ? vt.name : ""), allTeams: teams.map(t => t.name), teamParents: Object.fromEntries(teams.filter(t => t.parent).map(t => [t.name, t.parent])), roles: roleDefs };
}

// ---- edit panel: name and avatar (members.json), task and role instructions (a request file for the coordinator)
const memberId = name => { const w = String(name).trim().toLowerCase().split(" - ")[0].split(" (")[0].split(/\s+/); return w[0] || ""; };
const stamp = () => { const d = new Date(), day = `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
  return { file: `${day} ${p2(d.getHours())}${p2(d.getMinutes())}${p2(d.getSeconds())}`, iso: `${day}T${p2(d.getHours())}:${p2(d.getMinutes())}:${p2(d.getSeconds())}` }; };
function loadSettings(file) {
  if (!file) return {};
  try {
    const d = JSON.parse(fs.readFileSync(file, "utf8")), out = {};
    if (d && typeof d === "object" && !Array.isArray(d)) for (const k of Object.keys(d)) if (d[k] && typeof d[k] === "object") out[k] = d[k];
    return out;
  } catch (e) { return {}; }
}
// exact file names in the avatars folder: { "Coordinator.png": { p, v } }
function picFiles(dir) {
  const out = {};
  if (!dir) return out;
  let names = [];
  try { names = fs.readdirSync(dir).sort((a, b) => a.toLowerCase() < b.toLowerCase() ? -1 : 1); } catch (e) { return out; }
  for (const fn of names) {
    if (!PIC_TYPES.includes(path.extname(fn).toLowerCase())) continue;
    const p = path.join(dir, fn);
    try { const st = fs.lstatSync(p); if (st.isFile() && st.size <= PIC_MAX) out[fn] = { p, v: Math.floor(st.mtimeMs) }; } catch (e) { continue; }
  }
  return out;
}
const squash = (t, limit) => {
  if (typeof t !== "string") return null;
  t = t.replace(/[\u0000-\u001f\u007f]+/g, " ").replace(/\s+/g, " ").trim();
  return t.length <= limit ? t : null;
};
const multiline = (t, limit) => {
  if (typeof t !== "string") return null;
  t = t.replace(/\r\n?/g, "\n").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "").trim();
  return t.length <= limit ? t : null;
};
function agentOf(mid, agentsDir) {
  const lm = lastMembers.get(mid);
  return matchAgent(lm ? lm.name : mid, agentIndex(agentsDir || AGENTS), lm ? lm.wanted : "");
}
function roleBody(mid, agentsDir) {
  const a = agentOf(mid, agentsDir);
  if (!a) return { found: false, body: "", agent: "" };
  try {
    const text = fs.readFileSync(a.file, "utf8").slice(0, 200000).replace(/\r\n/g, "\n");
    return { found: true, body: text.replace(/^---\n[\s\S]*?\n---\n/, "").trim(), agent: path.basename(a.file) };
  } catch (e) { return { found: false, body: "", agent: "" }; }
}
function roleInfo(mid, agentsDir) {
  const r = roleBody(mid, agentsDir), tooLong = r.body.length > ROLE_MAX;
  return { id: mid, found: r.found, agent: r.agent, body: tooLong ? "" : r.body, too_long: tooLong, limit: ROLE_MAX };
}

// ---- brain: the member's own Markdown notes. First choice: Claude Code's own subagent memory (agent file
// "memory: user | project | local" -> ~/.claude/agent-memory/<agent name>/MEMORY.md, <project>/.claude/agent-memory/
// <agent name>/MEMORY.md, <project>/.claude/agent-memory-local/<agent name>/MEMORY.md). Else <brainsFolder>/<member>.md.
const BRAIN_SHOW = 25000, BRAIN_LINES = 200;
const safeAgentName = n => /^[A-Za-z0-9][A-Za-z0-9._-]{0,80}$/.test(n) && !n.includes("..") ? n : "";
function brainFor(mid, opts) {
  opts = opts || {};
  const lm = lastMembers.get(mid), a = agentOf(mid, opts.agentsDir), folders = opts.workspaceFolders || [];
  const an = a ? safeAgentName(a.name) || safeAgentName(a.base) : "";
  if (an) {
    const scopes = { user: [path.join(opts.claudeDir || CLAUDE, "agent-memory", an)],
                     project: folders.map(f => path.join(f, ".claude", "agent-memory", an)),
                     local: folders.map(f => path.join(f, ".claude", "agent-memory-local", an)) };
    const order = [a.memory, "user", "project", "local"].filter((x, i, l) => scopes[x] && l.indexOf(x) === i);
    for (const s of order) for (const d of scopes[s]) {
      const f = path.join(d, "MEMORY.md");
      try { if (fs.statSync(f).isFile()) return { file: f, kind: "native", scope: s, exists: true }; } catch (e) { /* next */ }
    }
    if (scopes[a.memory] && scopes[a.memory].length) return { file: path.join(scopes[a.memory][0], "MEMORY.md"), kind: "native", scope: a.memory, exists: false };
  }
  const dir = expandHome(opts.brainsFolder), key = memberKeys(lm ? lm.name : mid)[0] || slug(mid);
  if (!dir || !key) return null;
  const f = path.join(dir, key + ".md");
  let exists = false;
  try { exists = fs.statSync(f).isFile(); } catch (e) { exists = false; }
  return { file: f, kind: "panel", scope: "", exists };
}
function brainInfo(mid, opts, hidden) {
  const b = brainFor(mid, opts);
  if (!b) return { id: mid, found: false, file: "", kind: "", text: "" };
  let text = "";
  if (b.exists && !hidden) {
    try {
      text = fs.readFileSync(b.file, "utf8").slice(0, BRAIN_SHOW).replace(/\r\n/g, "\n").split("\n").slice(0, BRAIN_LINES).join("\n");
    } catch (e) { text = ""; }
  }
  return { id: mid, found: true, file: b.file, kind: b.kind, scope: b.scope, exists: b.exists, private: !!hidden, text };
}
/** 0.5.1 "Open brain folder" (21 Nov): the folder of the member's brain. When it is not there yet it is made,
 * with an empty MEMORY.md (or the panel's brain file), never over a file. Returns { ok, dir, made, msg }. */
function brainFolder(mid, opts) {
  const b = brainFor(mid, opts);
  if (!b || !b.file) return { ok: false, msg: "No brain place for this member." };
  const dir = path.dirname(b.file);
  let made = false;
  try {
    if (!fs.existsSync(b.file)) {
      fs.mkdirSync(dir, { recursive: true });
      const lm = lastMembers.get(mid);
      fs.writeFileSync(b.file, b.kind === "panel" ? `# ${lm ? lm.name : mid}: brain

` : "", { encoding: "utf8", flag: "wx" });
      made = true;
    }
  } catch (e) { if (e.code !== "EEXIST") return { ok: false, msg: "Not made: " + (e.code || "write error") + "." }; }
  return { ok: true, dir, made, msg: made ? "Brain folder made (empty " + path.basename(b.file) + ") and opened." : "Brain folder opened." };
}
/** Makes an EMPTY brain file in the brains folder (never in Claude Code's own memory folders, never over a file). */
function createBrain(mid, opts) {
  const b = brainFor(mid, opts);
  if (!b || b.kind !== "panel") return { ok: false, msg: "Not made: this member's brain is kept by Claude Code." };
  if (b.exists) return { ok: false, msg: "The brain file is there already." };
  const lm = lastMembers.get(mid);
  try {
    fs.mkdirSync(path.dirname(b.file), { recursive: true });
    fs.writeFileSync(b.file, `# ${lm ? lm.name : mid}: brain\n\n`, { encoding: "utf8", flag: "wx" });
  } catch (e) { return { ok: false, msg: "Not made: " + (e.code || "write error") + "." }; }
  return { ok: true, msg: "Empty brain file made." };
}


// ---- 0.6.0 RECRUITS: pre-trained member packages in <extension>/recruits/<id>/<version>/ (see recruits/README.md)
const RECRUIT_ID = /^[a-z0-9][a-z0-9-]{1,40}$/;
/** The newest version of each Recruit: [{ id, version, title, job, model, effort, modelNote, skills, checks,
 * starterLessons, avatar, colour, accounts }]. A package without a readable recruit.json is skipped. */
const LEADER_RECRUIT = "swarm-leader";
/** The Recruits a user can pick (+ Recruit). The Swarm Leader is never in it: it is preinstalled (recruitLeader). */
function recruitList(dir, opts) {
  const all = recruitAll(dir);
  return opts && opts.all ? all : all.filter(r => !r.leader);
}
/** The Swarm Leader package: index format 2 "leader" entry, or format 1 entry swarm-leader. null when not shipped. */
function recruitLeader(dir) { return recruitAll(dir).find(r => r.leader) || null; }
function recruitAll(dir) {
  const out = [];
  let idx = null;
  try { idx = JSON.parse(fs.readFileSync(path.join(dir, "index.json"), "utf8")); } catch (e) { idx = null; }
  const lead = idx && idx.leader && typeof idx.leader === "object" ? [{ ...idx.leader, _leader: true }] : [];
  const entries = (idx && Array.isArray(idx.recruits) ? idx.recruits : []).concat(lead);
  for (const e of entries) {
    if (!e || !RECRUIT_ID.test(String(e.id || "")) || typeof e.path !== "string" || /\.\.|^[\\/]|:/.test(e.path)) continue;
    let r;
    try { r = JSON.parse(fs.readFileSync(path.join(dir, e.path, "recruit.json"), "utf8")); } catch (x) { continue; }
    if (!r || r.id !== e.id) continue;
    // the Recruit's picture: index/recruit.json "default_avatar" (relative to the recruits folder, e.g. "_avatars/recruit-1.svg")
    const av = String(r.default_avatar || e.default_avatar || ""), avPath = av && !/\.\.|^[\\/]|:/.test(av) && /\.(svg|png)$/i.test(av) ? path.join(dir, av) : "";
    const avFile = avPath && fs.existsSync(avPath) ? avPath : "";
    out.push({ id: r.id, number: r.number || e.number || 0, title: r.title || r.id, version: String(r.version || e.version || ""), path: e.path,
      job: String(r.job || "").replace(/\.$/, ""),
      // 0.7.3 Recruits 1.0.8: a 2-3 word speciality shown in the + Recruit list; reports_to = the Recruit id this one works under
      speciality: String(r.speciality || e.speciality || "").replace(/\s+/g, " ").trim().slice(0, 60),
      // next release: the role chip a commissioned card gets (recruit.json "card_role", e.g. "Language Admin")
      cardRole: String(r.card_role || e.card_role || "").replace(/\s+/g, " ").trim().slice(0, 30),
      reportsTo: RECRUIT_ID.test(String(r.reports_to || e.reports_to || "")) ? String(r.reports_to || e.reports_to) : "",
      model: String(r.model || "opus").toLowerCase(), effort: String(r.effort || "medium").toLowerCase(), modelNote: r.model_note || "",
      skills: Array.isArray(r.skills) ? r.skills : [], checks: Array.isArray(r.checks) ? r.checks : [], starterLessons: Array.isArray(r.starter_lessons) ? r.starter_lessons.length : 0,
      colour: /^#[0-9a-f]{6}$/i.test(r.default_colour || "") ? r.default_colour.toLowerCase() : "", avatar: avFile ? "recruit" : "style:" + (RECRUIT_STYLE[r.id] || "crew"), avatarFile: avFile,
      accounts: Array.isArray(r.accounts) ? r.accounts : (RECRUIT_ACCOUNTS[r.id] || []),
      leader: !!e._leader || r.id === LEADER_RECRUIT || r.pickable === false });
  }
  return out.sort((a, b) => a.number - b.number);
}
/** 0.6.5 first run: when nobody is the leader yet (no leader name set) and there is no Swarm Leader agent file or brain,
 * commission the Swarm Leader from the shipped package. Never over a file. Returns { made, name, msg } or { made: false, why }. */
function ensureLeader(opts) {
  opts = opts || {};
  const rec = recruitLeader(opts.recruitsDir);
  if (!rec) return { made: false, why: "no Swarm Leader package" };
  const agentsDir = opts.agentsDir === undefined ? AGENTS : opts.agentsDir, claudeDir = opts.claudeDir || CLAUDE;
  if (fs.existsSync(path.join(agentsDir, rec.id + ".md"))) return { made: false, why: "a swarm-leader agent file exists" };
  if (fs.existsSync(path.join(claudeDir, "agent-memory", rec.id))) return { made: false, why: "a swarm-leader brain exists" };
  const name = opts.name || "Swarm Leader";
  const r = recruitCommission({ recruit: rec.id, name, avatar: rec.avatar === "recruit" ? "recruit" : "auto" }, { ...opts, leaderName: "the user" });
  return r.ok ? { made: true, name, id: r.id, msg: r.msg, undo: r.undo } : { made: false, why: r.msg };
}
// ---- 0.6.8 WIKI: the user's own wiki or notes folder (setting rebelBotSwarm.wikiFolder). The panel only reads it; the
// leader reads it and proposes edits for the user's yes. "Start one" writes a starter wiki only on the user's click.
const WIKI_MAX_PAGES = 5000, WIKI_READ_PAGES = 2000, WIKI_READ_BYTES = 256 * 1024, WIKI_HUBS = ["index.md", "readme.md", "home.md"];
const wikiCache = new Map();
/** Every markdown page under dir (relative, "/" separated), skipping hidden folders (.obsidian, .git) and node_modules. */
function wikiPages(dir) {
  const out = [], stack = [""];
  while (stack.length && out.length < WIKI_MAX_PAGES) {
    const rel = stack.pop();
    let ents; try { ents = fs.readdirSync(path.join(dir, rel), { withFileTypes: true }); } catch (e) { continue; }
    for (const e of ents) {
      if (e.name.startsWith(".") || e.name === "node_modules") continue;
      const r = rel ? rel + "/" + e.name : e.name;
      if (e.isDirectory()) stack.push(r);
      else if (e.isFile() && /\.md$/i.test(e.name) && out.length < WIKI_MAX_PAGES) out.push(r);
    }
  }
  return out.sort((a, b) => a.localeCompare(b));
}
/** The hub page: index.md, README.md or Home.md at the top, else the most-linked page ([[Page]] and [text](page.md) links). */
function wikiHub(dir, pages) {
  const top = pages.filter(p => !p.includes("/"));
  const named = WIKI_HUBS.map(h => top.find(p => p.toLowerCase() === h)).filter(Boolean);
  const key = p => path.posix.basename(p).replace(/\.md$/i, "").toLowerCase(), byKey = {};
  for (const p of pages) if (!(key(p) in byKey)) byKey[key(p)] = p;
  const links = {};
  for (const p of pages.slice(0, WIKI_READ_PAGES)) {
    let t = ""; try { const fd = fs.openSync(path.join(dir, p), "r"); const b = Buffer.alloc(WIKI_READ_BYTES); const n = fs.readSync(fd, b, 0, b.length, 0); fs.closeSync(fd); t = b.toString("utf8", 0, n); } catch (e) { continue; }
    const seen = new Set();
    for (const m of t.matchAll(/\[\[([^\]|#\n]+)(?:[#|][^\]\n]*)?\]\]/g)) seen.add(path.posix.basename(m[1].trim().replace(/\\/g, "/")).replace(/\.md$/i, "").toLowerCase());
    for (const m of t.matchAll(/\]\(([^)\s#]+\.md)(?:#[^)]*)?\)/gi)) { let x = m[1]; try { x = decodeURIComponent(x); } catch (e) { /* keep */ } seen.add(key(x)); }
    for (const k of seen) { const to = byKey[k]; if (to && to !== p) links[to] = (links[to] || 0) + 1; }
  }
  const ranked = Object.entries(links).sort((a, b) => b[1] - a[1] || a[0].length - b[0].length || a[0].localeCompare(b[0]));
  let hub = "", why = "";
  if (named.length) { hub = named[0]; why = "its name (" + path.posix.basename(hub) + ")"; }
  else if (ranked.length) { hub = ranked[0][0]; why = "the most-linked page (" + ranked[0][1] + " page" + (ranked[0][1] === 1 ? "" : "s") + " link to it)"; }
  else if (top.length) { hub = top[0]; why = "the first page at the top (no page links to another)"; }
  else if (pages.length) { hub = pages[0]; why = "the first page (no page links to another)"; }
  const candidates = [...new Set([hub, ...named, ...ranked.slice(0, 5).map(r => r[0]), ...top.slice(0, 5)].filter(Boolean))].slice(0, 8);
  return { hub, why, candidates, links };
}
/** What the panel shows about the wiki: { set, ok, folder, pages, hub, why, candidates, msg }. Read only; cached 60 s. */
function wikiInfo(folder, opts) {
  opts = opts || {};
  const f = expandHome(String(folder || "").trim());
  if (!f) return { set: false, ok: false, folder: "", pages: 0, hub: "", msg: "No wiki connected." };
  const hit = wikiCache.get(f), now = Date.now();
  if (hit && !opts.fresh && now - hit.at < 60000 && hit.hubSet === (opts.hub || "")) return hit.info;
  let info;
  try {
    if (!fs.statSync(f).isDirectory()) throw new Error("not a folder");
    const pages = wikiPages(f), h = wikiHub(f, pages), want = String(opts.hub || "").replace(/\\/g, "/");
    const hub = want && pages.includes(want) ? want : h.hub, why = want && pages.includes(want) ? "your choice" : h.why;
    info = { set: true, ok: true, folder: f, pages: pages.length, more: pages.length >= WIKI_MAX_PAGES, hub, why, candidates: h.candidates,
      msg: "Wiki connected: " + pages.length + (pages.length >= WIKI_MAX_PAGES ? "+" : "") + " page" + (pages.length === 1 ? "" : "s") };
  } catch (e) { info = { set: true, ok: false, folder: f, pages: 0, hub: "", msg: "Wiki folder not found: " + f }; }
  wikiCache.set(f, { at: now, hubSet: opts.hub || "", info });
  return info;
}
/** The starter wiki's pages (plain markdown; Obsidian opens the folder as a vault). */
const WIKI_STARTER = {
  "Home.md": "# Home\n\nThis is your team's wiki: the hub page. Start here.\n\n" +
    "Why: your team remembers across sessions and gets better. What one chat learns, the next chat can read.\n\n" +
    "- [[How this wiki works]]\n\n## Team\n\n## How we work\n\n## Lessons learned\n\n## Tools\n\n## Projects\n",
  "How this wiki works.md": "# How this wiki works\n\n" +
    "- The wiki is plain markdown files in one folder. Obsidian, VS Code or any text editor opens them.\n" +
    "- [[Home]] is the hub page. Every page links back to it. Link pages with [[Page name]].\n" +
    "- Your Swarm Leader reads this wiki. It never changes it by itself: it proposes a new page or a change, and writes it only after your yes.\n" +
    "- Write one fact per line, with its source: a file, a link, or who said it and when.\n" +
    "- Put a lesson in Lessons learned when the team learns it, so the next session does not make the same mistake.\n" };
/** Start a wiki in folder (made if missing). Refused when the folder already holds markdown pages. Never over a file. */
function wikiStarter(folder) {
  const f = expandHome(String(folder || "").trim());
  if (!f) return { ok: false, msg: "Choose a folder first." };
  try {
    if (fs.existsSync(f)) {
      if (!fs.statSync(f).isDirectory()) return { ok: false, msg: "Not a folder: " + f };
      if (wikiPages(f).length) return { ok: false, msg: "This folder already has notes. Connect it instead: " + f };
    }
    fs.mkdirSync(f, { recursive: true });
    const written = [];
    for (const [n, t] of Object.entries(WIKI_STARTER)) { fs.writeFileSync(path.join(f, n), t, { encoding: "utf8", flag: "wx" }); written.push(n); }
    wikiCache.delete(f);
    return { ok: true, folder: f, hub: "Home.md", written, msg: "Wiki started: " + f };
  } catch (e) { return { ok: false, msg: "Wiki not started: " + ((e && e.message) || e) }; }
}
/** Write the wiki into the leader's OWN part: the line "Wiki folder: <folder>" (and "Wiki hub page: <hub>"), replaced
 * in place. Only inside an OWN PART that ends with <!-- END OWN PART -->; any other agent file is left alone. */
function wikiLeaderLine(agentFile, folder, hub) {
  const add = ["Wiki folder: " + (folder || "none")].concat(folder && hub ? ["Wiki hub page: " + hub] : []);
  const r = ownLines(agentFile, /^Wiki (folder|hub page): /, add, "Tell the leader the wiki folder in its chat.");
  if (!r.ok) return r;
  return { ...r, msg: !r.changed ? "The leader already has this wiki." : folder ? "The leader reads the wiki from now on." : "The leader no longer has a wiki." };
}
/** 0.8.0 the to-do list's line, in the same part of the same file: where the list is, and how the leader hears of what the user does in the pane. */
function todoLeaderLine(agentFile, list, requestsFolder) {
  const q = expandHome(requestsFolder || "");
  const line = `To-do list: ${list}. You keep it; the panel shows it. At the start of each chat run this in the background, and again each time it ends: node "${path.join(q, "decide_watch.js")}" "${q}". It tells you what the user adds, marks done, moves or writes on a job.`;
  const r = ownLines(agentFile, /^To-do list: /, [line], "Tell the leader in its chat: " + line);
  return r.ok ? { ...r, msg: "Your leader reads it in its next new chat." } : r;
}
/** Puts lines at the end of the OWN PART of an agent file, in place of the lines that match was. */
function ownLines(agentFile, was, add, say) {
  let t; try { t = fs.readFileSync(agentFile, "utf8"); } catch (e) { return { ok: false, msg: "No leader agent file: " + agentFile }; }
  const end = t.lastIndexOf("<!-- END OWN PART -->"), start = t.lastIndexOf("<!-- OWN PART", end);
  if (end < 0 || start < 0) return { ok: false, msg: "The leader's agent file has no OWN PART, so it was not changed. " + say };
  const nl = t.includes("\r\n") ? "\r\n" : "\n", head = t.slice(0, start), own = t.slice(start, end), tail = t.slice(end);
  const lines = own.split(/\r?\n/).filter(l => !was.test(l));
  const idx = lines.length && lines[lines.length - 1] === "" ? lines.length - 1 : lines.length;
  lines.splice(idx, 0, ...add);
  let mid = lines.join(nl); if (!mid.endsWith(nl)) mid += nl;
  const next = head + mid + tail;
  if (next === t) return { ok: true, changed: false, msg: "" };
  const tmp = agentFile + ".tmp-" + process.pid;
  try { fs.writeFileSync(tmp, next, "utf8"); fs.renameSync(tmp, agentFile); } catch (e) { try { fs.unlinkSync(tmp); } catch (e2) { /* none */ } return { ok: false, msg: "Not written: " + ((e && e.message) || e) }; }
  return { ok: true, changed: true, msg: "" };
}
// a drawing per Recruit (until a package ships its own picture) and the accounts each can use (from the concept, until
// recruit.json carries "accounts"); every account is optional and only its label is ever kept
const RECRUIT_STYLE = { "personal-assistant": "family", "foi-officer": "books", "concept-design": "draught", "software-developer": "tablet",
  "senior-engineer": "cad", "architect": "coord", "security-expert": "cleanbot", "researcher-analyst": "research", "document-writer": "teacher" };
const ACC = (id, label, why, without) => ({ id, label, why, without });
const RECRUIT_ACCOUNTS = {
  "personal-assistant": [ACC("email", "Email account", "read and draft replies; nothing is sent without your yes", "it cannot draft replies"), ACC("calendar", "Calendar", "read your diary and suggest times", "it cannot suggest times")],
  "foi-officer": [ACC("email", "Email account", "draft requests and file responses; nothing is sent without your yes", "it drafts requests for you to send")],
  "software-developer": [ACC("codehost", "Code host", "read issues and open pull requests", "it works on your local copy only")],
  "senior-engineer": [ACC("codehost", "Code host", "review pull requests and read checks", "it reviews your local changes only")],
  "security-expert": [ACC("codehost", "Code host", "read access settings and scan results", "it audits your local copy only")] };
const recruitSlug = n => String(n || "").trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40);
/** Is this name free for a new member? It must make a new agent file name and a new card id. */
function recruitNameCheck(name, opts) {
  opts = opts || {};
  const n = String(name || "").replace(/\s+/g, " ").trim(), slugN = recruitSlug(n);
  if (!n || n.length > NAME_MAX || /[\u0000-\u001f<>"|?*]/.test(n)) return { ok: false, msg: "Type a name (max " + NAME_MAX + " characters, letters, numbers, spaces and -)." };
  if (!slugN || RESERVED.test(slugN)) return { ok: false, msg: "Choose another name." };
  const agentsDir = opts.agentsDir === undefined ? AGENTS : opts.agentsDir;
  if (fs.existsSync(path.join(agentsDir, slugN + ".md"))) return { ok: false, slug: slugN, msg: `"${n}" is taken: an agent file ${slugN}.md exists.` };
  // 0.6.4 the card id is the agent file name (the card the agent file makes), and a name that differs from an existing
  // card, member or agent only by spaces, hyphens, underscores or case is the same name
  const settings = loadSettings(opts.membersFile), id = slugN, norm = x => String(x || "").toLowerCase().replace(/[\s_-]+/g, "");
  const taken = [...Object.keys(settings), ...Object.values(settings).map(v => v && v.name), ...(opts.known || []), ...(opts.knownNames || [])];
  try { for (const f of fs.readdirSync(agentsDir)) if (f.toLowerCase().endsWith(".md")) taken.push(f.slice(0, -3)); } catch (e) { /* no agents folder */ }
  const clash = taken.find(t => t && norm(t) === norm(n));
  if (clash) return { ok: false, slug: slugN, msg: `"${n}" is taken: "${clash}" already exists (names that differ only by spaces, hyphens or case are the same).` };
  return { ok: true, slug: slugN, id, msg: "Name is free." };
}
/** Commission a Recruit: writes the agent file, the seed brain and the card's settings, and nothing else. Never over a
 * file. Accounts are only noted as "needed" on the card: no account detail is ever written. Returns { ok, msg, undo }. */
function recruitCommission(data, opts) {
  opts = opts || {};
  const d = data && typeof data === "object" ? data : {}, dir = opts.recruitsDir;
  const rec = recruitList(dir, { all: true }).find(r => r.id === d.recruit);
  if (!rec) return { ok: false, msg: "Not commissioned: unknown Recruit." };
  const chk = recruitNameCheck(d.name, opts);
  if (!chk.ok) return { ok: false, msg: "Not commissioned: " + chk.msg };
  const name = String(d.name).replace(/\s+/g, " ").trim(), slugN = chk.slug, id = chk.id;
  const team = typeof d.team === "string" && teamList(opts.teams).some(t => t.name === d.team) ? d.team : "";
  const colour = /^#[0-9a-f]{6}$/i.test(String(d.colour || "")) ? String(d.colour) : (/^#[0-9a-f]{6}$/i.test(rec.colour || "") ? rec.colour : "");
  let av = String(d.avatar || rec.avatar || "auto");
  const avDir = expandHome(opts.avatarsFolder);
  const avOk = av === "recruit" ? !!(rec.avatarFile && avDir) : av === "auto" || (av.startsWith("style:") && STYLES.includes(av.slice(6))) || (av.startsWith("pic:") && !!picFiles(avDir)[av.slice(4)]);
  const model = ["opus", "sonnet", "haiku", "fable"].includes(String(d.model || "").toLowerCase()) ? String(d.model).toLowerCase() : rec.model;
  const effort = ["low", "medium", "high", "xhigh", "max"].includes(String(d.effort || "").toLowerCase()) ? String(d.effort).toLowerCase() : rec.effort;
  const src = path.join(dir, rec.path), agentsDir = opts.agentsDir === undefined ? AGENTS : opts.agentsDir;
  const memDir = path.join(opts.claudeDir || CLAUDE, "agent-memory", slugN), agentFile = path.join(agentsDir, slugN + ".md");
  if (fs.existsSync(memDir)) return { ok: false, msg: `Not commissioned: a brain folder for "${slugN}" exists already.` };
  const acc = Array.isArray(d.accounts) ? d.accounts : [], pending = (rec.accounts || []).filter(a => acc.includes(a.id)).map(a => a.label);
  // {{NAME}} is the agent's name in the frontmatter and the memory path (a file name), and the display name elsewhere
  const fill = t => t.replace(/^name: \{\{NAME\}\}$/m, "name: " + slugN).split("agent-memory/{{NAME}}/").join("agent-memory/" + slugN + "/")
    .split("{{NAME}}").join(name).split("{{SLUG}}").join(slugN).split("{{TEAM}}").join(team || "the")
    .split("{{LEADER}}").join(String(opts.leaderName || "your team leader")).split("{{COLOUR}}").join(colour || "").split("{{AVATAR}}").join(av)
    .split("{{ACCOUNTS}}").join(pending.length ? pending.join(", ") : "none").split("{{DATE}}").join(stamp().iso.slice(0, 10))
    .replace(/\{\{+WIKI\}\}+/g, () => expandHome(String(opts.wikiFolder || "").trim()) || "none")   // 0.6.8 the leader's wiki (Recruits 1.0.5 ship it as {{{{WIKI}}}})
    .replace(/^Wiki hub page: \{\{+WIKI_HUB\}\}+\r?\n/m, m0 => String(opts.wikiFolder || "").trim() && String(opts.wikiHub || "").trim() ? m0 : "")   // 0.6.9 Recruits 1.0.7: no hub line without a hub (as wikiLeaderLine)
    .replace(/\{\{+WIKI_HUB\}\}+/g, () => String(opts.wikiFolder || "").trim() && String(opts.wikiHub || "").trim() || "none");
  const written = [];
  try {
    let agent = fill(fs.readFileSync(path.join(src, "agent.template.md"), "utf8"));
    agent = agent.replace(/^model: .*$/m, "model: " + model).replace(/^effort: .*$/m, "effort: " + effort);
    const own = `Commissioned ${stamp().iso.slice(0, 10)} from Recruit ${rec.id} ${rec.version} as ${name}${team ? ", team " + team : ""}.\n` +
      (pending.length ? `Accounts the user chose to connect (in Claude Code, never stored here): ${pending.join(", ")}.\n` : "");
    agent = agent.includes("<!-- END OWN PART -->") ? agent.replace("<!-- END OWN PART -->", own + "<!-- END OWN PART -->") : agent + "\n" + own;
    if (!/^recruit: /m.test(agent)) agent = agent.replace(/^---\r?\n([\s\S]*?)\r?\n---/, (m0, fm) => "---\n" + fm + "\nrecruit: " + rec.id + "@" + rec.version + "\n---");
    fs.mkdirSync(agentsDir, { recursive: true });
    fs.writeFileSync(agentFile, agent, { encoding: "utf8", flag: "wx" }); written.push(agentFile);
    if (av === "recruit") {   // the Recruit's picture, copied into the avatars folder as a new file the member keeps
      if (!avOk) av = "auto";
      else { fs.mkdirSync(avDir, { recursive: true }); const ext = path.extname(rec.avatarFile).toLowerCase(), fn = freeName(avDir, safeName("RECRUIT " + name + ext, "RECRUIT avatar"), ext);
        fs.copyFileSync(rec.avatarFile, path.join(avDir, fn), fs.constants.COPYFILE_EXCL); written.push(path.join(avDir, fn)); av = "pic:" + fn; }
    }
    fs.mkdirSync(memDir, { recursive: true });
    // 0.7.4: the seed brain with its folders (Recruits 1.1.0 seed/notes/), and the Recruit's knowledge/ folder (reference
    // the agent text points to) into <brain>/knowledge/. Every file new ("wx"), never over a file; every folder recorded for undo.
    const copyTree = (from, to, filled) => {
      for (const e of fs.readdirSync(from, { withFileTypes: true })) {
        const p = path.join(from, e.name), q = path.join(to, e.name);
        if (e.isDirectory()) { if (!fs.existsSync(q)) { fs.mkdirSync(q); written.push({ dir: q }); } copyTree(p, q, filled); }
        else if (e.isFile()) {
          if (filled) fs.writeFileSync(q, fill(fs.readFileSync(p, "utf8")), { encoding: "utf8", flag: "wx" });
          else fs.copyFileSync(p, q, fs.constants.COPYFILE_EXCL);
          written.push(q);
        }
      }
    };
    copyTree(path.join(src, "seed"), memDir, true);
    const know = path.join(src, "knowledge");
    if (fs.existsSync(know) && fs.statSync(know).isDirectory()) {
      const kTo = path.join(memDir, "knowledge");
      if (!fs.existsSync(kTo)) { fs.mkdirSync(kTo); written.push({ dir: kTo }); }
      copyTree(know, kTo, false);
    }
    // the skills it uses, only when this computer does not have them yet (never over a skill)
    const skillsDir = path.join(opts.claudeDir || CLAUDE, "skills");
    for (const sk of rec.skills || []) {
      if (!/^[a-z0-9][a-z0-9-]{1,60}$/.test(sk)) continue;
      const from = path.join(dir, "_skills", sk), to = path.join(skillsDir, sk);
      if (!fs.existsSync(from) || fs.existsSync(to)) continue;
      fs.mkdirSync(to, { recursive: true }); written.push({ dir: to });
      for (const f of fs.readdirSync(from)) { const p = path.join(from, f); if (fs.statSync(p).isFile()) { fs.copyFileSync(p, path.join(to, f), fs.constants.COPYFILE_EXCL); written.push(path.join(to, f)); } }
    }
    const settings = loadSettings(opts.membersFile);
    const entry = { name, recruit: rec.id + "@" + rec.version, added: { name: slugN[0].toUpperCase() + slugN.slice(1), job: rec.title + ": " + String(rec.job || "").slice(0, 150), time: stamp().iso } };
    if (av !== "auto" && av !== "recruit" && (av.startsWith("style:") || av.startsWith("pic:"))) entry.avatar = av;
    if (team) entry.team = team;
    entry.role = rec.cardRole || "Specialist";
    if (colour) entry.colour = colour;
    if (pending.length) entry.accountsPending = pending;
    settings[id] = entry;
    writeMembers(settings, opts.membersFile);
  } catch (e) {
    for (const f of written.reverse()) try { if (typeof f === "string") fs.unlinkSync(f); else fs.rmdirSync(f.dir); } catch (x) { /* gone */ }
    try { fs.rmdirSync(memDir); } catch (x) { /* not empty or gone */ }
    return { ok: false, msg: "Not commissioned: " + (e.code || e.message || "write error") + ". Nothing was left behind." };
  }
  const hashes = written.filter(f => typeof f === "string").map(f => ({ f, h: crypto.createHash("sha256").update(fs.readFileSync(f)).digest("hex") }));
  return { ok: true, id, slug: slugN, msg: `${name} is on the ${team || "swarm"} team (${rec.title} ${rec.version}).`, undo: { id, memDir, dirs: written.filter(f => typeof f !== "string").map(f => f.dir), files: hashes, time: Date.now() } };
}
/** Undo a commission: removes exactly the files it wrote (only if unchanged since) and the card's settings. */
function recruitUndo(u, opts) {
  if (!u || !Array.isArray(u.files)) return { ok: false, msg: "Nothing to undo." };
  const kept = [];
  for (const { f, h } of u.files) {
    try { const now = crypto.createHash("sha256").update(fs.readFileSync(f)).digest("hex"); if (now === h) fs.unlinkSync(f); else kept.push(path.basename(f)); }
    catch (e) { /* gone already */ }
  }
  for (const d of (u.dirs || []).slice().reverse()) try { fs.rmdirSync(d); } catch (e) { /* kept: not empty */ }   // deepest first (0.7.4 brain sub-folders)
  try { fs.rmdirSync(u.memDir); } catch (e) { /* not empty: something new was written there */ }
  try { const s = loadSettings(opts.membersFile); if (s[u.id]) { delete s[u.id]; writeMembers(s, opts.membersFile); } } catch (e) { return { ok: false, msg: "Undo: members file not written: " + (e.code || "error") }; }
  return { ok: true, msg: kept.length ? `Undone, except ${kept.join(", ")} (changed since, so kept).` : "Undone: the new member's files are removed." };
}
/** Next (15 Dec 2026): bring the installed shared skills up to date at start. The package carries recruits\_skills\_shipped.json:
 * every hash any release shipped for each skill file. An installed file whose hash is on that list is our own unedited copy,
 * so it is refreshed; any other file is the user's work and is never touched: the new copy goes beside it as
 * "<name> (new from Rebel Bot Swarm)<ext>". A skill a Recruit member's agent file lists but this computer lacks is copied in.
 * Hashes are of the text with CRLF read as LF. A second start changes nothing, so the report shows once. */
const SKILL_SHIPPED = "_shipped.json";
const skillHash = b => crypto.createHash("sha256").update(Buffer.from(b).toString("utf8").replace(/\r\n/g, "\n")).digest("hex");
const besideName = f => { const e = path.extname(f); return path.basename(f, e) + " (new from Rebel Bot Swarm)" + e; };
/** The Recruit members on this computer: agent files with a "recruit:" line, their name and their skills list. */
function recruitAgents(agentsDir) {
  const out = [];
  let files = [];
  try { files = fs.readdirSync(agentsDir).filter(f => f.toLowerCase().endsWith(".md")); } catch (e) { return out; }
  for (const f of files) {
    let t = ""; try { t = fs.readFileSync(path.join(agentsDir, f), "utf8"); } catch (e) { continue; }
    const fm = (t.match(/^---\r?\n([\s\S]*?)\r?\n---/) || [])[1]; if (!fm) continue;
    const rec = (fm.match(/^recruit:\s*(\S+)/m) || [])[1]; if (!rec) continue;
    const name = ((fm.match(/^name:\s*(.+)$/m) || [])[1] || path.basename(f, ".md")).trim();
    const sb = (fm.match(/^skills:\s*\r?\n((?:[ \t]+-[^\n]*\r?\n?)+)/m) || [])[1] || "";
    out.push({ file: f, name, recruit: rec, skills: sb.split(/\r?\n/).map(l => l.replace(/^[ \t]+-\s*/, "").trim()).filter(Boolean) });
  }
  return out;
}
function skillRefresh(opts) {
  const o = opts || {}, from = path.join(o.recruitsDir || "", "_skills"), to = path.join(o.claudeDir || CLAUDE, "skills");
  const rep = { learned: [], updated: [], kept: [], agents: [], lines: [], errors: [] };
  let shipped;
  try { const raw = JSON.parse(fs.readFileSync(path.join(from, SKILL_SHIPPED), "utf8")).files || {}; shipped = {};
    for (const k of Object.keys(raw)) shipped[k] = (Array.isArray(raw[k]) ? raw[k] : []).map(x => String(x).replace(/:/g, ""));   // hashes are written in colon-split groups
  } catch (e) { return rep; }   // no record: touch nothing
  const agents = recruitAgents(o.agentsDir || AGENTS), wanted = new Set(agents.flatMap(a => a.skills));
  let ours = []; try { ours = fs.readdirSync(from, { withFileTypes: true }).filter(e => e.isDirectory() && /^[a-z0-9][a-z0-9-]{1,60}$/.test(e.name)).map(e => e.name); } catch (e) { return rep; }
  for (const sk of ours) {
    const src = path.join(from, sk), dst = path.join(to, sk), had = fs.existsSync(dst);
    if (!had && !wanted.has(sk)) continue;   // never install a skill no member uses
    try {
      if (!had) { fs.mkdirSync(dst, { recursive: true });
        for (const f of fs.readdirSync(src)) { const p = path.join(src, f); if (fs.statSync(p).isFile()) fs.copyFileSync(p, path.join(dst, f), fs.constants.COPYFILE_EXCL); }
        rep.learned.push(sk); continue; }
      let upd = false, kept = false;
      for (const f of fs.readdirSync(src)) {
        const p = path.join(src, f); if (!fs.statSync(p).isFile()) continue;
        const q = path.join(dst, f), hNew = skillHash(fs.readFileSync(p)), known = shipped[sk + "/" + f] || [];
        if (!fs.existsSync(q)) { fs.copyFileSync(p, q, fs.constants.COPYFILE_EXCL); upd = true; continue; }
        const hNow = skillHash(fs.readFileSync(q));
        if (hNow === hNew) continue;
        if (known.includes(hNow)) { fs.copyFileSync(p, q); upd = true; continue; }   // our own unedited copy from an earlier release
        const b = path.join(dst, besideName(f));   // the user's edit: keep it, put the new one beside it
        if (fs.existsSync(b)) { const hb = skillHash(fs.readFileSync(b)); if (hb === hNew || !known.includes(hb)) continue; }   // already offered, or the user changed the offered copy
        fs.copyFileSync(p, b); kept = true;
      }
      if (kept) rep.kept.push(sk); else if (upd) rep.updated.push(sk);
    } catch (e) { rep.errors.push(sk + ": " + (e.code || e.message)); }
  }
  const n = (k, one, many) => k + " " + (k === 1 ? one : many);
  const used = new Set();
  const cards = loadSettings(o.membersFile);   // the card name the user sees, else the agent file's name
  for (const a of agents) {
    const l = a.skills.filter(s => rep.learned.includes(s)), u = a.skills.filter(s => rep.updated.includes(s)), k = a.skills.filter(s => rep.kept.includes(s));
    a.skills.forEach(s => used.add(s));
    if (!l.length && !u.length && !k.length) continue;
    const parts = [];
    if (l.length) parts.push(n(l.length, "new skill learned", "new skills learned") + " (" + l.join(", ") + ")");
    if (u.length) parts.push(n(u.length, "updated", "updated") + " (" + u.join(", ") + ")");
    if (k.length) parts.push(n(k.length, "kept", "kept") + ", you had edited it: the new copy is beside it (" + k.join(", ") + ")");
    const shown = String((cards[path.basename(a.file, ".md")] || {}).name || a.name);
    rep.agents.push({ name: shown, learned: l, updated: u, kept: k });
    rep.lines.push(shown + ": " + parts.join(", ") + ".");
  }
  const rest = [...rep.updated, ...rep.kept].filter(s => !used.has(s));
  if (rest.length) rep.lines.push("Other skills: " + rest.map(s => s + (rep.kept.includes(s) ? " kept (you had edited it; the new copy is beside it)" : " updated")).join(", ") + ".");
  return rep;
}
/** Clears the "needs account" note of a card (the user says the account is connected). */
function accountsDone(mid, opts) {
  const s = loadSettings(opts.membersFile);
  if (!s[mid] || !s[mid].accountsPending) return { ok: false, msg: "No account note on this card." };
  delete s[mid].accountsPending; writeMembers(s, opts.membersFile);
  return { ok: true, msg: "Noted: account connected." };
}
// ---- 0.6.0 brain status for the cards: when the brain last changed, the last lesson, how many lessons, and the skill
// level only when measured (<brain>/skill-history.json: { "history": [ { "week": "2026-W47", "level": 3 } ] }).
const brainCache = new Map();
function brainStatus(mid, opts) {
  const b = brainFor(mid, opts);
  if (!b || !b.file) return null;
  const dir = path.dirname(b.file);
  let names = [];
  try { names = fs.readdirSync(dir); } catch (e) { return { when: 0, lastLesson: "", lessons: 0, level: null, history: [] }; }
  const files = [];
  for (const n of names) { const p = path.join(dir, n); try { const st = fs.statSync(p); if (st.isFile()) files.push({ p, n, m: st.mtimeMs, s: st.size }); else if (st.isDirectory() && n === "notes") for (const k of fs.readdirSync(p)) { const q = path.join(p, k); const t = fs.statSync(q); if (t.isFile()) files.push({ p: q, n: "notes/" + k, m: t.mtimeMs, s: t.size }); } } catch (e) { /* skip */ } }
  let slm = 0; try { slm = fs.statSync(opts.skillLevelsFile || "").mtimeMs; } catch (e) { slm = 0; }
  const key = files.map(f => f.n + ":" + f.m + ":" + f.s).join("|") + "|sl:" + slm, c = brainCache.get(dir);
  if (c && c.key === key) return c.v;
  let lessons = 0, lastLesson = "", lastAt = -1, level = null, reason = "", history = [], needs = [], measuredTo = "";
  for (const f of files) {
    if (!/\.md$/i.test(f.n) || f.s > 2000000) continue;
    let t = ""; try { t = fs.readFileSync(f.p, "utf8"); } catch (e) { continue; }
    // a real lesson line: "LESSON: <a few words>", not an instruction that only names the tag (`LESSON:` in backticks, "<what works>")
    const ls = t.split(/\r?\n/).filter(l => /LESSON:\s*[A-Za-z(\[]/.test(l) && !/`[^`]*LESSON:|LESSON:\s*<|LESSON:`/.test(l) && (l.split("LESSON:")[1] || "").trim().length >= 12);
    lessons += ls.length;
    // the last lesson: the newest line of log.md if it has one, else of the newest file
    const rank = (f.n === "log.md" ? 1e15 : 0) + f.m;
    if (ls.length && rank > lastAt) { lastAt = rank; lastLesson = ls[ls.length - 1].replace(/^.*?LESSON:\s*/, "").replace(/\s*\|.*$/, "").trim().slice(0, 160); }
  }
  const sl = skillLevels(opts.skillLevelsFile), a = agentOf(mid, opts.agentsDir), rows = sl[a ? a.base : mid] || sl[mid] || [];
  if (rows.length) { const n = rows[rows.length - 1]; history = rows.map(r => ({ week: r.week, to: r.to, level: r.level })); level = n.level; reason = n.reason; needs = n.needs; measuredTo = n.to; }
  const v = { when: files.length ? Math.max(...files.map(f => f.m)) : 0, lastLesson, lessons, level, reason, history, needs, measuredTo };
  brainCache.set(dir, { key, v });
  return v;
}

/** 0.6.0 measured skill levels: REPORTS\skill_levels.csv, one row per member per week (Monday); never estimated.
 * { "<agent name>": [ { week, to, level: "Recruit"|"Trained"|"Skilled"|"Expert"|"Master"|"Not judged", reason, needs } ] } oldest
 * first. 0.7.11: "Not judged" = too few jobs to judge; to = the last day measured (column measured_to, else the week's
 * Sunday); needs = [[label, now, need, met, unit]] for the next stage. When the file has a rule column, only the rows of
 * its newest rule are shown: two ways of measuring must never read as one climb. */
const LEVELS = ["Recruit", "Trained", "Skilled", "Expert", "Master"], NOT_JUDGED = "Not judged";
/** 0.7.11 the five stage names the panel shows, lowest first (setting stageNames); anything but five short names = the plain ones. */
function stageNames(v) { const a = Array.isArray(v) ? v.map(x => typeof x === "string" ? x.replace(/\s+/g, " ").trim() : "") : [];
  return a.length === LEVELS.length && a.every(x => x && x.length <= 24) && new Set(a.map(x => x.toLowerCase())).size === a.length ? a : LEVELS.slice(); }
const sunday = w => { const d = new Date(w + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + 6); return d.toISOString().slice(0, 10); };
function needRows(t) { try { const a = JSON.parse(t || "[]"); return !Array.isArray(a) ? [] : a.filter(r => Array.isArray(r) && typeof r[0] === "string" && Number.isFinite(r[1]) && Number.isFinite(r[2]))
  .slice(0, 8).map(r => [r[0].slice(0, 40), r[1], r[2], r[3] === true, ["%", "max"].includes(r[4]) ? r[4] : ""]); } catch (e) { return []; } }
let slCache = { file: "", m: -1, v: {} };
function skillLevels(file) {
  if (!file) return {};
  let st; try { st = fs.statSync(file); } catch (e) { return {}; }
  if (slCache.file === file && slCache.m === st.mtimeMs) return slCache.v;
  const v = {};
  try {
    const lines = fs.readFileSync(file, "utf8").split(/\r?\n/).filter(Boolean), head = csvRow(lines.shift() || "");
    const ix = k => head.indexOf(k), iw = ix("week"), im = ix("member"), il = ix("level"), ir = ix("reason"), iu = ix("rule"), it = ix("measured_to"), id = ix("needs");
    const ruleOf = c => iu >= 0 ? Number(c[iu]) || 0 : 0, top = Math.max(0, ...lines.map(l => ruleOf(csvRow(l))));
    for (const l of lines) {
      const c = csvRow(l), lv = c[il];
      if (!c[im] || ruleOf(c) !== top || !(LEVELS.includes(lv) || lv === NOT_JUDGED) || !/^\d{4}-\d{2}-\d{2}$/.test(c[iw] || "")) continue;
      const tj = ix("tokens_per_job_4w"), tp = ix("tokens_per_job_prev4w");
      (v[c[im]] = v[c[im]] || []).push({ week: c[iw], to: it >= 0 && /^\d{4}-\d{2}-\d{2}$/.test(c[it] || "") ? c[it] : [sunday(c[iw]), new Date().toISOString().slice(0, 10)].sort()[0], needs: id >= 0 ? needRows(c[id]) : [], level: lv, reason: ir >= 0 ? String(c[ir] || "").slice(0, 300) : "", tokensPerJob: tj >= 0 ? c[tj] || "" : "", tokensPerJobPrev: tp >= 0 ? c[tp] || "" : "" });
    }
    for (const k of Object.keys(v)) { v[k].sort((a, b) => (a.week < b.week ? -1 : 1)); const seen = new Map(); for (const r of v[k]) seen.set(r.week, r); v[k] = [...seen.values()].slice(-26); }
  } catch (e) { /* unreadable: nothing measured */ }
  slCache = { file, m: st.mtimeMs, v };
  return v;
}
function csvRow(l) { const out = []; let cur = "", q = false; for (let i = 0; i < l.length; i++) { const ch = l[i];
  if (q) { if (ch === '"' && l[i + 1] === '"') { cur += '"'; i++; } else if (ch === '"') q = false; else cur += ch; }
  else if (ch === '"') q = true; else if (ch === ",") { out.push(cur); cur = ""; } else cur += ch; } out.push(cur); return out; }
// ---- 0.6.5 TOKEN SUGGESTIONS: the token-efficiency rules, each with its own numbers; the user decides (Decide).
const SUGGEST = { CTX: 100000, RUN_REPLIES: 80, REREAD_SHARE: 0.8, REREAD_MIN: 20e6, PER_JOB_RISE: 1.2, LIMIT_PCT: 80 };
const kTok = n => n >= 1e6 ? (n / 1e6).toFixed(1) + "M" : n >= 1e3 ? Math.round(n / 1e3) + "K" : String(n);
/** tok: tokenUse(); members: the cards; levels: skillLevels rows by agent name (newest last); limits: planLimits(). */
function tokenSuggestions(tok, members, levels, limits) {
  const out = [], byId = new Map((members || []).map(m => [m.id, m])), nm = id => { const m = byId.get(id); return m ? (m.display || m.name) : id; };
  for (const m of members || []) if (m.ctx >= SUGGEST.CTX) out.push({ kind: "context", id: m.id, text: `${nm(m.id)}'s chat is at ${kTok(m.ctx)} context (over ${kTok(SUGGEST.CTX)}, half the window): compact it or hand back so a fresh run starts small?` });
  for (const r of (tok && tok.rows) || []) {
    if (!r.known) continue;
    if ((r.longestRun || 0) > SUGGEST.RUN_REPLIES) out.push({ kind: "long run", id: r.id, text: `${nm(r.id)} had a run of ${r.longestRun} replies today (over ${SUGGEST.RUN_REPLIES}): hand back sooner, one job per run?` });
    if (r.total >= SUGGEST.REREAD_MIN && r.cacheRead / r.total >= SUGGEST.REREAD_SHARE) out.push({ kind: "re-read", id: r.id, text: `${nm(r.id)}: ${Math.round(100 * r.cacheRead / r.total)}% of today's ${kTok(r.total)} tokens were re-read context: shorter runs or compact at a break?` });
  }
  for (const m of members || []) {
    const rows = levels && levels[m.agent || m.id], last = rows && rows[rows.length - 1];
    const a = last && Number(last.tokensPerJob), b = last && Number(last.tokensPerJobPrev);
    if (a > 0 && b > 0 && a >= b * SUGGEST.PER_JOB_RISE) out.push({ kind: "per job", id: m.id, text: `${nm(m.id)}: tokens per finished job rose from ${kTok(b)} to ${kTok(a)} (4 weeks to ${last.week}): look at its runs?` });
  }
  for (const k of ["five_hour", "seven_day"]) {
    const l = limits && limits[k];
    if (l && l.pct >= SUGGEST.LIMIT_PCT) out.push({ kind: "limit", id: "", text: `The ${k === "five_hour" ? "five-hour" : "weekly"} limit is at ${Math.round(l.pct)}%${l.resets ? ", resets " + fmt(new Date(l.resets)) : ""}: pause the runs that can wait? If your plan offers a free reset, check your usage page.` });
  }
  return out;
}
/** 0.6.5 plan limits ONLY from the file a status line script writes (REPORTS\plan_limits.json:
 * { "rate_limits": { "five_hour": { "used_percentage": n, "resets_at": unixSeconds }, "seven_day": {...} }, "time": ... }).
 * null when there is no file: never estimated. */
function planLimits(file) {
  if (!file) return null;
  let d; try { d = JSON.parse(fs.readFileSync(file, "utf8")); } catch (e) { return null; }
  const rl = d && (d.rate_limits || d), out = {};
  for (const k of ["five_hour", "seven_day"]) {
    const v = rl && rl[k], p = v && Number(v.used_percentage);
    if (Number.isFinite(p) && p >= 0 && p <= 100) out[k] = { pct: p, resets: Number(v.resets_at) > 0 ? Number(v.resets_at) * 1000 : 0 };
  }
  // "updated": when the status line last wrote it (ISO text or Unix seconds/ms), else the file's own time
  const u = d && d.updated, un = Number(u);
  let at = typeof u === "string" && !Number.isFinite(un) ? Date.parse(u) : Number.isFinite(un) && un > 0 ? (un < 1e12 ? un * 1000 : un) : NaN;
  if (!Number.isFinite(at)) { try { at = fs.statSync(file).mtimeMs; } catch (e) { at = 0; } }
  return Object.keys(out).length ? { ...out, at } : null;
}
/** 0.7.6 usage strip: ONLY what a usage reader wrote to a file (REPORTS\usage_now.json); never estimated. Flat keys:
 * { "schema": 1, "read_at": ISO time, "source": "pasted", "note": "...",
 *   "opus_session_pct": 0-100 or null, "opus_session_resets_at": ISO time or null, "opus_week_pct", "opus_week_resets_at",
 *   "fable_week_pct", "fable_week_resets_at", and (optional) "routing": the routing rule's state in one line }
 * Returns { read: false } with no file or a broken one; else { read: true, at, source, routing, bars: [{ key, label,
 * pct|null, resets, staleAfter }] }. pct null = unknown (null, missing, not a number, or outside 0-100): never 0.
 * The page applies the reader's time rules: past resets = unknown; older than staleAfter = "at least N%".
 * 0.7.11 (20 Dec 2026: Claude's Usage panel now shows one "Current session" and one "This week" figure for all
 * models): labels "Session" and "This week"; the Fable bar is left out when fable_week_pct is null. maxAge = the
 * window's length (5 hours, 7 days): a figure with NO reset time read longer ago than that, or with no read time,
 * is "unknown" (it cannot be current any more), like a figure from before its reset. */
const USAGE_BARS = [["opus_session", "Session", 3600000, 18000000], ["opus_week", "This week", 21600000, 604800000], ["fable_week", "Fable week", 21600000, 604800000]];
function usageInfo(file) {
  if (!file) return { read: false };
  let d; try { d = JSON.parse(fs.readFileSync(file, "utf8").replace(/^﻿/, "")); } catch (e) { return { read: false }; }
  if (!d || typeof d !== "object" || Array.isArray(d)) return { read: false };
  const when = u => { const t = typeof u === "string" && u.trim() ? Date.parse(u) : NaN; return Number.isFinite(t) ? t : 0; };
  const bars = USAGE_BARS.map(([key, label, staleAfter, maxAge]) => {
    const raw = d[key + "_pct"], p = typeof raw === "number" ? raw : NaN;
    return { key, label, pct: Number.isFinite(p) && p >= 0 && p <= 100 ? p : null, resets: when(d[key + "_resets_at"]), staleAfter, maxAge };
  }).filter(b => b.key !== "fable_week" || b.pct !== null);   // 0.7.11 no Fable figure = no Fable bar
  const one = (v, n) => typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, n) : "";
  return { read: true, at: when(d.read_at), source: one(d.source, 40), routing: one(d.routing, 200), bars };
}
/** 0.7.8 Read usage now (the refresh button and the routing line): read the usage file again and say what it holds.
 *  It reads the same file as the strip; it never estimates a figure. "old" = the newest reading is over 1 hour old. */
function usageCheck(file, now) {
  const t = Number(now) || Date.now(), u = usageInfo(file);
  if (!u.read) return { ok: false, old: false, checked: t, msg: file ? "No usage file to read: " + file : "No usage file set (setting rebelBotSwarm.usageFile)." };
  const age = u.at ? t - u.at : Infinity, old = age > 3600000;
  const ago = !u.at ? "an unknown time" : age < 90000 ? "just now" : age < 5400000 ? Math.round(age / 60000) + " minutes ago"
    : age < 172800000 ? Math.round(age / 3600000) + " hours ago" : Math.round(age / 86400000) + " days ago";
  return { ok: true, old, checked: t, msg: old ? "Usage read again: the newest figures in the file are from " + ago + ". New figures come only when your usage reader writes the file again."
    : "Usage read again: figures from " + ago + "." };
}
/** 0.7.9 Ask for figures: the text of the DECIDE request that asks the user to paste the usage figures. */
function usageAskText(file, now) {
  const r = usageCheck(file, now), when = /from ([^.]+)\./.exec(r.msg || "");
  return "Usage figures: please paste the figures from Claude's Account and usage panel (Current session and This week, each with its reset time) "
    + "so the usage reader can write them. " + (r.ok ? "The newest figures in the file are from " + (when ? when[1] : "an unknown time") + "." : "There is no usage file yet.");
}
/** 0.7.6 usage per member for the last 24 hours, ONLY from a metrics file (REPORTS\team_metrics.csv) with the columns
 * time, agent, kind and turns. The model of a job comes from a "model" column, else from "model=<name>" at the start of
 * the row's text. null when the file or a column is missing, or when NO job row in the file carries a model (the page
 * then shows nothing). Rows of kind "job" only: [{ agent, jobs, turns, models: { <model>: turns } }], most turns first. */
function memberUsage24(file, now) {
  if (!file) return null;
  let lines; try { lines = fs.readFileSync(file, "utf8").split(/\r?\n/).filter(Boolean); } catch (e) { return null; }
  const head = csvRow(lines.shift() || "").map(h => h.trim().toLowerCase()), ix = k => head.indexOf(k);
  const it = ix("time"), ia = ix("agent"), ik = ix("kind"), iu = ix("turns"), im = ix("model"), ix2 = ix("text");
  if (it < 0 || ia < 0 || ik < 0 || iu < 0 || (im < 0 && ix2 < 0)) return null;
  const fam = s => { const m = /(opus|fable|sonnet|haiku)/.exec(s); return m ? m[1] : s; };
  const modelOf = c => { let s = im >= 0 ? String(c[im] || "") : ""; if (!s && ix2 >= 0) { const m = /^\s*model=([A-Za-z0-9._\-\[\]]+)/.exec(String(c[ix2] || "")); s = m ? m[1] : ""; } return fam(s.trim().toLowerCase()); };
  const t1 = Number(now) || Date.now(), t0 = t1 - 86400000, by = new Map(); let any = im >= 0;
  for (const l of lines) {
    const c = csvRow(l); if (c[ik] !== "job" || !c[ia]) continue;
    const mdl = modelOf(c); if (mdl) any = true;
    const t = Date.parse(String(c[it] || "").replace(" ", "T")); if (!(t > t0 && t <= t1)) continue;
    const n = Number(c[iu]); if (c[iu] === "" || c[iu] === undefined || !Number.isFinite(n) || n < 0) continue;
    const r = by.get(c[ia]) || { agent: c[ia], jobs: 0, turns: 0, models: {} }; by.set(c[ia], r);
    r.jobs++; r.turns += n; const m = mdl || "not recorded"; r.models[m] = (r.models[m] || 0) + n;
  }
  return any ? [...by.values()].sort((a, b) => b.turns - a.turns || a.agent.localeCompare(b.agent)) : null;
}
// ---- safe file names for copied files: letters, digits, space, _ and - only; never over a file
const RESERVED = /^(con|prn|aux|nul|com\d|lpt\d)$/i;
function safeName(src, fallback) {
  let base = path.basename(String(src || ""), path.extname(String(src || ""))).normalize("NFKD")
    .replace(/[^A-Za-z0-9 _-]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 40).trim();
  if (!base) base = fallback;
  if (RESERVED.test(base)) base += " file";
  return base;
}
function freeName(dir, base, ext) {
  let fn = base + ext, n = 1;
  while (fs.existsSync(path.join(dir, fn))) fn = `${base} (${++n})${ext}`;
  return fn;
}
const MAGIC = { ".png": b => b.slice(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])),
                ".jpg": b => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
                ".webp": b => b.slice(0, 4).toString("latin1") === "RIFF" && b.slice(8, 12).toString("latin1") === "WEBP" };
/** 0.5.1 Botify (0.7.5: Pixel or Cartoon style): saves the avatar the dashboard drew (an SVG made by the page itself) as a NEW file in the
 * avatars folder ("BOTIFY <name>.svg", never over a file). Only plain drawing is accepted: no script, no event
 * attributes, no links or embedded files, max 200 KB. The photo it was made from never leaves the page. */
const BOT_MAX = 200000;
function saveBotify(svg, name, avatarsFolder) {
  const dir = expandHome(avatarsFolder);
  if (!dir) return { ok: false, msg: "Not saved: no avatars folder." };
  const t = String(svg || "");
  if (!t || t.length > BOT_MAX) return { ok: false, msg: "Not saved: the drawing is empty or too large." };
  if (!/^<svg [^>]*xmlns="http:\/\/www\.w3\.org\/2000\/svg"/.test(t) || !/<\/svg>\s*$/.test(t)) return { ok: false, msg: "Not saved: not an avatar drawing." };
  if (/<script|<foreignObject|<image|<iframe|<use|\son[a-z]+\s*=|href\s*=|javascript:|data:|@import|url\((?!#)/i.test(t)) return { ok: false, msg: "Not saved: the drawing holds something other than shapes." };
  try {
    fs.mkdirSync(dir, { recursive: true });
    const fn = freeName(dir, safeName("BOTIFY " + String(name || "member") + ".svg", "BOTIFY avatar"), ".svg");
    fs.writeFileSync(path.join(dir, fn), t, { encoding: "utf8", flag: "wx" });
    return { ok: true, file: fn, msg: "Avatar made: " + fn + ". Click Save to keep it for this member." };
  } catch (e) { return { ok: false, msg: "Not saved: " + (e.code || "write error") + "." }; }
}
/** Upload picture: copies one PNG, JPEG or WebP (max 2 MB, checked by its first bytes) into the avatars folder. */
function savePicture(src, avatarsFolder) {
  const dir = expandHome(avatarsFolder);
  if (!dir) return { ok: false, msg: "Not added: no avatars folder." };
  let ext = path.extname(String(src || "")).toLowerCase();
  if (ext === ".jpeg") ext = ".jpg";
  if (!UPLOAD_TYPES.includes(ext)) return { ok: false, msg: "Not added: use a .png, .jpg or .webp picture." };
  let buf;
  try {
    const st = fs.statSync(src);
    if (!st.isFile()) return { ok: false, msg: "Not added: not a file." };
    if (st.size > UPLOAD_MAX) return { ok: false, msg: "Not added: the picture is larger than 2 MB." };
    buf = fs.readFileSync(src);
  } catch (e) { return { ok: false, msg: "Not added: " + (e.code || "read error") + "." }; }
  if (!MAGIC[ext](buf)) return { ok: false, msg: "Not added: the file is not a real " + ext.slice(1).toUpperCase() + " picture." };
  try {
    fs.mkdirSync(dir, { recursive: true });
    const fn = freeName(dir, safeName(src, "picture"), ext);
    fs.writeFileSync(path.join(dir, fn), buf, { flag: "wx" });
    return { ok: true, file: fn, msg: "Picture added: " + fn + ". Click Save to keep it for this member." };
  } catch (e) { return { ok: false, msg: "Not added: " + (e.code || "write error") + "." }; }
}

// ---- digest: "learn this" for a member. One request file "DIGEST <time>.json" (+ an attached file copied into
// "<requests>/digest files/") for the coordinator. The panel never writes the agent file or the brain.
const SOURCE_MAX = 20000, NOTE_MAX = 300, ATTACH_MAX = 10000000;
function digestRequest(data, known, opts, attachPath) {
  opts = opts || {};
  const d = data && typeof data === "object" ? data : {}, mid = d.member, reqDir = expandHome(opts.requestsFolder);
  if (!reqDir) return { ok: false, msg: "Not saved: no requests folder." };
  if (typeof mid !== "string" || !known.includes(mid)) return { ok: false, msg: "Not saved: unknown member." };
  const source = multiline(d.source === undefined ? "" : d.source, SOURCE_MAX), note = squash(d.note === undefined ? "" : d.note, NOTE_MAX);
  if (source === null) return { ok: false, msg: `Not saved: the text or link is longer than ${SOURCE_MAX} characters.` };
  if (note === null) return { ok: false, msg: `Not saved: the note must be one line of at most ${NOTE_MAX} characters.` };
  if (!source && !attachPath) return { ok: false, msg: "Not saved: paste a text or a link, or attach a file." };
  if (Date.now() - lastRequest < 5000) return { ok: false, msg: "Not saved: wait 5 seconds between requests." };
  const t = stamp(), lm = lastMembers.get(mid), a = agentOf(mid, opts.agentsDir), b = brainFor(mid, opts);
  let attachment = "";
  try {
    fs.mkdirSync(reqDir, { recursive: true });
    if (attachPath) {
      const st = fs.statSync(attachPath);
      if (!st.isFile()) return { ok: false, msg: "Not saved: the attachment is not a file." };
      if (st.size > ATTACH_MAX) return { ok: false, msg: "Not saved: the attachment is larger than 10 MB." };
      const adir = path.join(reqDir, "digest files"), ext = path.extname(attachPath).toLowerCase().replace(/[^.a-z0-9]/g, "").slice(0, 10);
      fs.mkdirSync(adir, { recursive: true });
      const fn = freeName(adir, `${t.file} ${safeName(attachPath, "file")}`, ext);
      fs.copyFileSync(attachPath, path.join(adir, fn), fs.constants.COPYFILE_EXCL);
      attachment = "digest files/" + fn;
    }
    fs.writeFileSync(path.join(reqDir, `DIGEST ${t.file}.json`),
      JSON.stringify({ type: "digest", member: mid, name: lm ? lm.name : mid, agent_file: a ? path.basename(a.file) : "",
                       brain_file: b ? b.file : "", source, attachment, note, time: t.iso, from: "Rebel Bot Swarm" }, null, 2),
      { encoding: "utf8", flag: "wx" });
  } catch (e) { return { ok: false, msg: e.code === "EEXIST" ? "Not saved: wait a second and try again." : "Not saved: " + (e.code || "write error") + "." }; }
  lastRequest = Date.now();
  return { ok: true, msg: "Digest request saved for your coordinator" + (attachment ? " (with the file)" : "") };
}
/** 0.5.1 gives the saved settings of a key that matches no card to the card the user chose. members.json is backed up
 * first (writeMembers); the card keeps anything the saved settings do not set; the old key is removed. */
function moveSettings(from, to, known, opts) {
  const mf = opts && opts.membersFile;
  if (!mf) return { ok: false, msg: "Not moved: no members file." };
  if (typeof to !== "string" || !known.includes(to)) return { ok: false, msg: "Not moved: choose a card." };
  if (typeof from !== "string" || known.includes(from)) return { ok: false, msg: "Not moved: those settings already belong to a card." };
  let settings;
  try { settings = JSON.parse(fs.readFileSync(mf, "utf8")); } catch (e) { return { ok: false, msg: "Not moved: members file unreadable." }; }
  const src = settings[from];
  if (!src || typeof src !== "object") return { ok: false, msg: "Not moved: those settings are not there any more." };
  const merged = { ...(settings[to] && typeof settings[to] === "object" ? settings[to] : {}), ...src };
  delete merged.added;   // an Add-member note belongs to its old name only
  settings[to] = merged; delete settings[from];
  try { writeMembers(settings, mf); } catch (e) { return { ok: false, msg: "Not moved: " + (e.code || "write error") + "." }; }
  return { ok: true, msg: `Saved settings "${from}" now belong to this card (members.json backed up first).` };
}
// ---- 0.7.1 ARRANGE: the Network view's own positions, per user, in layout.json beside members.json (never in the install
// folder, so an upgrade keeps them). {"v":1,"views":{"<team view or empty>":{"<card id>":[x,y]}}}, x and y fractions 0..1.
const layoutFile = mf => mf ? path.join(path.dirname(expandHome(mf)), "layout.json") : "";
function cleanPos(pos) {
  const out = {};
  if (!pos || typeof pos !== "object" || Array.isArray(pos)) return out;
  for (const [k, v] of Object.entries(pos).slice(0, 500)) {
    if (typeof k !== "string" || !k || k.length > 120 || k === "__proto__") continue;
    if (Array.isArray(v) && v.length === 2 && v.every(x => typeof x === "number" && isFinite(x) && x >= 0 && x <= 1)) out[k] = [+v[0].toFixed(4), +v[1].toFixed(4)];
  }
  return out;
}
/** The saved positions for one view ("" = the whole swarm), or {} (none, or the file is not readable). */
function loadLayout(mf, view) {
  const f = layoutFile(mf);
  if (!f) return {};
  try { const j = JSON.parse(fs.readFileSync(f, "utf8")); return cleanPos(j && j.views && Object.prototype.hasOwnProperty.call(j.views, view || "") ? j.views[view || ""] : null); } catch (e) { return {}; }
}
/** Saves the positions for one view; an empty set removes that view (Reset layout). Other views are kept. */
function saveLayout(mf, view, pos) {
  const f = layoutFile(mf);
  if (!f) return { ok: false, msg: "Layout not saved: no members file folder." };
  let j = { v: 1, views: {} };
  try { const o = JSON.parse(fs.readFileSync(f, "utf8")); if (o && o.views && typeof o.views === "object") j.views = o.views; } catch (e) { /* none yet */ }
  const p = cleanPos(pos), key = String(view || "").slice(0, 120);
  if (Object.keys(p).length) j.views[key] = p; else delete j.views[key];
  try {
    fs.mkdirSync(path.dirname(f), { recursive: true });
    const tmp = `${f}.${process.pid}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(j, null, 1), "utf8"); fs.renameSync(tmp, f);
  } catch (e) { return { ok: false, msg: "Layout not saved: " + (e.code || e.message) }; }
  return { ok: true, count: Object.keys(p).length };
}

function writeMembers(settings, file) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  if (fs.existsSync(file)) {
    const bdir = path.join(path.dirname(file), "members backups");
    fs.mkdirSync(bdir, { recursive: true });
    const t = stamp().file;
    let b = path.join(bdir, `members BACKUP ${t}.json`), n = 1;
    while (fs.existsSync(b)) b = path.join(bdir, `members BACKUP ${t} (${++n}).json`);
    fs.copyFileSync(file, b, fs.constants.COPYFILE_EXCL);
  }
  const tmp = `${file}.${process.pid}.tmp`;   // own temp name per window: two windows never share it
  fs.writeFileSync(tmp, JSON.stringify(settings, null, 2), "utf8");
  fs.renameSync(tmp, file);
}
let lastRequest = 0;
/** data: {member, name, avatar, task, role_instructions}; known: member ids the panel shows now.
 *  opts: {membersFile, requestsFolder, avatarsFolder, agentsDir}. The extension always passes a membersFile and a requestsFolder. */
function editMember(data, known, opts) {
  opts = opts || {};
  const mf = opts.membersFile, reqDir = expandHome(opts.requestsFolder), avDir = expandHome(opts.avatarsFolder);
  const d = data && typeof data === "object" ? data : {}, mid = d.member;
  if (!mf || !reqDir) return { ok: false, msg: "Not saved: no storage folder." };
  if (typeof mid !== "string" || !known.includes(mid)) return { ok: false, msg: "Not saved: unknown member." };
  const name = squash(d.name === undefined ? "" : d.name, NAME_MAX), task = squash(d.task === undefined ? "" : d.task, TASK_MAX);
  const role = multiline(d.role_instructions === undefined ? "" : d.role_instructions, ROLE_MAX);
  if (name === null) return { ok: false, msg: `Not saved: the name is longer than ${NAME_MAX} characters.` };
  if (task === null) return { ok: false, msg: `Not saved: the task must be one line of at most ${TASK_MAX} characters.` };
  if (role === null) return { ok: false, msg: `Not saved: the role instructions are longer than ${ROLE_MAX} characters.` };
  const av = d.avatar === undefined ? "auto" : d.avatar;
  const picOk = typeof av === "string" && av.startsWith("pic:") && !!picFiles(avDir)[av.slice(4)];
  if (!(av === "auto" || (typeof av === "string" && av.startsWith("style:") && STYLES.includes(av.slice(6))) || picOk)) return { ok: false, msg: "Not saved: unknown avatar." };
  const settings = loadSettings(mf), entry = {}, old = settings[mid] || {};
  // shared file, several windows: refuse a save based on an older copy of this member (another window saved since)
  if (typeof d.rev === "string" && d.rev && d.rev !== memberRev(settings[mid]))
    return { ok: false, msg: "Not saved: this member was changed in another window. Close and open the card again, then save." };
  if (typeof old.agent === "string" && old.agent) entry.agent = old.agent;   // the agent-file link stays
  if (old.added && typeof old.added === "object") entry.added = old.added;   // an Add team member card stays
  if (Array.isArray(old.sessions)) entry.sessions = old.sessions;   // 0.5.9 the member's own chats stay
  for (const k of ["colour", "recruit", "accountsPending"]) if (old[k] !== undefined) entry[k] = old[k];   // 0.6.0
  if (Array.isArray(old.sessionTitles)) entry.sessionTitles = old.sessionTitles;
  const team = d.team === undefined ? (typeof old.team === "string" ? old.team : "") : String(d.team || "");
  const rl = d.role === undefined ? (typeof old.role === "string" ? old.role : "") : String(d.role || "");
  if (team && !teamList(opts.teams).some(t => t.name === team)) return { ok: false, msg: "Not saved: unknown team." };
  if (rl && !roleList(opts.roles, opts.recruitsDir).includes(rl)) return { ok: false, msg: "Not saved: unknown role." };
  if (team) entry.team = team;
  if (rl) entry.role = rl;
  if (name) entry.name = name;
  if (av !== "auto") entry.avatar = av;
  const canon = o => JSON.stringify(Object.keys(o).sort().map(k => [k, o[k]]));
  const changed = canon(entry) !== canon(old);
  const sendReq = !!task || (!!role && role !== roleBody(mid, opts.agentsDir).body);
  if (!changed && !sendReq) return { ok: false, msg: "Nothing to save: change the name, avatar, team, role, task or role instructions first." };
  if (Date.now() - lastRequest < 5000) return { ok: false, msg: "Not saved: wait 5 seconds between requests." };
  const done = [], t = stamp();
  try {
    if (changed) { if (Object.keys(entry).length) settings[mid] = entry; else delete settings[mid]; writeMembers(settings, mf); done.push("Name, avatar, team and role saved"); }
    if (sendReq) {
      fs.mkdirSync(reqDir, { recursive: true });
      fs.writeFileSync(path.join(reqDir, `EDIT MEMBER ${t.file}.json`),
        JSON.stringify({ member: mid, name, task, role_instructions: role, time: t.iso, from: "Rebel Bot Swarm" }, null, 2), { encoding: "utf8", flag: "wx" });
      done.push("Request saved for your coordinator");
    }
  } catch (e) { return { ok: false, msg: e.code === "EEXIST" ? "Not saved: wait a second and try again." : "Not saved: " + (e.code || "write error") + "." }; }
  lastRequest = Date.now();
  return { ok: true, msg: done.join(". ") };
}

/** Create team: put members with NO team yet into a team (one write, one backup). A member already in a team is left as it is.
 *  ids: member ids; opts: {membersFile, teams}. Returns {ok, msg, joined: [ids]}. */
function joinTeam(ids, team, opts) {
  opts = opts || {};
  const mf = opts.membersFile;
  if (!mf) return { ok: false, msg: "Not saved: no storage folder.", joined: [] };
  if (!teamList(opts.teams).some(t => t.name === team)) return { ok: false, msg: "Not saved: unknown team.", joined: [] };
  const want = [...new Set((Array.isArray(ids) ? ids : []).filter(x => typeof x === "string" && x))];
  if (!want.length) return { ok: true, msg: "No members chosen.", joined: [] };
  const settings = loadSettings(mf), joined = [];
  for (const mid of want) {
    const old = settings[mid] && typeof settings[mid] === "object" ? settings[mid] : {};
    if (typeof old.team === "string" && old.team && !(opts.from && old.team === opts.from)) continue;   // keep other teams exactly as they are (a sub-team may take from its parent: opts.from)
    settings[mid] = { ...old, team };
    joined.push(mid);
  }
  if (!joined.length) return { ok: true, msg: "Those members are in a team already: nothing changed.", joined };
  try { writeMembers(settings, mf); }
  catch (e) { return { ok: false, msg: "Not saved: " + (e.code || "write error") + ".", joined: [] }; }
  return { ok: true, msg: `${joined.length} member${joined.length === 1 ? "" : "s"} added to ${team}.`, joined };
}

// ADD TEAM MEMBER: one file "NEW MEMBER <yyyy-mm-dd HHMMSS>.json" in the requests folder.
// The file name uses the time only; JSON.stringify escapes the typed text.
function clean(t, limit) {
  if (typeof t !== "string") return null;
  t = t.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "").replace(/\s+/g, " ").trim();
  return t && t.length <= limit ? t : null;
}
/** opts (0.5.1): {membersFile, known: ids of the cards shown now}. With a membersFile the new card is saved there too
 *  (members.json "added": {name, job, time}), so it shows on the dashboard at once. */
function newMemberRequest(data, requestsFolder, opts) {
  opts = opts || {};
  const dir = expandHome(requestsFolder);
  if (!dir) return { ok: false, msg: "Not saved: no requests folder." };
  const name = clean(data && data.name, NAME_MAX), job = clean(data && data.job, JOB_MAX);
  if (!name || !job) return { ok: false, msg: `Not saved: type a name (max ${NAME_MAX}) and the job (max ${JOB_MAX} characters).` };
  const id = memberId(name);
  if (!id || !MEMBER_ID.test(id)) return { ok: false, msg: "Not saved: start the name with a letter or a number, and use only letters, numbers, dots and dashes in its first word." };
  // a card is keyed by the first word of its name: a second card with the same first word cannot show on its own
  if ((opts.known || []).includes(id)) return { ok: false, msg: `Not saved: a card whose name starts with "${id}" is there already. Start the name with another word.` };
  if (Date.now() - lastRequest < 5000) return { ok: false, msg: "Not saved: wait 5 seconds between requests." };
  const t = stamp();
  if (opts.membersFile) {
    try {
      const settings = loadSettings(opts.membersFile), old = settings[id] || {};
      settings[id] = { ...old, added: { name, job, time: t.iso } };
      writeMembers(settings, opts.membersFile);
    } catch (e) { return { ok: false, msg: "Not saved: " + (e.code || "write error") + "." }; }
  }
  try {
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, `NEW MEMBER ${t.file}.json`), JSON.stringify({ name, job, time: t.iso, from: "Rebel Bot Swarm" }, null, 2),
      { encoding: "utf8", flag: "wx" });
  } catch (e) {
    return { ok: false, msg: e.code === "EEXIST" ? "Not saved: wait a second and try again." : "Not saved: " + (e.code || "write error") + "." };
  }
  lastRequest = Date.now();
  return { ok: true, id, msg: opts.membersFile ? "Card added. Request saved for your coordinator" : "Request saved for your coordinator" };
}

/** Delete team (0.5.1): clear "team" from every member of that team (one write, one backup). Cards are kept.
 *  The teams setting itself is changed by the extension. Returns {ok, msg, left: [ids]}. */
function leaveTeam(team, opts) {
  opts = opts || {};
  const mf = opts.membersFile, n = String(team || "").trim().toLowerCase();
  if (!mf) return { ok: false, msg: "Not saved: no storage folder.", left: [] };
  if (!n) return { ok: false, msg: "Not saved: no team named.", left: [] };
  const settings = loadSettings(mf), left = [];
  for (const [mid, v] of Object.entries(settings)) {
    if (typeof v.team !== "string" || v.team.trim().toLowerCase() !== n) continue;
    const e = { ...v }; delete e.team;
    if (Object.keys(e).length) settings[mid] = e; else delete settings[mid];
    left.push(mid);
  }
  if (!left.length) return { ok: true, msg: "No member was in that team.", left };
  try { writeMembers(settings, mf); }
  catch (e) { return { ok: false, msg: "Not saved: " + (e.code || "write error") + ".", left: [] }; }
  return { ok: true, msg: `${left.length} member${left.length === 1 ? "" : "s"} left the team and kept their cards.`, left };
}

// ---- Teams (subgroups): setting teams = [{ name, leader, scope }], roles = extra role names. A member joins a team
// and gets a role in the edit panel (members.json "team", "role"). The swarm leader stays above all teams.
const MEMBER_ID = /^[a-z0-9][a-z0-9._-]{0,59}$/;   // the same keys Save team / Restore team keep
const TEAM_LEAD = "Team leader", TEAM_MAX = 12, HEX = /^#[0-9a-fA-F]{6}$/;
// 0.5.1 team colours: a team's own "color" (#rrggbb), else this list by its place in the teams setting
const TEAM_COLOURS = [["Red", "#e11d48"], ["Blue", "#2563eb"], ["Green", "#16a34a"], ["Amber", "#d97706"], ["Violet", "#7c3aed"], ["Cyan", "#0891b2"],
  ["Pink", "#db2777"], ["Lime", "#65a30d"], ["Orange", "#ea580c"], ["Indigo", "#4f46e5"], ["Teal", "#0d9488"], ["Purple", "#9333ea"]];
function teamList(v) {
  const out = [], seen = new Set();
  for (const t of Array.isArray(v) ? v : []) {
    const o = typeof t === "string" ? { name: t } : t && typeof t === "object" ? t : null;
    const name = o && typeof o.name === "string" ? o.name.replace(/\s+/g, " ").trim().slice(0, 40) : "";
    if (!name || seen.has(name.toLowerCase()) || out.length >= TEAM_MAX) continue;
    seen.add(name.toLowerCase());
    out.push({ name, leader: typeof o.leader === "string" ? o.leader.trim().slice(0, NAME_MAX) : "",
               scope: typeof o.scope === "string" ? o.scope.replace(/\s+/g, " ").trim().slice(0, 160) : "",
               color: typeof o.color === "string" && HEX.test(o.color.trim()) ? o.color.trim().toLowerCase() : "",
               parent: typeof o.parent === "string" ? o.parent.replace(/\s+/g, " ").trim().slice(0, 40) : "" });
  }
  // 0.5.1 sub-teams, one level: "parent" must name another team that has no parent itself, else it is ignored
  const top = new Map(out.map(t => [t.name.toLowerCase(), t]));
  const raw = new Map(out.map(t => [t.name, t.parent]));
  for (const t of out) {
    const p = t.parent ? top.get(t.parent.toLowerCase()) : null;
    t.parent = p && p !== t && !raw.get(p.name) ? p.name : "";
  }
  return out;
}
function roleList(v, recruitsDir) {
  const out = [TEAM_LEAD];
  // the shipped Recruits' card roles are known roles too, so a commissioned card keeps its chip and can be saved
  let cards = [];
  if (recruitsDir) try { cards = recruitList(recruitsDir, { all: true }).map(r => r.cardRole); } catch (e) { cards = []; }
  for (const r of [...(Array.isArray(v) ? v : ["Member", "Specialist", "Helper"]), ...cards]) {
    const t = typeof r === "string" ? r.replace(/\s+/g, " ").trim().slice(0, 30) : "";
    if (t && !out.some(x => x.toLowerCase() === t.toLowerCase()) && out.length < 20) out.push(t);
  }
  return out;
}
/** Name keys of a card: name, edit-panel name and their short forms ("Ann Lee" of "Ann Lee - CAD"). */
const nameKeys = m => [m.name, m.display].filter(Boolean).flatMap(n => { const l = String(n).trim().toLowerCase(); return [l, l.split(" - ")[0].split(" (")[0].trim()]; });
/** Team leader = the card named in the team's "leader" setting (it joins the team), else the first team card with the
 * role Team leader. The swarm leader is never in a team. Returns [{ name, scope, leaderId, ids }] in setting order. */
function teamGroups(members, defs) {
  for (const m of members) if (m.leader) { m.team = ""; m.teamLead = false; }
  const out = [];
  for (const [k, t] of defs.entries()) {
    const want = t.leader.toLowerCase();
    let lead = want ? members.find(m => !m.leader && nameKeys(m).includes(want)) : null;
    if (lead && lead.team && lead.team !== t.name) lead = null;   // a card leads only its own team
    if (lead) lead.team = t.name;
    if (!lead) lead = members.find(m => m.team === t.name && m.role === TEAM_LEAD) || null;
    if (lead) { lead.teamLead = true; if (!lead.role) lead.role = TEAM_LEAD; }
    const ids = members.filter(m => m.team === t.name && m !== lead).map(m => m.id);
    out.push({ name: t.name, scope: t.scope, leader: t.leader, parent: t.parent, color: t.color || TEAM_COLOURS[k % TEAM_COLOURS.length][1], leaderName: lead ? (lead.display || lead.name) : t.leader,
               leaderId: lead ? lead.id : "", ids: lead ? [lead.id, ...ids] : ids });
  }
  // each sub-team straight after its parent team (colours were given by place in the setting, above)
  const tops = out.filter(t => !t.parent);
  return tops.flatMap(t => [t, ...out.filter(x => x.parent === t.name)]);
}
/** The team a window shows (workspace setting team), or null = the whole swarm. */
function viewTeam(teams, name) {
  const n = String(name || "").trim().toLowerCase();
  return n ? teams.find(t => t.name.toLowerCase() === n) || null : null;
}
/** A short version stamp of one member's saved settings: the page sends it back on Save, so a save made in another
 * window in the meantime is not overwritten (members.json is shared by all windows). */
const memberRev = o => crypto.createHash("md5").update(JSON.stringify(o && typeof o === "object" ? Object.keys(o).sort().map(k => [k, o[k]]) : [])).digest("hex").slice(0, 10);

// ---- Condense / Restart: a member's chat may be condensed (/compact) or restarted only when it is safe.
const CTX_TAIL = 600000, ctxCache = new Map();   // file -> { size, mtime, tokens }
/** Context size of a chat now: input + cache tokens of the last main-chain assistant reply (0 = not known). */
function contextTokens(sid, dirs) {
  if (!/^[0-9a-f-]{36}$/i.test(String(sid || ""))) return 0;
  for (const dir of dirs) {
    const file = path.join(dir, sid + ".jsonl");
    let st;
    try { st = fs.statSync(file); } catch (e) { continue; }
    const c = ctxCache.get(file);
    if (c && c.size === st.size && c.mtime === st.mtimeMs) return c.tokens;
    let tokens = 0, fd;
    try {
      const len = Math.min(st.size, CTX_TAIL), buf = Buffer.alloc(len);
      fd = fs.openSync(file, "r"); fs.readSync(fd, buf, 0, len, st.size - len);
      const lines = buf.toString("utf8").split("\n");
      for (let i = lines.length - 1; i >= 0; i--) {
        const ln = lines[i];
        if (!ln.includes('"usage"') || !ln.includes('"assistant"')) continue;
        let e; try { e = JSON.parse(ln); } catch (x) { continue; }
        if (e.type !== "assistant" || e.isSidechain) continue;
        const u = (e.message || {}).usage;
        if (!u) continue;
        tokens = (u.input_tokens || 0) + (u.cache_read_input_tokens || 0) + (u.cache_creation_input_tokens || 0);
        break;
      }
    } catch (e) { tokens = 0; } finally { if (fd !== undefined) try { fs.closeSync(fd); } catch (x) { /* closed */ } }
    ctxCache.set(file, { size: st.size, mtime: st.mtimeMs, tokens });
    return tokens;
  }
  return 0;
}
const STOP = new Set(["the", "and", "for", "new", "our", "your", "team", "all", "one", "two", "this", "that", "with", "from", "main", "chat", "task", "job", "app"]);
const JOB_OPEN = /\b(in progress|working on|doing|wip|started|running|busy)\b/i, JOB_DONE = /\b(done|finished|complete[d]?|handed back)\b/i;
/** Sets m.ctx (tokens), m.canCondense, m.condenseWhy (why not, or why now) and m.condenseNow (suggest it) on each card.
 * Safe = an open chat, no helper it started still running, status idle (no helper running, not waiting for you), no open board item names the member,
 * and the board job does not say it is still running. Suggest = safe and (context >= limit or the job says done). */
function condenseInfo(members, dirs, waiting, limit, busyParents) {
  const lim = Number(limit) > 0 ? Number(limit) : 250000;
  for (const m of members) {
    m.ctx = m.sid ? contextTokens(m.sid, dirs) : 0;
    // the member's short name ("Ann Lee" of "Ann Lee - CAD") or its first word, if that word is a real name
    const keys = [m.display, m.name].filter(Boolean).flatMap(n => { const s = String(n).split(" - ")[0].split(" (")[0].toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
      const f = s.split(" ")[0] || ""; return [s, f.length >= 3 && !STOP.has(f) ? f : ""]; }).filter(Boolean);
    const named = (waiting || []).some(w => { const t = " " + String(w).toLowerCase().replace(/[^a-z0-9]+/g, " ") + " ";
      return keys.some(k => t.includes(" " + k + " ")); });
    const why = !m.sid ? "no open chat" : busyParents && busyParents.has(m.sid) ? "a helper it started is still running" : m.status !== "idle" ? `not idle (${m.status})` : m.extra ? "waiting: " + m.extra
      : named ? "an open board item names this member" : JOB_OPEN.test(m.job || "") && !JOB_DONE.test(m.job || "") ? "the board job is still running" : "";
    m.canCondense = !why;
    const big = m.ctx >= lim;
    m.condenseNow = m.canCondense && (big || JOB_DONE.test(m.job || ""));
    m.condenseWhy = why ? "Not safe now: " + why + "." : big ? `Chat is large (${Math.round(m.ctx / 1000)}k, limit ${Math.round(lim / 1000)}k): condense or restart to save tokens.`
      : m.condenseNow ? "Job done: condense or restart to save tokens." : "Safe to condense or restart.";
  }
}
/** Condense/Restart request for the leader (CONDENSE <time>.json): type, mode, member, session, context tokens. */
function condenseRequest(m, mode, requestsFolder) {
  const dir = expandHome(requestsFolder);
  if (!dir || !m) return { ok: false, msg: "Not saved: no requests folder or member." };
  const t = stamp(), body = JSON.stringify({ type: "condense", mode: mode === "restart" ? "restart" : "compact", member: m.display || m.name,
    session: m.sid || "", contextTokens: m.ctx || 0, time: t.iso, from: "Condense" }, null, 2);
  try { fs.mkdirSync(dir, { recursive: true }); } catch (e) { return { ok: false, msg: "Not saved: " + ((e && e.message) || e.code || "folder error") }; }
  for (let n = 1; n <= 20; n++) {
    const file = `CONDENSE ${t.file}${n > 1 ? " " + n : ""}.json`;
    try { fs.writeFileSync(path.join(dir, file), body, { encoding: "utf8", flag: "wx" }); return { ok: true, file }; }
    catch (e) { if (!e || e.code !== "EEXIST") return { ok: false, msg: "Not saved: " + ((e && e.message) || e.code || "write error") }; }
  }
  return { ok: false, msg: "Not saved: 20 requests in one second." };
}

/** Decide: one request file for the leader. 0.7.10: the whole question is saved beside it as a readable "DECIDE <time>.md"
 * (the JSON names it in "question"). ctx: boardFile, members, toChat ("queued" | "clipboard" | "new": how it goes to the
 * leader's chat), source (where an item that is not on the board comes from), and ask = { leader, leaderRole, wanted }
 * for the .md. Returns { ok, file, mdFile, text, raised_by, id }: text = the .md content ("" without ask). */
function decideRequest(item, requestsFolder, ctx) {
  const dir = expandHome(requestsFolder), it = String(item || "").replace(/\s+/g, " ").trim().slice(0, 1500);
  if (!dir || !it) return { ok: false, msg: "Not saved: no requests folder or item." };
  ctx = ctx || {};
  const where = boardLine(ctx.boardFile, item), by = raisedBy(item, ctx.members || [], where.section), raised = by === "not known" && ctx.source ? ctx.source : by;
  const t = stamp();
  try { fs.mkdirSync(dir, { recursive: true }); } catch (e) { return { ok: false, msg: "Not saved: " + ((e && e.message) || e.code || "folder error") }; }
  // Names have 1-second steps: a 2nd click in the same second gets " 2", " 3"... (never overwrites a file).
  for (let n = 1; n <= 20; n++) {
    const stem = `DECIDE ${t.file}${n > 1 ? " " + n : ""}`, file = stem + ".json", md = stem + ".md";
    if (fs.existsSync(path.join(dir, file))) continue;
    let text = "", mdOk = false;
    if (ctx.ask) {   // the .md first: whoever picks up the .json finds the question already there
      text = decideQuestion({ ...ctx.ask, item, where, raised, source: ctx.source, caution: ctx.caution, request: path.join(dir, file), roots: ctx.roots });
      try { fs.writeFileSync(path.join(dir, md), text, { encoding: "utf8", flag: "wx" }); mdOk = true; }
      catch (e) { if (e && e.code === "EEXIST") continue; }
    }
    const body = JSON.stringify({ type: "decide", item: it, raised_by: raised, id: where.id, board_line: where.line,
      board: where.file, board_section: where.section, time: t.iso, from: "Decide", ...(mdOk ? { question: md } : {}), ...(ctx.toChat ? { to_chat: ctx.toChat } : {}) }, null, 2);
    try { fs.writeFileSync(path.join(dir, file), body, { encoding: "utf8", flag: "wx" }); return { ok: true, file, mdFile: mdOk ? md : "", text, raised_by: raised, id: where.id }; }
    catch (e) {
      if (mdOk) { try { fs.unlinkSync(path.join(dir, md)); } catch (_) { /* left behind */ } }
      if (!e || e.code !== "EEXIST") return { ok: false, msg: "Not saved: " + ((e && e.message) || e.code || "write error") };
    }
  }
  return { ok: false, msg: "Not saved: 20 requests in one second." };
}
/** 0.7.10 corrects "to_chat" in a saved DECIDE file when the question went another way than planned (no new chat could open). */
function decideWay(requestsFolder, file, how) {
  const f = path.join(expandHome(requestsFolder), path.basename(String(file)));
  try { fs.writeFileSync(f, JSON.stringify({ ...JSON.parse(fs.readFileSync(f, "utf8")), to_chat: how }, null, 2), "utf8"); return true; } catch (e) { return false; }
}
/** 0.7.10 the whole question of one Decide, as plain markdown: the saved .md and the prompt for the leader's chat. */
function decideQuestion(o) {
  const w = o.where || {}, full = itemText(w, o.item), files = namedFiles(full, [w.file ? path.dirname(w.file) : "", ...(o.roots || [])]);
  const from = w.line ? `- Board: ${w.file} (line ${w.line}${w.section ? `, section "${w.section}"` : ""})`
    : `- Not found on the board: ${o.source || "source not known"}${w.file ? ` (board file: ${w.file})` : ""}`;
  return [`You are ${o.leader}, ${o.leaderRole}. I want to decide the open item below. This message has everything you need to ask me.`, "",
    "## The item", "", full, "", "## Where it comes from", "", `- Raised by: ${o.raised}`, from,
    files.length ? "- Files the item names:" : "- Files the item names: none", ...files.map(f => `  - ${f.name}${f.path && f.path !== f.name ? ` (${f.path})` : ""}`),
    `- Request file: ${o.request}`, ...(o.caution ? [`- ${o.caution}`] : []), "", "## What I want from you", "", String(o.wanted || "").trim(), ""].join("\n");
}
/** The whole text of a board item: its "- ..." line plus the indented lines under it (the dashboard shows the first line only). */
function itemText(where, item) {
  const first = String(item || "").trim(), out = [first];
  if (!where || !where.line || !where.file) return first.slice(0, 8000);
  try {
    const lines = fs.readFileSync(where.file, "utf8").split(/\r?\n/);
    for (let i = where.line; i < lines.length && /^\s+\S/.test(lines[i]); i++) out.push(lines[i].trimEnd());
  } catch (e) { /* the first line is enough */ }
  return out.join("\n").slice(0, 8000);
}
/** File names in an item: in backticks, in a markdown link, a full path, or a word that ends in a file extension. path = where
 * it is on this PC, when found in one of the roots ("" = not found). At most 12. Nothing is opened. */
function namedFiles(text, roots) {
  const s = String(text || ""), found = [], EXT = /\.[A-Za-z][A-Za-z0-9]{0,7}$/;
  const add = n => { n = String(n || "").trim().replace(/^<|>$/g, "").replace(/[.,;:)]+$/, ""); if (n && EXT.test(n) && !/^[a-z][a-z+.-]+:\/\//i.test(n) && !found.includes(n)) found.push(n); };
  let rest = s.replace(/`([^`\n]+)`/g, (_, a) => { add(a); return " "; }).replace(/\]\(([^)\n]+)\)/g, (_, a) => { try { add(decodeURI(a)); } catch (e) { add(a); } return " "; });
  rest = rest.replace(/(?:[A-Za-z]:[\\/]|~[\\/])[^`"'<>|*?\n:;,()]*?\.[A-Za-z][A-Za-z0-9]{0,7}(?![\w.])/g, a => { add(a); return " "; });
  rest = rest.replace(/[a-z][a-z+.-]+:\/\/\S+/gi, " ");
  for (const m of rest.matchAll(/[\w.\\/-]+\.(?:md|txt|json|ya?ml|csv|xlsx?|docx?|pptx?|pdf|html?|css|[cm]?jsx?|tsx?|py|sh|bat|ps1|sql|png|jpe?g|svg|zip|log|sldprt|sldasm|slddrw)\b/gi)) add(m[0]);
  return found.slice(0, 12).map(name => {
    const full = expandHome(name), list = path.isAbsolute(full) ? [full] : (roots || []).filter(Boolean).map(r => path.join(r, full));
    return { name, path: list.find(p => { try { return fs.existsSync(p); } catch (e) { return false; } }) || "" };
  });
}

/** 0.5.3 Decide: where the item sits on the board. id = the board line exactly as written ("- ..."), line = its number
 * (1 = first line), section = the "## ..." heading it is under. Empty when the board or the line is not found. */
function boardLine(boardFile, item) {
  const file = expandHome(boardFile || ""), out = { id: "", line: 0, section: "", file: file || "" };
  if (!file) return out;
  let lines;
  try { lines = fs.readFileSync(file, "utf8").split(/\r?\n/); } catch (e) { return out; }
  const want = normItem(item);
  let sec = "";
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    if (l.startsWith("## ")) { sec = l.slice(3).trim(); continue; }
    if (l.startsWith("- ") && normItem(l) === want) return { id: l.trim(), line: i + 1, section: sec, file };
  }
  return out;
}
/** 0.5.3 Decide: who raised an item = the member the item line names (the earliest name in the line; a name before the
 * first ":" wins), else "board section: <heading>". members: the dashboard cards ({name, display}). */
function raisedBy(item, members, section) {
  const text = " " + String(item || "").toLowerCase().replace(/[^a-z0-9]+/g, " ") + " ";
  const head = String(item || "").split(":")[0].toLowerCase().replace(/[^a-z0-9]+/g, " ");
  let best = null;
  for (const m of members || []) {
    const shown = String(m.display || m.name || "").trim();
    const keys = [m.display, m.name].filter(Boolean).flatMap(n => { const s = String(n).split(" - ")[0].split(" (")[0].toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
      const f = s.split(" ")[0] || ""; return [s, f.length >= 3 && !STOP.has(f) ? f : ""]; }).filter(Boolean);
    for (const k of keys) {
      const at = text.indexOf(" " + k + " ");
      if (at < 0) continue;
      const score = (head.includes(k) ? 0 : 100000) + at;
      if (!best || score < best.score) best = { score, name: shown.split(" - ")[0].split(" (")[0] };
    }
  }
  return best ? best.name : (section ? "board section: " + section : "not known");
}
/** 0.6.7 GIT WATCH: feed items from the "GITNEWS <time>.json" reports a git watch script writes into the requests
 * folder (and its done/ folder), newest FEED_DAYS days only. Each commit is one "push" item (once, by hash); each note
 * under WAITING_FOR_*\/ is one "note" item, with decide = true when the report marks it for_owner; a report with
 * commits not pushed, commits not pulled or a failed fetch adds one "git" item. Reads only; names are git names. */
const GIT_DECIDE = "Git note: ", GIT_FILES = 40, GIT_ITEMS = 60;
function gitNewsFeed(requestsFolder) {
  const dir = expandHome(requestsFolder || ""), out = [], seen = new Set();
  if (!dir) return out;
  const since = Date.now() - FEED_DAYS * 86400000, files = [];
  for (const d of [dir, path.join(dir, "done")]) {
    let names = [];
    try { names = fs.readdirSync(d).filter(n => /^GITNEWS .*\.json$/.test(n)); } catch (e) { continue; }
    for (const n of names) { try { const st = fs.statSync(path.join(d, n)); if (st.mtimeMs >= since) files.push({ p: path.join(d, n), t: st.mtimeMs }); } catch (e) { /* gone */ } }
  }
  const iso = (v, dflt) => { const t = new Date(String(v || "")); return isNaN(t) ? dflt : t.toISOString(); };
  const s = (v, n) => String(v == null ? "" : v).replace(/\s+/g, " ").trim().slice(0, n);
  for (const f of files.sort((a, b) => b.t - a.t).slice(0, GIT_FILES)) {
    let r;
    try { r = JSON.parse(fs.readFileSync(f.p, "utf8").replace(/^﻿/, "")); } catch (e) { continue; }
    if (!r || r.type !== "gitnews") continue;
    const at = iso(r.time_utc || r.time, new Date(f.t).toISOString()), branch = s(r.branch || "origin/main", 40);
    for (const c of Array.isArray(r.new_commits) ? r.new_commits : []) {
      const h = s(c.hash, 12);
      if (!h || seen.has("c" + h)) continue;
      seen.add("c" + h);
      out.push({ ts: iso(c.time, at), from: s(c.author, 60) || "git", to: branch, text: `${h} ${s(c.subject, 200)}`, kind: "push" });
    }
    for (const n of Array.isArray(r.notes) ? r.notes : []) {
      const key = "n" + s(n.path, 300) + "|" + s(n.commit, 12);
      if (!n.path || seen.has(key)) continue;
      seen.add(key);
      const title = s(n.title, 160);
      out.push({ ts: iso(n.time, at), from: s(n.sender, 60) || "git", to: s(n.folder, 60) || "WAITING_FOR_",
                 text: `${s(n.change, 12) || "changed"} ${s(n.path, 200)}${title ? " (" + title + ")" : ""}`, kind: "note", decide: n.for_owner === true });
    }
    const pc = r.this_pc || {}, bits = [];
    if (+pc.ahead > 0) bits.push(`${+pc.ahead} local commit${+pc.ahead > 1 ? "s" : ""} not pushed`);
    if (+pc.behind > 0) bits.push(`${+pc.behind} commit${+pc.behind > 1 ? "s" : ""} on ${branch} not pulled`);
    if (Array.isArray(r.overlap) && r.overlap.length) bits.push(`${r.overlap.length} file${r.overlap.length > 1 ? "s" : ""} changed on ${branch} and also edited here: ${r.overlap.slice(0, 3).map(x => s(x, 80)).join(", ")}`);
    if (/^failed/.test(String(r.fetch || ""))) bits.push("git fetch " + s(r.fetch, 160));
    if (bits.length) out.push({ ts: at, from: "Git watch", to: "this PC", text: bits.join("; "), kind: "git" });
  }
  return out.sort((a, b) => (a.ts < b.ts ? 1 : a.ts > b.ts ? -1 : 0)).slice(0, GIT_ITEMS);
}
/** 0.5.3 Decide already sent: { normItem: time } from the DECIDE files in the requests folder (newest wins).
 * 0.7.10 hows (optional object) gets { normItem: to_chat } ("" in a file from before 0.7.10). */
function decidedItems(requestsFolder, hows) {
  const dir = expandHome(requestsFolder), out = {};
  if (!dir) return out;
  let names = [];
  try { names = fs.readdirSync(dir).filter(n => /^DECIDE .*\.json$/.test(n)).sort(); } catch (e) { return out; }
  for (const n of names.slice(-200)) {
    try { const d = JSON.parse(fs.readFileSync(path.join(dir, n), "utf8")); if (d && d.item) { const k = normItem(d.item); out[k] = String(d.time || ""); if (hows) hows[k] = String(d.to_chat || ""); } } catch (e) { /* skip */ }
  }
  return out;
}
/** 0.7.10 a session file older than the last start of this PC is left over: its process number can belong to another program now. */
function sinceBoot(d) {
  const t = Number(d && d.startedAt) || 0;
  return !t || t > Date.now() - os.uptime() * 1000 - 300000;
}
/** 0.5.3 the leader's chat is running: a live session (pid alive) whose id is the leader card's or the leaderSessionId
 * setting, or whose tab name starts with the leader's name or card name. Returns { id, name } or null. From the note: watch =
 * true and by = who wrote it ("OPEN" = this extension recorded the chat, so nothing says that the chat watches the folder). */
function leaderLive(names, ids, requestsFolder) {
  const live = Object.fromEntries(Object.entries(liveSessions()).filter(([, d]) => sinceBoot(d)));
  // the leader's own note that it watches the requests folder: "<requests>/LEADER WATCH.json" {"sessionId": "..."}
  const dir = expandHome(requestsFolder || "");
  if (dir) { try { const w = JSON.parse(fs.readFileSync(path.join(dir, "LEADER WATCH.json"), "utf8")); if (w && live[w.sessionId]) return { id: w.sessionId, name: live[w.sessionId].name || "", watch: true, by: String(w.by || "") }; } catch (e) { /* no note */ } }
  const want = (names || []).map(n => String(n || "").trim().toLowerCase()).filter(Boolean), idset = new Set((ids || []).filter(Boolean));
  for (const [sid, d] of Object.entries(live)) if (idset.has(sid)) return { id: sid, name: d.name || "" };
  for (const [sid, d] of Object.entries(live)) { const n = String(d.name || "").toLowerCase(); if (n && want.some(w => n.startsWith(w))) return { id: sid, name: d.name || "" }; }
  return null;
}
/** 0.7.11 the leader's DECIDE WATCH (decide_watch.js, run in the background by the leader's chat): "<requests>/DECIDE WATCH.json"
 * { pid, beat, started }. Returns it only when its process runs and its beat is under 60 s old; else null. Only then does a
 * Decide go to the leader "queued": nothing else puts text into a running chat (Claude Code refuses a prompt for an open chat). */
function decideWatcher(requestsFolder) {
  const dir = expandHome(requestsFolder || "");
  if (!dir) return null;
  try { const w = JSON.parse(fs.readFileSync(path.join(dir, "DECIDE WATCH.json"), "utf8"));
    return w && Number(w.pid) > 0 && pidAlive(Number(w.pid)) && Date.now() - Number(w.beat || 0) < 60000 ? w : null; } catch (e) { return null; }
}
/** 0.7.11 waits up to ms for the watch to mark the DECIDE json delivered. true = the leader's chat has the question. */
async function decideDelivered(requestsFolder, file, ms) {
  const f = path.join(expandHome(requestsFolder || ""), path.basename(String(file || "")));
  for (const t = Date.now(); ; await new Promise(r => setTimeout(r, 200))) {
    try { const d = JSON.parse(fs.readFileSync(f, "utf8")); if (d && d.to_chat === "delivered" && d.delivered_at) return true; } catch (e) { /* being written */ }
    if (Date.now() - t >= (ms || 0)) return false;
  }
}
/** 0.7.11 keeps "<requests>/decide_watch.js" equal to the copy shipped in the extension (a path that does not change with each
 * version, so the leader's command stays the same). Returns the path, or "" when it could not be written. */
function placeWatcher(requestsFolder, shipped) {
  const dir = expandHome(requestsFolder || "");
  if (!dir) return "";
  const dst = path.join(dir, "decide_watch.js");
  try { const src = fs.readFileSync(shipped, "utf8"); let cur = null; try { cur = fs.readFileSync(dst, "utf8"); } catch (e) { /* none yet */ }
    if (cur !== src) { fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(dst, src, "utf8"); } return dst; } catch (e) { return ""; }
}
/** 0.5.6 the leader tab note "<requests>/LEADER WATCH.json" {"sessionId": "..."}: null when absent or not a session id. */
function leaderWatch(requestsFolder) {
  const dir = expandHome(requestsFolder || "");
  if (!dir) return null;
  try { const w = JSON.parse(fs.readFileSync(path.join(dir, "LEADER WATCH.json"), "utf8"));
    return w && /^[0-9a-f-]{36}$/i.test(String(w.sessionId || "")) ? w : null; } catch (e) { return null; }
}
/** 0.5.6 writes the leader tab note (OPEN records the chat it opened). 0.7.10: the fields of an older note are NOT kept: they
 * are about another chat. "Bring back" passes the older note whole, so it comes back as it was. */
function writeLeaderWatch(requestsFolder, sessionId, extra) {
  const dir = expandHome(requestsFolder || "");
  if (!dir || !/^[0-9a-f-]{36}$/i.test(String(sessionId || ""))) return false;
  try { fs.mkdirSync(dir, { recursive: true });
    const tmp = path.join(dir, "LEADER WATCH.json." + process.pid + ".tmp");
    fs.writeFileSync(tmp, JSON.stringify({ ...(extra || {}), sessionId }, null, 2), "utf8");
    fs.renameSync(tmp, path.join(dir, "LEADER WATCH.json")); return true; } catch (e) { return false; }
}
/** 0.5.6 the tab title of a chat (its transcript's customTitle), "" when not known. */
function sessionTitle(sid) {
  if (!/^[0-9a-f-]{36}$/i.test(String(sid || ""))) return "";
  let dirs = [];
  try { dirs = fs.readdirSync(PROJECTS); } catch (e) { return ""; }
  for (const d of dirs) {
    const f = path.join(PROJECTS, d, sid + ".jsonl");
    if (!fs.existsSync(f)) continue;
    const own = tailTitle(f);   // a title the user gave wins over Claude Code's own ("aiTitle")
    if (own) return own;
    try { const st = fs.statSync(f), len = Math.min(st.size, 2000000), t = readPart(f, st.size - len, len), m = [...t.matchAll(/"aiTitle":"((?:[^"\\]|\\.)*)"/g)].pop();
      return m ? jsonString(m[1]) : ""; } catch (e) { return ""; }
  }
  return "";
}
/** 0.7.10 a chat can be brought back: its transcript is still on this PC. */
function sessionSaved(sid) {
  if (!/^[0-9a-f-]{36}$/i.test(String(sid || ""))) return false;
  try { return fs.readdirSync(PROJECTS).some(d => fs.existsSync(path.join(PROJECTS, d, sid + ".jsonl"))); } catch (e) { return false; }
}
/** 0.5.6 the newest live Claude Code chat started at or after time t (ms): { id, name } or null. 0.7.10: not one in o.not
 * (ids that were running before), not a terminal chat, and one in o.cwds (this window's folders) wins over any other. */
function newSessionSince(t, o) {
  const not = new Set((o && o.not) || []), same = p => String(p || "").replace(/[\\/]+$/, "").toLowerCase(), cwds = ((o && o.cwds) || []).map(same);
  let best = null;
  for (const [sid, d] of Object.entries(liveSessions())) {
    const st = Number(d.startedAt) || 0, here = cwds.includes(same(d.cwd)) ? 1 : 0;
    if (st < t - 2000 || not.has(sid) || (d.entrypoint && d.entrypoint !== "claude-vscode")) continue;
    if (!best || here > best.here || (here === best.here && st > best.st)) best = { id: sid, name: d.name || "", st, here };
  }
  return best ? { id: best.id, name: best.name } : null;
}
/** 0.5.7 one line about a member: the agent description without its leading name ("Ann Lee, the team's ..."),
 * first sentence, max 90 characters at a word end. */
function briefOf(t) {
  let s = String(t || "").replace(/\s+/g, " ").trim();
  s = s.replace(/^[A-Z0-9][\w'-]*(?: [A-Z0-9][\w'-]*){0,3}(?:,| -| is) +/, "").replace(/^(the|a|an) /i, m => m);
  s = s.split(/(?<=[.!?])\s/)[0].replace(/[.;:,\s]+$/, "");
  if (s.length > 90) s = s.slice(0, 90).replace(/\s+\S*$/, "") + "…";
  return s ? s[0].toUpperCase() + s.slice(1) : "";
}
/** Text for comparing board items: no CR, markdown marks, list bullets or extra spaces; NFC; no trailing full stop. */
function normItem(s) {
  return String(s == null ? "" : s).normalize("NFC").replace(/\r/g, "").replace(/^\s*[-*+]\s+/, "").replace(/[*_`]/g, "")
    .replace(/\s+/g, " ").trim().replace(/[.\s]+$/, "").toLowerCase();
}
/** Index of the clicked item in the board's open items now: the same index first, else the same text anywhere; -1 = gone. */
function findWaiting(waiting, k, item) {
  const list = Array.isArray(waiting) ? waiting : [], want = normItem(item), i = Number(k);
  if (!want) return -1;
  if (Number.isInteger(i) && i >= 0 && i < list.length && normItem(list[i]) === want) return i;
  return list.findIndex(w => normItem(w) === want);
}

/** Title in the last 2 MB of a transcript (Claude Code writes customTitle again often), "" if none. */
function tailTitle(file) {
  const key = Buffer.from('"customTitle":"');
  let fd;
  try {
    fd = fs.openSync(file, "r");
    const size = fs.fstatSync(fd).size, len = Math.min(size, 2 << 20), buf = Buffer.alloc(len);
    fs.readSync(fd, buf, 0, len, size - len);
    const i = buf.lastIndexOf(key);
    if (i >= 0) { const j = buf.indexOf(0x22, i + key.length); if (j > 0) return buf.slice(i + key.length, j).toString("utf8"); }
  } catch (e) { /* no title */ } finally { if (fd !== undefined) fs.closeSync(fd); }
  return "";
}

/** The leader's chat: the newest transcript in <home>/.claude/projects/* whose tab title starts with the leader name.
 * Looks at the 300 newest transcripts only. Returns { id, title, file } or null. */
function findLeaderSession(leader, projectsDir) {
  const want = String(leader || "").trim().toLowerCase();
  if (!want) return null;
  const root = projectsDir || PROJECTS, all = [];
  let dirs = [];
  try { dirs = fs.readdirSync(root); } catch (e) { return null; }
  for (const d of dirs) {
    let names = [];
    try { names = fs.readdirSync(path.join(root, d)); } catch (e) { continue; }
    for (const fn of names) {
      if (!/^[0-9a-f-]{36}\.jsonl$/i.test(fn)) continue;
      const file = path.join(root, d, fn);
      try { all.push({ file, id: fn.slice(0, 36), t: fs.statSync(file).mtimeMs }); } catch (e) { /* gone */ }
    }
  }
  all.sort((a, b) => b.t - a.t);
  for (const f of all.slice(0, 300)) {
    const title = tailTitle(f.file);
    if (title && title.toLowerCase().startsWith(want)) return { id: f.id, title, file: f.file };
  }
  return null;
}

// ---- 0.5.1 token use today: read from the "usage" field Claude Code writes on each assistant reply in the transcripts.
// Each reply can be written as several lines with the same message id, so each id is counted once. Nothing is estimated.
let lastTok = null;
const tokCache = new Map();   // file -> { since, off, ids:Set, s:{input,output,cacheWrite,cacheRead} }
const TOK_STEP = 4 * 1048576;
const midnight = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime(); };
/** The byte offset where today's lines start (transcripts are written in time order): steps back 4 MB at a time. */
function todayOffset(fd, size, since) {
  let pos = size;
  while (pos > 0) {
    const start = Math.max(0, pos - TOK_STEP), len = Math.min(65536, size - start), buf = Buffer.alloc(len);
    fs.readSync(fd, buf, 0, len, start);
    const txt = buf.toString("utf8"), nl = start ? txt.indexOf("\n") : -1;
    const m = /"timestamp":"([^"]+)"/.exec(txt.slice(nl + 1));
    if (m && Date.parse(m[1]) < since) return start;
    pos = start;
  }
  return 0;
}
/** Today's token use in one transcript, read from where the last call stopped. null = no such file. */
function fileTokens(p, since) {
  let st;
  try { st = fs.statSync(p); } catch (e) { return null; }
  let c = tokCache.get(p);
  if (!c || c.since !== since || st.size < c.off) c = { since, off: -1, ids: new Set(), s: { input: 0, output: 0, cacheWrite: 0, cacheRead: 0 }, models: {} };
  tokCache.set(p, c);
  if (st.mtimeMs < since) { c.off = st.size; return c; }   // not written today
  let fd;
  try {
    fd = fs.openSync(p, "r");
    if (c.off < 0) c.off = todayOffset(fd, st.size, since);
    let rest = "";
    while (c.off < st.size) {
      const len = Math.min(TOK_STEP, st.size - c.off), buf = Buffer.alloc(len);
      fs.readSync(fd, buf, 0, len, c.off);
      const lastNl = buf.lastIndexOf(0x0a);
      if (lastNl < 0) { if (len < TOK_STEP) break; rest += buf.toString("utf8"); c.off += len; continue; }   // a line still being written: next time
      const lines = (rest + buf.slice(0, lastNl).toString("utf8")).split("\n");
      rest = "";
      c.off += lastNl + 1;
      for (const ln of lines) {
        if (!ln.includes('"usage"') || !ln.includes('"assistant"')) continue;
        let e; try { e = JSON.parse(ln); } catch (x) { continue; }
        if (e.type !== "assistant" || !e.message || !e.message.usage || !(Date.parse(e.timestamp) >= since)) continue;
        const id = e.message.id || e.requestId || e.uuid;
        if (!id || c.ids.has(id)) continue;
        c.ids.add(id); c.replies = (c.replies || 0) + 1;
        const u = e.message.usage;
        c.s.input += u.input_tokens || 0; c.s.output += u.output_tokens || 0;
        c.s.cacheWrite += u.cache_creation_input_tokens || 0; c.s.cacheRead += u.cache_read_input_tokens || 0;
        // 0.5.3 the model of the reply and the effort level the transcript records for it
        const mdl = String(e.message.model || "");
        if (mdl && !mdl.startsWith("<")) {
          const n = (u.input_tokens || 0) + (u.output_tokens || 0) + (u.cache_creation_input_tokens || 0) + (u.cache_read_input_tokens || 0);
          const mm = c.models[mdl] || (c.models[mdl] = { tokens: 0, effort: {} });
          mm.tokens += n;
          const ef = typeof e.effort === "string" ? e.effort : typeof e.perTurnEffort === "string" ? e.perTurnEffort : "";
          if (ef) mm.effort[ef] = (mm.effort[ef] || 0) + n;
        }
      }
    }
  } catch (e) { /* unreadable now: keep what was counted */ } finally { if (fd !== undefined) try { fs.closeSync(fd); } catch (x) { /* closed */ } }
  return c;
}
/** Token use since midnight per card: its open chat (main transcript) plus its helpers' transcripts. known = false when
 * no transcript of that card was found (no open chat, no helper today). other = helpers that match no card. */
function tokenUse() {
  const since = midnight(), zero = () => ({ input: 0, output: 0, cacheWrite: 0, cacheRead: 0, total: 0, chats: 0 });
  const add = (r, c) => { if (!c) return; for (const k of ["input", "output", "cacheWrite", "cacheRead"]) r[k] += c.s[k]; r.chats++; r.longestRun = Math.max(r.longestRun || 0, c.replies || 0);
    r.models = r.models || {};
    for (const [m, v] of Object.entries(c.models || {})) { const t = r.models[m] || (r.models[m] = { tokens: 0, effort: {} }); t.tokens += v.tokens; for (const [e, n] of Object.entries(v.effort)) t.effort[e] = (t.effort[e] || 0) + n; } };
  if (!lastTok) return { since: new Date(since).toISOString(), rows: [], other: zero(), total: zero(), ready: false };
  const rows = lastTok.members.map(m => ({ id: m.id, name: m.name, team: m.team, ...zero(), known: false }));
  const byId = new Map(rows.map(r => [r.id, r])), other = zero();
  for (const m of lastTok.members) {
    if (!/^[0-9a-f-]{36}$/i.test(m.sid)) continue;
    for (const dir of lastTok.dirs) { const c = fileTokens(path.join(dir, m.sid + ".jsonl"), since); if (c) { const r = byId.get(m.id); add(r, c); r.known = true; break; } }
  }
  for (const h of lastTok.helpers) {
    const c = fileTokens(h.p, since), r = h.id && byId.get(h.id);
    if (r) { add(r, c); if (c) r.known = true; } else add(other, c);
  }
  const total = zero();
  for (const r of [...rows, other]) { r.total = r.input + r.output + r.cacheWrite + r.cacheRead; for (const k of ["input", "output", "cacheWrite", "cacheRead", "chats"]) total[k] += r[k]; }
  total.total = total.input + total.output + total.cacheWrite + total.cacheRead;
  return { since: new Date(since).toISOString(), rows, other, total, ready: true };
}

// ---------------------------------------------------------------------------------------------------------------------
// 0.7.12 TO DO: a pane with the open jobs of one Markdown list (setting todoFile). The leader keeps the list; the panel only
// reads it. Its shape: "## <group>", then "- [ ] **<no>. <title>** <words> · <who>" for each job (words and who may be absent).
// What the user types in the pane goes to the leader as "TODO ADD <time>.json" or "TODO DONE <time>.json" in the requests
// folder; decide_watch.js takes it into the leader's chat, and the leader writes "handled_at" into it when it is dealt with.
// 0.7.13: a new order of one group goes the same way as "TODO MOVE <time>.json". applied true = the list's own tool (setting todoTool)
// has put it in already, so the leader only hears of it; false = the leader puts it in.
const TODO_LINE = /^- \[ \] \*\*(\d+[a-z]?)\. (.+?)\*\*(?: (?!· )(.*?))?(?: · ([^·]+))?$/;
const TODO_DONE_LINE = /^- \[x\] \*\*(\d+[a-z]?)\. (.+?)\*\*(?: (\d{1,2}:\d{2}))?(?:: (.*?))?(?: · ([^·]+))?$/;
const TODO_MINE = /^(for you|have you done)\b/i;   // the groups that are the user's own: these jobs get a Done button
const TODO_PATH = /(?:[A-Za-z]:[\\/]|~[\\/])/;
const todoText = (s, n) => String(s == null ? "" : s).replace(/[\u0000-\u001f\u007f\u2028\u2029]+/g, " ").replace(/\s+/g, " ").trim().slice(0, n);
/** Files that open with a double click and cannot run anything. Every other kind (.bat, .exe, .lnk, .ps1, .xlsm...) opens its folder. */
const TODO_OPEN = new Set([".pdf", ".html", ".htm", ".md", ".txt", ".csv", ".json", ".log", ".png", ".jpg", ".jpeg", ".gif", ".webp", ".docx", ".xlsx", ".pptx", ".mp4", ".mov", ".mp3", ".wav", ".sldprt", ".sldasm", ".slddrw"]);
/** What a click on this path may do: "open", "folder" (a folder: show it), "reveal" (show it in its folder, never run it), or ""
 *  (gone, or not on one of this PC's own drives: a \\server path, also behind a mapped drive letter or a link). */
function todoPathKind(p) {
  const f = path.normalize(String(p || ""));
  if (!path.isAbsolute(f) || /^[\\/]{2}/.test(f) || f.slice(2).includes(":")) return "";
  try {
    if (/^[\\/]{2}(?!\?\\[A-Za-z]:)/.test(fs.realpathSync.native(f))) return "";
    if (fs.statSync(f).isDirectory()) return "folder";
    return TODO_OPEN.has(path.extname(f).toLowerCase()) ? "open" : "reveal";
  } catch (e) { return ""; }
}
/** Words cut into pieces: { t } plain text, or { t, path, kind } a path on this PC (t = its last part). A path may hold spaces,
 *  commas and brackets, so the longest run of words that names something on the disk is the path. */
function todoPieces(text) {
  const out = []; let rest = String(text || ""), plain = "";
  for (;;) {
    const m = TODO_PATH.exec(rest);
    if (!m) break;
    const at = m.index, tail = rest.slice(at), end = tail.slice(3).search(/[<>"|?*:\r\n]/), run = end < 0 ? tail : tail.slice(0, end + 3);
    let hit = "", kind = "";
    if (!at || !/[\w\\/]/.test(rest[at - 1])) {
      const cuts = [run.length]; for (let i = run.length - 1; i > 3; i--) if (/[\s.,;!)\]'’`]/.test(run[i])) cuts.push(i);
      for (const i of cuts.slice(0, 80)) { const c = run.slice(0, i); if (/[\s.]$/.test(c) || c.length < 4) continue; kind = todoPathKind(expandHome(c)); if (kind) { hit = c; break; } }
    }
    if (!hit) { plain += rest.slice(0, at + 3); rest = rest.slice(at + 3); continue; }
    plain += rest.slice(0, at); if (plain) out.push({ t: plain }); plain = "";
    const full = path.normalize(expandHome(hit));
    out.push({ t: path.basename(full) || hit, path: full, kind }); rest = rest.slice(at + hit.length);
  }
  if (plain + rest) out.push({ t: plain + rest });
  return out;
}
const todoPrivate = (who, list) => { const w = String(who || "").toLowerCase(); return (list || []).map(x => String(x).trim().toLowerCase()).some(x => x && w.includes(x)); };
/** The list's text -> { groups: [{ name, mine, jobs: [{ no, title, say, who, private }] }], bad: [line numbers] }. The words of a private
 *  member's job never leave this function. */
function todoParse(text, priv) {
  const groups = [], bad = []; let g = null;
  String(text || "").replace(/^\uFEFF/, "").split("\n").forEach((l, i) => {
    l = l.trimEnd();
    if (l.startsWith("## ")) { const name = todoText(l.slice(3), 120); g = { name, mine: TODO_MINE.test(name), jobs: [] }; groups.push(g); return; }
    if (!l.startsWith("- ")) return;
    const m = TODO_LINE.exec(l);
    if (!m || !g) { bad.push(i + 1); return; }
    const who = todoText(m[4], 80), hid = todoPrivate(who, priv);
    g.jobs.push({ no: m[1], title: hid ? "Private" : m[2], say: hid ? "" : m[3] || "", who, private: hid });
  });
  return { groups: groups.filter(x => x.jobs.length), bad };
}
/** Today's ticked jobs, from "<list> - DONE.md" beside the list, newest first. */
function todoDoneToday(file, priv, now) {
  const f = path.join(path.dirname(file), path.basename(file, path.extname(file)) + " - DONE" + path.extname(file)), d = now ? new Date(now) : new Date();
  let t; try { t = fs.readFileSync(f, "utf8").replace(/^\uFEFF/, "").split(/\r?\n/); } catch (e) { return []; }
  const D = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"], M = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const i = t.findIndex(l => l.trimEnd() === `## ${D[d.getDay()]} ${d.getDate()} ${M[d.getMonth()]} ${d.getFullYear()}`), out = [];
  for (let k = i + 1; i >= 0 && k < t.length && !t[k].startsWith("## "); k++) {
    const m = TODO_DONE_LINE.exec(t[k].trimEnd()); if (!m) continue;
    const hid = todoPrivate(m[5], priv); out.push({ no: m[1], title: hid ? "Private" : m[2], time: m[3] || "", note: hid ? "" : m[4] || "" });
  }
  return out;
}
/** The requests from the pane that the leader has not dealt with yet (no handled_at), oldest first. */
function todoPending(requestsFolder) {
  const dir = expandHome(requestsFolder || ""), out = [];
  if (!dir) return out;
  let names = []; try { names = fs.readdirSync(dir).filter(n => /^TODO (ADD|DONE|MOVE|REPLY) .*\.json$/.test(n)).sort((a, b) => a.replace(/^TODO \w+ /, "") < b.replace(/^TODO \w+ /, "") ? -1 : 1); } catch (e) { return out; }
  for (const n of names.slice(-300)) {
    try { const d = JSON.parse(fs.readFileSync(path.join(dir, n), "utf8")); if (!d || d.handled_at || (d.type === "todo_move" && d.applied)) continue;
      out.push({ file: n, type: n.startsWith("TODO ADD") ? "add" : n.startsWith("TODO MOVE") ? "move" : n.startsWith("TODO REPLY") ? "reply" : "done", group: String(d.group || ""), order: Array.isArray(d.order) ? d.order.map(String) : [], text: String(d.text || ""), note: String(d.note || ""), no: String(d.no || ""), at: Date.parse(d.sent_at) || 0, delivered: !!d.delivered_at }); } catch (e) { /* being written */ }
  }
  return out;
}
const todoLast = new Map();   // list file -> { sig, at, parsed, pieces }: the last good reading
/** Everything the pane shows, or null when no list is set (then there is no pane). opts: privateMembers, requestsFolder, leader, now. */
function todoState(file, opts) {
  const f = expandHome(String(file || "").trim()), o = opts || {}, now = o.now || Date.now();
  if (!f) return null;
  const name = path.basename(f), priv = o.privateMembers || [], sigP = JSON.stringify(priv); let keep = todoLast.get(f), note = "";
  if (keep && keep.sigP !== sigP) keep = null;
  try {
    const st = fs.statSync(f), sig = st.size + ":" + st.mtimeMs;
    if (!keep || keep.sig !== sig || now - keep.read > 60000) {
      const text = fs.readFileSync(f, "utf8"), p = todoParse(text, priv);
      if (!p.groups.length && !/^# /m.test(text.replace(/^\uFEFF/, ""))) note = `${name} is empty or half written.`;   // the title line is there in a finished list, also with no jobs
      else {
        for (const g of p.groups) for (const j of g.jobs) { j.titleBits = todoPieces(j.title); j.sayBits = todoPieces(j.say); }
        keep = { sig, sigP, read: now, at: st.mtimeMs, groups: p.groups, bad: p.bad }; todoLast.set(f, keep);
      }
    }
  } catch (e) { note = e && e.code === "ENOENT" ? `${name} is not in its folder.` : `${name} is held by another program for the moment.`; }
  if (note) note += keep ? ` This is the list as it was at ${new Date(keep.at).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}.` : " The list shows here as soon as it can be read.";
  else if (keep && keep.bad.length) note = keep.bad.length === 1 ? `Line ${keep.bad[0]} of ${name} could not be read, so that job is not shown.` : `${keep.bad.length} lines of ${name} could not be read (${keep.bad.slice(0, 5).join(", ")}${keep.bad.length > 5 ? "..." : ""}), so those jobs are not shown.`;
  const groups = keep ? keep.groups : [], on = new Set(groups.flatMap(g => g.jobs.map(j => j.no)));
  const w = decideWatcher(o.requestsFolder), hears = !!w && Number(w.v) >= 2;
  const pend = todoPending(o.requestsFolder).map(p => ({ ...p, how: p.delivered || (hears && Number(w.v) >= (p.type === "reply" || p.note ? 4 : p.type === "move" ? 3 : 2)) || now - p.at < 60000 ? "ok" : "waiting" }));
  return { name, note, changed: keep ? keep.at : 0, groups, count: on.size, leader: todoText(o.leader, 40).split(" ")[0] || "the leader",
    moves: o.tool ? "direct" : "ask", orders: pend.filter(p => p.type === "move" && p.order.length).map(p => ({ file: p.file, group: p.group, order: p.order, how: p.how })),
    adds: pend.filter(p => p.type === "add").map(p => ({ file: p.file, text: p.text, how: p.how })).reverse(),
    checking: Object.fromEntries(pend.filter(p => p.type === "done" && on.has(p.no)).map(p => [p.no, p.how])),
    replies: true, replied: Object.fromEntries(pend.filter(p => p.type === "reply").map(p => [p.no, { how: p.how, text: p.note }])),
    done: todoDoneToday(f, priv, now) };
}
/** A new order from the page, checked against the list: { group, order, moved } with numbers of that group only, or null. */
function todoOrder(d, state) {
  const g = ((state && state.groups) || []).find(x => x.name === String((d && d.group) || "")), on = new Set(g ? g.jobs.map(j => j.no) : []);
  const pick = a => [...new Set((Array.isArray(a) ? a : []).map(String))].filter(n => on.has(n)), order = pick(d && d.order);
  return order.length ? { group: g.name, order, moved: pick(d.moved) } : null;
}
/** 0.8.0 a new list for somebody who has none. A file that is there already is used as it is and never written over. */
function todoStarter(file) {
  let f = expandHome(String(file || "").trim());
  if (!f || !path.isAbsolute(f)) return { ok: false, msg: "Choose where to keep the list first." };
  if (!path.extname(f)) f += ".md";
  const text = "# To do\n\nYour team leader keeps this list. Each job is one line under a heading: a box, a number, a title, a few words, and who has it.\n\n"
    + "## For you today\n\n- [ ] **1. Add your first thing.** Type it in the box at the top of the To do pane and press Enter. Then press Done on this one. · You\n\n"
    + "## The team is on these now\n\n## Next for the team, in this order\n";
  try {
    fs.mkdirSync(path.dirname(f), { recursive: true });
    fs.writeFileSync(f, text, { encoding: "utf8", flag: "wx" });
    return { ok: true, file: f, made: true, msg: "Your to-do list is " + f + "." };
  } catch (e) {
    let file = false; try { file = fs.statSync(f).isFile(); } catch (e2) { /* none */ }
    return e && e.code === "EEXIST" && file ? { ok: true, file: f, made: false, msg: "That file was there already and is used as it is: " + f + "." } : { ok: false, msg: "No list started: " + ((e && e.message) || e) };
  }
}
/** 0.8.0 the user's words, whole: new lines stay, other control characters go. The most is 2,000 letters; more is refused, never cut. */
function todoNote(s) {
  const text = String(s == null ? "" : s).replace(/\r\n?/g, "\n").replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, "").replace(/\s+$/, ""), n = [...text].length;
  return n > 2000 ? { text: "", bad: `Not sent: ${n} letters. The most is 2000.` } : { text: text.trim() ? text : "", bad: "" };
}
/** Saves one request from the pane. d: { type: "add", text }, { type: "done", no, note }, { type: "reply", no, note } (no must be on the list now, in one of the user's
 *  own groups) or { type: "move", group, order, moved, applied }. The list itself is never written here. */
function todoRequest(d, requestsFolder, state) {
  const dir = expandHome(requestsFolder || ""); let body;
  if (!dir) return { ok: false, msg: "Not sent: no requests folder." };
  if (state && state.start) return { ok: false, msg: "Not sent: start a list first." };
  if (d && d.type === "add") {
    const raw = todoText(d.text, 5000);
    if (!raw) return { ok: false, msg: "Type the new thing first." };
    if (raw.length > 1000) return { ok: false, msg: `Not sent: ${raw.length} characters. The most is 1000.` };
    body = { type: "todo_add", text: raw };
  } else if (d && d.type === "done") {
    let g = null, j = null; for (const x of (state && state.groups) || []) for (const y of x.jobs) if (y.no === String(d.no) && x.mine) { g = x; j = y; }
    if (!j) return { ok: false, msg: `Job ${todoText(d.no, 8)} is not on your part of the list now.` };
    if (todoPending(dir).some(p => p.type === "done" && p.no === j.no)) return { ok: true, msg: `Job ${j.no} is being checked already.` };
    const note = todoNote(d.note); if (note.bad) return { ok: false, msg: note.bad };
    body = { type: "todo_done", no: j.no, title: j.title, group: g.name, ...(note.text ? { note: note.text } : {}) };
  } else if (d && d.type === "reply") {   // 0.8.0 words on a job, which stays on the list. A job that left the list while he typed takes them too.
    const note = todoNote(d.note), no = String(d.no || ""), g = ((state && state.groups) || []).find(x => x.jobs.some(y => y.no === no)), j = g && g.jobs.find(y => y.no === no);
    if (note.bad || !note.text) return { ok: false, msg: note.bad || "Write something first." };
    if (!/^\d+[a-z]?$/.test(no)) return { ok: false, msg: "Not sent: no job number." };
    body = { type: "todo_reply", no, title: j ? j.title : todoText(d.title, 200), group: g ? g.name : "", note: note.text };
  } else if (d && d.type === "move") {
    const o = todoOrder(d, state);
    if (!o) return { ok: false, msg: "Not moved: those jobs are not on the list now." };
    body = { type: "todo_move", ...o, places: Object.fromEntries(o.moved.map(n => [n, o.order.indexOf(n) + 1])), applied: d.applied === true };
  } else return { ok: false, msg: "Not sent: unknown request." };
  const t = stamp(), at = new Date().toISOString();
  try { fs.mkdirSync(dir, { recursive: true }); } catch (e) { return { ok: false, msg: "Not sent: " + ((e && e.message) || "folder error") }; }
  for (let n = 1; n <= 20; n++) {
    const file = `TODO ${{ todo_add: "ADD", todo_done: "DONE", todo_move: "MOVE", todo_reply: "REPLY" }[body.type]} ${t.file}${n > 1 ? " " + n : ""}.json`;
    try { fs.writeFileSync(path.join(dir, file), JSON.stringify({ ...body, time: t.iso, sent_at: at, from: "To do pane", ...(d.list ? { list: d.list, tool: d.tool || "" } : {}), to_chat: "queued" }, null, 2), { encoding: "utf8", flag: "wx" }); return { ok: true, file, msg: "" }; }
    catch (e) { if (!e || e.code !== "EEXIST") return { ok: false, msg: "Not sent: " + ((e && e.message) || "write error") }; }
  }
  return { ok: false, msg: "Not sent: 20 requests in one second. Try again." };
}
/** A page from media/ with the shared To do style and script put in place. */
function pageHtml(name, dir) {
  const d = dir || path.join(__dirname, "media"), rd = f => fs.readFileSync(path.join(d, f), "utf8");
  return rd(name).replace("/*TODO.CSS*/", () => rd("todo.css")).replace("/*TODO.JS*/", () => rd("todo.js"));
}

module.exports = { todoStarter, todoLeaderLine, todoOrder, todoState, todoParse, todoPieces, todoPathKind, todoPending, todoRequest, todoDoneToday, pageHtml, sortLog, stageNames, skillRefresh, recruitAgents, SKILL_SHIPPED, usageCheck, usageAskText, loadLayout, saveLayout, layoutFile, agentsFolder: () => AGENTS, wikiInfo, wikiPages, wikiHub, wikiStarter, wikiLeaderLine, WIKI_STARTER, gitNewsFeed, GIT_DECIDE, recruitLeader, ensureLeader, tokenSuggestions, planLimits, usageInfo, memberUsage24, USAGE_BARS, skillLevels, LEVELS, recruitList, recruitNameCheck, recruitCommission, recruitUndo, accountsDone, brainStatus, leaderWatch, writeLeaderWatch, decideWatcher, decideDelivered, placeWatcher, sessionSaved, decideWay, liveIds: () => Object.keys(liveSessions()), namedFiles, newSessionSince, sessionTitle, buildState, newMemberRequest, tokenUse, saveBotify, brainFolder, moveSettings, boardLine, raisedBy, decidedItems, leaderLive, editMember, roleInfo, brainInfo, brainFor, createBrain, savePicture, digestRequest,
  matchAgent, agentIndex, expandHome, decideRequest, findWaiting, condenseRequest, contextTokens, condenseInfo, teamList, roleList, joinTeam, leaveTeam, teamGroups, TEAM_COLOURS, normItem, findLeaderSession, _resetLimit: () => { lastRequest = 0; } };
