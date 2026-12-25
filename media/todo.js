// 0.7.12 the To do pane, used by the dashboard (swarm.html) and by its own tab (todo.html). Words from the list are always set
// as text, never as page code. The page keeps no list of its own: it draws the last state the extension read.
function todoPane(root,vs,own){
 const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};
 let S=null,sig="",mine=false,doneOpen=false,cid=0;const sent=new Map();   // sent: what was pressed and is not in a request file yet
 // FOLDS. A press on a group's heading folds it away or opens it; the count stays. Remembered on this computer: folds = group -> folded or
 // not, just = the jobs the user has moved or marked Done -> the group each was in when it was last drawn. No group of these names: all open.
 const FKEY="rbs.tdfold",START=/^(for you today|the team is on|next)\b/i,JUST=600000,folds=Object.create(null),just=Object.create(null);
 try{const o=JSON.parse(localStorage.getItem(FKEY)||"{}")||{};Object.assign(folds,o.folds);Object.assign(just,o.just)}catch(e){}
 const keepFolds=()=>{try{localStorage.setItem(FKEY,JSON.stringify({folds,just}))}catch(e){}};
 const isShut=g=>typeof folds[g.name]==="boolean"?folds[g.name]:!START.test(g.name)&&S.groups.some(x=>START.test(x.name));
 function fold(name){const g=S.groups.find(x=>x.name===name);if(!g)return;folds[name]=!isShut(g);keepFolds();draw(true,name)}
 /** A folded group opens by itself when it gets a job the user has just moved or marked Done; if it is folded again after that, it stays so. */
 function openJust(chk){let ch=false;for(const no in chk){if(!just[no]){just[no]={g:"",at:0};ch=true}just[no].at=Date.now()}
  for(const g of S.groups)for(const j of g.jobs){const q=just[j.no];if(!q||q.g===g.name||Date.now()-q.at>JUST)continue;q.g=g.name;ch=true;if(isShut(g))folds[g.name]=false}
  for(const no in just)if(Date.now()-just[no].at>JUST){delete just[no];ch=true}if(ch)keepFolds()}
 // WHO IS ON IT. crew = the panel's cards. A job the team is on, whose named members all have a card and none is working, gets a quiet mark.
 let crew=[];const plain=x=>String(x||"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
 function nobody(g,j){if(!crew.length||!/^the team is on/i.test(g.name))return false;
  const who=String(j.who||"").replace(/\([^)]*\)/g," ").split(/[,;&+/]|\b(?:and|then|with)\b/i).map(plain).filter(Boolean);
  return who.length>0&&who.every(w=>{let c=crew.filter(m=>m.names.includes(w));if(!c.length)c=crew.filter(m=>m.names.some(n=>n.split(" ")[0]===w));return c.length===1&&!c[0].leader&&!c[0].works})}
 const st0=(vs&&vs.getState&&vs.getState())||{};mine=!!st0.todoMine;
 // 0.7.13 THE PECKING ORDER. What the user moves shows at once. A run of presses is sent once: with an extension that can change the
 // list itself (S.moves "direct") a moment after the last press; else as one line for the leader, 10 seconds after it.
 const MOVE=/^(next|for you)\b/i,ORD=/^New order for "([^"]*)": ((?:\d+[a-z]?, )*\d+[a-z]?)\./,KEEP="rbs.order",quote=s=>String(s).replace(/"/g,"'"),same=(a,b)=>a.join()===b.join();
 const still=()=>matchMedia("(prefers-reduced-motion:reduce)").matches,runs=new Map();   // group -> { from, order, moved, t, cid }: moved here, and not in the list or in a request yet
 let last=null,drag=null,spot=null,later=0,pilT=0,read=false;   // last: the last move { no, dir, at, x, y }; spot: where its row ends up
 const h=el("h2"),n=el("span","td-n"),sp=el("span","td-sp"),only=el("button","td-btn","Only mine"),pop=el("button","td-btn","Open on its own");
 only.type=pop.type="button";only.title="Show only the jobs that are yours";pop.title="Open this list in its own tab, to keep beside the chat";
 h.append(el("span","","To do"),n,sp,only);if(!own)h.append(pop);
 const form=el("form","td-add"),box=el("input"),msg=el("div","td-msg"),note=el("div","td-msg"),list=el("div","td-list"),hold=el("div","td-hold"),pill=el("div","td-pill"),sr=el("div","td-sr");
 hold.append(pill);pill.setAttribute("aria-hidden","true");sr.setAttribute("role","status");
 box.type="text";box.maxLength=1000;box.placeholder="Add a new thing, then press Enter";box.setAttribute("aria-label","Add a new thing to the list");box.autocomplete="off";
 msg.hidden=note.hidden=true;msg.setAttribute("role","status");note.setAttribute("role","status");form.append(box);root.append(h,form,msg,note,sr,hold,list);root.classList.add("td");
 const say=(t,bad)=>{msg.textContent=t||"";msg.hidden=!t;msg.classList.toggle("bad",!!bad)};
 const post=m=>{if(vs)vs.postMessage(m);else say("Open this page from VS Code.",true)};
 const save=()=>{if(vs&&vs.setState)vs.setState({...(vs.getState()||{}),todoMine:mine})};
 only.onclick=()=>{mine=!mine;save();draw(true)};pop.onclick=()=>post({type:"todoShow"});
 form.addEventListener("submit",e=>{e.preventDefault();const t=box.value.trim();if(!t)return;const id="a"+Date.now()+"-"+(++cid);sent.set(id,{type:"add",text:t});box.value="";say("");draw(true);list.scrollTop=0;post({type:"todoAdd",text:t,cid:id})});
 /** have = the list's numbers now, want = the order asked for. A job that came in since goes to the bottom, or stays on top if it is above
  *  all the others. The program that keeps the list needs the same rule. */
 function inOrder(have,want){want=want.filter((n,i)=>have.includes(n)&&want.indexOf(n)===i);const fresh=have.filter(n=>!want.includes(n)),top=want.length?fresh.filter(n=>have.slice(0,have.indexOf(n)).every(x=>fresh.includes(x))):[];return[...top,...want,...fresh.filter(n=>!top.includes(n))]}
 const nos=g=>g.jobs.map(j=>j.no),groupOf=no=>S.groups.find(g=>g.jobs.some(j=>j.no===no)),canMove=g=>MOVE.test(g.name)&&g.jobs.length>1;
 /** The order the leader has been told of and has not put in the list yet, newest last. */
 function asked(g){let r=null;for(const a of[...S.adds].reverse()){const m=ORD.exec(a.text);if(m&&m[1]===quote(g.name))r={order:m[2].split(", "),how:a.how}}for(const o of S.orders||[])if(o.group===g.name)r=o;return r}
 const nowOrder=g=>{const r=runs.get(g.name)||asked(g);return r?inOrder(nos(g),r.order):nos(g)};
 const store=()=>{try{const o={};for(const [k,r] of runs)o[k]={from:r.from,order:r.order,moved:r.moved,at:r.at};if(runs.size)localStorage.setItem(KEEP,JSON.stringify(o));else localStorage.removeItem(KEEP)}catch(e){}};
 function sendRun(name){const r=runs.get(name);if(!r||r.cid)return;clearTimeout(r.t);r.cid="m"+Date.now()+"-"+(++cid);
  if(S.moves){post({type:"todoMove",group:name,order:r.order,moved:r.moved,cid:r.cid});return}
  //  an extension from before 0.7.13: the Add box's own message, one plain line that says the order
  const line=o=>`New order for "${quote(name)}": ${o.join(", ")}.`,far=r.order.reduce((k,n,i)=>n===r.from[i]?k:i,0);let t=line(r.order)+" I moved "+r.moved.map(n=>n+" to place "+(r.order.indexOf(n)+1)).join(", ")+".";
  if(t.length>1000)t=line(r.order);if(t.length>1000)t=line(r.order.slice(0,far+1));post({type:"todoAdd",text:t,cid:r.cid})}
 function setOrder(g,order,no,how){const was=nowOrder(g);if(same(was,order))return;const o=runs.get(g.name),r={from:o&&!o.cid?o.from:was,order,moved:[...(o&&!o.cid?o.moved:[]).filter(n=>n!==no),no],at:Date.now()};
  if(o)clearTimeout(o.t);if(same(r.from,order))runs.delete(g.name);else{r.t=setTimeout(()=>sendRun(g.name),S.moves==="direct"?700:10000);runs.set(g.name,r)}store();
  last={no,at:Date.now(),...how};just[no]={g:"",at:Date.now()};draw(true,true);
  const at=order.indexOf(no)+1,b=list.getBoundingClientRect(),off=spot&&(spot.bottom<b.top+12||spot.top>b.bottom-12);
  sr.textContent=`${no} is now ${at===1?"first":"number "+at} of ${order.length}`;pill.textContent=at===1?`${no} is first now`:`${no} is number ${at} now`;pill.classList.toggle("on",!!off);clearTimeout(pilT);pilT=setTimeout(()=>{pill.classList.remove("on");for(const x of list.querySelectorAll(".td-moved"))x.classList.remove("td-moved")},2000)}
 function press(no,dir,how){const g=groupOf(no);if(!g||!canMove(g))return;const o=nowOrder(g),i=o.indexOf(no);o.splice({top:0,up:Math.max(i-1,0),down:i+1}[dir],0,o.splice(i,1)[0]);setOrder(g,o,no,{dir,...how})}
 //  the job slides away from under the pointer, so a second quick press in the same spot belongs to the job that was just moved
 const again=e=>last&&last.x!==undefined&&(e.type!=="click"||e.detail>0)&&Date.now()-last.at<1500&&Math.hypot(e.clientX-last.x,e.clientY-last.y)<10;
 list.addEventListener("mousedown",e=>{if(again(e))e.preventDefault()});
 const flush=()=>{for(const k of[...runs.keys()])sendRun(k)};document.addEventListener("visibilitychange",()=>{if(document.hidden)flush()});window.addEventListener("pagehide",flush);
 /** Moves that this page made and could not send before it was closed. */
 function readKept(){read=true;let o={};try{o=JSON.parse(localStorage.getItem(KEEP)||"{}")||{}}catch(e){}
  for(const k in o){const g=S.groups.find(x=>x.name===k),r=o[k];if(g&&Date.now()-r.at<600000&&!same(nowOrder(g),inOrder(nos(g),r.order))){runs.set(k,{...r,t:setTimeout(()=>sendRun(k),1500)});for(const no of r.moved||[])just[no]=just[no]||{g:"",at:Date.now()}}}store()}
 // drag a job by its number
 const slideTo=(r,y)=>{r.style.transform=y?`translateY(${y}px)`:""};
 function dragMove(){const d=drag;if(!d||!d.on)return;const y=d.cy-d.y+list.scrollTop-d.s;slideTo(d.row,y);const me=d.at[d.i]+y+d.h[d.i]/2;let k=0;d.rows.forEach((r,i)=>{if(i===d.i)return;const mid=d.at[i]+d.h[i]/2,up=i<d.i;if(up?mid<me:mid<me)k++;slideTo(r,up&&mid>me?d.h[d.i]:!up&&mid<me?-d.h[d.i]:0)});d.to=k}
 function dragEnd(keep){const d=drag;if(!d)return;drag=null;if(!d.on){draw(false);return}cancelAnimationFrame(d.f);list.classList.remove("td-dragging");const o=nowOrder(d.g);o.splice(d.to,0,o.splice(d.i,1)[0]);if(keep&&d.to!==d.i)setOrder(d.g,o,d.no,{});else draw(true,true)}
 list.addEventListener("pointerdown",e=>{const n=e.target.closest(".td-grab");if(!n||e.button>0||!e.isPrimary)return;const row=n.closest("[data-row]"),g=groupOf(row.dataset.row);if(!g||(last&&Date.now()-last.at<220))return;e.preventDefault();
  const o=nowOrder(g),rows=o.map(no=>[...list.querySelectorAll("[data-row]")].find(q=>q.dataset.row===no)),at=rows.map(r=>r.getBoundingClientRect().top);drag={g,no:row.dataset.row,row,rows,at,h:rows.map(r=>r.getBoundingClientRect().height),i:rows.indexOf(row),to:rows.indexOf(row),y:e.clientY,cy:e.clientY,s:list.scrollTop,on:false,id:e.pointerId};try{n.setPointerCapture(e.pointerId)}catch(x){}});
 list.addEventListener("pointermove",e=>{const d=drag;if(!d||e.pointerId!==d.id)return;d.cy=e.clientY;if(!d.on){if(Math.abs(d.cy-d.y)<4)return;d.on=true;list.classList.add("td-dragging");d.row.classList.add("td-drag");
   const step=()=>{if(drag!==d)return;const b=list.getBoundingClientRect(),v=d.cy<b.top+30?-7:d.cy>b.bottom-30?7:0;if(v){list.scrollTop+=v;dragMove()}d.f=requestAnimationFrame(step)};d.f=requestAnimationFrame(step)}dragMove()});
 for(const [n,k] of [["pointerup",true],["pointercancel",false]])list.addEventListener(n,()=>dragEnd(k));document.addEventListener("keydown",e=>{if(e.key==="Escape"&&drag&&drag.on)dragEnd(false)});
 list.addEventListener("click",e=>{const mv=e.target.closest("button[data-mv]");if(again(e)){e.preventDefault();if(last.dir!=="top")press(last.no,last.dir,{x:last.x,y:last.y});return}
  const fd=e.target.closest(".td-fold");if(fd){fold(fd.dataset.g);return}
  if(mv){press(mv.dataset.no,mv.dataset.mv,e.detail>0?{x:e.clientX,y:e.clientY}:{});return}const rs=e.target.closest("button[data-send]");if(rs){reply(rs.dataset.send,false);return}const b=e.target.closest("button[data-no]"),a=e.target.closest("a[data-p]");
  if(a){e.preventDefault();post({type:"todoOpen",path:a.dataset.p})}
  else if(b)reply(b.dataset.no,true)});
 list.addEventListener("toggle",e=>{if(e.target.tagName==="DETAILS")doneOpen=e.target.open},true);
 /** Words as text, with each web address as a link: http and https only, without the full stop or the closing bracket that follows it. */
 function words(p,t){let at=0;for(const m of t.matchAll(/(?<!\w)https?:\/\/[^\s<>"“”`]+/gi)){let u=m[0];
   for(let c;c=u[u.length-1];u=u.slice(0,-1))if(!/[.,;:!?'’…*]/.test(c)&&!(")]}".includes(c)&&u.split(c).length>u.split("([{"[")]}".indexOf(c)]).length))break;
   try{if(!new URL(u).hostname)continue}catch(e){continue}
   const l=el("a","td-url",u);l.href=u;l.title="Opens in your browser";p.append(t.slice(at,m.index),l);at=m.index+u.length}p.append(t.slice(at))}
 const bits=(p,a)=>{for(const x of a||[]){if(!x.path){words(p,x.t);continue}const l=el("a","",x.t);l.href="#";l.dataset.p=x.path;l.title=x.path+(x.kind==="reveal"?"\nOpens its folder. It does not run from here.":"");p.append(l)}return p};
 // 0.8.0 THE REPLY BOX, on each of the user's own jobs. Done sends the words with the press; Send (or Enter) sends them and leaves the job on
 // the list. The words are kept on this computer until they have gone. An extension from before 0.8.0 (no S.replies) has no place for them:
 // they go as Add lines, "Reply on <no> (1 of 2, done), <title>: «words»", in parts of 850 with marks for new lines, and Done follows the last.
 const RKEY="rbs.reply",MOST=2000,REP=/^Reply on (\d+[a-z]?)(?: \((?:(\d) of (\d))?(?:, )?(done)?\))?, (.*?): «([\s\S]*)»$/,drafts=Object.create(null),eds=new Map();let comp=false,owed=false;
 try{Object.assign(drafts,JSON.parse(localStorage.getItem(RKEY)||"{}"))}catch(e){}
 const keepDrafts=()=>{try{localStorage.setItem(RKEY,JSON.stringify(drafts))}catch(e){}};
 const enc=t=>t.replace(/\r\n?/g,"\n").replace(/\n/g,"⏎").replace(/[\t\u00a0]/g," ").replace(/ (?= )/g,"␣"),dec=t=>t.replace(/⏎/g,"\n").replace(/␣/g," ");
 function parts(no,title,t,done){const c=[...enc(t)],all=[];for(let s="";c.length;s=""){while(c.length&&s.length<850)s+=c.shift();all.push(s)}
  const name=String(title||"").replace(/[«»]/g,"").slice(0,60)||"no title";return all.map((s,i)=>{const m=[all.length>1?`${i+1} of ${all.length}`:"",done?"done":""].filter(Boolean).join(", ");return`Reply on ${no}${m?` (${m})`:""}, ${name}: «${s}»`})}
 /** The replies that the leader has not dealt with yet: number -> { how, text }. */
 function replied(){const o=Object.create(null);for(const a of[...S.adds].reverse()){const m=REP.exec(a.text);if(!m)continue;const q=o[m[1]]&&m[2]&&m[2]!=="1"?o[m[1]]:{text:""};q.text+=dec(m[6]);q.how=a.how;q.done=!!m[4];o[m[1]]=q}for(const no in S.replied||{})o[no]=S.replied[no];return o}
 const flying=no=>[...sent.values()].find(x=>x.type==="reply"&&x.no===no&&!x.late);
 function type(no){const e=eds.get(no),t=e.ta.value;e.w.classList.toggle("td-has",!!t.trim());if(t)drafts[no]={t,title:e.title};else delete drafts[no];keepDrafts()}
 function editor(no,title,mine){let e=eds.get(no);
  if(!e){e={w:el("div","td-re"),f:el("div","td-rf"),ta:el("textarea"),s:el("button","td-btn td-send","Send"),d:el("button","td-btn","Done")};eds.set(no,e);const ta=e.ta;ta.rows=1;ta.maxLength=2*MOST;ta.dataset.rp=no;ta.setAttribute("aria-label","Reply on job "+no);ta.title="Enter sends it. Shift and Enter makes a new line.";
   e.s.type=e.d.type="button";e.s.dataset.send=e.d.dataset.no=no;e.s.setAttribute("aria-label","Send the reply on job "+no);e.d.setAttribute("aria-label","Job "+no+" is done");e.f.append(ta,e.s);e.w.append(e.f,e.d);e.title=title;
   ta.addEventListener("input",()=>{type(no);const b=list.getBoundingClientRect(),r=e.f.getBoundingClientRect();if(r.bottom>b.bottom)list.scrollTop+=r.bottom-b.bottom+4});
   ta.addEventListener("compositionstart",()=>{comp=true});ta.addEventListener("compositionend",()=>{comp=false;if(owed){owed=false;setTimeout(()=>draw(true))}});
   ta.addEventListener("keydown",v=>{if(v.key!=="Enter"||v.shiftKey||v.isComposing)return;v.preventDefault();if(ta.value.trim())reply(no,false)});
   if(drafts[no]){ta.value=drafts[no].t;e.w.classList.toggle("td-has",!!ta.value.trim())}}
  e.title=title||e.title;e.ta.placeholder=mine?"Write a reply, then press Done":"Write a reply";e.d.hidden=!mine;e.s.title="Send this to "+S.leader+" and leave the job on the list";e.d.title="Tell "+S.leader+" that "+no+" is done, with your words if you wrote any. "+ld()+" checks it, then ticks it off.";return e.w}
 function reply(no,done){const e=eds.get(no),t=e?e.ta.value.replace(/\s+$/,""):"";
  if(!t.trim()){if(done){const id="d"+Date.now()+"-"+(++cid);if(e){e.ta.value="";type(no)}sent.set(id,{type:"done",no});say("");draw(true);post({type:"todoDone",no,cid:id})}return}
  const n=[...t].length;if(n>MOST){say(`Not sent: ${n.toLocaleString("en-GB")} letters. The most is ${MOST.toLocaleString("en-GB")}. Your words are still in the box.`,true);e.ta.focus();return}
  const id="r"+Date.now()+"-"+(++cid),x={type:"reply",no,done,t,title:e.title,parts:S.replies?null:parts(no,e.title,t,done),i:0};sent.set(id,x);e.ta.value="";e.w.classList.remove("td-has");drafts[no]={t,title:e.title,out:Date.now()};keepDrafts();say("");go(id,x);draw(true)}
 function go(id,x){clearTimeout(x.wait);x.wait=0;const w=setTimeout(()=>{if(sent.get(id)!==x)return;x.late=true;back(x,"Not sent: the panel did not answer.")},12000);Object.defineProperty(x,"wait",{value:w,enumerable:false,writable:true,configurable:true});
  if(x.parts)post({type:"todoAdd",text:x.parts[x.i],cid:id});else post({type:x.done?"todoDone":"todoReply",no:x.no,title:x.title,note:x.t,cid:id})}
 /** Not sent: the words go back into the box, in front of anything typed since. */
 function back(x,msg){const e=eds.get(x.no),was=e?e.ta.value:"",t=was&&was!==x.t?x.t+"\n"+was:x.t;drafts[x.no]={t,title:x.title};if(e){e.ta.value=t;e.w.classList.add("td-has")}keepDrafts();say(msg.replace(/\.?$/,".")+" Your words are still in the box.",true);draw(true)}
 /** The extension's answer to a reply. true = dealt with here. */
 function replyResult(d,x){if(!x||x.type!=="reply")return false;clearTimeout(x.wait);if(d.state)S=d.state;
  if(!d.ok){sent.delete(d.cid);if(x.late)return true;back(x,d.msg||"Not sent.");return true}
  if(x.parts&&++x.i<x.parts.length){go(d.cid,x);return true}
  sent.delete(d.cid);const q=drafts[x.no];if(q&&q.t===x.t){delete drafts[x.no];const e=eds.get(x.no);if(e&&e.ta.value===x.t){e.ta.value="";e.w.classList.remove("td-has")}keepDrafts()}
  if(x.late)say("");if(x.parts&&x.done){const id="d"+Date.now()+"-"+(++cid);sent.set(id,{type:"done",no:x.no,after:true});post({type:"todoDone",no:x.no,cid:id})}draw(true);return true}
 const ld=()=>S.leader==="the leader"?"The leader":S.leader;
 const newMark=how=>how==="waiting"?"New: saved. "+ld()+" gets it when "+ld()+"'s chat is listening again":"New: "+S.leader+" is reading it";
 const repMark=how=>how==="out"?"Sending your reply":how==="waiting"?"Reply saved. "+ld()+" reads it when "+ld()+"'s chat is listening again":"Reply sent. "+ld()+" is reading it";
 const chkMark=how=>how==="waiting"?"Saved. "+ld()+" checks it when "+ld()+"'s chat is listening again":ld()+" is checking";
 const ICON={top:"M3 3h10M8 13.5V6.5M4.8 9.5 8 6.3l3.2 3.2",up:"M8 13V4M4 8l4-4 4 4",down:"M8 3v9M4 8l4 4 4-4"},SAY={top:n=>`Move job ${n} to the top`,up:n=>`Move job ${n} up one`,down:n=>`Move job ${n} down one`};
 function mover(no,dir,off){const b=el("button","td-mv"),N="http://www.w3.org/2000/svg",v=document.createElementNS(N,"svg"),p=document.createElementNS(N,"path");v.setAttribute("viewBox","0 0 16 16");v.setAttribute("aria-hidden","true");p.setAttribute("d",ICON[dir]);v.append(p);b.append(v);b.type="button";b.dataset.no=no;b.dataset.mv=dir;b.title=SAY[dir](no);b.setAttribute("aria-label",SAY[dir](no));if(off){b.disabled=true;b.classList.add("off")}return b}
 function why(g){const r=runs.get(g.name),a=!r&&asked(g),w=el("div","td-why"),t=r?S.moves==="direct"?"Your new order. Saving it.":`Your new order. ${ld()} hears of it in a moment.`:a&&a.how==="waiting"?`Your new order is saved. ${ld()} puts it in later.`:a?`Your new order. ${ld()} is putting it in the list.`:/^next/i.test(g.name)?"Started in this order, 1 first. The arrows move a job.":"The arrows move a job.";
  if(r||a)w.classList.add("td-mark");w.textContent=t;w.title=t;return w}
 /** 0.8.0 no list yet: one line that says how to start one. */
 function start(){n.textContent="";note.hidden=true;const t=`No to-do list yet. Press Start a list, say where to keep it, and ${S.leader} looks after it from then on.`;if((list.querySelector(".td-start span")||{}).textContent===t)return;
  const w=el("div","td-start"),b=el("button","td-btn","Start a list...");b.type="button";b.onclick=()=>post({type:"todoStart"});w.append(el("span","",t),b);sig="";list.replaceChildren(w)}
 function draw(force,slide){if(!S)return;form.hidden=only.hidden=pop.hidden=!!S.start;if(S.start)return start();if(drag)return;if(comp){owed=true;return}const wait=last?220-(Date.now()-last.at):0;if(!slide&&wait>0){clearTimeout(later);later=setTimeout(()=>draw(true),wait);return}later=0;const idle=new Set(S.groups.flatMap(g=>g.jobs.filter(j=>nobody(g,j)).map(j=>j.no))),k=JSON.stringify([S,mine,[...sent],[...runs.keys()],[...idle]]);if(!force&&k===sig)return;sig=k;
  //  the job at the top of the view stays where it is when jobs come and go above it, and the key focus stays on its button
  const top=list.getBoundingClientRect().top,rows=[...list.querySelectorAll("[data-row]")],all=()=>[...list.children].filter(r=>r.dataset.k),tops=new Map(slide&&!still()?all().map(r=>[r.dataset.k,r.getBoundingClientRect().top]):[]),seen=!slide&&list.scrollTop>4?rows.filter(r=>r.getBoundingClientRect().bottom>top+1).map(r=>[r.dataset.row,r.getBoundingClientRect().top-top]):[],was=list.scrollTop;
  const ta=document.activeElement&&document.activeElement.dataset.rp&&list.contains(document.activeElement)?document.activeElement:null,ts=ta&&[ta.selectionStart,ta.selectionEnd,ta.scrollTop],ty=ta&&ta.getBoundingClientRect().top;
  const fo=document.activeElement&&list.contains(document.activeElement)?document.activeElement.dataset.no:"",fm=fo&&document.activeElement.dataset.mv,fg=document.activeElement&&list.contains(document.activeElement)&&document.activeElement.dataset.g;
  n.textContent=String(S.count);n.title=S.count+" jobs that are not finished";only.setAttribute("aria-pressed",String(mine));
  note.textContent=S.note||"";note.hidden=!S.note;note.classList.add("bad");
  const f=document.createDocumentFragment(),adds=[...[...sent.values()].filter(x=>x.type==="add").reverse().map(x=>({text:x.text,how:"ok"})),...S.adds.filter(a=>{const m=ORD.exec(a.text);if(m)return!S.groups.some(g=>quote(g.name)===m[1]);const r=REP.exec(a.text);return!r||!S.groups.some(g=>g.jobs.some(j=>j.no===r[1]))})],chk={...S.checking};for(const x of sent.values())if(x.type==="done")chk[x.no]="ok";openJust(chk);
  for(const a of adds){const m=REP.exec(a.text),d=el("div","td-new",m?`Reply on ${m[1]}, ${m[5]}: ${dec(m[6])}`:a.text);d.append(el("span","td-mark",newMark(a.how)));f.append(d)}
  const reps=replied(),shown=new Set();
  //  words he has not sent, on a job that is not one of his on the list any more: they stay here until he sends them or takes them away
  for(const no in drafts){if(drafts[no].out||S.groups.some(g=>g.mine&&g.jobs.some(j=>j.no===no))||chk[no])continue;const d=el("div","td-new","Your words on "+no+(drafts[no].title?", "+drafts[no].title:"")+(groupOf(no)?" It is with the team now.":" It has left the list."));d.append(editor(no,drafts[no].title,false));f.append(d)}
  const gs=S.groups.filter(g=>!mine||g.mine);
  for(const g of gs){const gh=el("h3","td-g",g.name);gh.append(el("span","",String(g.jobs.length)));
   const shut=isShut(g),fb=el("button","td-fold");fb.type="button";fb.dataset.g=g.name;fb.setAttribute("aria-label",g.name+", "+g.jobs.length);fb.setAttribute("aria-expanded",String(!shut));fb.title=shut?"Open this group":"Fold this group away";gh.append(fb);gh.dataset.k="g:"+g.name;f.append(gh);if(shut)continue;
   const mv=canMove(g),o=mv?nowOrder(g):null,jobs=mv?o.map(n=>g.jobs.find(j=>j.no===n)):g.jobs,placed=/^next/i.test(g.name);if(mv||placed){const y=why(g);y.dataset.k="w:"+g.name;f.append(y)}
   for(const [i,j] of jobs.entries()){const r=el("div","td-j"),w=el("div","td-w"),no=el("span","td-no"),act=el("div","td-act");r.dataset.row=j.no;r.dataset.k="j:"+j.no;if(placed)no.append(el("b","td-pl",String(i+1)));no.append(el("span","",j.no));if(mv){no.classList.add("td-grab");no.title="Drag to move this job"}if(last&&last.no===j.no&&Date.now()-last.at<2000)r.classList.add("td-moved");r.append(no);w.append(bits(el("b"),j.titleBits||[{t:j.title}]));
    if(j.say)w.append(" ",bits(el("span",/[.?!:]$/.test(j.title)?"td-say":"td-say td-in"),j.sayBits||[{t:j.say}]));if(j.who){const y=el("span","td-who",j.who);if(idle.has(j.no))y.append(el("span","td-idle","nobody on this now"));w.append(y)}if(chk[j.no])w.append(el("span","td-mark",chkMark(chk[j.no])));r.append(w);
    const fl=flying(j.no);if(!chk[j.no]&&(fl||reps[j.no]))w.append(el("span","td-mark",repMark(fl?"out":reps[j.no].how)));
    if(mv){const m=el("div","td-mvs");m.append(mover(j.no,"top",i===0),mover(j.no,"up",i===0),mover(j.no,"down",i===jobs.length-1));act.append(m);if(!act.querySelector(".td-btn")&&w.lastElementChild.classList.contains("td-who"))r.classList.add("td-tuck")}if(act.childElementCount)r.append(act);if(g.mine&&!chk[j.no]&&!(fl&&fl.done))r.append(editor(j.no,j.title,true));f.append(r)}}
  if(!gs.length&&!S.note)f.append(el("div","td-foot",mine?"Nothing on the list is yours now.":"Nothing on the list. Everything is finished."));
  if(S.done.length){const d=el("details");d.dataset.k="done";d.open=doneOpen;d.append(el("summary","","Ticked off today: "+S.done.length));
   for(const x of S.done){const r=el("div","td-j"),w=el("div","td-w");r.append(el("span","td-no",x.no));w.append(el("b","",x.title));if(x.note||x.time)w.append(el("span","td-say",[x.time,x.note].filter(Boolean).join(": ")));r.append(w);d.append(r)}f.append(d)}
  if(S.changed){const y=el("div","td-foot","List last changed "+new Date(S.changed).toLocaleString("en-GB",{weekday:"long",hour:"2-digit",minute:"2-digit"}));y.dataset.k="foot";f.append(y)}
  list.replaceChildren(f);list.scrollTop=was;
  for(const [no,y] of seen){const r=[...list.querySelectorAll("[data-row]")].find(q=>q.dataset.row===no);if(r){list.scrollTop+=r.getBoundingClientRect().top-list.getBoundingClientRect().top-y;break}}
  if(slide===true&&last){const r=[...list.querySelectorAll("[data-row]")].find(q=>q.dataset.row===last.no);spot=r?r.getBoundingClientRect():null}
  if(tops.size){const far=list.clientHeight,to=all().map(r=>[r,tops.get(r.dataset.k),r.getBoundingClientRect().top]);
   for(const [r,y,z] of to){if(y===undefined){if(slide!==true)r.animate([{opacity:0},{opacity:1}],{duration:200,easing:"ease-in"});continue}
    const dy=slide===true?y-z:Math.max(-far,Math.min(far,y-z));if(Math.abs(dy)<=1)continue;if(slide!==true)r.classList.add("td-over");r.animate([{transform:`translateY(${dy}px)`},{transform:"none"}],{duration:200,easing:"ease-out"}).onfinish=()=>r.classList.remove("td-over")}}
  if(ta&&ta.isConnected&&list.contains(ta)){ta.focus({preventScroll:true});ta.setSelectionRange(ts[0],ts[1]);ta.scrollTop=ts[2];if(!slide)list.scrollTop+=ta.getBoundingClientRect().top-ty}
  if(fg){const b=[...list.querySelectorAll(".td-fold")].find(x=>x.dataset.g===fg);if(b)b.focus({preventScroll:true})}
  if(fo){const q=[...list.querySelectorAll("button[data-no]")].filter(q=>q.dataset.no===fo&&!q.disabled),b=q.find(x=>x.dataset.mv===fm)||(fm?q.find(x=>x.dataset.mv):q[0]);if(b)b.focus({preventScroll:true})}}
 if(own)root.style.setProperty("--td-bg","var(--bg)");
 return{team(ms){crew=(ms||[]).map(m=>({leader:!!m.leader,works:m.status==="working",names:[...new Set([m.id,m.display,m.name,String(m.name||"").split(" - ")[0].split(" (")[0]].map(plain).filter(Boolean))]}));draw(false)},
  state(s){S=s;root.hidden=!s;if(!s)return;if(!read)readKept();draw(false)},
  result(d){for(const [k,r] of runs)if(r.cid===d.cid){runs.delete(k);store();if(d.state)S=d.state;say(d.msg||"",!d.ok);draw(true);return}
   const x=sent.get(d.cid);if(replyResult(d,x))return;sent.delete(d.cid);if(d.state)S=d.state;if(!d.ok&&x&&x.type==="add"&&!box.value)box.value=x.text;say(!d.ok&&x&&x.after?`${d.msg||"Not sent."} Your words went. Press Done again.`:d.msg||"",!d.ok);draw(true)}}}
/** The page notices by itself that nothing has arrived for limit() seconds, and offers to start the panel again. It counts its own
 *  ticks, not the clock, so a PC that wakes from sleep does not set it off. */
function stopWatch(limit){const b=document.createElement("div"),t=document.createElement("span"),a=document.createElement("a");let k=0,last=0;
 b.className="td-stop";b.hidden=true;b.setAttribute("role","alert");a.href="command:rebelBotSwarm.startAgain";a.textContent="Start it again";a.title="Close this tab and open a new one";b.append(t,a);document.body.append(b);
 setInterval(()=>{if(document.hidden)return;if(++k*5<=limit())return;t.textContent=last?"This panel stopped at "+new Date(last).toLocaleTimeString("en-GB",{hour:"2-digit",minute:"2-digit"})+". What you see is old.":"This panel is not getting anything to show.";b.hidden=false},5000);
 return()=>{k=0;last=Date.now();b.hidden=true}}
