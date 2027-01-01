/* Each participant uses the leader and roster of their home arena.
   Rows are saved by arena id. The first slot is always the player. */
GM.cup=(()=>{
 const save=GM.save,arenas=GM.ARENAS,home=id=>arenas.find(a=>a.id===id);
 const rounds=['Quarter-finals','Semi-finals','Final'];
 const name=id=>id==='you'?'You':id?GM.TR[home(id).boss].n:'—';
 function create(arena){
  const pool=arenas.filter(a=>a.boss!==save.trainer);
  const draw=['you'];
  while(draw.length<8)draw.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0].id);
  return {arena:arena.id,trainer:save.trainer,rows:[draw],out:false}
 }
 function advance(c,win){
  if(c.out||c.rows.length>=4)return;
  const row=c.rows.at(-1),next=[win?'you':row[1]];
  // Resolve the other matches once. Eliminated players keep the last bracket.
  for(let i=2;i<row.length;i+=2)next.push(row[i+(Math.random()<.5?0:1)]);
  c.rows.push(next);
  c.out=!win;
  if(win&&next.length===1){
   save.cups??={};
   save.cups[c.arena]=(save.cups[c.arena]||0)+1
  }
  GM.store()
 }
 function opponent(c){
  const a=home(c.rows.at(-1)[1]),round=c.rows.length-1;
  return {...GM.foes(a)[4],rank:a.rank,skill:[.71,.85,.98][round],items:round+1}
 }
 function show(arena,onPlay){
  const P=GM.$('#pick');
  if(!save.cup)save.cup=create(arena);
  const c=save.cup,a=home(c.arena),r=c.rows.length-1,done=c.out||r===3;
  const need=a.mode==='Singles'?3:4,ok=save.team.length>=need;
  P.onclick=null;P.hidden=false;
  P.innerHTML=`<section class="sheet gl bracket" role="dialog" aria-label="Island Cup">
   <div class="eyebrow">Island Cup &nbsp; / &nbsp; ${a.n} &nbsp; / &nbsp; ${a.mode} &nbsp; / &nbsp; ${save.cups?.[a.id]||0} trophies</div>
   <h2>${c.out?'Eliminated in the '+rounds[r-1].toLowerCase():done?'Island Cup champion':rounds[r]}</h2>
   <div class="draw">${[...rounds,'Champion'].map((title,i)=>`<section><b>${title}</b>${Array.from({length:Math.max(1,4>>i)},(_,j)=>{
     const pair=c.rows[i]?.slice(2*j,2*j+2)||Array(i===3?1:2).fill(null);
     return `<div>${pair.map(id=>`<span class="${id==='you'?'mine':''} ${c.rows[i+1]&&c.rows[i+1][j]!==id?'lost':''}">${name(id)}${id&&c.rows[i+1]?.[j]===id?' ✓':''}</span>`).join('')}</div>`
    }).join('')}</section>`).join('')}</div>
   <p>${done?'Start a new draw at '+arena.n+'.':ok?'One loss ends your run. Other matches are simulated.':'Add '+need+' Stellamon to your team first.'}</p>
   <div class="two"><button class="gl sm" data-back>Back</button><button class="go sm" data-play ${!done&&!ok?'disabled':''}>${done?'New draw':'Pick team'}</button></div></section>`;
  P.querySelector('[data-back]').onclick=()=>{P.hidden=true;if(!r&&!c.started)save.cup=null;GM.store();GM.$('#cup').focus()};
  const play=P.querySelector('[data-play]');
  play.onclick=e=>{e.stopPropagation();
   if(done){save.cup=null;show(arena,onPlay);return}
   c.started=true;GM.store();P.hidden=true;onPlay(a,c)
  };
  P.querySelector(ok||done?'[data-play]':'[data-back]').focus()
 }
 return {show,advance,opponent,rounds}
})();
