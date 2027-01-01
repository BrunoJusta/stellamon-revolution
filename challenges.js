/* Side competitions never write to the arena ladder or replace the saved party. */
GM.events=(()=>{
 const {$,save,ARENAS:A}=GM, modal=$('#pick');
 const records=save.events??={tower:0,best:0,champ:0,wins:{}};
 const modes={
  tower:['Battle Tower','Climb until you lose. Stronger opposition on every floor.'],
  rental:['Rental Battles','Draft three from six loaned Stellamon. Your team stays intact.'],
  type:['Type Challenge','Pick one type. All three partners must share it.'],
  champ:['Champion Cup','Defeat Edgar, Gustavo, Rita and André in succession.'],
  giant:['Boss Battles','Three against one giant. At half health it sheds status and gains power.']
 };
 const shuffle=list=>{
  const pool=[...list];
  for(let i=pool.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}
  return pool
 };
 function draft(type){
  const pool=shuffle(ROSTER.filter(n=>!type||B[n][1].includes(type)));
  let legendary=false;
  return pool.filter(n=>!GM.LEGENDS.has(n)||(!legendary&&(legendary=true))).slice(0,6).map(n=>({n}))
 }
 const types=Object.keys(TT).filter(type=>{
  const pool=ROSTER.filter(n=>B[n][1].includes(type));
  return pool.filter(n=>!GM.LEGENDS.has(n)).length+Number(pool.some(n=>GM.LEGENDS.has(n)))>=3
 });
 function run(mode,home,type=types[0]){
  const index=mode==='tower'?records.tower:mode==='champ'?records.champ:0;
  const arena=mode==='champ'?A[[0,5,10,11][index]]:mode==='tower'?A[index%A.length]:home;
  const foe={...GM.foes(arena)[mode==='tower'?Math.min(4,index):4]};
  const event={mode,index,title:modes[mode][0],arena:{...arena,mode:'Singles'},foe,team:save.team};
  if(mode==='tower'){
   foe.skill=Math.min(1,.38+index*.085);foe.items=Math.min(3,index);foe.sf=index>=2;
   event.title+=' · Floor '+(index+1)
  }
  if(mode==='champ')event.title+=' · '+(index+1)+' / 4';
  if(mode==='type'){event.title+=' · '+type;event.team=draft(type)}
  if(mode==='rental')event.team=draft();
  if(mode==='giant'){
   const n=[146,147,148,149,150,151,174,175,176,201][A.indexOf(arena)%10];
   foe.team=[n];foe.items=0;foe.sf=false;event.title+=' · '+B[n][0]
  }
  return event
 }
 function finish(e,win){
  if(e.mode==='tower'){
   records.tower=win?e.index+1:0;records.best=Math.max(records.best,records.tower)
  }
  if(e.mode==='champ')records.champ=win?(e.index+1)%4:0;
  if(win&&(e.mode!=='champ'||e.index===3))records.wins[e.mode]=(records.wins[e.mode]||0)+1;
  GM.store()
 }
 function open(home,start){
  modal.hidden=false;modal.onclick=null;
  modal.innerHTML=`<section class="sheet gl challenges" role="dialog" aria-label="Challenges">
   <div class="eyebrow">Singles &nbsp; / &nbsp; ${home.n}</div><h2>Choose your challenge</h2>
   <div class="modes">${Object.entries(modes).map(([k,[name,desc]],i)=>`
    <button class="gl" data-mode="${k}" ${save.team.length<3&&!['rental','type'].includes(k)?'disabled':''}>
     <small>0${i+1} &nbsp; / &nbsp; ${k==='tower'?'Floor '+(records.tower+1)+' · Best '+records.best:k==='champ'?'Round '+(records.champ+1)+' of 4':(records.wins[k]||0)+' wins'}</small>
     ${GM.face([49,128,150,159,146][i],158)}<b>${name}</b><span>${desc}</span></button>`).join('')}</div>
    <label>Type Challenge rentals &nbsp; <select id="typeDraft">${types.map(t=>'<option>'+t+'</option>').join('')}</select></label>
    <p>${save.team.length<3?'Add three to your team to unlock all challenges.':'Tower and Champion Cup progress is saved after every battle.'}</p>
    <button class="gl sm" data-back>Back</button></section>`;
  modal.querySelector('[data-back]').onclick=()=>{modal.hidden=true;$('#challenge').focus()};
  modal.querySelectorAll('[data-mode]').forEach(b=>b.onclick=e=>{
   e.stopPropagation();start(run(b.dataset.mode,home,$('#typeDraft').value))
  });
  modal.querySelector('button:enabled').focus()
 }
 return {open,finish,run,records,modes}
})();
