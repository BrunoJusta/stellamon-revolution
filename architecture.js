/* Pairs of landmarks frame the two trainer platforms, inside the stands.
   Batch repeated pieces by geometry across all four corners. */
GM.architecture=function(id,inst,up){
 const batches=new Map(),lights=[],metal='#dda85a',stone='#efe3c4',dark='#293451';
 const shapes={
  block:()=>new T.BoxGeometry(),pillar:()=>new T.CylinderGeometry(.5,.5,1,12),
  roof:()=>new T.CylinderGeometry(.08,.5,1,8),
  rock:()=>new T.DodecahedronGeometry(.5),gem:()=>new T.OctahedronGeometry(.5),
  ring:()=>new T.TorusGeometry(.5,.025,6,40),
  arch:()=>new T.TorusGeometry(.5,.052,6,28,Math.PI),
  sail:()=>new T.ConeGeometry(.5,1,3)
 };
 for(const side of [-1,1])for(const end of [-1,1]){
  function put(shape,x,y,z,w,h,d,c,tilt=0,lit=false){
   const q={p:[side*(5+x),y,end*(11.2+z)],s:[w,h,d],r:[0,0,tilt*side],c};
   const key=shape+(lit?'*':'');
   if(!batches.has(key))batches.set(key,[]);
   batches.get(key).push(q)
  }
  const box=(...a)=>put('block',...a),post=(x,y,w,h,c)=>put('pillar',x,y,0,w,h,w,c);
  const lamp=(x,y,c='#ffe09a',w=.38)=>put('gem',x,y,0,w,w*1.6,w,c,0,true);
  const bands=(x,w,c,...ys)=>ys.forEach(y=>post(x,y,w,.105,c));
  post(0,.01,2.1,.42,dark);post(0,.24,1.91,.12,metal);
  switch(id){
   case 'gate': // whitewashed tiled watch posts
    box(0,1.4,0,1.24,2.3,1.24,stone);
    for(let i=0;i<5;i++)box(0,.59+i*.36,-.63,.24,.24,.035,'#2761ad',.785);
    box(0,2.55,0,1.55,.18,1.55,'#2761ad');
    put('roof',0,3.04,0,1.98,.93,1.98,'#cb5132');lamp(0,3.64);break;
   case 'garden':case 'lagoon':{
    const garden=id==='garden';
    if(garden){
     for(const x of [-.88,.88])post(x,1.55,.17,3.1,stone);
     put('arch',0,3.1,0,1.78,1.78,2,stone)
    }
    for(let j=0;j<28;j++){
     const a=j*2.4,r=.24+.66*(j%6)/5,x=Math.sin(a)*r,z=Math.cos(a)*r,y=.55+(garden?1.1:1.55)*(1-r)+.22*Math.sin(3*a);
     put('rock',x,y,z,.82,.84,.83,j%2?'#307753':'#589945');
     const color=garden?['#f87989','#fff2c9']:['#7fa7ff','#b095ff'];
     put('rock',x,y+.38,z,.43,.42,.45,color[j%2]);
     if(garden)put('rock',Math.cos(a)*.94,3.1+Math.abs(Math.sin(a))*.88,z*.25,.36,.38,.38,j%3?'#348350':color[j%2])
    }
    if(!garden){post(0,1.4,.16,2.6,dark);lamp(0,2.85,'#affaff',.66);put('roof',0,3.42,0,1,.46,1,dark)}
    break}
   case 'beacon':
    post(0,1.6,.95,2.8,stone);
    for(const y of [.8,1.8,2.8])post(0,y,.98,.46,'#c53739');
    bands(0,1.45,dark,3.1,3.98);lamp(0,3.55,'#fff5b3',.76);
    for(const x of [-.51,.51])post(x,3.55,.09,.92,dark);
    put('roof',0,4.32,0,1.5,.65,1.5,dark);break;
   case 'sail':
    post(0,2.55,.15,4.9,'#774534');bands(0,.32,metal,.5,.75,4.83);
    for(const d of [-1,1])put('sail',d*.52,2.54,.02,1.38,d===1?3.89:2.7,.19,d===1?'#fff5cd':'#ed693c',d*.23);
    lamp(0,5);break;
   case 'castle':
    post(0,1.64,1.47,2.8,'#928776');bands(0,1.64,stone,.5,1.67,2.82);post(0,3,1.86,.33,stone);
    for(let i=0;i<8;i++)box(.74*Math.cos(i*.785),3.37,.74*Math.sin(i*.785),.36,.5,.36,stone);
    box(0,2,-.77,.67,1.73,.06,'#932e46');box(0,2,-.82,.31,.31,.05,metal,.785);break;
   case 'crater':
    for(let i=-2;i<=2;i++){
     const h=3.92-Math.abs(i)*1.12;
     put('rock',i*.43,h*.44,0,1.05,h*1.42,1.36,i%2?'#453e4c':'#2e2635',-i*.14);
     put('gem',i*.55,h,.02,.43,1.43,.42,'#ff5426',-i*.14,true)
    }break;
   case 'fair':
    for(const x of [-.74,.74])post(x,2,.14,4,dark);
    for(let i=0;i<3;i++){
     box(0,1.74+i,0,2.13,.09,.12,metal);
     for(const x of [-.62,0,.62]){
      post(x,1.29+i,.42,.65,['#ff527b','#ffd04d','#36acba'][i]);
      bands(x,.44,dark,1+i,1.58+i);lamp(x,1.29+i,'#ffb35a',.51)
     }
    }break;
   case 'walls':
    for(let i=-1;i<=1;i++){
     box(i*.58,1.66,0,.52,3.6,.62,dark,-i*.12);
     box(i*.67,2.46,-.34,.08,2,.09,i?'#41dcff':'#fe59b6',-i*.12,true)
    }
    put('ring',0,3.53,0,1.67,1.67,1,'#ff61ae',0,true);break;
   case 'stage':
    for(const x of [-.64,.64]){
     post(x,2.3,.44,4.2,stone);bands(x,.63,metal,.45,.69,4.1,4.35);
    }
    box(0,4.48,0,2.25,.25,1,metal);
    for(let i=-3;i<=3;i++)post(i*.135,3.26,.17,2.16+.14*Math.abs(i),i%2?'#9b1528':'#72142b');
    lamp(0,1.54,'#ffd978',.65);break;
   case 'sky':case 'league':
    for(let i=-1;i<=1;i++){
     const h=i?1.76:2.6;
     put('gem',i*.55,h*.5+.32,0,.69,h,.86,i?metal:dark,-i*.29)
    }
    for(let j=0;j<2;j++)put('ring',0,3.35,0,2.2,1.35,1,j?'#8aeaff':'#ffc756',j?.66:-.66,true);
    lamp(0,3.35,id==='sky'?'#99cbff':'#ffce47',1.06);
    for(let i=0;i<9;i++)lamp(Math.cos(i*.698)*1.33,3.35+Math.sin(i*.698)*1.33,'#fffacf',.094);
    break
  }
 }
 for(const [key,list] of batches){
  const lit=key.endsWith('*'),mat=lit?new T.MeshBasicMaterial():new T.MeshStandardMaterial({roughness:.65});
  const mesh=inst(shapes[key.replace('*','')](),mat,list);
  mesh.receiveShadow=!lit;
  if(lit)lights.push(mat)
 }
 let t=0;
 if(!GM.RM&&lights.length)up.push(dt=>{t+=dt;for(const m of lights)m.color.setScalar(1.7+.35*Math.sin(2*t))})
};
