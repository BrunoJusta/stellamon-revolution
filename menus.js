/* menus: title, arenas over the island, team room, battle pass, choosing who fights, result, ending. GM.go(name) changes screen */
(()=>{'use strict';
const {$,P3,sfx,save:SV,store,RM}=GM,$$=s=>[...document.querySelectorAll(s)],stageEl=$('#stage');
GM.THEME.island={top:'#2a6ac8',mid:'#74b4ec',hor:'#ffdcb8',gnd:'#5f93b0',sun:[-.55,.42,.5],sunC:'#ffdcae',light:'#ffe4c0',sunI:3.2,glow:.6,clouds:.75,hemi:['#cfe6ff','#a89a78',.95],key:['#fff',0],fog:['#c4dcec',170,760],exp:1,box:78};
GM.face=(n,s)=>{const i=ROSTER.indexOf(n),x=i%12,y=i/12|0;return`<i class="face" aria-hidden="true" style="width:${s}px;height:${s}px;background-size:${s*12}px ${s*10}px;background-position:${-x*s}px ${-y*s}px"></i>`};
const chip=t=>`<span class="chip" style="--c:${TT[t][1]}">${t}</span>`,A=GM.ARENAS;
let cur='title',sel=A.find(a=>a.id==SV.arena)||A[0],pick=SV.team[0]?.n||28,star=false,own=-1,filt='All',q='',act=null,per=null,tok=0,yaw=0,busy=false;
/* ---------- arenas ---------- */
const SPOT={gate:[P3(-40,1,10),P3(-34,19,39)],fair:[P3(2,1,28),P3(-16,23,60)],crater:[P3(34,17,-22),P3(20,46,10)],sky:[P3(-8,32,-46),P3(-20,45,-8)]};for(const k in GM.ISLE){const[x,z]=GM.ISLE[k],d=Math.hypot(x,z);SPOT[k]=[P3(x,5,z),P3(x-x/d*34+(z>-60?6:-10),21,z-z/d*34+14)]}
SV.runs??={};SV.owned??=[];SV.last??={};const cleared=()=>A.filter(a=>SV.rec[a.id]?.clear).length;
const title=()=>GM.showcase.title().catch(console.warn);
const fly=first=>{const[l,p]=SPOT[sel.id],off=p.clone().sub(l).setY(0).normalize(),r=P3(off.z,0,-off.x).multiplyScalar(6);first?GM.cut(p.clone().add(P3(0,16,22)),l.clone().add(r),36,.15):0;GM.ease(p,l.clone().add(r),34,RM?40:1.7,.22)};
const needOf=a=>a.mode=='Doubles'?4:3;
function map(){const r=SV.rec[sel.id]||{w:0,l:0},need=needOf(sel),ok=SV.team.length>=need,F=GM.foes(sel),at=SV.runs[sel.id]||0,f=F[at];
 $('#progress').innerHTML='<b>'+cleared()+' / 12</b> arenas won';
 $('#arena').style.setProperty('--tone',sel.hue[0]);
 $('#arena').innerHTML=`<div class="eyebrow">Arena ${String(A.indexOf(sel)+1).padStart(2,'0')} &nbsp; / &nbsp; ${sel.mode}</div><h2>${sel.n}</h2><p>${sel.d}</p><div class="run" role="img" aria-label="Battle ${at+1} of 5">${F.map((x,i)=>`<i class="${i<at?'done':i==at?'now':''}${x.boss?' boss':''}"></i>`).join('')}</div><dl><div><dt>Battle ${at+1} of 5</dt><dd>${(f.rank+' '+f.name).trim()}</dd></div><div><dt>Rules</dt><dd>${sel.mode}, choose ${need}</dd></div>${sel.boost?`<div><dt>Home ground</dt><dd>${sel.boost} moves +15%</dd></div>`:''}<div><dt>Your record</dt><dd>${r.w} won, ${r.l} lost</dd></div></dl><div class="faces">${f.team.map(n=>GM.face(n,46)).join('')}</div>
 <button class="go" id="fight" ${ok?'':'disabled'}>${ok?(at?'Carry on':'Start the series'):'Your team needs '+need}</button>${r.clear&&!at?`<button class="gl sm" id="lead1">Only ${f.boss?'this battle':GM.TR[sel.boss].n}</button>`:''}`;
 $('#tabs').innerHTML=A.map(a=>`<button class="gl tab" data-a="${a.id}" aria-pressed="${a===sel}" style="--a:${a.hue[0]};--b:${a.hue[1]}"><b>${a.n}</b><small>${SV.rec[a.id]?.clear?'Won':SV.runs[a.id]?SV.runs[a.id]+' of 5':a.mode}</small></button>`).join('')}
$('#tabs').onclick=e=>{const b=e.target.closest('[data-a]');if(!b)return;sel=A.find(a=>a.id==b.dataset.a);SV.arena=sel.id;store();sfx('move');map();fly();$(`[data-a=${sel.id}]`).focus({preventScroll:true})};
$('#arena').onclick=e=>{if(e.target.closest('#fight'))ready(SV.runs[sel.id]||0);else if(e.target.closest('#lead1'))ready(4)};
/* ---------- team ---------- */
const inT=n=>SV.team.findIndex(t=>t.n==n),legends=()=>SV.team.filter(t=>GM.LEGENDS.has(t.n)).length;
const ent=()=>{const i=inT(pick);return i>=0?SV.team[i]:own>=0?SV.owned[own]:{n:pick}},nameOf=e=>e.nick||B[e.n][0];
const pass_=n=>(filt=='All'||(filt=='Legends'?GM.LEGENDS.has(n):filt=='Stellar Forms'?!!SF.F[n]:B[n][1].includes(filt)))&&(!q||B[n][0].toLowerCase().includes(q));
const note=t=>{$('#note').textContent=t};
function grid(){if(filt=='My save'){$('#grid').innerHTML=SV.owned.map((o,i)=>`<button data-n="${o.n}" data-o="${i}" aria-label="${nameOf(o)}${o.shiny?', shiny':''}" aria-pressed="${i==own}" class="${SV.team.some(t=>t.src==o.src)?'in':''}">${GM.face(o.n,68)}${o.shiny?'<small>★</small>':''}</button>`).join('');return}const L=ROSTER.filter(pass_);$('#grid').innerHTML=L.length?L.map(n=>`<button data-n="${n}" aria-label="${B[n][0]}" aria-pressed="${n==pick}" class="${inT(n)>=0?'in':''}">${GM.face(n,68)}</button>`).join(''):'<p class="none">No Stellamon match. Clear the search or choose another type.</p>'}
const SN=[['hp','HP'],['at','Attack'],['de','Defense'],['sa','Sp. Atk'],['sd','Sp. Def'],['ve','Speed']];
function info(){const i=inT(pick),n=pick,e=ent(),ty=star?SF.F[n][0]:B[n][1],c=GM.stats(star?n+300:n),mv=e.mv||GM.defMoves(n),o={m:{n}};
 $('#info').innerHTML=`<h2>${star?'Stellar ':''}${star?B[n][0]:nameOf(e)}${e.shiny?' <small>Shiny</small>':''}</h2><div class="chips">${ty.map(chip).join('')}${GM.LEGENDS.has(n)?'<span class="chip" style="--c:#b8860b">Legend</span>':''}</div>
 <div class="stats">${SN.map(([k,l])=>`<div><span>${l}</span><b><i style="width:${Math.min(100,c[k]/2.1)}%"></i></b><em>${c[k]}</em></div>`).join('')}</div>
 <p class="abi"><b>${HAB.nome(o.m)}.</b> ${HAB.txt(o.m)}</p>
 <div class="moves">${[0,1,2,3].map(j=>mv[j]?`<button data-j="${j}" style="--c:${TT[G[mv[j]][1]][1]}" title="${i>=0?'Change this move':'Add it to your team to change moves'}" ${i>=0?'':'disabled'}><span>${G[mv[j]][0]}</span></button>`:'').join('')}</div>
 <div class="two">${i>=0?`<button class="gl sm" id="hold">${e.it?GM.ITEMS[e.it][0]:'Give an item'}</button>`:''}${SF.F[n]?`<button class="gl sm" id="star" aria-pressed="${star}">${star?'Normal form':'Stellar Form'}</button>`:''}</div>
 <div class="two">${i>0?'<button class="gl sm" id="lead">Move to first</button>':''}<button class="${i>=0?'gl sm':'go sm'}" id="add">${i>=0?'Remove':SV.team.length>=6?'Team is full':'Add to team'}</button></div>`;$('#add').disabled=i<0&&SV.team.length>=6}
function slots(){$('#slots').innerHTML=[0,1,2,3,4,5].map(i=>{const t=SV.team[i];return t?`<button data-n="${t.n}" aria-label="${B[t.n][0]}, place ${i+1}" aria-pressed="${t.n==pick}">${GM.face(t.n,58)}<small>${i+1}</small></button>`:`<span class="empty"><small>${i+1}</small></span>`}).join('')}
const team=()=>{grid();info();slots()};
async function model(){const k=++tok,n=pick+(star?300:0);try{await GM.load(pick)}catch(e){note('That model did not load. Check your connection and pick it again.');return}if(k!=tok||cur!='team')return;act?.drop();act=new GM.Actor(n,yaw,ent().shiny?1:0);act.flash();som.cria(pick);cena.add(act.o);const h=act.h+act.lift;GM.ease(P3(-.08,.5+h*.6,2.1+h*2.15),P3(-.08,h*.45,0),32,RM?40:4,.4);GM.focus=act}
const choose=(n,o=-1)=>{if(n==pick&&o==own&&act)return;pick=n;own=o;star=false;sfx('ui');$$('#grid [data-n]').forEach(b=>b.setAttribute('aria-pressed',filt=='My save'?b.dataset.o==o:b.dataset.n==n));$$('#slots [data-n]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.n==n));info();model()};
$('#grid').onclick=$('#slots').onclick=e=>{const b=e.target.closest('[data-n]');if(b)choose(+b.dataset.n,b.dataset.o===undefined?-1:+b.dataset.o)};
$('#find').oninput=e=>{q=e.target.value.trim().toLowerCase();grid()};const filters=()=>{$('#filt').innerHTML=[...(SV.owned.length?['My save']:[]),'All','Stellar Forms','Legends',...Object.keys(TT).filter(t=>ROSTER.some(n=>B[n][1].includes(t)))].map(t=>`<option${t==filt?' selected':''}>${t}</option>`).join('')};filters();$('#filt').onchange=e=>{filt=e.target.value;own=-1;grid();$('#grid').scrollTop=0};
$('#info').onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=inT(pick);sfx('ui');
 if(b.id=='star'){star=!star;info();model();if(star)sfx('stellar')}
 else if(b.id=='lead'){SV.team.unshift(...SV.team.splice(i,1));store();note(B[pick][0]+' goes in first.');team()}
 else if(b.id=='add'){if(i>=0){const t=SV.team.splice(i,1)[0];note(nameOf(t)+' left the team.')}else if(GM.LEGENDS.has(pick)&&legends()){note('Only one legend per team. Remove the other one first.');return}else{SV.team.push(own>=0?{...SV.owned[own]}:{n:pick});note(nameOf(ent())+' joined the team.')}store();team()}
 else if(b.id=='hold')items(i);else if(b.dataset.j)moves(i,+b.dataset.j)};
function items(i){const t=SV.team[i],P=$('#pick');P.hidden=false;P.innerHTML=`<div class="gl sheet wide"><h2>What should ${nameOf(t)} hold?</h2><div class="ml">${Object.entries(GM.ITEMS).map(([k,v])=>{const w=SV.team.find(q=>q.it==k);return`<button data-k="${k}" style="--c:#e0b45a"><span><b>${v[0]}</b><small>${v[1]}</small></span><em>${w===t?'Holding':w?'With '+nameOf(w):''}</em></button>`}).join('')}</div><div class="two"><button class="gl sm" data-k="none">Nothing</button><button class="gl sm" data-k="">Cancel</button></div></div>`;P.querySelector('button').focus({preventScroll:true});P.onclick=e=>{const b=e.target.closest('button');if(!b)return;sfx('ui');P.hidden=true;P.onclick=null;const k=b.dataset.k;if(k){for(const q of SV.team)if(q.it==k)delete q.it;if(k=='none')delete t.it;else t.it=k;store();info()}$('#hold')?.focus({preventScroll:true})}}
function moves(i,j){const t=SV.team[i],now=(t.mv||GM.defMoves(t.n)).slice(),L=[...new Set([...GM.learn(t.n),...now])].filter(k=>G[k]),P=$('#pick');P.hidden=false;P.innerHTML=`<div class="gl sheet wide"><h2>Replace ${G[now[j]][0]}</h2><div class="ml">${L.map(k=>{const g=G[k],u=now.includes(k);return`<button data-k="${k}" ${u?'disabled':''} style="--c:${TT[g[1]][1]}"><span><b>${g[0]}</b><small>${g[7]}</small></span><em>${u?'In use':g[3]||'Support'}</em></button>`}).join('')}</div><button class="gl sm" data-k="">Cancel</button></div>`;(P.querySelector('button:not(:disabled)')).focus({preventScroll:true});P.onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;sfx('ui');P.hidden=true;P.onclick=null;if(b.dataset.k){now[j]=b.dataset.k;t.mv=now;store();info()}$(`#info [data-j="${j}"]`)?.focus({preventScroll:true})}}
$('#rec').onclick=()=>{sfx('spawn');const pow=n=>SN.reduce((a,[k])=>a+GM.stats(n)[k],0),top=ROSTER.filter(n=>!GM.LEGENDS.has(n)).map(n=>({n,v:pow(n)*GM.rnd(.86,1.1)})).sort((a,b)=>b.v-a.v),T_=[],seen=new Set;const sf=top.find(o=>SF.F[o.n]&&SF.pode(o.n));if(sf){T_.push(sf.n);B[sf.n][1].forEach(t=>seen.add(t))}for(const o of top)if(T_.length<6&&!T_.includes(o.n)&&!B[o.n][1].some(t=>seen.has(t))){T_.push(o.n);B[o.n][1].forEach(t=>seen.add(t))}for(const o of top)if(T_.length<6&&!T_.includes(o.n))T_.push(o.n);const ik=Object.keys(GM.ITEMS).sort(()=>Math.random()-.5);SV.team=T_.map((n,i)=>({n,it:ik[i]}));store();note('New team with six different strengths.');pick=0;own=-1;choose(T_[0]);team()};
/* ---------- bringing a save: the memory file of The Missing Note, or a save copied from either game ---------- */
function bring(txt){let o;try{o=JSON.parse(txt)}catch(e){return'That is not a Stellamon save. Choose the stellamon-memory.json file.'}
 const L=[];if(Array.isArray(o?.s)){const g=o.s.filter(Boolean).sort((a,b)=>(b.q||0)-(a.q||0))[0];if(g)for(const m of[...(g.eq||[]),...(g.cx||[])])L.push({n:m.n,nick:m.ap,shiny:m.s,moves:(m.g||[]).map(q=>q.k)})}else if(o&&/^Stellamon/.test(o.game||''))L.push(...(o.hallOfFame||[]),...(o.team||[]),...(o.box||[]));else return'That is not a Stellamon save. Choose the stellamon-memory.json file.';
 const out=[],seen=new Set;let young=0;for(const m of L){const n=+m.n;if(!B[n])continue;if(!ROSTER.includes(n)){young++;continue}const mv=(m.moves||[]).filter(k=>typeof k=='string'&&G[k]&&G[k][0]).slice(0,4),nick=String(m.nick||'').replace(/[<>&"]/g,'').slice(0,14),key=[n,nick,m.shiny?1:0,mv.join()].join();if(seen.has(key))continue;seen.add(key);out.push({n,src:'s'+out.length+key,...(nick?{nick}:{}),...(m.shiny?{shiny:1}:{}),...(mv.length?{mv}:{})})}
 if(!out.length)return'None of the Stellamon in that save are in their last form yet.';SV.owned=out.slice(0,240);const T_=[];for(const t of SV.owned)if(T_.length<6&&!T_.some(q=>q.n==t.n)&&!(GM.LEGENDS.has(t.n)&&T_.some(q=>GM.LEGENDS.has(q.n))))T_.push({...t});if(T_.length>=4)SV.team=T_;store();filt='My save';own=-1;pick=SV.team[0].n;filters();team();model();note(`${out.length} Stellamon came over${young?`, ${young} still growing stayed behind`:''}.`);return''}
$('#bring').onclick=()=>{const P=$('#pick');P.hidden=false;P.innerHTML=`<div class="gl sheet wide"><h2>Bring your Stellamon</h2><p>In The Missing Note, open Options and choose Export memory. Then load that file here, or paste its text. Names, moves and shinies come along.</p><textarea id="paste" aria-label="Save text" placeholder="Paste the text here" spellcheck="false"></textarea><p class="err" role="alert"></p><div class="two"><button class="gl sm" data-k="">Cancel</button><button class="gl sm" id="usep">Use this text</button><button class="go sm" id="loadf">Load file</button></div><input type="file" id="file" accept=".json,application/json,text/plain" hidden></div>`;const done=t=>{const e=bring(t);if(e)P.querySelector('.err').textContent=e;else{P.hidden=true;P.onclick=null;sfx('spawn')}};$('#loadf').focus({preventScroll:true});$('#file').onchange=e=>{const f=e.target.files[0];if(f)f.text().then(done)};P.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.id=='loadf')$('#file').click();else if(b.id=='usep')done($('#paste').value);else{P.hidden=true;P.onclick=null}}};
/* turn the model by hand */
const gl=$('#gl');let dr=null;gl.onpointerdown=e=>{if(cur!='team'&&cur!='pass')return;dr=e.clientX;gl.setPointerCapture(e.pointerId)};gl.onpointermove=e=>{if(dr==null)return;const d=(e.clientX-dr)*.011;dr=e.clientX;yaw+=d;if(cur=='team'&&act)act.o.rotation.y=yaw;else if(per)turn(d)};gl.onpointerup=gl.onpointercancel=()=>dr=null;
const turn=d=>{per.at.ry!==undefined&&(per.at.ry+=d);per.spin=(per.spin||0)+d};
GM.ups.add(dt=>{if(act){if(cur=='team'&&dr==null&&!RM)act.o.rotation.y=yaw+=dt*.22;act.up(dt)}if(per)per.up(dt)});
/* ---------- battle pass ---------- */
const DES=GM.DES=[['Night sky','#5a46c8','#1b2a7a'],['Azulejo','#4a8be0','#173a8a'],['Festival','#f0709a','#8a1f5a'],['Ember','#ff9a4a','#a8321e'],['Dunes','#f2c86a','#a8702a'],['Pinewood','#6ac08a','#1a5a4a']];
function pass(){const d=DES[SV.design];$('#pcard').style.cssText=`--a:${d[1]};--b:${d[2]}`;$('#pcard').innerHTML=`<small>Battle Pass</small><h2>${GM.TR[SV.trainer].n}</h2><div class="six">${[0,1,2,3,4,5].map(i=>`<span>${SV.team[i]?GM.face(SV.team[i].n,74):''}</span>`).join('')}</div><dl><div><dt>Won</dt><dd>${SV.won}</dd></div><div><dt>Streak</dt><dd>${SV.streak}</dd></div><div><dt>Arenas</dt><dd>${cleared()} / 12</dd></div></dl>`;
 $('#who').innerHTML=Object.entries(GM.TR).map(([id,t])=>{const ok=t.free||SV.rec[t.a]?.clear;return`<button class="gl sm" data-t="${id}" ${ok?'':'disabled title="Win at '+A.find(a=>a.id==t.a).n+'"'} aria-pressed="${id==SV.trainer}">${t.n}</button>`}).join('');$('#des').innerHTML=DES.map((x,i)=>`<button data-d="${i}" aria-label="${x[0]}" title="${x[0]}" aria-pressed="${i==SV.design}" style="--a:${x[1]};--b:${x[2]}"></button>`).join('')}
async function duo(){const k=++tok,n=SV.team[0]?.n;try{await GM.load(SV.trainer,...(n?[n]:[]))}catch(e){return}if(k!=tok||cur!='pass')return;per?.drop();act?.drop();act=null;per=new GM.Person(SV.trainer,-.78,0,-.15,.22);cena.add(per.o);per.act({ar:[-2.5,0,.25],al:[-.1,0,-.2]},1.6);if(n){act=new GM.Actor(n,-.2);act.o.position.set(.5,0,.3);cena.add(act.o)}GM.ease(P3(-.3,1.5,6.3),P3(-.42,.98,0),31,RM?40:4,.35);GM.focus=null}
$('#who').onclick=e=>{const b=e.target.closest('[data-t]');if(!b)return;SV.trainer=+b.dataset.t;store();sfx('ui');pass();duo();$(`[data-t="${SV.trainer}"]`).focus({preventScroll:true})};
$('#des').onclick=e=>{const b=e.target.closest('[data-d]');if(!b)return;SV.design=+b.dataset.d;store();sfx('ui');pass();$(`[data-d="${SV.design}"]`).focus({preventScroll:true})};
/* ---------- moving between screens ---------- */
const clean=()=>{GM.lobby.close();GM.showcase.stop();tok++;troupe.forEach(t=>t.drop());troupe=[];GM.fx.children.slice().forEach(c=>{c.userData.cleanup?.();GM.fx.remove(c)});act?.drop();per?.drop();act=per=null};
const show=s=>{cur=s;stageEl.dataset.s=s;const b=$('#set');s=='battle'?$('#top').prepend(b):$('#menu').append(b);$$('#nav [data-go]').forEach(b=>b.setAttribute('aria-current',b.dataset.go==s?'page':'false'))};
GM.go=async s=>{if(busy||s==cur)return;busy=true;await GM.shade(1,.22);clean();GM.quit();show(s);note('');
 try{if(s=='map'){GM.build('island');GM.theme(GM.THEME.island);map();fly(true)}else if(s=='hall'){GM.build('hall');GM.theme(GM.THEME.room);GM.gallery.focus()}else if(s=='title')title();else if(s=='end')await ending();else{GM.build('room');GM.theme(GM.THEME.room);GM.cut(P3(0,2.2,8.4),P3(0,1,0),32,.35);yaw=.35;if(s=='team'){if(!ROSTER.includes(pick))pick=28;star=false;team();await model()}else{pass();await duo()}}GM.music(s=='end'?'epilogo':'titulo',true,.28)}finally{busy=false}GM.shade(0,.35)};
/* before every battle: who goes in, and in which order */
function openCup(){
 GM.cup.show(sel,(arena,c)=>{
  sel=arena;SV.arena=sel.id;store();map();fly();ready(c.rows.length-1,c)
 })
}
$('#cup').onclick=openCup;
function challenge(){GM.events.open(sel,event=>ready(0,null,event))}
$('#challenge').onclick=challenge;
function ready(round,cup=null,event=null){const party=event?.team||SV.team,need=event?3:needOf(sel),foe=event?event.foe:cup?GM.cup.opponent(cup):GM.foes(sel)[round],P=$('#pick');let L=event?[]:(SV.last[sel.mode]||[]).map(n=>party.findIndex(t=>t.n==n)).filter(i=>i>=0).slice(0,need);P.hidden=false;const over=!$('#result').hidden;$('#result').hidden=true;/* opened from the result card: put it away, and bring it back on Back */
 const draw=f=>{P.innerHTML=`<div class="gl sheet choose">${event?`<div class="eyebrow">${event.title}</div>`:''}<h2>Choose ${need} for this battle</h2><div class="pk">${party.map((t,i)=>{const k=L.indexOf(i);return`<button class="pkb" data-i="${i}" aria-pressed="${k>=0}">${GM.face(t.n,84)}<span>${nameOf(t)}</span><small>${B[t.n][1].join(', ')}</small>${k>=0?`<em>${k+1}</em>`:''}</button>`}).join('')}</div>
 <div class="vs"><span>${(foe.rank+' '+foe.name).trim()} ${event?.mode==='giant'?'commands a giant':`brings ${need} of these`}</span><div class="faces">${foe.team.map(n=>GM.face(n,54)).join('')}</div></div><p>${L.length<need?`Tap in the order you want to send them. ${need-L.length} to go.`:!event&&sel.mode=='Doubles'?'1 and 2 start together.':'1 goes in first.'}</p><div class="two"><button class="gl sm" data-x="no">Back</button><button class="go sm" data-x="go" ${L.length==need?'':'disabled'}>Battle</button></div></div>`;GM.showcase.lineup(party).catch(console.warn);(f!==undefined?P.querySelector(`[data-i="${f}"]`):P.querySelector(L.length==need?'[data-x=go]':'[data-i]'))?.focus({preventScroll:true})};draw();
 P.onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;sfx('ui');if(b.dataset.x){P.hidden=true;P.onclick=null;if(b.dataset.x=='go'){if(!event)SV.last[sel.mode]=L.map(i=>party[i].n);store();fight(round,L.map(i=>party[i]),cup,event)}else if(event)challenge();else if(cup)openCup();else if(over){$('#result').hidden=false;$('#re').focus({preventScroll:true})}return}const i=+b.dataset.i,k=L.indexOf(i);if(k>=0)L.splice(k,1);else if(L.length<need)L.push(i);draw(i)}}
async function fight(round,team,cup=null,event=null){if(busy)return;busy=true;sfx('move');$('#load').hidden=false;await GM.shade(1,.35);clean();GM.quit();show('battle');$('#result').hidden=true;GM.round=round;try{await Promise.race([GM.start(event?.arena||sel,team,round,cup,event),new Promise(r=>{const t=setInterval(()=>{if(GM.battleState()){clearInterval(t);r()}},60)})]);$('#load').hidden=true}catch(e){console.error(e);GM.quit();$('#load').hidden=true;busy=false;await GM.go('map');$('#arena p').textContent='The arena did not load. Check your connection and try again.';return}busy=false}
GM.result=(win,S)=>{
 const report=GM.showcase.report(S);
 if(S.event){
  const e=S.event,R=$('#result'),next=win&&(e.mode==='tower'||e.mode==='champ'&&e.index<3);
  R.hidden=false;
  R.innerHTML=`<div class="gl sheet"><div class="eyebrow">${e.title}</div><h2>${win?(e.mode==='champ'&&!next?'Champion Cup winner':'Victory'):'Defeat'}</h2>${report}<div class="two"><button class="gl sm" id="home">Arenas</button><button class="go sm" id="again">${next?'Continue':'Challenges'}</button></div></div>`;
  $('#home').onclick=()=>{R.hidden=true;GM.go('map')};
  $('#again').onclick=async()=>{R.hidden=true;await GM.go('map');if(next)ready(0,null,GM.events.run(e.mode,sel));else challenge()};
  $('#again').focus();return
 }
 if(S.cup){
  const R=$('#result'),title=win?(S.round===2?'Island Cup champion':'Through to the '+GM.cup.rounds[S.round+1].toLowerCase()):'Knocked out';
  R.hidden=false;
  R.innerHTML=`<div class="gl sheet"><div class="eyebrow">Island Cup · ${GM.cup.rounds[S.round]}</div><h2>${title}</h2>${report}<p>${win?'You defeated '+S.foe.name:S.foe.name+' advances'}</p><button class="go" id="bracket">View draw</button></div>`;
  const button=$('#bracket');button.focus();
  button.onclick=async()=>{R.hidden=true;await GM.go('map');openCup()};
  return
 }
 const R=$('#result'),run=S.round==(SV.runs[sel.id]||0),boss=S.boss;let first=false;if(run){if(win&&!boss)SV.runs[sel.id]=S.round+1;else delete SV.runs[sel.id]}const un=win&&boss&&GM.TR[sel.boss]&&!GM.TR[sel.boss].free,all=cleared()==12&&!SV.end;store();R.hidden=false;
 const msg=win?(boss?`${sel.n} is yours.${un&&SV.rec[sel.id].w&&run?` ${S.foe.name} can now be your trainer.`:''}`:run?`${4-S.round} ${4-S.round==1?'battle':'battles'} left in the series.`:''):(run&&S.round?`${S.foe.name} stopped your run. The series starts again.`:`${S.foe.name} was stronger this time.`);
 R.innerHTML=`<div class="gl sheet"><h2>${win?(boss?'Arena won':'You win'):'You lose'}</h2><p>${msg}</p>${report}<div class="pk">${S.side[0].team.map(m=>`<div class="pkb ${m.out?'out':''}">${GM.face(m.n,76)}<span>${m.name}</span><small>${m.out?'Down':m.hp+' / '+m.max}</small></div>`).join('')}</div><div class="two"><button class="gl sm" id="toMap">Arenas</button><button class="go sm" id="re">${all?'Go on':win?(boss?'Next arena':'Next battle'):'Try again'}</button></div></div>`;$('#re').focus({preventScroll:true});
 const go=s=>{R.hidden=true;GM.go(s)};$('#toMap').onclick=()=>go(all?'end':'map');$('#re').onclick=()=>{if(all)return go('end');if(win&&boss){sel=A.find(a=>!SV.rec[a.id]?.clear)||A[(A.indexOf(sel)+1)%12];SV.arena=sel.id;store();return go('map')}ready(SV.runs[sel.id]||(win?S.round:0))}};
/* the ending: your trainer and the whole team in the Star League */
let troupe=[];GM.ups.add(dt=>troupe.forEach(t=>t.up(dt)));
async function ending(){SV.end=1;store();GM.build('league');GM.theme(GM.THEME.league);const T_=SV.team;await GM.load(SV.trainer,...T_.map(t=>t.n));const p=new GM.Person(SV.trainer,0,0,0,0);p.act({ar:[-2.7,0,.2],al:[-2.7,0,-.2]},1e9);cena.add(p.o);troupe.push(p);T_.forEach((t,i)=>{const a=new GM.Actor(t.n,0,t.shiny?1:0),k=(i-(T_.length-1)/2);a.o.position.set(k*1.75,0,-.6-Math.abs(k)*-.45);a.o.rotation.y=-k*.12;cena.add(a.o);troupe.push(a)});GM.cut(P3(0,1.2,11),P3(0,1.4,0),34,.2);if(!RM)GM.free=(c,l,t)=>{const a=Math.sin(t*.16)*.55;c.set(Math.sin(a)*11,1.9+Math.sin(t*.11)*.5,Math.cos(a)*11);l.set(0,.35,0)};GM.hype(1);GM.confetti()}
$('#nav').onclick=e=>{const b=e.target.closest('[data-go]');if(b){sfx('ui');GM.go(b.dataset.go)}};$('#theend').onclick=()=>GM.go('title');
$('#leave').onclick=()=>{$('#result').hidden=true;GM.go('map')};
/* settings */
const snd=$('#snd'),sp=()=>{snd.textContent=SV.sound?'Sound on':'Sound off';$('#speed').textContent='Speed '+SV.speed+'×'};snd.onclick=()=>{GM.audio();SV.sound=!SV.sound;store();GM.mute();sp()};$('#speed').onclick=()=>{SV.speed=SV.speed==1?1.5:SV.speed==1.5?2:1;store();sp()};sp();
$('#skipb').onclick=()=>{GM.skip=true};
const lobby=()=>GM.lobby.open(sel);
$('#lobbyOpen').onclick=async()=>{if(busy)return;if(cur!=='map')await GM.go('map');lobby()};
$('#begin').onclick=async()=>{if(busy)return;GM.audio();sfx('spawn');await GM.go('map');lobby()};
addEventListener('keydown',e=>{if(e.key=='Escape'&&!$('#pick').hidden)$('#pick').querySelector('[data-k=""],[data-i="-1"],[data-back],[data-x=no]')?.click()});
document.addEventListener('visibilitychange',()=>{const a=GM.ac();if(a)document.hidden?a.suspend():a.resume();GM.pauseMusic?.(document.hidden)});
show('title');GM.CU.uShade.value=1;title();GM.run();GM.shade(0,1);$('#begin').disabled=false;$('#begin').textContent='Start';
GM.dbg={fight:(r=0)=>fight(r,SV.team.slice(0,needOf(sel))),ready,bring,sel:id=>{sel=A.find(a=>a.id==id);if(cur=='map'){map();fly()}},choose,get cur(){return cur}};
})();
