/* Shared broadcast feed and animated set dressing. Everything belongs to the stage. */
GM.venue=(id,root,up)=>{
 const {P3,RM,rnd,hdr}=GM;
 const colors={gate:0x297ad2,garden:0xff839c,beacon:0xbadfff,sail:0x27cac4,castle:0xb63349,crater:0xff5726,fair:0xffc244,walls:0x28ffea,stage:0xffcf73,lagoon:0x87d6ff,sky:0xb796ff,league:0xffd26f};
 const accent=colors[id],dark=0x17233b;
 let time=0;
 const solid=color=>new T.MeshStandardMaterial({color}),glow=color=>new T.MeshBasicMaterial({color:hdr(color,1.8)});
 function mesh(g,m,x,y,z){
  const o=new T.Mesh(g,m);o.position.set(x,y,z);root.add(o);return o
 }
 const box=(x,y,z,w,h,d,m)=>mesh(new T.BoxGeometry(w,h,d),m,x,y,z);
 const bright=glow(accent),steel=solid(dark);
 const feed=GM.feed=new T.WebGLRenderTarget(384,216);
 const panel=new T.MeshBasicMaterial({map:feed.texture,fog:false});
 for(const side of [-1,1]){
  const y=id==='league'?15:id==='stage'||id==='sky'?9:7;
  const r=id==='league'?35:25;
  box(side*r,y,0,.4,5.1,8.85,steel);
  mesh(new T.PlaneGeometry(8.4,4.72),panel,side*(r-.22),y,0).rotation.y=-side*PI/2;
  for(const z of [-3.6,3.6])box(side*r,y/2,z,.24,y,.24,steel);
  box(side*(r-.23),y-2.54,0,.14,.15,8.84,bright);
  // A walk-out corridor, open towards the court.
  const z=side*14.75;
  box(0,1.47,z+side*2,4,3.8,.22,solid(0x080e21));
  box(0,3.39,z,4.5,.36,4.55,steel);
  for(const d of [-1,1]){
   box(d*2,1.5,z,.38,3.6,4.5,steel);
   for(let j=0;j<4;j++)box(d*1.78,1.61,z+side*(j-2),.07,3,.12,bright)
  }
  box(0,.15,z,3.65,.3,4.5,steel);
  box(0,.06,side*11.17,3.5,.12,2.85,steel);
  box(0,3.35,side*12.44,4.5,.14,.09,bright);
  // Profile and trim differ by venue.
  for(const d of [-1,1]){
   const x=d*18,z0=side*9;
   box(x,4.1,z0,.1,8.2,.1,steel);
   const fabric=mesh(new T.PlaneGeometry(2.6,1.38,12,3),new T.MeshStandardMaterial({color:accent,side:T.DoubleSide}),x+d*1.3,7.44,z0);
   const pos=fabric.geometry.attributes.position;
   if(!RM)up.push(()=>{for(let i=0;i<pos.count;i++){
    const u=.5+d*pos.getX(i)/2.6;
    pos.setZ(i,u*.43*Math.sin(time*4-u*6+pos.getY(i)))
   }pos.needsUpdate=true});
   const arch=['castle','stage','gate','garden'].includes(id);
   for(let j=0;j<4;j++){
    const a=side*(.52+j*.23),h=y-1.6;
    const trim=mesh(arch?new T.TorusGeometry(2.24,.15,6,20,PI):new T.BoxGeometry(4.7,.18,.38),
     arch?solid(id==='garden'?0x71b553:0xf1d3a6):bright,d*r*Math.cos(a),h,r*Math.sin(a));
    trim.rotation.y=d*PI/2-a*d;
    if(!arch)trim.rotation.z=(j%2?1:-1)*.19
   }
  }
 }
 const pulse=new T.PointLight(accent,0,35);pulse.position.set(0,10,0);root.add(pulse);
 const weather=[];
 if(id==='gate'){
  GM.load(49).then(()=>{
   if(GM.stage!==root)return;
   for(let i=0;i<3;i++){
    const bird=new GM.Actor(49);const exit=root.userData.exit;root.userData.exit=()=>{exit?.();bird.drop()};bird.at.voa=bird.at.asa=1;bird.o.name="Storker";root.add(bird.o);
    // Same post-pose rig pass as Stellamon 2 (vida.js). Model 49 starts with raised wings here, so offset the stroke down.
    up.push(dt=>{
     const u=time*.18+i*.23;
     bird.o.position.set(Math.sin(u)*17,6.6+i*.63+Math.sin(u*2)*.47,Math.cos(u)*17);
     bird.o.rotation.y=u+PI/2;
     bird.up(dt);
     const a=bird.at;
     a.i.rotation.x=.39;
     if(a.R){
      const M=a.u.uM.value,beat=.69*Math.sin(time*7-i);
      E3(M[2],.91);E3(M[3],.91);E3(M[4],-.34);
      E3(M[0],0,0,-.57+beat);E3(M[1],0,0,.57-beat)
     }
     bird.o.rotation.z=.14*Math.sin(u)
    })
   }
  }).catch(console.warn);
  for(let i=0;i<3;i++){
   const foam=mesh(new T.RingGeometry(26,26.35,72),new T.MeshBasicMaterial({color:0xd9ffff,transparent:true,side:T.DoubleSide}),0,.18,0);foam.rotation.x=-PI/2;
   up.push(()=>{const t=(time*.25+i/3)%1;foam.scale.setScalar(1.43-t*.43);foam.material.opacity=.65*Math.sin(PI*t)})
  }
 }
 if(id==='castle'){
  for(let i=0;i<12;i++){
   const x=(i%6-2.5)*3.1,z=i<6?-19:19;
   box(x,3.8,z,.56,1.25,.48,steel);
   mesh(new T.SphereGeometry(.35,8,6),solid(0xb3bdd4),x,4.63,z);
   box(x,4.56,z-Math.sign(z)*.33,.44,.09,.08,steel);
   box(x+.46,4.5,z,.06,2.66,.06,bright);
   box(x,3.04,z,1.2,.2,1.4,steel)
  }
 }
 if(id==='stage')for(const s of [0,1]){
  const spot=new T.SpotLight(0xffe6c6,400,24,.24,.56);spot.position.set(s?6:-6,13,0);root.add(spot,spot.target);
  up.push(()=>{const a=GM.battleState()?.side[s].field.find(m=>m?.act&&!m.out)?.act;if(a)spot.target.position.copy(a.mid)})
 }
 if(['garden','lagoon','sail','crater','fair'].includes(id)){
  const mist=id==='lagoon',kite=id==='sail',fire=id==='crater'||id==='fair';
  const n=kite?7:fire?60:40;
  const mat=new T.MeshBasicMaterial({side:T.DoubleSide,transparent:true,opacity:mist?.085:.9,depthWrite:false});
  const group=new T.InstancedMesh(mist?new T.IcosahedronGeometry(1,1):kite?new T.OctahedronGeometry(1):new T.PlaneGeometry(1,1),mat,n);
  group.frustumCulled=false;root.add(group);
  const dummy=new T.Object3D;
  for(let i=0;i<n;i++){
   group.setColorAt(i,new T.Color(mist?0xffffff:fire?i%2?accent:0xffebb2:[accent,0xffcb71,0xff95bc,0xffffff][i%4]));
   weather.push([rnd(2*PI),rnd(),rnd(1,4)])
  }
  up.push(()=>{weather.forEach(([a,k,r],i)=>{
   const u=(time*.16+k)%1,d=i%2?1:-1;
   if(kite){dummy.position.set(12*Math.cos(a)+2*Math.sin(time+k),8+r+Math.sin(time+i),d*13);dummy.scale.set(.74,1.27,.13)}
   else if(fire){
    const t=(time*.37+(i%3)/3)%1;
    dummy.position.set(15*Math.sin(i%3*2.1)+Math.cos(a)*t*r,(id==='fair'?8:2)+t*18-t*t*16+Math.sin(a)*t*r,-17+Math.sin(a*7)*t*r);
    dummy.scale.setScalar(.25*(1-t))
   }else if(mist){dummy.position.set(d*(9+r),u*5,10*Math.sin(a));dummy.scale.setScalar(.3+Math.sin(u*PI)*1.3)}
   else{dummy.position.set(26*u-13,8*(1-u),11*Math.sin(a)+Math.sin(time+k));dummy.scale.set(.14,.08,.08)}
   dummy.rotation.set(kite?0:time+i,Math.sin(time+k)*.45,a+time*(kite?.07:1));dummy.updateMatrix();group.setMatrixAt(i,dummy.matrix)
  });group.instanceMatrix.needsUpdate=true})
 }
 if(['league','sky','walls','beacon'].includes(id)){
  for(const s of [-1,1]){
   const pts=Array.from({length:11},(_,i)=>{
    const a=i*PI/5+PI/2,r=i%2?2.3:5;
    return id==='beacon'?P3(8+s*(i%2)*2,18-i*1.4,s*19):P3(Math.cos(a)*r,9+Math.sin(a)*r,s*18)
   });
   const line=new T.Line(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:accent,transparent:true}));root.add(line);
   if(id!=='beacon')pts.slice(0,10).forEach((p,i)=>{
    const drone=mesh(new T.OctahedronGeometry(.18),bright,p.x,p.y,p.z);
    if(id==='league')up.push(()=>drone.position.y=p.y+Math.sin(time*2+i)*.65)
   });
   up.push(()=>{
    line.material.opacity=id==='beacon'?Math.max(0,Math.sin(time*.82))**70:.6+.4*Math.sin(time*2);
    if(id==='sky')line.geometry.setDrawRange(0,Math.min(11,Math.floor(time*2%19)));
    if(id==='walls')line.material.color.setHSL((time*.1)%1,1,.65);
    if(id==='beacon')pulse.intensity=line.material.opacity*1700
   })
  }
 }
 up.push(dt=>{
  if(!RM)time+=dt;
  if(id!=='beacon')pulse.intensity=55+40*Math.sin(time*2);
  if(GM.inBattle&&time>6){const beat=Math.floor(time/6);if(beat!==root.userData.beat){root.userData.beat=beat;GM.ambience(id)}}
 })
};
