GM.lobby=(()=>{
 const {$,save}=GM,root=$('#lobby');
 const icons={
  team:'M5 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6M19 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6M9 10a3 3 0 1 0 6 0 3 3 0 0 0-6 0M6 20a6 6 0 0 1 12 0ZM2 17v-2q0-3 4-3M22 17v-2q0-3-4-3',
  pass:'M2 5h20v14H2zM5 16q3-5 6 0M6 10a2 2 0 1 0 4 0 2 2 0 0 0-4 0M14 10h5M14 14h3',
  hall:'M6 3h12v5a6 6 0 0 1-12 0ZM6 5H2q0 7 6 6m10-6h4q0 7-6 6M12 14v6m-5 1h10',
  sound:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 5q7 7 0 14',
  muted:'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6'
 };
 const icon=k=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[k]}"/></svg>`;
 const labels={team:'My team',pass:'Battle pass',hall:'Trophies'};
 const close=()=>{root.hidden=true;$('#menu').inert=false;$('.s-map').inert=false};
 function open(arena){
  const cleared=Object.values(save.rec).filter(r=>r.clear).length;
  const wins=Object.values(save.cups||{}).reduce((a,b)=>a+b,0);
  const cards=[
   ['map','Arena Series',arena.n,6,cleared+' / 12 arenas'],
   ['cup','Island Cup','Knockout',159,wins+' trophies'],
   ['challenge','Challenges','Special modes',146,'5 ways to play']
  ];
  root.innerHTML=`<header><div class="player">${GM.face(save.team[0]?.n||28,64)}<div><small>TRAINER</small><b>${GM.TR[save.trainer].n}</b></div></div>
   <div class="record">★ &nbsp; ${save.won} wins &nbsp; · &nbsp; Best streak ${save.best}</div></header>
   <h1>Battle <em>Lobby</em></h1>
   <div class="tiles">${cards.map(([id,label,tag,n,meta],i)=>`<button data-action="${id}"><small>${tag}</small><i class="flare">✦</i>${GM.face(n,235)}<strong>${label}</strong><span>${meta}</span></button>`).join('')}</div>
   <footer>${Object.keys(labels).map(k=>`<button data-action="${k}">${icon(k)}${labels[k]}</button>`).join('')}<button data-action="sound"></button></footer>`;
  sound();root.hidden=false;$('#menu').inert=true;$('.s-map').inert=true;
  root.querySelector('button').focus({preventScroll:true})
 }
 function sound(){root.querySelector('[data-action=sound]').innerHTML=icon(save.sound?'sound':'muted')+(save.sound?'Sound on':'Sound off')}
 root.onclick=e=>{
  const id=e.target.closest('button')?.dataset.action;if(!id)return;
  if(id==='sound'){$('#snd').click();sound();return}
  close();GM.sfx('ui');
  if(id==='map')$('#fight').focus({preventScroll:true});
  else if(id==='challenge'||id==='cup')$('#'+id).click();
  else GM.go(id)
 };
 root.onkeydown=e=>{
  const buttons=[...root.querySelectorAll('button')],i=buttons.indexOf(document.activeElement);
  if(e.key==='Escape'){close();$('#lobbyOpen').focus();return}
  const keys={ArrowRight:i+1,ArrowLeft:i-1,ArrowUp:i>=3?Math.min(i-3,2):i,ArrowDown:i<3?i+3:i,Tab:i+(e.shiftKey?-1:1)};
  if(keys[e.key]===undefined)return;
  e.preventDefault();buttons[(keys[e.key]+buttons.length)%buttons.length].focus({preventScroll:true})
 };
 return {open,close}
})();
