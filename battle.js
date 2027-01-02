/* battle: teams, rules, cinematics. Stats, types, moves and learnsets are the game's (B, G, conta, aprende, efic) */
(()=>{'use strict';
const {$,P3,hdr,rnd,tween,wait,io,cut,burst,flare,sfx,L0,L1,CU,RM}=GM;
const LEGENDS=GM.LEGENDS=new Set([146,147,148,149,150,151,174,175,176,201]);
GM.learn=n=>aprende(n).filter(q=>q[0]<=50).map(q=>q[1]).reverse();GM.defMoves=n=>golpesDe(n,50);
/* Napanda: one awake move, then its three dream moves. Also repairs teams saved with four awake moves. */
GM.movesOf=t=>{const m={n:t.n,g:(t.mv?.length?t.mv:GM.defMoves(t.n)).map(k=>({k,pp:0}))};soFracos(m);return m.g.map(g=>g.k)};
GM.dreamer=n=>!!SONHOS[n];GM.isDream=ehSonho;
const IV=[31,31,31,31,31,31];GM.stats=n=>conta({n,l:50,iv:IV});
/* what a Stellamon can hold. Names come from the two games */
const ITEMS=GM.ITEMS={broa:['Corn Bread','Recovers a little HP every turn.'],figa:['Jet Charm','Lands critical hits more often.'],fili:['Filigree Heart','Makes all of its moves a bit stronger.'],caneca:['Clay Mug','Once per battle, restores HP when it drops to half.'],canela:['Cinnamon Stick','Once per battle, clears a status problem.'],cascaM:['Metal Shell','Takes a little less damage.'],fanf:['Tambourine','Once per battle, raises Attack and Sp. Atk when it is nearly out of energy.']};
const mon=t=>{const n=t.n,c=GM.stats(n);return{n,name:t.nick||B[n][0],sh:t.shiny?1:0,ty:B[n][1].slice(),max:c.hp,hp:c.hp,c,sg:{at:0,de:0,sa:0,sd:0,ve:0},mv:GM.movesOf(t).map(k=>({k,pp:G[k][5]})),it:t.it||null,st:null,tz:0,out:false,sf:false,guard:false,act:null}};
/* abilities are the sequel's: who has which, and how much they change damage */
const ab=m=>HAB.de(m)[0],abN=m=>HAB.de(m)[1],hw=m=>({m,C:{hp:m.max},sn:m.sn,at:m.act?.at}),same=a=>{if(a.mirror?.parent)a.mirror.geometry=a.at.corpo.geometry},/* the floor reflection follows the new model */
 doze=(m,on)=>{const a=m.act;if(a)try{HAB.deita({m:{n:a.n,s:m.sh},at:a.at},on);same(a)}catch(e){}},unmask=m=>{const a=m.act;try{HAB.sem({m:{n:a.n,s:m.sh},at:a.at});same(a)}catch(e){console.warn(e)}},ready=(m,v)=>!SONHOS[m.n]||ehSonho(v.k)==!!m.sn,moves=m=>m.mv.filter(v=>ready(m,v));
const COL=t=>TT[t][1],EX={at:'Attack',de:'Defense',sa:'Sp. Atk',sd:'Sp. Def',ve:'Speed'},STN={que:['BURN','was burned','#ff7a3a'],ven:['POISON','was poisoned','#b06ad8'],par:['PARA','is paralyzed','#ffd23a'],son:['SLEEP','fell asleep','#8fa6c8'],gel:['FROZEN','was frozen','#7fe3ff']};
const mult=(m,k)=>{const s=m.sg[k];return s>=0?(2+s)/2:2/(2-s)},stat=(m,k)=>m.c[k]*mult(m,k)*(k=='ve'&&m.st=='par'?.5:1);
let S=null;const cap=$('#capt'),say=t=>cap.textContent=t,stageEl=$('#stage'),cine=on=>stageEl.classList.toggle('cine',on);
const field=s=>S.side[s].field.filter(m=>m&&!m.out),bench=s=>S.side[s].team.filter(m=>!m.out&&!S.side[s].field.includes(m)),alive=s=>S.side[s].team.filter(m=>!m.out),sideOf=m=>S.side[0].team.includes(m)?0:1;
const who=s=>s?S.foe.name:GM.TR[S.side[0].tr].n;
/* ---------- interface ---------- */
const plate=(m,s,i)=>m?`<button class="gl hp${m.out?' down':''}" data-s="${s}" data-i="${i}" disabled><span class="row"><span>${m.name}${m.sf?'<em>STELLAR</em>':''}${m.st?`<em style="background:${STN[m.st][2]};color:#14123c">${STN[m.st][0]}</em>`:''}</span><small>${s?Math.ceil(Math.max(0,m.hp)/m.max*100)+'%':Math.max(0,m.hp)+' / '+m.max}</small></span><span class="bar" role="img" aria-label="${m.name} health ${Math.ceil(Math.max(0,m.hp)/m.max*100)} percent"><b></b></span></button>`:'';
function paint(){for(const s of[0,1]){const el=$('#p'+s);const L=S.side[s].field;const k=L.map(m=>m?[m.name,m.sf,m.st,m.out,m.hp].join():'').join('|');if(el.dataset.k!=k){const old=[...el.querySelectorAll('.bar b')].map(b=>b.style.width);el.dataset.k=k;el.innerHTML=L.map((m,i)=>plate(m,s,i)).join('');const nb=[...el.querySelectorAll('.bar b')];const V_=L.filter(Boolean);nb.forEach((b,i)=>{const p=Math.max(0,V_[i].hp)/V_[i].max;if(parseFloat(old[i])>p*100)b.closest('.hp').classList.add('struck');
 b.className=p>.5?'':p>.2?'mid':'low';b.style.width=old[i]&&old.length==nb.length?old[i]:p*100+'%';requestAnimationFrame(()=>requestAnimationFrame(()=>b.style.width=p*100+'%'))})}
  const t=S.side[s].team,a=alive(s).length;$('#d'+s).innerHTML=t.map((_,i)=>`<i class="${i<a?'':'out'}"></i>`).join('');$('#d'+s).setAttribute('aria-label',a+' of '+t.length+' Stellamon left')}}
const mark=m=>{document.querySelectorAll('#p0 .hp').forEach(b=>b.classList.toggle('act',S.side[0].field[+b.dataset.i]===m))};
function number(m,txt,sub){const[x,y]=GM.toScreen(m.act.top),e=document.createElement('div');e.className='num';e.style.left=cl(x,80,1200)+'px';e.style.top=cl(y,110,560)+'px';e.innerHTML=txt+(sub?`<em>${sub}</em>`:'');$('#fx').append(e);setTimeout(()=>e.remove(),1050)}
const catN={f:'Physical',e:'Special',s:'Support'};
/* one choice for one Stellamon: a move and its target, or a switch */
function choose(m,first,taken){return new Promise(res=>{let arm=false,pend=null;const R=$('#row'),X=$('#extra');mark(m);say(m.sn?`${m.name} is sleepwalking. What will it dream?`:`What will ${m.name} do?`);
 const canSF=!S.side[0].sf&&!S.armed&&SF.F[m.n],bn=bench(0).filter(b=>!taken.includes(b));
 const MV=m.mv,can=v=>v.pp>0&&(v.k==='desespero'||ready(m,v)),any=MV.some(can);/* all four stay in view: the ones that wait for sleep, or for waking up, are off */
 const draw=()=>{R.innerHTML=(any?MV:[{k:'desespero',pp:1}]).map(v=>{const g=G[v.k],c=COL(g[1]);return`<button class="mv" data-k="${v.k}" title="${g[7].replace(/"/g,'&quot;')}" style="--c:${c}" ${can(v)?'':'disabled'}><span class="n">${g[0]}<small>${SONHOS[m.n]&&v.k!=='desespero'&&!ready(m,v)?(ehSonho(v.k)?'Only while asleep':'Only while awake'):g[1]+(g[3]?', power '+g[3]:', '+catN[g[2]].toLowerCase())}</small></span><span class="pp">${v.pp} / ${g[5]}</span></button>`}).join('')+`<button class="mv" id="sf" aria-pressed="${arm}" ${canSF?'':'disabled'}><span class="n">Stellar Form<small>${S.side[0].sf?'Used this battle':SF.F[m.n]?(arm?'Ready for this turn':'Once per battle'):'Not for '+m.name}</small></span></button>`;
  X.innerHTML=(bn.length?'<button class="gl" data-x="sw">Switch</button>':'')+(first?'':'<button class="gl" data-x="back">Back</button>');R.style.gridTemplateColumns=`repeat(${any?MV.length:1},minmax(0,1fr)) 212px`};
 const plates=on=>document.querySelectorAll('#p1 .hp').forEach(b=>{const f=S.side[1].field[+b.dataset.i];b.disabled=!on||!f||f.out;b.classList.toggle('pick',on&&!b.disabled)});
 const done=a=>{R.onclick=X.onclick=$('#p1').onclick=null;plates(false);R.innerHTML=X.innerHTML='';mark(null);if(arm&&a.k)a.sf=true;res(a)};
 draw();R.onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;sfx('ui');if(b.id=='sf'){arm=!arm;draw();say(arm?`${m.name} will take its Stellar Form first. Choose a move.`:`What will ${m.name} do?`);return}
  const k=b.dataset.k,g=G[k],foe=g[2]!='s'||g[6].al||g[6].st;if(!foe)return done({m,k});const f=field(1);if(f.length==1)return done({m,k,t:f[0]});pend=k;plates(true);R.querySelectorAll('.mv').forEach(q=>q.classList.toggle('sel',q===b));say(`Choose a target for ${g[0]}.`)};
 $('#p1').onclick=e=>{const b=e.target.closest('button');if(b&&!b.disabled&&pend){sfx('ui');done({m,k:pend,t:S.side[1].field[+b.dataset.i]})}};
 X.onclick=async e=>{const b=e.target.closest('button');if(!b)return;sfx('ui');if(b.dataset.x=='back')return done({back:1});const c=await pickBench('Who takes the field?',bn,true);if(c)done({m,sw:c})}})}
function pickBench(title,L,can){return new Promise(r=>{const P=$('#pick');P.hidden=false;P.innerHTML=`<div class="gl sheet"><h2>${title}</h2><div class="pk">${L.map((m,i)=>`<button class="pkb" data-i="${i}">${GM.face(m.n,76)}<span>${m.name}</span><small>${m.hp} / ${m.max}</small></button>`).join('')}</div>${can?'<button class="gl sm" data-i="-1">Cancel</button>':''}</div>`;P.querySelector('button').focus({preventScroll:true});P.onclick=e=>{const b=e.target.closest('button');if(!b)return;sfx('ui');P.hidden=true;P.onclick=null;r(L[+b.dataset.i]||null)}})}
/* ---------- shots ---------- */
const CAM=()=>S.event?.mode==='giant'?[P3(-4.1,1.36,9.3),P3(.4,1.55,-2.4)]:S.double?[P3(-4.9,2.75,11.3),P3(.7,1.15,-2.4)]:[P3(-2.9,1.9,8.2),P3(.35,.95,-1.6)],wide=(k=2.4)=>GM.ease(...CAM(),36,k,.32);
function hero(a,side=1,k=1,push=.28){const f=a.fwd,r=P3(f.z,0,-f.x),d=(2+a.h*1.5)*k,p=a.o.position.clone().addScaledVector(f,d).addScaledVector(r,side*d*.5);p.y=Math.max(.34,a.h*.3+a.lift*.6);cut(p,a.mid.add(P3(0,a.h*.1,0)),30,1);GM.dolly.copy(f).multiplyScalar(-push);GM.focus=a}
function shoulder(a,b){const d=b.o.position.clone().sub(a.o.position).setY(0).normalize(),r=P3(d.z,0,-d.x),s=a.side?-1:1,p=a.o.position.clone().addScaledVector(d,-(2.5+a.h*1.3)).addScaledVector(r,s*(1.1+a.h*.5));p.y=a.h*1.1+.4+a.lift;cut(p,b.mid,33,.8);GM.focus=b;GM.dolly.copy(d).multiplyScalar(.4)}
function sideOn(a,b){const A=a.o.position,Z=b.o.position,m=A.clone().add(Z).multiplyScalar(.5),d=Z.clone().sub(A).setY(0).normalize(),r=P3(d.z,0,-d.x),sx=m.x>=0?1:-1,q=r.x*sx>=0?r:r.clone().negate(),p=m.clone().addScaledVector(q,8.4).addScaledVector(d,-1.4);p.y=1.05;cut(p,m.clone().setY(.95),40,.5);GM.follow=a;GM.focus=a}
function victim(a,b){const d=b.o.position.clone().sub(a.o.position).setY(0);if(d.lengthSq()<.01)d.set(0,0,b.side?-1:1);d.normalize();const r=P3(d.z,0,-d.x),s=b.side?1:-1,p=b.o.position.clone().addScaledVector(d,-(2.2+b.h*1.4)).addScaledVector(r,s*2.5);p.y=b.h*.6+.35+b.lift*.5;cut(p,b.mid,32,.9);GM.focus=b;GM.dolly.copy(d).multiplyScalar(-.3)}
const turn=(a,ry,d=.2)=>{const r0=a.o.rotation.y,dd=difA(r0,ry);return tween(d,k=>a.o.rotation.y=r0+dd*k,io)},face=(a,b)=>{const d=b.o.position.clone().sub(a.o.position);return Math.atan2(d.x,d.z)};
const home=(s,i)=>S.double?P3((i?1.95:-1.95)*(s?-1:1),0,s?-3.6:3.7):P3(s?.2:-.2,0,s?-3.3:3.5);
/* ---------- entering and leaving ---------- */
const never=()=>new Promise(()=>{});
async function enter(s,i,m,quick){const s0=S;await GM.load(m.n);if(S!==s0)return never();const a=new GM.Actor(m.sf?m.n+300:m.n,s?0:PI,m.sh);GM.reflect(a,S.arena.id);a.side=s;a.ry0=s?0:PI;m.act=a;a.home=home(s,i);a.o.position.copy(a.home);cena.add(a.o);S.acts.add(a);S.side[s].field[i]=m;if(m.giant){a.h*=1.87;a.p.scale.setScalar(1.87)}if(quick)return;GM.hype(.6);const k0=.25;a.o.scale.setScalar(k0);hero(a,i?1:-1);a.flash();sfx('spawn');burst(a.mid,'#ffd96a',22,3.2,4);flare(L1,a.mid.add(P3(0,1,0)),'#ffe2a0',14,.7);await tween(.5,k=>a.o.scale.setScalar(k0+(1-k0)*k+.18*Math.sin(k*PI)));if(m.sh&1){GM.effects.constellation(a,'#ffde5c',false);sfx('up');GM.hype(.92)}
 som.cria(m.n);if(m.st=='son'||m.sn)doze(m,1);if(ab(m)=='disfarce'&&m.broke&&!m.sf)unmask(m)}
/* abilities that work on the way in */
async function arrive(m){if(!S||m.out||ab(m)!='olhar')return;const L=field(1-sideOf(m)).filter(t=>ab(t)!='mente'&&t.sg.at>-6);if(!L.length)return;hero(m.act,1);say(`${m.name}'s ${abN(m)}.`);await wait(.8);for(const t of L)await stage_(t,['at',-1])}
const leave=m=>{if(m.act){S.acts.delete(m.act);m.act.drop();m.act=null}};
async function swap(s,i,m){const old=S.side[s].field[i];cine(true);command(s);if(old&&!old.out){say(`${who(s)} calls ${old.name} back.`);hero(old.act,1);const a=old.act;await tween(.45,k=>{a.o.scale.setScalar(1-.9*k);a.glow(2.4,2.4,2.4,k)});for(const q in old.sg)old.sg[q]=0;old.cn=old.sn=0;old.woke=0;leave(old)}say(`${who(s)} sends out ${m.name}.`);await enter(s,i,m);paint();await wait(.9);await arrive(m)}
const command=s=>{const t=S.tr[s];t.act({ar:[-1.35,0,.1],al:[-.1,0,-.2],hd:[-.05,0,0]},1.5)};
/* ---------- damage ---------- */
function damage(a,b,k){const g=G[k],ph=g[2]=='f',crit=rnd()<(g[6].crit||a.it=='figa'?.22:.06),A=ph?'at':'sa',D=ph?'de':'sd',e=k=='desespero'?1:efic(g[1],b.ty),stab=a.ty.includes(g[1])?1.5:1;const x=crit?Math.max(1,mult(a,A)):mult(a,A),y=crit?Math.min(1,mult(b,D)):mult(b,D);
 const more=HAB.mult(hw(a),hw(b),g,crit,e)*(a.it=='fili'?1.1:1)*(b.it=='cascaM'?.88:1)*(S.arena.boost==g[1]?1.15:1)*(S.double?.85:1);let n=Math.floor((Math.floor(22*g[3]*(a.c[A]*x)/(b.c[D]*y)/50)+2)*(crit?1.5:1)*stab*e*rnd(.85,1)*(ph&&a.st=='que'?.5:1)*more);n=e?Math.max(1,n):0;let hold=false;if(ab(b)=='teimoso'&&b.hp==b.max&&n>=b.hp&&!b.held){n=b.hp-1;hold=b.held=true}return{n,e,crit:crit&&ab(b)!='firme',hold}}
const avg=(a,b,k)=>{const g=G[k];if(g[2]=='s')return 0;const ph=g[2]=='f',A=ph?'at':'sa',D=ph?'de':'sd';return(22*g[3]*stat(a,A)/stat(b,D)/50+2)*(a.ty.includes(g[1])?1.5:1)*efic(g[1],b.ty)*(g[4]||100)/100};
async function setStatus(b,s,src){if(HAB.imune(hw(b),s)){if(src!='touch'){say(`${b.name}'s ${abN(b)} keeps it safe.`);await wait(.8)}return false}const ok=await status0(b,s);if(ok&&b.it=='canela'&&!b.used){b.used=1;await wait(.2);b.st=null;b.cn=0;b.tz=0;doze(b,0);paint();burst(b.act.mid,'#ffb45a',14,1.6,3);sfx('up');say(`${b.name}'s Cinnamon Stick cleared it.`);await wait(.9)}return ok}
async function status0(b,s){if(s=='cnf'){if(b.cn||b.out)return false;b.cn=2+(rnd(3)|0);say(`${b.name} became confused.`);burst(b.act.mid,'#ffd257',16,1.6,3);sfx('down');await wait(.8);return true}if(b.st||b.out)return false;if(s=='que'&&b.ty.includes('Fire')||s=='ven'&&(b.ty.includes('Poison')||b.ty.includes('Steel'))||s=='par'&&b.ty.includes('Electric')||s=='gel'&&b.ty.includes('Ice'))return false;b.st=s;if(s=='son'){b.tz=1+(rnd(3)|0);doze(b,1)}paint();say(`${b.name} ${STN[s][1]}.`);burst(b.act.mid,STN[s][2],16,1.6,3);sfx('down');await wait(.8);return true}
async function stage_(m,L){for(let i=0;i<L.length;i+=2){const k=L[i],d=L[i+1],v=cl(m.sg[k]+d,-6,6);if(v==m.sg[k]){say(`${m.name}'s ${EX[k]} won't go any ${d>0?'higher':'lower'}.`);await wait(.7);continue}m.sg[k]=v;say(`${m.name}'s ${EX[k]} ${Math.abs(d)>1?(d>0?'rose sharply':'fell sharply'):(d>0?'rose':'fell')}.`);sfx(d>0?'up':'down');const a=m.act,c=d>0?'#ffb45a':'#6fa8ff';for(let q=0;q<3;q++){const r=new T.Mesh(new T.TorusGeometry(a.h*.55,.03,6,36),new T.MeshBasicMaterial({color:hdr(c,3),transparent:true,fog:false}));r.rotation.x=PI/2;r.position.copy(a.o.position);let t=-q*.14;r.userData.up=dt=>{t+=dt;const u=cl(t/.7,0,1);r.position.y=(d>0?u:1-u)*a.h*1.1+a.lift;r.material.opacity=Math.sin(u*PI);if(t>.75)GM.fx.remove(r)};GM.fx.add(r)}await wait(.85)}}
const spread=L=>{const o=[];for(let i=0;i<L.length;i++)if(typeof L[i]=='string')o.push(L[i],L[i+1]);return o},pct=L=>L[2]??100;
async function fall(b){b.out=true;b.hp=0;const a=b.act;if(!RM)GM.slow(.45);hero(a,a.side?1:-1,1.15,.1);say(`${b.name} is down.`);sfx('faint');GM.hype(1);sfx('cheer');som.cria(b.n,1);GM.fxT=1.7;await ANI.cai({m:{n:b.n},at:a,l:!a.side});GM.fxT=1.15;GM.slow(1);burst(a.mid,'#dfe6ff',20,1.8,3);a.o.visible=false;paint();await wait(.35);const trainer=S.tr[a.side];
 trainer.act({ar:[-1.6,0,.38],al:[-.57,0,-.37],hd:[.38,.05,0]},1.7);
 trainer.at.cara({boca:'fala'});
 if(alive(a.side).length){
  const p=trainer.o.position;
  cut(P3(1.4,1.51,p.z+(a.side?3.7:-3.7)),P3(0,1.69,p.z),31,.26);
  if(alive(a.side).length===1){GM.music('campeao',true,.44);GM.crowd(.17);GM.hype(1)}
  await wait(1.14);trainer.at.cara({boca:'canto'})
 }}
async function hitOne(am,bm,k){const a=am.act,b=bm.act,g=G[k],c=COL(g[1]);if(bm.guard){sfx('guard');victim(a,b);number(bm,'Blocked');say(`${bm.name} is on guard. Nothing gets through.`);await wait(1);return 0}
 if(ab(bm)=='disfarce'&&!bm.broke&&!bm.sf&&G[k][3]){bm.broke=1;unmask(bm);victim(a,b);b.flash();burst(b.mid,'#ffe08a',26,3,3);sfx('guard');number(bm,'Disguise');say(`${bm.name}'s mask took the hit and broke.`);await wait(1.1);return 0}
 const{n,e,crit,hold}=damage(am,bm,k);if(!e){victim(a,b);number(bm,'No effect');say(`It doesn't affect ${bm.name}.`);await wait(1);return 0}
 const big=e>1||crit;
 am.damage=(am.damage||0)+Math.min(bm.hp,n);
 GM.effects.impact(b,c,big);
 const finalHit=n>=bm.hp&&alive(b.side).length===1;
 bm.hp=Math.max(0,bm.hp-n);b.flash();victim(a,b);burst(b.mid,c,big?30:18,big?4:3);flare(L1,b.mid.add(P3(0,.6,0)),c,big?40:22,.35);sfx(big?'big':'hit');GM.shake=big?.22:.12;GM.hitStop((big?150:85)/GM.save.speed);if(big)tween(.3,q=>CU.uFlash.value=.3*(1-q));GM.hype(big?1:.55);if(big)sfx('cheer');
 if(bm.giant&&!bm.rage&&bm.hp>0&&bm.hp<=bm.max/2){
  bm.rage=true;bm.st=null;doze(bm,0);bm.sg.at++;bm.sg.sa++;GM.hype(1);sfx('stellar');
  say(bm.name+' breaks free! Both attacks rose.');await wait(1.3)
 }
 if(finalHit&&!RM){await wait(.18);GM.slow(.28)}
 number(bm,'-'+n,e>1?'Super effective':crit?'Critical hit':e<1?'Not very effective':'');paint();const bk=b.o.position.clone().sub(a.o.position).setY(0).normalize(),p0=b.home;await tween(.18,q=>{b.o.position.copy(p0).addScaledVector(bk,.6*q);b.p.rotation.x=-.25*q});await tween(.35,q=>{b.o.position.copy(p0).addScaledVector(bk,.6*(1-q));b.p.rotation.x=-.25*(1-q)},io);if(finalHit)GM.slow(1);if(big){say(e>1?`Super effective against ${bm.name}.`:'A critical hit.');await wait(.45)}if(hold){say(`${bm.name} is too ${abN(bm)==='Stubborn'?'stubborn':'proud'} to fall.`);await wait(.8)}return n}
/* touch abilities and items that answer a hit */
async function after(am,bm,k){const g=G[k];if(g[2]=='f'&&!am.out&&!bm.guard&&rnd()<.3){const h=ab(bm);if((h=='estatica'||h=='amargo')&&!am.st){if(!HAB.imune(hw(am),h=='estatica'?'par':'ven')){say(`${bm.name}'s ${abN(bm)}.`);await wait(.7);await setStatus(am,h=='estatica'?'par':'ven','touch')}}else if(h=='geada'){say(`${bm.name}'s ${abN(bm)}.`);await wait(.7);await stage_(am,['ve',-1])}}
 for(const m of[bm,am])if(!m.out&&!m.used&&m.hp>0){if(m.it=='caneca'&&m.hp<=m.max/2){m.used=1;m.hp=Math.min(m.max,m.hp+Math.floor(m.max*.25));paint();burst(m.act.mid,'#8ff0a8',18,1.6,3);sfx('up');say(`${m.name} drank from its Clay Mug.`);await wait(.9)}else if(m.it=='fanf'&&m.hp<=m.max/3){m.used=1;say(`${m.name} shakes its Tambourine.`);await wait(.7);await stage_(m,['at',1,'sa',1])}}}
async function beam(from,to,c){const g=new T.Group,m=new T.MeshBasicMaterial({color:hdr(c,4),fog:false}),sh=new T.OctahedronGeometry(.15,0);for(let i=0;i<10;i++){const s=new T.Mesh(sh,m);s.position.set(rnd(-.28,.28),rnd(-.28,.28),rnd(-.28,.28));s.userData.r=rnd(6);g.add(s)}g.add(new T.Mesh(new T.SphereGeometry(.2,12,8),new T.MeshBasicMaterial({color:hdr(c,7),fog:false})));GM.fx.add(g);L0.color.set(c);await tween(.46,k=>{g.position.lerpVectors(from,to,k);g.position.y+=Math.sin(k*PI)*.45;g.rotation.z=k*10;g.children.forEach(s=>s.rotation.x=k*12+(s.userData.r||0));L0.position.copy(g.position);L0.intensity=22;if(rnd()<.6)burst(g.position,c,1,.7,3)},k=>k*k);GM.fx.remove(g);L0.intensity=0}
async function effects(am,bm,k,dealt){const f=G[k][6];if(f.suga&&dealt&&!am.out&&am.hp<am.max){am.hp=Math.min(am.max,am.hp+Math.max(1,Math.floor(dealt*f.suga)));paint();say(`${am.name} drained some energy.`);sfx('up');await wait(.6)}
 if(bm&&!bm.out&&!bm.guard&&(dealt||G[k][2]=='s')){if(f.st&&rnd(100)<f.st[1]){const ok=await setStatus(bm,f.st[0]);if(!ok&&G[k][2]=='s'){say('But it had no effect.');await wait(.7)}}if(f.al&&rnd(100)<pct(f.al))await stage_(bm,spread(f.al));if(f.at&&rnd(100)<f.at)bm.flinch=true}
 if(f.me&&!am.out&&rnd(100)<pct(f.me))await stage_(am,spread(f.me));if(f.cura){const h=Math.min(am.max-am.hp,Math.floor(am.max*f.cura));if(h>0){am.hp+=h;paint();say(`${am.name} recovered its strength.`);sfx('up');burst(am.act.mid,'#8ff0a8',20,1.6,3)}else say(`${am.name} is already at full health.`);await wait(.8)}
 if(f.rec&&dealt&&!am.out){am.hp=Math.max(0,am.hp-Math.max(1,Math.floor(dealt*f.rec)));am.act.flash();paint();say(`${am.name} is hurt by the recoil.`);sfx('hit');await wait(.6);if(am.hp<=0)await fall(am)}}
/* move effects: the sequel's own, one for each move, lit and filmed by this game */
const play=async(k,a,b,g)=>{const E=S.fx,c=S.shot;E.cam=c;E.foca=null;GM.free=(p,l)=>{const f=E.foca||c;p.copy(f.p);l.copy(f.a);return f.f};const ok=await FX.golpe(E,{c:GM.fx},a,b,k,g);if(!ok)await beam(a.mid,b.mid,COL(g[1]));GM.free=null};
function duel(a,b){const A=a.home,Z=b.home,m=A.clone().add(Z).multiplyScalar(.5),d=Z.clone().sub(A).setY(0),L=d.length();d.normalize();const q=P3(d.z,0,-d.x),sx=S.double&&Math.abs(m.x)>.3?Math.sign(m.x)*Math.sign(q.x||1):(a.side?-1:1);q.multiplyScalar(sx);const big=Math.max(a.h,b.h),p=m.clone().addScaledVector(q,L*.72+big*1.5+.6).addScaledVector(d,-L*.16);p.y=1.1+big*.35;const l=m.clone();l.y=.55+big*.34;cut(p,l,42,.3);S.shot={p:p.clone(),a:l.clone(),f:42};GM.focus=null}
async function act({m,k,t}){if(m.out||!S||S.over)return;const a=m.act,s=a.side,g=G[k],ef=g[6],c=COL(g[1]);cine(true);
 if(m.st=='son'){if(m.tz--<=0){m.st=null;doze(m,0);paint();say(`${m.name} woke up.`);await wait(.7)}else{hero(a,1);say(`${m.name} is fast asleep.`);await wait(1);return}}
 if(m.st=='gel'){if(rnd()<.25||g[1]=='Fire'){m.st=null;paint();say(`${m.name} thawed out.`);await wait(.7)}else{hero(a,1);say(`${m.name} is frozen solid.`);await wait(1);return}}
 if(m.flinch){m.flinch=false;hero(a,1);say(`${m.name} flinched.`);await wait(.9);return}if(m.st=='par'&&rnd()<.25){hero(a,1);burst(a.mid,'#ffd23a',16,2,4);say(`${m.name} can't move.`);await wait(.9);return}
 if(m.cn){if(--m.cn<=0){m.cn=0;say(`${m.name} is no longer confused.`);await wait(.7)}else{hero(a,1);burst(a.mid,'#ffd257',10,1.4,3);say(`${m.name} is confused.`);await wait(.7);if(rnd()<.33){const d=Math.max(1,Math.floor((22*40*stat(m,'at')/stat(m,'de')/50+2)*rnd(.85,1)));m.hp=Math.max(0,m.hp-d);a.flash();number(m,'-'+d);paint();say(`${m.name} hit itself in its confusion.`);sfx('hit');await wait(.9);if(m.hp<=0)await fall(m);return}}}
 const v=m.mv.find(q=>q.k==k);if(v)v.pp--;if(ab(m)=='sonambulo'&&!m.sn)m.woke=1;command(s);
 if(t&&t.out){const l=field(1-s);if(!l.length)return;t=l[0]}
 if(!t){hero(a,s?1:-1);say(`${m.name} uses ${g[0]}.`);if(ef.protege){m.guard=true;if(FX.temEu(k))FX.eu(S.fx,{c:GM.fx},{at:a},k,g);else sfx('guard');const d=new T.Mesh(new T.SphereGeometry(a.h*.9,28,18),new T.MeshBasicMaterial({color:hdr('#cfe6ff',1.6),transparent:true,opacity:.22,depthWrite:false,blending:T.AdditiveBlending}));d.position.copy(a.mid);GM.fx.add(d);S.domes.push(d);await tween(.5,q=>d.scale.setScalar(.5+.5*q));await wait(.5)}else{await wait(.3);if(FX.temEu(k))await FX.eu(S.fx,{c:GM.fx},{at:a},k,g);else await wait(.5);await effects(m,null,k,0)}return}
 const b=t.act;await turn(a,face(a,b),.01);hero(a,s?1:-1);say(`${m.name} uses ${g[0]}.`);
 const miss=g[4]&&ab(m)!='olho'&&rnd(100)>=g[4],hits=ef.multi?2+(rnd(3)|0):1;let dealt=0;await wait(.25);await ANI.prep({m:{n:m.n},at:a,l:!s});if(S.over)return;
 if(miss){duel(a,b);a.vira(b.x,b.z);const d=b.o.position.clone().sub(a.home).setY(0).normalize();if(g[2]=='f')tween(.3,q=>a.o.position.copy(a.home).addScaledVector(d,1.4*Math.sin(q*PI)));else await beam(a.mid,b.mid.add(P3(d.z*1.7,.5,-d.x*1.7)),c);await tween(.34,q=>b.o.position.copy(b.home).addScaledVector(P3(d.z,0,-d.x),-Math.sin(q*PI)*.95));number(t,'Missed');say(`${t.name} got out of the way.`);await wait(.8)}
 else{duel(a,b);await play(k,a,b,g);if(!S)return;if(g[2]=='s'){victim(a,b);if(t.guard){number(t,'Blocked');await wait(.8)}else await wait(.2)}else{for(let h=0;h<hits&&!t.out&&t.hp>0;h++)dealt+=await hitOne(m,t,k);if(hits>1&&dealt){say(`It hit ${hits} times.`);await wait(.6)}if(t.hp>0&&dealt)await after(m,t,k);if(t.hp<=0&&!t.out)await fall(t)}}
 a.o.position.copy(a.home);a.o.rotation.y=a.ry0;a.dy=0;
 if(!miss)await effects(m,t,k,dealt);await wait(.12)}
/* ---------- Stellar Form ---------- */
async function stellar(m){const a=m.act,s=a.side;S.side[s].sf=true;cine(true);command(s);say(s?`${who(s)} calls on the stars. ${m.name} answers.`:`The sky answers ${m.name}.`);sfx('stellar');hero(a,s?1:-1,1.1,0);const c=GM.camPos;GM.orbit={c:a.mid,r:2.4+a.h*1.9,ang:Math.atan2(c.x-a.o.position.x,c.z-a.o.position.z),spd:.7,h:Math.max(.45,a.h*.45+a.lift)};GM.focus=a;
 const bm=new T.Mesh(new T.CylinderGeometry(.9,.55,60,32,1,true),new T.MeshBasicMaterial({color:hdr('#9fdcff',2.2),transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false}));bm.position.copy(a.o.position).setY(30);GM.fx.add(bm);L0.color.set('#8fd8ff');L0.position.copy(a.mid).add(P3(0,.8,0));const nb=GM.SK.nb,n0=nb.value;
 /* the cutscene of A Sky of Memories. With reduced motion the change happens in the arena instead */
 const film=!RM&&!GM.skip,S0=S;
 await tween(film?.9:1.9,k=>{GM.dim=k;bm.material.opacity=.2*k;L0.intensity=60*k;a.glow(2.2,3,4,k*k);a.o.scale.setScalar(1+.06*Math.sin(k*PI*3)*k);nb.value=n0+(.9-n0)*k;if(rnd()<.8)burst(a.o.position.clone().add(P3(rnd(-1.2,1.2),rnd(.1,.4),rnd(-1.2,1.2))),'#bfe8ff',1,.5,4)},k=>k);
 CU.uFlash.value=1;a.o.scale.setScalar(1);a.wake(m.n+300);GM.reflect(a,S.arena.id);GM.effects.constellation(a,COL(SF.F[m.n][0][0]),true);a.glow(2.2,3,4,1);m.sf=true;m.ty=SF.F[m.n][0].slice();m.c=GM.stats(m.n+300);if(film){GM.orbit&&(GM.orbit.spd=.34);await GM.cutscene(()=>SFC(m.n,m.sh));if(S!==S0)return}else sfx('big');GM.shake=film?.08:.2;GM.hype(1);sfx('cheer');burst(a.mid,'#9fe8ff',24,4.6,3);burst(a.mid,'#b98cff',16,3.4,3);if(GM.orbit){GM.orbit.ang=a.o.rotation.y-.75;GM.orbit.spd=.34;GM.orbit.r=2.9+a.h*2.1;GM.orbit.c=a.mid}
 await tween(.6,k=>{CU.uFlash.value=1-k;a.glow(2.2,3,4,1-k)});paint();say(`${m.name} takes its Stellar Form.`);await tween(2.5,k=>{GM.dim=1-k;bm.material.opacity=.2*(1-k);L0.intensity=60*(1-k);a.o.scale.setScalar(1);nb.value=.9+(Math.max(n0,.45)-.9)*k},io);GM.fx.remove(bm);L0.intensity=0;GM.dim=0;GM.orbit=null}
/* ---------- the opponent ---------- */
function ai(m){const sk=S.skill;if(rnd()>sk){const L=moves(m).filter(v=>v.pp>0);if(L.length){const v=L[rnd(L.length)|0],g=G[v.k],f=field(0);return{m,k:v.k,t:g[2]!='s'||g[6].al||g[6].st?f[rnd(f.length)|0]:null}}}let best=null,bs=-1;for(const v of moves(m))if(v.pp>0){const g=G[v.k],ef=g[6];if(g[2]!='s')for(const t of field(0)){let s=Math.min(1.2,avg(m,t,v.k)/t.hp)*rnd(.8,1.2)+(avg(m,t,v.k)>=t.hp?.5:0)+(ef.pri&&t.hp<t.max*.2?.3:0);if(s>bs){bs=s;best={m,k:v.k,t}}}
  else{let s=ef.cura?(m.hp<m.max*.45?.9:0):ef.protege?.08:ef.me?(m.sg[ef.me[0]]<2&&m.hp>m.max*.6?.42:.05):.22,t=null;if(ef.st||ef.al){t=field(0).sort((a,b)=>b.hp-a.hp)[0];if(ef.st&&t.st)s=0;else if(ef.st)s=.45;else if(t.sg[ef.al[0]]<-1)s=.04}s*=rnd(.6,1.3);if(s>bs){bs=s;best={m,k:v.k,t}}}}return best||{m,k:'desespero',t:field(0)[0]}}
/* ---------- rounds ---------- */
async function plan(){GM.skip=false;/* skipping ends with the intro, even when the tap came late */const L=S.side[0].field.map((m,i)=>[m,i]).filter(q=>q[0]&&!q[0].out),out=[];S.armed=false;for(let j=0;j<L.length;){const r=await choose(L[j][0],j==0,out.map(o=>o.sw).filter(Boolean));if(!S)return[];if(r.back){j--;out.pop();S.armed=out.some(o=>o.sf);continue}if(r.sf)S.armed=true;out.push(r);j++}return out}
async function endTurn(m){const h=ab(m),heal=async(n,t)=>{if(m.hp>=m.max)return;m.hp=Math.min(m.max,m.hp+Math.max(1,Math.floor(n)));hero(m.act,1);burst(m.act.mid,'#8ff0a8',14,1.5,3);sfx('up');paint();say(t);await wait(.8)};
 if(h=='sonambulo'){if(m.sn){if(--m.sn<=0){m.sn=0;doze(m,0);hero(m.act,1);say(`${m.name} woke up.`);await wait(.8)}}else if(m.woke){m.woke=0;m.sn=3;doze(m,1);hero(m.act,1);say(`${m.name} yawned and fell asleep.`);await wait(.9)}}
 else if(h=='folego'&&m.hp<m.max/2)await heal(m.max/16,`${m.name} gets its second wind.`);else if(h=='sorte'&&m.st&&rnd()<.3){m.st=null;doze(m,0);paint();say(`${m.name}'s ${abN(m)} shook it off.`);await wait(.8)}
 if(m.it=='broa')await heal(m.max/16,`${m.name} nibbles its Corn Bread.`)}
async function battle(){while(S&&!S.over){cine(false);wide();paint();const mine=await plan();if(!S)return;S.n++;const ord=[...mine,...field(1).map(ai)];cine(true);
  for(const o of ord.filter(o=>o.sw))await swap(sideOf(o.m),S.side[0].field.indexOf(o.m),o.sw);
  for(const o of mine)if(o.sf&&!o.m.out)await stellar(o.m);if(S.n>=2&&!S.side[1].sf){const f=field(1).find(m=>SF.F[m.n]);if(f)await stellar(f)}
  const pr=o=>(G[o.k][6].pri?1:0)+(G[o.k][6].protege?3:0);for(const o of ord.filter(o=>!o.sw).map(o=>({o,r:rnd()})).sort((x,y)=>pr(y.o)-pr(x.o)||stat(y.o.m,'ve')-stat(x.o.m,'ve')||x.r-y.r).map(q=>q.o)){if(!S)return;await act(o);if(!S)return;if(!alive(0).length||!alive(1).length)break}
  S.domes.forEach(d=>GM.fx.remove(d));S.domes=[];for(const s of[0,1])for(const m of S.side[s].team){m.guard=m.flinch=false}
  if(alive(0).length&&alive(1).length)for(const s of[0,1])for(const m of field(s))await endTurn(m);
  if(alive(0).length&&alive(1).length)for(const s of[0,1])for(const m of field(s))if(m.st=='que'||m.st=='ven'){m.hp=Math.max(0,m.hp-Math.max(1,Math.floor(m.max/(m.st=='que'?16:8))));hero(m.act,1);m.act.flash();burst(m.act.mid,STN[m.st][2],14,1.6,3);paint();say(`${m.name} is hurt by its ${m.st=='que'?'burn':'poison'}.`);sfx('hit');await wait(.9);if(m.hp<=0)await fall(m)}
  if(!S)return;if(!alive(1).length)return finale(true);if(!alive(0).length)return finale(false);
  for(const s of[1,0])for(let i=0;i<S.side[s].field.length;i++){const m=S.side[s].field[i];if(!m||!m.out)continue;leave(m);S.side[s].field[i]=null;const b=bench(s);if(!b.length)continue;let c=b[0];if(!s&&b.length>1){cine(false);wide();paint();c=await pickBench('Who goes in next?',b);if(!S)return}await swap(s,i,c)}}}
async function finale(win){S.over=true;cine(true);paint();if(S.event)GM.events.finish(S.event,win);else if(S.cup)GM.cup.advance(S.cup,win);else{const R=GM.save,id=S.arena.id,r=R.rec[id]??={w:0,l:0};if(S.boss&&win)r.clear=1;if(win){r.w++;R.won++;R.streak++;R.best=Math.max(R.best,R.streak)}else{r.l++;R.streak=0}GM.store()}const s=win?0:1,w=field(s)[0];S.tr[s].act({ar:[-2.7,0,.2],al:[-2.7,0,-.2]},99);say(win?`${who(1)} is out of Stellamon. ${who(0)} wins the match.`:`${who(0)} is out of Stellamon. ${who(1)} wins the match.`);GM.music(win?'venceu':null,false,.4);GM.hype(1);sfx('cheer');const loser=S.tr[1-s],winner=S.tr[s];
 loser.act({hd:[.52,0,.09],ar:[-.2,0,.06],al:[-.2,0,-.06]},99);
 if(win)confetti();
 if(w){hero(w.act,1,1.5,0);const c=GM.camPos,p=w.act.o.position;GM.orbit={c:w.act.mid,r:3.4+w.act.h*1.8,ang:Math.atan2(c.x-p.x,c.z-p.z),spd:.32,h:1.2};GM.focus=w.act}await wait(1.65);if(!S)return;
 const q=loser.o.position,d=s?1:-1;
 cut(P3(-1.35*d,1.65,q.z-d*3.7),P3(0,1.6,q.z),31,.6);
 if(!RM)await tween(1.36,k=>{
  loser.o.rotation.x=-d*.24*Math.sin(PI*k);
  loser.act({hd:[.46,.21*Math.sin(k*PI*3),0],ar:[-.42,0,.2],al:[-.1,0,-.1]},3)
 },io);
 if(!S)return;
 const p=winner.o.position;cut(P3(p.x+1.8,1.5,p.z+(s?3.4:-3.4)),P3(0,1.75,p.z),30,1);GM.hype(1);
 if(!RM)await tween(1.65,k=>{
  const jump=Math.abs(Math.sin(k*PI*2));
  p.y=.46+jump*.29;
  winner.act({ar:[-2.35-.52*jump,0,.43],al:[-1.4-1.28*jump,0,-.45],hd:[-.12,.2*Math.sin(PI*2*k),0]},3)
 },io);
 if(!S)return;
 GM.effects.celebrate(S,s);GM.ease(P3(.35,2.13,p.z+(s?7:-7)),P3(0,1.1,p.z),38,3,.12);
 await wait(1.68);if(S)GM.result(win,S)}
GM.confetti=()=>confetti();
function confetti(){const N=240,m=new T.InstancedMesh(new T.PlaneGeometry(.13,.2),new T.MeshBasicMaterial({side:T.DoubleSide,fog:false}),N),o=new T.Object3D,L=[];for(let i=0;i<N;i++){L.push({p:P3(rnd(-10,10),rnd(6,15),rnd(-11,11)),r:P3(rnd(6),rnd(6),rnd(6)),v:rnd(.9,2.2),w:rnd(2,6)});m.setColorAt(i,hdr(['#f2b01e','#e8586a','#3aa7c9','#fdfdff','#7ac77f','#b98cff'][i%6],1.5))}m.frustumCulled=false;m.userData.up=dt=>{L.forEach((s,i)=>{s.p.y-=s.v*dt;s.p.x+=Math.sin(GM.clock()*1.3+i)*dt*.5;s.r.x+=s.w*dt;s.r.z+=s.w*.6*dt;if(s.p.y<.05)s.p.y=rnd(9,14);o.position.copy(s.p);o.rotation.set(s.r.x,s.r.y,s.r.z);o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.instanceMatrix.needsUpdate=true};GM.fx.add(m);if(S)S.conf=m}
/* ---------- start and end ---------- */
GM.ups.add(dt=>{if(!S)return;GM.effects.idle(S);S.acts.forEach(a=>a.up(dt));S.fx.up(dt);if(S.fx.tr){GM.shake=Math.max(GM.shake,S.fx.tr*.35);S.fx.tr=0}S.tr.forEach(t=>t.up(dt))});
async function walkOn(st,s){
 if(GM.skip)return;
 const t=st.tr[s],p=t.o.position,d=s?1:-1,z=p.z,label=$('#introName');
 label.hidden=false;label.dataset.side=s;
 label.innerHTML=`<small>${s?st.foe.rank||'Challenger':'Your trainer'}</small>${who(s)}`;
 say(s?st.arena.n:'Ready for battle');
 cut(P3(2.6*d,.85,z+d*4.4),P3(0,1.53,z),32,.24);
 GM.hype(st.boss?.95:.64);
 if(!RM){
  GM.ease(P3(-.86*d,1.68,z+d*3.1),P3(0,1.79,z),30,1.35,.4);
  await tween(1.42,k=>{
   const step=Math.sin(k*4*PI);
   p.z=z-d*(1-k)*4.88;p.y=.46+.075*Math.abs(step);t.at.v=2.8;
   t.act({ar:[step*.54,0,.12],al:[-step*.54,0,-.12],hd:[0,.16*(1-k),0]},.3)
  },io);
  if(S!==st)return
 }
 t.at.v=0;t.act(st.boss&&s?{ar:[-2.24,0,.78],al:[-.44,0,-.74],hd:[.12,0,0]}:{ar:[-1.42,0,.25],al:[-.23,0,-.38],hd:[-.1,.18,0]},1.42);
 await wait(1.13);label.hidden=true
}
GM.quit=()=>{$('#versus').hidden=true;$('#introName').hidden=true;if(!S)return;const s=S;S=null;GM.stopTweens();GM.inBattle=false;GM.slow(1);GM.dim=0;GM.orbit=GM.follow=GM.focus=null;s.acts.forEach(a=>a.drop());s.tr?.forEach(t=>t.drop());GM.fx.children.slice().forEach(c=>{c.userData.cleanup?.();GM.fx.remove(c)});$('#row').innerHTML=$('#extra').innerHTML='';$('#pick').hidden=true;cine(false);stageEl.classList.remove('intro');GM.crowd(0);L0.intensity=L1.intensity=0;CU.uFlash.value=0;GM.skip=false;ren.toneMappingExposure=1;GM.fxT=1;document.querySelectorAll('.veil').forEach(v=>v.remove())};
/* the series: four trainers, then whoever runs the arena. Teams are fixed for each trainer, built around the ones Bruno gave them */
const fin=n=>{const l=LIN.find(q=>q.includes(n));let f=l?l[l.length-1]:n;return ROSTER.includes(f)?f:null},seed=s=>{let q=0;for(const c of s)q=(q*31+c.charCodeAt(0))%2147483647;q=q||7;return()=>(q=(q*16807)%2147483647)/2147483647};
const squad=(ar,key,base)=>{const R_=seed(ar.id+key),T_=[];for(const n of base){const f=fin(n);if(f&&!T_.includes(f))T_.push(f)}const pool=ROSTER.filter(n=>!LEGENDS.has(n)&&!T_.includes(n)&&B[n][1].some(t=>ar.types.includes(t))).sort((a,b)=>a-b);while(T_.length<6&&pool.length)T_.push(pool.splice(R_()*pool.length|0,1)[0]);return T_};
GM.foes=ar=>ar.foes??=[...ar.crew.map(([id,name,base],i)=>({id,name,rank:'',team:squad(ar,name,base),skill:[.35,.55,.7,.82][i],items:[0,0,1,2][i],sf:i>2})),{id:ar.boss,name:GM.TR[ar.boss].n,rank:ar.rank,team:squad(ar,'boss',ar.team),skill:.95,items:3,sf:true,boss:true}];
GM.start=async(arena,team,round,cup=null,event=null)=>{const foe=event?event.foe:cup?GM.cup.opponent(cup):GM.foes(arena)[round],dbl=arena.mode=='Doubles',me=team.map(mon),N=me.length,ik=Object.keys(ITEMS).sort(()=>Math.random()-.5),f0=foe.team.slice().sort(()=>Math.random()-.5),sfm=foe.sf&&f0.find(n=>SF.F[n]);let f=f0.slice(0,N);if(sfm&&!f.includes(sfm))f[N-1]=sfm;if(!cup&&!event&&arena.id=='sky'&&foe.boss&&!f.includes(28))f[0]=28;const them=f.map((n,i)=>mon({n,it:i<foe.items?ik[i]:null}));
 if(event?.mode==='giant'){
  const giant=them[0];giant.giant=true;giant.max*=3;giant.hp=giant.max
 }
 if(event?.mode==='tower')for(const m of them){m.max=Math.round(m.max*(1+.035*Math.min(20,event.index)));m.hp=m.max}
 const trainer=cup?.trainer??GM.save.trainer;const ids=[...me,...them].map(m=>m.n);await GM.load(...ids,trainer,foe.id);GM.build(arena.id);GM.theme(GM.THEME[arena.id]);
 const st=S={event,cup,arena,foe,round,boss:!!foe.boss,skill:foe.skill,double:dbl,n:0,over:false,acts:new Set,domes:[],armed:false,fx:{up(){},cam:null,foca:null,tr:0},side:[{tr:trainer,team:me,field:dbl?[null,null]:[null],sf:false},{tr:foe.id,team:them,field:dbl?[null,null]:[null],sf:!foe.sf}]};GM.fxT=1.15;S.tr=[new GM.Person(trainer,0,.46,9.6,PI),new GM.Person(foe.id,0,.46,-9.6,0)];S.tr.forEach(t=>cena.add(t.o));GM.inBattle=true;
 $('#n0').textContent=who(0);$('#n1').textContent=(foe.rank+' '+foe.name).trim();$('#p0').dataset.k=$('#p1').dataset.k='';$('#p0').innerHTML=$('#p1').innerHTML='';GM.music(foe.boss?arena.mus:'treinador');GM.crowd(.05);
 cine(true);stageEl.classList.add('intro');cut(P3(0,24,38),P3(0,2,-4),42,.15);GM.ease(P3(0,7.4,23),P3(0,2,-7),38,round&&!foe.boss?.9:.55,.2);GM.shade(0,.8);say(event?event.title:cup?`Island Cup · ${GM.cup.rounds[round]} · ${arena.n}`:foe.boss?`${arena.n}. The last battle.`:`${arena.n}. Battle ${round+1} of 5.`);await wait(round&&!foe.boss?2.2:3.9);if(S!==st)return;
 if(!GM.skip){
  GM.showcase.versus(st);await wait(1.48);$('#versus').hidden=true;if(S!==st)return
 }
 await walkOn(st,1);if(S!==st)return;
 for(let i=0;i<(dbl?2:1);i++){say(`${foe.name} sends out ${them[i].name}.`);await enter(1,i,them[i]);await wait(1.1);if(S!==st)return}
 await walkOn(st,0);if(S!==st)return;
 for(let i=0;i<(dbl?2:1);i++){say(`Go, ${me[i].name}.`);await enter(0,i,me[i]);await wait(1);if(S!==st)return}
 if(GM.skip){GM.skip=false;cut(...CAM(),36,.32);S.acts.forEach(q=>q.o.scale.setScalar(1))}paint();for(const s of[1,0])for(const m of field(s)){await arrive(m);if(S!==st)return}stageEl.classList.remove('intro');battle().catch(e=>{console.error(e)})};
GM.tryMove=k=>{const a=S.side[0].field[0].act,b=S.side[1].field[0].act;duel(a,b);return play(k,a,b,G[k])};
GM.battleState=()=>S;
})();
