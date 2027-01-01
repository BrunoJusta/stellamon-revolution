/* Render actual models to small portraits once per variant. No second WebGL context. */
GM.showcase=(()=>{
 const {P3,RM,$}=GM, pictures=new Map();
 function portrait(n,sh,human){
  const key=[n,sh,human].join(':');
  if(pictures.has(key))return pictures.get(key);
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(32,1,.05,30);
  const subject=human?new GM.Person(n,0,0,0,.25):new GM.Actor(n,.32,sh);
  const h=human?1.39:subject.h*.51;
  camera.position.set(0,h+.23,human?2.45:subject.h*2.36);
  camera.lookAt(0,h,0);
  const light=new T.DirectionalLight('#fff0d6',2.4);light.position.set(-2,4,5);
  scene.add(subject.o,light,new T.HemisphereLight('#fff','#cedcff',2.1));subject.up(.02);
  const size=160,rt=new T.WebGLRenderTarget(size,size),buf=new Uint8Array(size*size*4);
  rt.texture.colorSpace=T.SRGBColorSpace;
  const old=ren.getRenderTarget(),clear=ren.getClearColor(new T.Color),alpha=ren.getClearAlpha();
  try{
   ren.setRenderTarget(rt);ren.setClearColor(0,0);ren.render(scene,camera);
   ren.readRenderTargetPixels(rt,0,0,size,size,buf);
   const canvas=document.createElement('canvas');canvas.width=canvas.height=size;
   const ctx=canvas.getContext('2d'),img=ctx.createImageData(size,size);
   for(let y=0;y<size;y++)img.data.set(buf.subarray(y*size*4,(y+1)*size*4),(size-y-1)*size*4);
   ctx.putImageData(img,0,0);
   const url=canvas.toDataURL();pictures.set(key,url);return url
  }finally{ren.setRenderTarget(old);ren.setClearColor(clear,alpha);subject.drop();rt.dispose()}
 }
 async function lineup(team){
  const row=$('.choose .pk');if(!row)return;
  await GM.load(...team.map(t=>t.n));
  if(!row.isConnected)return;
  row.querySelectorAll('.face').forEach((el,i)=>{
   const t=team[i];el.style.background='center / contain no-repeat url('+portrait(t.n,t.shiny||0,false)+')'
  })
 }
 function versus(S){
  const panel=$('#versus');
  panel.innerHTML=S.tr.map((t,i)=>`<div><img src="${portrait(t.id,0,true)}"><b>${i?S.foe.name:GM.TR[t.id].n}</b></div>`).join('<strong>VS</strong>');
  panel.hidden=false
 }
 function report(S){
  const team=S.side[0].team;
  const best=team.reduce((a,b)=>(b.damage||0)>(a.damage||0)?b:a);
  const damage=team.reduce((v,m)=>v+(m.damage||0),0);
  return `<div class="matchStats">${damage?GM.face(best.n,52)+'<span>MVP · '+B[best.n][0]+'<small>'+best.damage+' damage</small></span>':''}<span>${S.n}<small>Turns</small></span><span>${damage}<small>Damage</small></span><span>${S.side[1].team.filter(m=>m.out).length}<small>Knockouts</small></span></div>`
 }
 let demo=[],generation=0,clock=0;
 function stop(){generation++;demo.forEach(a=>a.drop());demo=[]}
 async function title(){
  const token=++generation;
  GM.build('league');GM.theme(GM.THEME.league);
  GM.cut(P3(8.7,2.1,4.2),P3(0,1.3,1.55),38,.16);
  await GM.load(49,28);
  if(token!==generation)return;
  demo=[new GM.Actor(49,Math.PI),new GM.Actor(28,0)];
  demo.forEach((a,i)=>{a.o.position.set(0,0,i?-2.4:2.4);cena.add(a.o)})
 }
 GM.ups.add(dt=>{
  if(!demo.length)return;
  const prev=clock;clock+=dt;
  for(const [i,a] of demo.entries()){
   a.up(dt);
   if(RM)continue;
   const k=(clock+2*i)%4;
   a.o.position.z=(i?-1:1)*(2.4-2.6*Math.max(0,1-Math.abs(k-.64)*2.1));
   a.p.rotation.x=.25*Math.sin(k*5)*Math.max(0,1-k/1.6);
   if(Math.floor((clock+2*i-.64)/4)!==Math.floor((prev+2*i-.64)/4)){
    const target=demo[1-i];target.flash();GM.hype(.85);GM.burst(target.mid,i?'#ffbf57':'#78eaff',18,3)
   }
  }
 });
 return {title,stop,versus,lineup,report}
})();
