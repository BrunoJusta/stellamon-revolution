/* core: loading, film renderer, sky and light, camera, effects, sound, announcer. Everything shared lives on GM. */
const GM={};
(()=>{'use strict';
const $=GM.$=s=>document.querySelector(s),Q=new URLSearchParams(location.search);
const RM=GM.RM=matchMedia('(prefers-reduced-motion: reduce)').matches,rnd=GM.rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
const P3=GM.P3=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),hdr=GM.hdr=(c,k)=>new T.Color(c).multiplyScalar(k);
GM.test=Q.has('test')?+Q.get('test')||4:0;

/* ---------- saved choices, one viewer's browser only ---------- */
const DEF={team:[{n:28},{n:128},{n:6},{n:82},{n:110},{n:159}],trainer:904,design:0,rec:{},won:0,streak:0,best:0,run:null,owned:[],sound:true,speed:1};
let sv={};try{sv=JSON.parse(localStorage.getItem('stm_battle')||'{}')}catch(e){}
GM.save={...DEF,...sv};GM.store=()=>{try{localStorage.setItem('stm_battle',JSON.stringify(GM.save))}catch(e){}};

/* ---------- models ---------- */
const packs={};
const script=GM.script=src=>packs[src]??=new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>{delete packs[src];no(Error('Could not load '+src))};document.head.append(s)});
const baseOf=n=>n>300&&n<520?n-300:n>900&&PACK[n]===undefined&&VARG[n]?baseOf(VARG[n][0]):n;
GM.load=(...ids)=>Promise.all(ids.flatMap(n=>n==965?[936,914]:[n]).map(n=>script('p/m'+PACK[baseOf(n)]+'.js')));
globalThis.carrega=n=>GM.load(n);
/* one creature on stage. The body, joints and Stellar Forms are the sequel's own (Ator, SF); this adds lean, flash and place */
GM.sizeOf=n=>cl(1.06*Math.pow(EXTRA.t[n>300?n-300:n]||1,.42),.8,1.95)*(n>300?1.1:1)*.92;
class Actor{
 constructor(n,ry=0,sh=0){this.sh=sh;this.o=new T.Group;this.p=new T.Group;this.o.add(this.p);this.v=0;this.head=0;this.wake(n);this.o.rotation.y=ry}
 wake(n){if(this.at){this.p.remove(this.at.o);this.at.tira()}this.n=n;this.h=GM.sizeOf(n);let g;try{g=geoDe(n,this.sh)}catch(e){this.sh=0;g=geoDe(n,0)}const a=this.at=new Ator(n,{shiny:this.sh,esc:this.h/g.userData.h});this.p.add(a.o);this.boost=n>300;a.up(.01);
  if(this.boost)a.i.traverse(m=>{if(m.isMesh&&m.material.isMeshBasicMaterial&&!m.userData.hot){m.userData.hot=1;m.material=m.material.clone();m.material.color.multiplyScalar(2.6)}})}
 /* what the move effects of the sequel expect from a creature */
 get x(){return this.o.position.x}get z(){return this.o.position.z}get alt(){return this.h}get raio(){return this.at.raio}get esc(){return this.at.esc}get i(){return this.at.i}get id(){return this.n}get casa(){return[this.home.x,this.home.z]}get dy(){return this.at.dy||0}set dy(v){this.at.dy=v}
 poe(x,z){this.o.position.x=x;this.o.position.z=z}vira(x,z){const r0=this.o.rotation.y,d=difA(r0,Math.atan2(x-this.x,z-this.z));GM.tween(.12,k=>this.o.rotation.y=r0+d*k)}lampeja(c,t){this.at.lampeja(c,t)}
 get lift(){return this.at.i.position.y}
 get mid(){return this.o.position.clone().add(P3(0,this.h*.55+this.lift,0))}
 get top(){return this.o.position.clone().add(P3(0,this.h+this.lift+.2,0))}
 get fwd(){return P3(Math.sin(this.o.rotation.y),0,Math.cos(this.o.rotation.y))}
 glow(r,g,b,k){this.at.u.uC.value.setRGB(r,g,b);this.at.u.uB.value=k}
 flash(){this.fl=1;this.at.u.uC.value.setRGB(2.4,2.4,2.4)}
 up(dt){const a=this.at;a.v=this.v;a.ry=0;a.wx=this.o.position.x;a.wz=this.o.position.z;a.wry=this.o.rotation.y;a.up(dt);if(this.head&&a.R&&!MASCARA[a.id])E3(a.u.uM.value[4],this.head,0,0);if(this.fl>0){this.fl=Math.max(0,this.fl-dt*3.2);a.u.uB.value=this.fl}}
 drop(){this.o.parent?.remove(this.o);this.at.tira()}}
GM.Actor=Actor;
/* trainers use the game's own people, with faces that blink */
class Person{constructor(id,x,y,z,ry){this.id=id;const a=this.at=new Ator(id,{exp:{boca:'canto'}});a.poe(x,z,ry);a.o.position.y=y;this.o=a.o;this.t=0;this.base={ar:[-.1,0,.1],al:[-.1,0,-.1]};a.pose=this.base}
 act(pose,t=1.5){this.at.pose=pose;this.t=t}
 up(dt){if(this.t>0&&(this.t-=dt)<=0)this.at.pose=this.base;this.at.up(dt)}
 drop(){this.o.parent?.remove(this.o);this.at.tira()}}
GM.Person=Person;GM.TR={904:{n:'Justa',free:1},903:{n:'Rita',free:1},901:{n:'André',free:1},930:{n:'Francisca',free:1},926:{n:'Edgar',a:'gate'},961:{n:'Jacinta',a:'garden'},962:{n:'Leandro',a:'beacon'},963:{n:'Marisol',a:'sail'},964:{n:'Mumadona',a:'castle'},935:{n:'Gustavo',a:'crater'},922:{n:'Amelie',a:'fair'},965:{n:'Noitibó',a:'walls'},966:{n:'Estadea',a:'stage'},967:{n:'Vulcana',a:'lagoon'}};

/* ---------- film renderer ---------- */
const ren=GM.ren=globalThis.ren=new T.WebGLRenderer({canvas:$('#gl'),antialias:false,powerPreference:'high-performance'});ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;ren.toneMapping=T.NoToneMapping;
const cam=GM.cam=globalThis.lente=new T.PerspectiveCamera(36,16/9,.2,1400),dT=new T.DepthTexture(2,2);dT.type=T.UnsignedIntType;
const rt=new T.WebGLRenderTarget(2,2,{type:T.HalfFloatType,samples:4,depthTexture:dT}),mk=()=>new T.WebGLRenderTarget(2,2,{type:T.HalfFloatType,depthBuffer:false}),rA=mk(),rB=mk();
const fS=new T.Scene,fC=new T.OrthographicCamera(-1,1,1,-1,0,1),fM=new T.Mesh(new T.PlaneGeometry(2,2));fM.frustumCulled=false;fS.add(fM);
const VS='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',sm=(f,u)=>new T.ShaderMaterial({vertexShader:VS,fragmentShader:f,uniforms:u,depthTest:false,depthWrite:false});
const mCopy=sm('uniform sampler2D t;varying vec2 vUv;void main(){gl_FragColor=vec4(min(texture2D(t,vUv).rgb,vec3(14.)),1.);}',{t:{value:null}});
const mBlur=sm('uniform sampler2D t;uniform vec2 d;varying vec2 vUv;void main(){vec3 c=texture2D(t,vUv).rgb*.227027;c+=(texture2D(t,vUv+d*1.3846).rgb+texture2D(t,vUv-d*1.3846).rgb)*.316216;c+=(texture2D(t,vUv+d*3.2308).rgb+texture2D(t,vUv-d*3.2308).rgb)*.07027;gl_FragColor=vec4(c,1.);}',{t:{value:null},d:{value:new T.Vector2}});
const CU=GM.CU={tS:{value:null},tB:{value:null},tD:{value:dT},uNear:{value:.2},uFar:{value:1400},uFocus:{value:14},uRange:{value:9},uDof:{value:.4},uSun:{value:new T.Vector2(.5,.6)},uRays:{value:0},uTime:{value:0},uExp:{value:1.1},uFlash:{value:0},uFade:{value:1},uShade:{value:0}};
const mComp=sm(`varying vec2 vUv;uniform sampler2D tS,tB,tD;uniform float uNear,uFar,uFocus,uRange,uDof,uRays,uTime,uExp,uFlash,uFade,uShade;uniform vec2 uSun;
float vz(vec2 uv){float z=texture2D(tD,uv).x*2.-1.;return 2.*uNear*uFar/(uFar+uNear-z*(uFar-uNear));}
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec3 sh=texture2D(tS,vUv).rgb,bl=texture2D(tB,vUv).rgb;float z=vz(vUv);
 float coc=clamp((abs(z-uFocus)-uRange*.35)/uRange,0.,1.);coc*=z<uFocus?.75:1.;vec3 c=mix(sh,bl,coc*uDof);
 c+=max(bl-vec3(1.),0.)*.5;
 vec2 d=(uSun-vUv)/22.;vec2 p=vUv;vec3 r=vec3(0.);float w=1.;for(int i=0;i<22;i++){p+=d*.92;r+=max(texture2D(tB,clamp(p,0.,1.)).rgb-vec3(1.25),0.)*w;w*=.93;}c+=min(r,vec3(8.))*uRays*.016;
 c*=uExp;c=aces(c);
 float l=dot(c,vec3(.299,.587,.114));c=mix(c,c*vec3(.92,1.,1.1)+vec3(.0,.005,.016),(1.-l)*.5);c=mix(c,c*vec3(1.05,1.,.94),l*.5);c=mix(vec3(l),c,1.12);
 vec2 q=vUv-.5;c*=1.-dot(q,q)*.9;
 float n=fract(sin(dot(vUv*vec2(1280.,720.)+uTime*61.,vec2(12.9898,78.233)))*43758.5453);c+=(n-.5)*.014;
 c=mix(c,vec3(1.),uFlash)*uFade*(1.-uShade);gl_FragColor=vec4(pow(max(c,0.),vec3(1./2.2)),1.);}`,CU);
const pass=(m,t)=>{fM.material=m;ren.setRenderTarget(t);ren.render(fS,fC)};
function film(){ren.setRenderTarget(rt);ren.render(cena,cam);mCopy.uniforms.t.value=rt.texture;pass(mCopy,rA);if(GM.feed)pass(mCopy,GM.feed);const w=rA.width,h=rA.height;
 for(const k of[1,2.6]){mBlur.uniforms.t.value=rA.texture;mBlur.uniforms.d.value.set(k/w,0);pass(mBlur,rB);mBlur.uniforms.t.value=rB.texture;mBlur.uniforms.d.value.set(0,k/h);pass(mBlur,rA)}
 CU.tS.value=rt.texture;CU.tB.value=rA.texture;pass(mComp,null)}
/* the picture of A Sky of Memories, for its cutscene: soft glow on the lights and the same colour curve */
const mGlow=sm('uniform sampler2D t;varying vec2 vUv;void main(){vec3 c=min(texture2D(t,vUv).rgb,vec3(14.));gl_FragColor=vec4(c*smoothstep(1.2,2.4,max(c.r,max(c.g,c.b))),1.);}',{t:{value:null}});
const mSky=sm(`uniform sampler2D tS,tB;varying vec2 vUv;void main(){vec3 c=(texture2D(tS,vUv).rgb+texture2D(tB,vUv).rgb*.36)*1.067;
 c=mix(c,c*vec3(.62,.85,.96)+vec3(0.,0.,.053),smoothstep(.04,.44,c.g-max(c.r,c.b)));float luz=smoothstep(.07,.82,dot(c,vec3(.24,.68,.08)));c*=mix(vec3(.86,.95,1.09),vec3(1.035,1.,.96),luz);c+=vec3(.006,.009,.021)*(1.-luz);
 c=mix(c*vec3(.96,.99,1.05),c*vec3(1.02,1.005,.985),smoothstep(.08,.7,dot(c,vec3(.2126,.7152,.0722))));
 vec3 sh=max(c-.72,0.);c=min(c,.72)+.28*(1.-exp(-sh*3.2));c=pow(max(c,0.),vec3(1.07));c=mix(vec3(dot(c,vec3(.299,.587,.114))),c,1.065);
 vec2 q=vUv-.5;c*=1.-dot(q,q)*.45;gl_FragColor=vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),1.);}`,{tS:{value:null},tB:{value:null}});
GM.warm=(s,c)=>{ren.setRenderTarget(rt);ren.compile(s,c)};
GM.show=(s,c)=>{ren.setRenderTarget(rt);ren.render(s,c);mGlow.uniforms.t.value=rt.texture;pass(mGlow,rA);const w=rA.width,h=rA.height;
 for(const k of[1,3]){mBlur.uniforms.t.value=rA.texture;mBlur.uniforms.d.value.set(k/w,0);pass(mBlur,rB);mBlur.uniforms.t.value=rB.texture;mBlur.uniforms.d.value.set(0,k/h);pass(mBlur,rA)}
 mSky.uniforms.tS.value=rt.texture;mSky.uniforms.tB.value=rA.texture;pass(mSky,null)};
const stage=$('#stage');let qual=matchMedia('(pointer:coarse)').matches?1:1.5;
function fit(){const s=Math.min(innerWidth/1280,innerHeight/720);stage.style.transform=`translate(-50%,-50%) scale(${s})`;const pr=cl(devicePixelRatio*s,.7,qual);ren.setPixelRatio(pr);ren.setSize(1280,720,false);const w=Math.round(1280*pr),h=Math.round(720*pr);rt.setSize(w,h);rA.setSize(w>>1,h>>1);rB.setSize(w>>1,h>>1);}
addEventListener('resize',fit);fit();
/* lower the sharpness by itself when the device cannot keep up */
let fN=0,fT=0;const watch=d=>{if(document.hidden||d>.4||GM.test)return;fN++;fT+=d;if(fT>3){if(fN/fT<34&&qual>.7){qual=Math.max(.7,qual-.25);fit()}fN=fT=0}};

/* ---------- sky: one shader, themed per arena ---------- */
const C3=c=>({value:new T.Color(c)}),SK=GM.SK={cT:C3('#123'),cM:C3('#345'),cH:C3('#fca'),cG:C3('#223'),sc:C3('#fb8'),sd:{value:P3(0,.2,-1)},sg:{value:1},st:{value:0},cd:{value:0},nb:{value:0},tt:{value:0}};
const skyFS=`varying vec3 vP;uniform vec3 cT,cM,cH,cG,sc,sd;uniform float sg,st,cd,nb,tt;
float h3(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+7.1;a*=.5;}return s;}
void main(){vec3 d=normalize(vP);float y=d.y;vec3 c=mix(cH,cM,smoothstep(0.,.2,y));c=mix(c,cT,smoothstep(.12,.7,y));c=mix(c,cG,smoothstep(0.,-.1,y));float s=max(dot(d,sd),0.);
 if(y>0.){if(nb>0.){vec2 q=d.xz/(y+.35);float n=fb(q*1.6+vec2(tt*.004,0.)),m=fb(q*2.3+4.);vec3 k=mix(vec3(.42,.16,.85),vec3(.12,.5,.95),smoothstep(.35,.7,m));c+=k*pow(smoothstep(.42,.9,n),1.6)*nb*smoothstep(.05,.35,y);}
  if(st>0.){vec3 g=d*170.,i=floor(g);float h=h3(i);vec3 f=fract(g)-.5;c+=step(.985,h)*smoothstep(.34,0.,length(f))*st*(1.5+4.*h3(i+3.))*smoothstep(0.,.2,y);}
  if(cd>0.){vec2 q=d.xz/(y+.16);float n=fb(q*1.15+vec2(tt*.006,tt*.002)),k=smoothstep(.5,.78,n)*smoothstep(.02,.16,y)*cd;vec3 w=mix(cH*.8+.25,sc*.5+.75,.4+.6*pow(s,3.));c=mix(c,w*(.75+.5*fb(q*2.4)),k);}}
 c+=sc*(smoothstep(.9992,.9997,s)*14.+pow(s,220.)*1.1+pow(s,26.)*.3+pow(s,5.)*.14)*sg*smoothstep(-.03,.02,y);gl_FragColor=vec4(c,1.);}`;
const skyM=new T.ShaderMaterial({vertexShader:'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:skyFS,uniforms:SK,side:T.BackSide,depthWrite:false});
const dome=new T.Mesh(new T.SphereGeometry(1100,48,32),skyM);dome.renderOrder=-9;cena.add(dome);
const envS=new T.Scene;envS.add(new T.Mesh(new T.SphereGeometry(10,32,20),skyM));const pm=new T.PMREMGenerator(ren);let envT=null;
const hemi=new T.HemisphereLight,sun=new T.DirectionalLight,key=new T.SpotLight('#fff',1,0,.5,.85,0),L0=GM.L0=new T.PointLight('#fff',0,16,2),L1=GM.L1=new T.PointLight('#fff',0,14,2);
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-17,right:17,top:17,bottom:-17,near:20,far:110});sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;
key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.camera.near=6;key.shadow.camera.far=48;key.shadow.bias=-.0008;key.shadow.normalBias=.03;cena.add(hemi,sun,sun.target,key,key.target,L0,L1);
const BL={h:1,s:1,k:1};GM.dim=0;GM.sunDir=P3(0,.2,-1);GM.nebBase=0;
GM.theme=t=>{SK.cT.value.set(t.top);SK.cM.value.set(t.mid);SK.cH.value.set(t.hor);SK.cG.value.set(t.gnd);SK.sc.value.set(t.sunC);SK.sg.value=t.glow??1;SK.st.value=t.stars||0;SK.cd.value=t.clouds||0;SK.nb.value=GM.nebBase=t.neb||0;GM.sunDir.set(...t.sun).normalize();SK.sd.value.copy(GM.sunDir);
 hemi.color.set(t.hemi[0]);hemi.groundColor.set(t.hemi[1]);BL.h=t.hemi[2];sun.color.set(t.light||t.sunC);BL.s=t.sunI;const ld=t.lightDir?P3(...t.lightDir).normalize():GM.sunDir;sun.position.copy(ld).multiplyScalar(60);key.color.set(t.key[0]);BL.k=t.key[1];const bx=t.box||17,ds=t.box?160:60;sun.position.copy(ld).multiplyScalar(ds);Object.assign(sun.shadow.camera,{left:-bx,right:bx,top:bx,bottom:-bx,near:ds*.2,far:ds*2});sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=bx*.0018;const kp=t.keyPos||[8.5,14,17];key.position.set(...kp);key.target.position.set(0,.6,0);
 cena.fog=new T.Fog(...t.fog);GM.exp0=t.exp||1.1;const e=pm.fromScene(envS,.02,.1,50);envT?.dispose();envT=e;cena.environment=e.texture};

/* ---------- time and camera ---------- */
const TW=[];GM.skip=false;GM.stopTweens=()=>{TW.length=0};let slow=1;
const tween=GM.tween=(d,f,e=k=>1-(1-k)**3)=>new Promise(r=>{if(GM.skip)d=.001;else if(RM)d=Math.min(d,.2);TW.push({t:0,d,f,e,r});f(0)}),io=GM.io=k=>k*k*(3-2*k);GM.wait=s=>tween(RM?s*.6:s,()=>{},k=>k);
const cP=P3(0,20,60),cL=P3(0,2,0),tP=cP.clone(),tL=cL.clone(),dolly=GM.dolly=P3();let fv=40,tf=40,ck=3;GM.follow=null;GM.focus=null;GM.orbit=null;GM.shake=0;let dof=.3;GM.free=null;
const place=()=>{cam.position.copy(cP);if(GM.shake>.002&&!RM){cam.position.x+=rnd(-1,1)*GM.shake;cam.position.y+=rnd(-1,1)*GM.shake*.7}cam.fov=fv;cam.updateProjectionMatrix();cam.lookAt(cL);cam.updateMatrixWorld()};
const clear=()=>{GM.follow=GM.focus=GM.orbit=GM.free=null;dolly.set(0,0,0)};
GM.cut=(p,l,f=36,d=.5)=>{clear();cP.copy(p);tP.copy(p);cL.copy(l);tL.copy(l);fv=tf=f;dof=d;CU.uDof.value=d;CU.uFocus.value=p.distanceTo(l);place()};
GM.ease=(p,l,f=36,k=2.4,d=.5)=>{clear();tP.copy(p);tL.copy(l);tf=f;ck=k;dof=d};GM.camPos=cP;GM.flash=(a,d=.25)=>{if(!RM)tween(d,k=>CU.uFlash.value=a*(1-k),k=>k)};
GM.slow=v=>slow=v;GM.hitStop=ms=>{if(RM||GM.skip)return;slow=.04;setTimeout(()=>slow=1,ms)};
GM.ups=new Set;GM.fx=new T.Group;cena.add(GM.fx);
let last=performance.now(),clock=0;const sv3=P3();GM.clock=()=>clock;
function frame(now){const raw=(now-last)/1000;last=now;
 /* the Stellar Form cutscene draws on its own, and the battle waits */
 if(globalThis.CINE){globalThis.CINE();requestAnimationFrame(frame);return}
 watch(raw);const rdt=Math.min(.05,raw)*(GM.test||1)*(GM.inBattle?GM.save.speed:1);clock+=rdt;const dt=rdt*slow;
 for(let i=TW.length-1;i>=0;i--){const a=TW[i];if(!a)continue;a.t+=dt;const k=Math.min(1,a.t/a.d);a.f(a.e(k));if(k>=1){TW.splice(TW.indexOf(a),1);a.r()}}
 for(const u of[...GM.ups])u(dt);GM.fx.children.slice().forEach(p=>p.userData.up&&p.userData.up(dt));partUp(dt);
 CU.uTime.value=clock%97;SK.tt.value=clock;U3.t.value=clock;
 hemi.intensity=BL.h*(1-.8*GM.dim);sun.intensity=BL.s*(1-.88*GM.dim);key.intensity=BL.k*(1-.85*GM.dim);
 CU.uExp.value=(GM.exp0||1)*ren.toneMappingExposure;if(GM.free){const q=GM.free(tP,tL,clock);if(q){tf=q;ck=9}}if(GM.orbit){const o=GM.orbit;o.ang+=o.spd*rdt;tP.set(o.c.x+Math.sin(o.ang)*o.r,o.h,o.c.z+Math.cos(o.ang)*o.r);tL.copy(o.c);ck=5}
 tP.addScaledVector(dolly,rdt);if(GM.follow)tL.lerp(GM.follow.mid,1-Math.exp(-rdt*7));
 const k=1-Math.exp(-rdt*ck);cP.lerp(tP,k);cL.lerp(tL,k);fv+=(tf-fv)*k;GM.shake*=Math.exp(-rdt*8);place();
 const fd=cP.distanceTo(GM.focus?GM.focus.mid:cL);CU.uFocus.value+=(fd-CU.uFocus.value)*(1-Math.exp(-rdt*6));CU.uRange.value=CU.uFocus.value*.5+1.2;CU.uDof.value+=(dof-CU.uDof.value)*(1-Math.exp(-rdt*4));
 sv3.copy(GM.sunDir).multiplyScalar(900).add(cP).project(cam);const fr=P3(0,0,-1).applyQuaternion(cam.quaternion).dot(GM.sunDir);CU.uSun.value.set(sv3.x*.5+.5,sv3.y*.5+.5);CU.uRays.value=cl((fr-.25)*2.2,0,1)*(1-.6*GM.dim)*SK.sg.value;dome.position.copy(cP);
 if(!GM.nofilm)film();requestAnimationFrame(frame)}
GM.run=()=>requestAnimationFrame(frame);
GM.shade=(to,d=.3)=>{const a=CU.uShade.value;return new Promise(r=>{const t0=performance.now(),q=()=>{const k=Math.min(1,(performance.now()-t0)/1000/(GM.test?d/4:d));CU.uShade.value=a+(to-a)*k;k<1?requestAnimationFrame(q):r()};q()})};
GM.toScreen=v=>{const p=v.clone().project(cam);return[(p.x+1)*640,(1-p.y)*360]};

/* ---------- small effects ---------- */
const ico=new T.IcosahedronGeometry(.08,0);
GM.burst=(at,col,n=14,sp=2.4,k=3)=>{const m=new T.MeshBasicMaterial({color:hdr(col,k),transparent:true,fog:false});for(let i=0;i<n;i++){const p=new T.Mesh(ico,m),d=P3(rnd(-1,1),rnd(-.2,1),rnd(-1,1)).normalize().multiplyScalar(sp*rnd(.5,1.5));p.position.copy(at);let life=rnd(.45,.8);p.userData.up=dt=>{life-=dt;p.position.addScaledVector(d,dt);d.y-=dt*3.4;p.rotation.x+=dt*9;p.scale.setScalar(Math.max(.01,life*2));if(life<=0)GM.fx.remove(p)};GM.fx.add(p)}};
GM.flare=(L,at,col,peak,d)=>{L.color.set(col);L.position.copy(at);return tween(d,k=>L.intensity=peak*Math.sin(k*PI),k=>k)};

/* ---------- sound ---------- */
let AC=null,mas=null,NB=null,mur=null,mus=null,musK=null;GM.ac=()=>AC;
GM.audio=()=>{if(AC)return;try{AC=new(window.AudioContext||window.webkitAudioContext);mas=AC.createGain();mas.connect(AC.destination);NB=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 const s=AC.createBufferSource();s.buffer=NB;s.loop=true;const f=AC.createBiquadFilter();f.type='bandpass';f.frequency.value=520;f.Q.value=.45;mur=AC.createGain();mur.gain.value=0;s.connect(f).connect(mur).connect(mas);s.start();GM.mute();}catch(e){}};
GM.mute=()=>{const on=GM.save.sound;if(mas)mas.gain.value=on?.55:0;OPC.fx=on?2:0;OPC.mus=0;som.volume();if(mus)mus.muted=!on};
GM.crowd=v=>{if(mur)mur.gain.setTargetAtTime(v,AC.currentTime,.5)};
GM.music=(k,loop=true,vol=.34)=>{if(musK===k)return;musK=k;const o=mus;if(o){let v=o.volume;const t=setInterval(()=>{v-=.04;if(v<=0){clearInterval(t);o.pause()}else o.volume=v},50)}if(!k){mus=null;return}mus=new Audio('mus/'+k+'.mp3');mus.loop=loop;mus.vol=vol;mus.volume=vol;mus.muted=!GM.save.sound;mus.play().catch(()=>{})};
GM.duck=h=>{if(mus)mus.volume=mus.vol*(h?.3:1)};
GM.cutscene=async f=>{GM.duck(1);try{await f()}catch(e){console.error(e);globalThis.CINE=null;stage.classList.remove('sfcena');document.querySelectorAll('.sfc').forEach(q=>q.remove())}finally{GM.duck(0);last=performance.now()}};
GM.pauseMusic=h=>{if(mus)h?mus.pause():mus.play().catch(()=>{})};
const env=(g,t,a,p,d)=>{g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(p,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)};
function tone(f0,f1,a,d,p,type='sine',t0=0){const t=AC.currentTime+t0,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+a+d);env(g,t,a,p,d);o.connect(g).connect(mas);o.start(t);o.stop(t+a+d+.05)}
function noise(type,f0,f1,a,d,p,q=1,t0=0){const t=AC.currentTime+t0,s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=NB;f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+a+d);env(g,t,a,p,d);s.connect(f).connect(g).connect(mas);s.start(t,rnd(1));s.stop(t+a+d+.05)}
GM.ambience=id=>{
 if(!AC||!GM.save.sound)return;
 const i=GM.ARENAS.findIndex(a=>a.id===id);
 const hz=[360,1900,98,810,220,125,1200,470,660,540,990,330][i];
 noise('bandpass',hz,hz*.65,.22,1.8,.12,2);
 if(['garden','fair','stage','sky','league'].includes(id))tone(hz,hz*1.5,.1,.84,.042,'sine',.2)
};
const SFX={hit(){noise('lowpass',1400,180,.005,.22,.9);tone(120,42,.005,.28,.9)},big(){noise('lowpass',2200,140,.005,.4,1);tone(150,36,.005,.45,1);noise('highpass',3000,6000,.01,.25,.25)},whoosh(){noise('bandpass',380,2600,.12,.28,.35,1.4)},charge(){tone(180,920,.55,.08,.14,'sawtooth');noise('bandpass',900,5200,.5,.1,.12,3)},shot(){noise('bandpass',3200,600,.01,.4,.4,2);tone(880,220,.01,.3,.18,'triangle')},spawn(){[660,990,1320].forEach((f,i)=>tone(f,f*1.01,.01,.22,.2,'triangle',i*.07))},faint(){tone(330,70,.02,.7,.3,'triangle')},guard(){tone(520,780,.02,.35,.2)},up(){[440,554,659].forEach((f,i)=>tone(f,f,.01,.2,.14,'triangle',i*.08))},down(){[440,370,311].forEach((f,i)=>tone(f,f,.01,.2,.14,'triangle',i*.08))},ui(){tone(880,880,.003,.05,.1,'square')},move(){noise('bandpass',600,1800,.05,.2,.16,1.2)},
 stellar(){[392,523,784,1046,1568].forEach((f,i)=>tone(f,f*1.005,.9,1.6,.13,'sine',i*.14));noise('highpass',5000,9000,1.1,1.3,.1)},cheer(){noise('bandpass',900,1500,.25,1.5,.3,.5)}};
GM.sfx=k=>{if(!GM.save.sound)return;if(AC)try{SFX[k]()}catch(e){}};

})();
