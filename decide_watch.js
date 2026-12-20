// Rebel Bot Swarm: DECIDE WATCH (0.7.11). The leader's chat runs this as a BACKGROUND command (Claude Code Bash tool,
// run_in_background). It waits for the next Decide that the panel queued for the leader, prints that question (the whole
// DECIDE <time>.md) and ends. Claude Code then wakes the leader's chat with the output, so the question appears in that
// chat at once. The leader starts it again after each question.
//   node decide_watch.js "<requests folder>"
// While it waits it keeps "<requests>/DECIDE WATCH.json" { pid, beat, started } up to date (beat every 15 s). The panel
// queues a Decide only while that file names a running process with a fresh beat; otherwise it says "Not delivered".
// On delivery the DECIDE json gets to_chat "delivered" and delivered_at. Node only, no packages.
"use strict";
const fs = require("fs"), path = require("path");
const dir = path.resolve(String(process.argv[2] || ""));
if (!process.argv[2] || !fs.existsSync(dir)) { console.log(`DECIDE WATCH not started: no requests folder "${process.argv[2] || ""}".`); process.exit(1); }
const W = path.join(dir, "DECIDE WATCH.json"), started = Date.now();
const alive = pid => { try { process.kill(pid, 0); return true; } catch (e) { return !!(e && e.code === "EPERM"); } };
function note() {
  const tmp = W + "." + process.pid + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify({ pid: process.pid, beat: Date.now(), started }, null, 2), "utf8");
  fs.renameSync(tmp, W);
}
function mine() { try { return JSON.parse(fs.readFileSync(W, "utf8")).pid === process.pid; } catch (e) { return false; } }
function stop() { try { if (mine()) fs.unlinkSync(W); } catch (e) { /* gone */ } }
try { const o = JSON.parse(fs.readFileSync(W, "utf8")); if (o && o.pid !== process.pid && alive(o.pid) && Date.now() - o.beat < 60000) { console.log(`DECIDE WATCH is running already (process ${o.pid}): nothing to do.`); process.exit(0); } } catch (e) { /* no note */ }
note();
for (const s of ["SIGINT", "SIGTERM", "SIGHUP"]) process.on(s, () => { stop(); process.exit(0); });
process.on("exit", stop);
/** The oldest Decide queued for the leader and not delivered yet, written since this watch started (2 min grace). */
function next() {
  let names = [];
  try { names = fs.readdirSync(dir).filter(n => /^DECIDE .*\.json$/.test(n) && n !== "DECIDE WATCH.json").sort(); } catch (e) { return null; }
  for (const n of names) {
    const f = path.join(dir, n);
    try {
      if (fs.statSync(f).mtimeMs < started - 120000) continue;
      const d = JSON.parse(fs.readFileSync(f, "utf8"));
      if (d && d.to_chat === "queued" && !d.delivered_at) return { f, n, d };
    } catch (e) { /* half-written: next poll */ }
  }
  return null;
}
let lastBeat = Date.now();
const timer = setInterval(() => {
  if (!mine()) { clearInterval(timer); console.log("DECIDE WATCH stopped: another watch took over."); process.exit(0); }
  if (Date.now() - lastBeat > 15000) { try { note(); lastBeat = Date.now(); } catch (e) { /* next time */ } }
  const hit = next();
  if (!hit) return;
  clearInterval(timer);
  const md = path.join(dir, hit.n.replace(/\.json$/, ".md"));
  let text = "";
  try { text = fs.readFileSync(md, "utf8"); } catch (e) { text = `(The .md was not found. The item: ${hit.d.item || "?"}; raised by ${hit.d.raised_by || "?"}.)`; }
  console.log(`DECIDE from the Team panel (${hit.n}). Put this question to the user now, then start DECIDE WATCH again.\n\n${text}`);
  try { fs.writeFileSync(hit.f, JSON.stringify({ ...hit.d, to_chat: "delivered", delivered_at: new Date().toISOString() }, null, 2), "utf8"); }
  catch (e) { console.log(`(Could not mark ${hit.n} as delivered: ${(e && e.message) || e})`); }
  stop();
  process.exit(0);
}, 400);
