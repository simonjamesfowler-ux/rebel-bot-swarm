// Rebel Bot Swarm: DECIDE WATCH (0.8.0). The leader's chat runs this as a BACKGROUND command (Claude Code Bash tool,
// run_in_background). It waits for the next Decide that the panel queued for the leader, prints that question (the whole
// DECIDE <time>.md) and ends. Claude Code then wakes the leader's chat with the output, so the question appears in that
// chat at once. The leader starts it again after each question.
//   node decide_watch.js "<requests folder>"
// While it waits it keeps "<requests>/DECIDE WATCH.json" { pid, beat, started } up to date (beat every 15 s). The panel
// queues a Decide only while that file names a running process with a fresh beat; otherwise it says "Not delivered".
// 0.7.12: it also reports what the user types in the To do pane ("TODO ADD <time>.json") and the jobs the user says are done
// ("TODO DONE <time>.json"): all that wait, in one go. A Decide goes first, alone. A To do request is never too old: one that
// was sent while no watch ran is reported by the next watch. A watch of an older version hands over to this one.
// 0.7.13: and a new order that the user gave a group of jobs ("TODO MOVE <time>.json").
// 0.8.0: and what the user writes in the box beside a job: "note" in TODO DONE, or "TODO REPLY <time>.json" when the job stays on the list.
// An older extension sends the words as TODO ADD, "Reply on <no> (1 of 2, done), <title>: «words»": they are put together again here.
// On delivery the DECIDE json gets to_chat "delivered" and delivered_at. Node only, no packages.
"use strict";
const fs = require("fs"), path = require("path");
const dir = path.resolve(String(process.argv[2] || ""));
if (!process.argv[2] || !fs.existsSync(dir)) { console.log(`DECIDE WATCH not started: no requests folder "${process.argv[2] || ""}".`); process.exit(1); }
const W = path.join(dir, "DECIDE WATCH.json"), started = Date.now(), V = 4;   // V: 1 (no "v" in the note) = Decide only, 2 = To do requests too, 3 = a new order too, 4 = replies too
const alive = pid => { try { process.kill(pid, 0); return true; } catch (e) { return !!(e && e.code === "EPERM"); } };
function note() {
  const tmp = W + "." + process.pid + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify({ pid: process.pid, beat: Date.now(), started, v: V }, null, 2), "utf8");
  fs.renameSync(tmp, W);
}
function mine() { try { return JSON.parse(fs.readFileSync(W, "utf8")).pid === process.pid; } catch (e) { return false; } }
function stop() { try { if (mine()) fs.unlinkSync(W); } catch (e) { /* gone */ } }
try { const o = JSON.parse(fs.readFileSync(W, "utf8")); if (o && Number(o.v || 1) >= V && o.pid !== process.pid && alive(o.pid) && Date.now() - o.beat < 60000) { console.log(`DECIDE WATCH is running already (process ${o.pid}): nothing to do.`); process.exit(0); } } catch (e) { /* no note */ }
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
/** Every To do request that has not been delivered or handled yet, oldest first. */
function todos() {
  let names = [];
  try { names = fs.readdirSync(dir).filter(n => /^TODO (ADD|DONE|MOVE|REPLY) .*\.json$/.test(n)); } catch (e) { return []; }
  const out = [];
  for (const n of names) {
    try { const d = JSON.parse(fs.readFileSync(path.join(dir, n), "utf8")); if (d && d.to_chat === "queued" && !d.delivered_at && !d.handled_at) out.push({ n, d }); } catch (e) { /* half-written: next poll */ }
  }
  return out.sort((a, b) => String(a.d.sent_at) < String(b.d.sent_at) ? -1 : 1);
}
const REP = /^Reply on (\d+[a-z]?)(?: \((?:(\d) of (\d))?(?:, )?(done)?\))?, (.*?): «([\s\S]*)»$/, dec = t => t.replace(/⏎/g, "\n").replace(/␣/g, " ");
/** The parts of each reply, together: [{ no, title, done, of, got, names, text }]. */
function replies(list) {
  const out = [];
  for (const { n, d } of list) {
    const m = d.type === "todo_add" && REP.exec(String(d.text || "")); if (!m) continue;
    const k = Number(m[2] || 1), of = Number(m[3] || 1), o = [...out].reverse().find(r => r.no === m[1]);
    if (k > 1 && o && o.got === k - 1 && o.of === of) { o.got = k; o.text += dec(m[6]); o.names.push(n); } else out.push({ no: m[1], title: m[5], done: !!m[4], of, got: k === 1 ? 1 : 0, names: [n], text: dec(m[6]) });
  }
  return out;
}
/** Not yet: a reply of which a part, or the Done that belongs to it, is still on its way (20 seconds at most). */
const half = list => replies(list).some(r => (r.got < r.of || (r.done && !list.some(x => x.d.type === "todo_done" && String(x.d.no) === r.no))) && list.some(x => x.n === r.names[r.names.length - 1] && Date.now() - Date.parse(x.d.sent_at) < 20000));
const words = t => t.split("\n").map(l => "    " + l).join("\n");
function tellTodos(list) {
  const reps = replies(list), told = new Set(), part = r => r.got < r.of ? ` (only ${r.got} of its ${r.of} parts came)` : "";
  console.log(`TO DO from the panel (${list.length}). Deal with each one, then start DECIDE WATCH again. The panel shows it as "being read" or "checking" until "handled_at": "<time>" is in its request file in ${dir}.`);
  const { list: at, tool: own } = (list.find(x => x.d.list) || { d: {} }).d, near = path.join(dir, "..", "todo.py"), tool = own || (!at && fs.existsSync(near) ? near : "");
  if (tool) console.log(`The program ${tool} keeps the list${at ? " " + at : ""}: change the list with it only. If it knows --req, give it the name of the request file (add, set, done or order; read <number> when a reply changes nothing on the list) and it writes handled_at itself.`);
  else if (at) console.log(`The list is ${at}. Each job is one line under its "## " heading: - [ ] **<next free number>. <short title>.** <words> · <who>\nWhen a job is done, move its line to "${path.basename(at, path.extname(at))} - DONE${path.extname(at)}" in the same folder, under "## <Weekday> <day> <Month> <year>", as: - [x] **<number>. <title>** <HH:MM>: <what was done>`);
  console.log("");
  for (const { n, d } of list) {
    const mv = Object.entries(d.places || {}).sort((a, b) => a[1] - b[1]).map(([no, k]) => `${no} to place ${k}`).join(", ");
    const rep = reps.find(r => r.names.includes(n)), withDone = d.type === "todo_done" ? reps.filter(r => r.done && r.no === String(d.no)) : [];
    if (rep) {
      const goes = rep.done && list.some(x => x.d.type === "todo_done" && String(x.d.no) === rep.no);   // told with its Done, below
      if (!goes && !told.has(rep)) { told.add(rep); console.log(`- The user's reply on ${rep.no}, ${rep.title.replace(/[.,;:]+$/, "")}${rep.done ? " (sent with Done, and the Done did not come)" : ""}${part(rep)}: (${rep.names.join(", ")})\n${words(rep.text)}`); }
    } else if (d.type === "todo_reply") console.log(`- The user's reply on ${d.no}, ${String(d.title || "").replace(/[.,;:]+$/, "")}. The job stays on the list. (${n})\n${words(String(d.note || ""))}`);
    else if (d.type === "todo_done" && (d.note || withDone.length)) console.log(`- The user says ${d.no} is done: ${String(d.title || "").replace(/[.,;:]+$/, "")}. Check it before you tick it. (${[n, ...withDone.flatMap(r => r.names)].join(", ")}) The user's words with it${withDone.map(part).join("")}:\n${words([d.note, ...withDone.map(r => r.text)].filter(Boolean).join("\n"))}`);
    else if (d.type === "todo_move") console.log(`- The user changed the order of "${d.group}"${mv ? ": " + mv : ""}. ` + (d.applied ? `It is in the list already: ${(d.order || []).join(", ")}. Start the jobs in that order. (${n})` : `Put the jobs of that group in this order: ${(d.order || []).join(", ")}. (${n})`));
    else if (/^New order for "/.test(String(d.text || ""))) console.log(`- ${d.text} Put the jobs of that group in that order. (${n})`);
    else console.log(d.type === "todo_done" ? `- The user says ${d.no} is done: ${String(d.title || "").replace(/[.,;:]+$/, "")}. Check it before you tick it. (${n})` : `- New thing for the list: ${JSON.stringify(String(d.text || ""))} (${n})`);
    try { fs.writeFileSync(path.join(dir, n), JSON.stringify({ ...d, to_chat: "delivered", delivered_at: new Date().toISOString() }, null, 2), "utf8"); }
    catch (e) { console.log(`(Could not mark ${n} as delivered: ${(e && e.message) || e})`); }
  }
}
let lastBeat = Date.now();
const timer = setInterval(() => {
  if (!mine()) { clearInterval(timer); console.log("DECIDE WATCH stopped: another watch took over."); process.exit(0); }
  if (Date.now() - lastBeat > 15000) { try { note(); lastBeat = Date.now(); } catch (e) { /* next time */ } }
  const hit = next();
  if (!hit) {
    const list = todos();
    if (!list.length || half(list)) return;
    clearInterval(timer); tellTodos(list); stop(); process.exit(0);
  }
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
