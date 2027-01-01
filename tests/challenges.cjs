// Run from the repository root with node --test tests/challenges.cjs
const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const source=fs.readFileSync('challenges.js','utf8');
function setup(){
 const A=Array.from({length:12},(_,i)=>({id:i,mode:'Doubles'}));
 const save={team:[{n:2},{n:3},{n:4}],runs:{gate:3},rec:{gate:{w:3}}};
 const GM={save,ARENAS:A,$:()=>null,store(){},LEGENDS:new Set([1,2]),foes:a=>Array.from({length:5},(_,i)=>({id:i,team:[1,2,3]}))};
 const roster=[1,2,3,4,5,6,7,8,9];
 const B=Object.fromEntries(roster.map(n=>[n,['name',[n<5?'Water':'Grass']]]));
 B[147]=['Giant',['Water']];
 vm.runInNewContext(source,{GM,ROSTER:roster,B,TT:{Water:[],Grass:[]}});
 return {events:GM.events,save,home:A[1],B}
}
test('rental and type drafts respect eligibility and leave regular parties alone',()=>{
 const {events,save,home,B}=setup();
 const initial=JSON.stringify(save.team);
 for(let i=0;i<100;i++){
  const party=events.run('rental',home).team;
  assert.equal(party.length,6);
  assert.equal(new Set(party.map(t=>t.n)).size,6);
  assert.ok(party.filter(t=>t.n<=2).length<=1);
  const type=events.run('type',home,'Water').team;
  assert.equal(type.length,3);assert.ok(type.every(t=>B[t.n][1].includes('Water')))
 }
 assert.equal(JSON.stringify(save.team),initial);assert.equal(home.mode,'Doubles')
});
test('tower scales, retains personal best and resets on defeat',()=>{
 const {events,home,save}=setup();
 for(let i=0;i<15;i++){
  const e=events.run('tower',home);
  assert.equal(e.index,i);assert.ok(e.foe.skill<=1);events.finish(e,true)
 }
 events.finish(events.run('tower',home),false);
 assert.equal(events.records.best,15);assert.equal(events.records.tower,0);
 assert.deepEqual(save.runs,{gate:3});assert.deepEqual(save.rec,{gate:{w:3}})
});
test('only the final awards a Champion Cup',()=>{
 const {events,home}=setup();
 for(const id of [0,5,10,11]){
  const e=events.run('champ',home);assert.equal(e.arena.id,id);
  assert.equal(events.records.wins.champ,undefined);events.finish(e,true)
 }
 assert.equal(events.records.wins.champ,1);assert.equal(events.records.champ,0)
});
test('giants are solo, cannot transform and cannot hold items',()=>{
 const {events,home}=setup();
 const e=events.run('giant',home);
 assert.equal(e.arena.mode,'Singles');assert.equal(e.foe.team.length,1);
 assert.equal(e.foe.sf,false);assert.equal(e.foe.items,0)
});
