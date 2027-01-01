GM.effects=(()=>{
 const {P3,RM,fx}=GM;
 function ephemeral(o,d,update){
  fx.add(o);let t=0;
  o.userData.up=dt=>{
   t+=dt;update(o,Math.min(1,t/d));
   if(t>=d){fx.remove(o);o.geometry.dispose();o.material.dispose()}
  };
  o.userData.cleanup=()=>{o.geometry.dispose();o.material.dispose()}
 }
 function impact(b,c,big){
  const disc=new T.Mesh(new T.RingGeometry(.22,.62,14),new T.MeshBasicMaterial({color:0x341e24,transparent:true,opacity:.43,depthWrite:false}));
  disc.rotation.x=-PI/2;disc.position.copy(b.home);disc.position.y=.026;
  ephemeral(disc,5,(o,k)=>{o.material.opacity=.4*(1-k);o.scale.setScalar(big?1.55:1)});
  if(big&&!RM){
   const ring=new T.Mesh(new T.TorusGeometry(1,.044,5,36),new T.MeshBasicMaterial({color:GM.hdr(c,3),transparent:true}));
   ring.position.copy(b.mid);ring.quaternion.copy(GM.cam.quaternion);
   ephemeral(ring,.56,(o,k)=>{o.scale.setScalar(.2+2*k);o.material.opacity=1-k})
  }
 }
 function constellation(a,color,stellar){
  const count=stellar?14:7;
  for(let i=0;i<count;i++){
   const star=new T.Mesh(new T.OctahedronGeometry(.094),new T.MeshBasicMaterial({color:GM.hdr(color,3)}));
   ephemeral(star,stellar?1.8:1,(o,k)=>{
    const angle=i*2*PI/count+(RM?0:k*4),rad=(stellar?1.5:1)*(.5+Math.sin(k*PI));
    o.position.copy(a.mid).add(P3(Math.sin(angle)*rad,(k-.5)*a.h*1.7,Math.cos(angle)*rad));
    o.scale.set(1,2.1,1).multiplyScalar(Math.sin(k*PI))
   })
  }
 }
 function celebrate(S,s){
  const p=S.tr[s].o.position;
  S.side[s].field.forEach(m=>{if(m?.act)m.act.o.visible=false});
  S.side[s].team.forEach((m,i)=>{
   const a=new GM.Actor(m.sf?m.n+300:m.n,s?0:PI,m.sh);
   S.acts.add(a);cena.add(a.o);
   const d=i%2?1:-1;
   a.o.position.set(d*(1.55+Math.floor(i/2)*1.32),0,p.z+(s?1:-1)*.92);
   if(!RM)GM.tween(.56,k=>a.o.scale.setScalar(.02+.98*k))
  })
 }
 function idle(S){
  const idle=!RM&&!S.over&&!document.querySelector('#stage').classList.contains('cine');
  S.side.forEach((team,s)=>team.field.forEach((m,i)=>{
   if(!m?.act||m.out)return;
   const a=m.act;
   if(!idle){if(a.rest){a.p.rotation.x=0;a.head=0;a.rest=false}return}
   const opponents=S.side[1-s].field,other=opponents[i]?.act||opponents.find(q=>q&&!q.out)?.act;
   if(other)a.o.rotation.y=Math.atan2(other.x-a.x,other.z-a.z);
   const tired=m.hp<=m.max*.27,temper=[...m.name].reduce((n,c)=>n+c.charCodeAt(0),m.n)%3,t=a.at.t*(tired?4:1.7+temper*.73);
   a.head=tired?.3+.13*Math.sin(t):.076*Math.sin(t);
   a.p.rotation.x=tired?.13+.07*Math.sin(t):.026*Math.cos(t);
   if(tired&&Math.floor(t/5)!==a.lastBreath){
    a.lastBreath=Math.floor(t/5);
    const bead=new T.Mesh(new T.OctahedronGeometry(.052),new T.MeshBasicMaterial({color:0x9fe5ff,transparent:true}));
    const start=a.top.add(P3(a.h*.29,-.19,0));
    ephemeral(bead,.65,(o,k)=>{o.position.copy(start);o.position.y-=k*k*.43;o.material.opacity=1-k;o.scale.y=1.65})
   }
   a.rest=true
  }))
 }
 return {idle,impact,celebrate,constellation}
})();

/* Project the mirrored animated silhouette onto the arena plane. The reflection
   shares the actor's joint uniforms, geometry and lifetime, not a second scene. */
GM.reflect=(actor,id)=>{
 const body=actor.at.corpo;
 const polish=['league','sky','beacon','lagoon','walls','fair'].includes(id)?.23:.09;
 const mat=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:polish,side:T.BackSide,depthWrite:true});
 mat.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,actor.at.u);
  shader.vertexShader=GL0+'\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   vec3 transformed=position;
   vec3 surfaceNormal=normal;
   junta(transformed,surfaceNormal);
  `).replace('#include <project_vertex>',`
   vec3 world=(modelMatrix*vec4(transformed,1.)).xyz;
   world.y=-abs(world.y);
   float weight=clamp((cameraPosition.y-.012)/max(.01,cameraPosition.y-world.y),0.,1.);
   vec3 reflected=mix(cameraPosition,world,weight);
   vec4 mvPosition=viewMatrix*vec4(reflected,1.);
   gl_Position=projectionMatrix*mvPosition;
  `)
 };
 const mirror=new T.Mesh(body.geometry,mat);actor.mirror=mirror;mirror.frustumCulled=false;mirror.renderOrder=-2;
 body.add(mirror);
 const drop=actor.at.tira.bind(actor.at);
 actor.at.tira=()=>{mat.dispose();drop()}
};
