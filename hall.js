GM.gallery=(()=>{
 const {$,P3,save}=GM;
 let index=0,items=[];
 function build(root){
  const modes=GM.events.modes,r=GM.events.records;
  items=GM.ARENAS.map(a=>[a.n,Number(!!save.rec[a.id]?.clear)+(save.cups?.[a.id]||0),'Arena clear and Island Cups'])
   .concat(Object.entries(modes).map(([id,[label]])=>[label,r.wins[id]||0,id==='tower'?'Highest floor cleared · '+r.best:'Challenge victories']));
  const gold=new T.MeshStandardMaterial({color:0xffb637,metalness:.42,roughness:.27,emissive:0x522500});
  const navy=new T.MeshStandardMaterial({color:0x141d41});
  const trim=new T.MeshBasicMaterial({color:0x75edff});
  function put(g,m,x,y,z){const obj=new T.Mesh(g,m);obj.position.set(x,y,z);root.add(obj);return obj}
  put(new T.CylinderGeometry(23,23,.4,64),navy,0,-.2,0);
  put(new T.CylinderGeometry(19,19,14,64,1,true),new T.MeshStandardMaterial({color:0x141a3e,side:T.DoubleSide}),0,5,0);
  for(const y of [.12,5,5.25])put(new T.TorusGeometry(17,.06,6,64),trim,0,y,0).rotation.x=PI/2;
  items.forEach(([,count],i)=>{
   const a=i*PI*2/items.length,x=Math.sin(a)*13,z=Math.cos(a)*13,m=count?gold:new T.MeshStandardMaterial({color:0x8497c7,emissive:0x1b2743});
   for(const [w,h,y,mat] of [[1.48,1.3,.65,navy],[1.51,.06,1.31,trim],[.74,.22,1.47,m],[.21,.92,1.95,m]]){
    put(new T.CylinderGeometry(w,w,h,24),mat,x,y,z)
   }
   put(new T.CylinderGeometry(.87,.29,.97,12),m,x,2.72,z);
   put(new T.TorusGeometry(.86,.08,6,24),m,x,3.21,z).rotation.x=PI/2;
   for(const d of [-1,1])put(new T.TorusGeometry(.4,.08,6,18),m,x+d*.79*Math.cos(a),2.85,z-d*.79*Math.sin(a)).rotation.y=a;
   put(new T.OctahedronGeometry(.39),count?trim:m,x,3.86,z)
  })
 }
 function focus(step=0){
  index=(index+step+items.length)%items.length;
  const [name,count,desc]=items[index],a=index*PI*2/items.length;
  const at=(r,h)=>P3(Math.sin(a)*r,h,Math.cos(a)*r);
  (step&&!GM.RM?GM.ease:GM.cut)(at(4,3.7),at(13,2.17),36,4,.13);
  $('#award').textContent=name+' · '+(count?'× '+count:'Locked');
  $('#awardNote').textContent=desc+'   /   '+(index+1)+' of '+items.length
 }
 $('#prevAward').onclick=()=>focus(-1);$('#nextAward').onclick=()=>focus(1);
 addEventListener('keydown',e=>{
  if($('#stage').dataset.s!=='hall')return;
  if(e.key==='Escape')GM.go('map');
  if(['ArrowLeft','ArrowRight'].includes(e.key))focus(e.key==='ArrowLeft'?-1:1)
 });
 return {build,focus}
})();
