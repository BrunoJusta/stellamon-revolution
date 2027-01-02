# Assembles stella.js (creature, joint, face and Stellar Form code) from the sequel repository, line for line.
import re,json,base64,os,shutil
R=os.environ.get('SEQUEL','../stellamon-sequel').rstrip('/')+'/'
rd=lambda f:open(R+f,encoding='utf-8').read()
L=rd('motor.js').split('\n'); mot='\n'.join(L[1:114]+L[140:162])
sf=rd('sf.js'); a=sf.index('const SF='); b=sf.index(' /* na Stelladex'); c=sf.index(' const RM=matchMedia'); 
sf=sf[a:b]+' return S})();'
sf=sf.replace("const up0=Ator.prototype.up;Ator.prototype.up=function(dt){up0.call(this,dt);if(this.id===201||this.id>D&&this.id<520)S.tempo.value=performance.now()/1000%600;","const up0=Ator.prototype.up;Ator.prototype.up=function(dt){up0.call(this,dt);if(this.id===201||this.id>D&&this.id<520)S.tempo.value=performance.now()/1000%600;")
dad=rd('dados.js')
g=rd('gente.js').split('\n'); gente='\n'.join(g[0:30]+g[31:70])
jor=re.search(r"const Jornadas",rd('jornadas.js'))
head='''/* Built by build.py from the sequel repository (base, rig, extra, dados, gente, humanos, motor, neb, sf). Do not edit by hand. */
const cena=new THREE.Scene,DES={},TXT={},Jornadas={pintar(){}},MUNDO={};let J=null,MAPA=null,BAT=null;
'''
mot=mot.replace('C=Math.cos(o.y),S_=Math.sin(o.y)','C=Math.cos(this.wry??o.y),S_=Math.sin(this.wry??o.y)').replace('this.o.position.x+(x*C+z*S_)*e','(this.wx??this.o.position.x)+(x*C+z*S_)*e').replace('this.o.position.z+(-x*S_+z*C)*e','(this.wz??this.o.position.z)+(-x*S_+z*C)*e')
assert mot.count('this.wx??')==1 and mot.count('this.wry??')==2
i=mot.index('const carrega=');j=mot.index('const GEO={}');mot=mot[:i]+mot[j:]

s2=rd('s2hist.js');i=s2.index("{const nv=(id,b,c,e)=>");j=s2.index("const AM=957");novos=s2[i:j]
fx=rd('fx.js')
def sub(a,b,t):
    assert t.count(a)==1,(t.count(a),a);return t.replace(a,b)
# the battle film has bloom and its own tone curve, so light shapes are stored brighter
fx=sub("'\\n#include <colorspace_fragment>\\nfloat A_","'\\ngl_FragColor.rgb*=1.9;\\nfloat A_",fx)
fx=sub("new T.MeshBasicMaterial({color:c,transparent:true","new T.MeshBasicMaterial({color:C_(c).multiplyScalar(2),transparent:true",fx)
i=fx.index("const ecra=(c,a=.55");j=fx.index("const escuro=");fx=fx[:i]+"const ecra=(c,a=.55,d=.22)=>GM.flash(a*.55,d);\n"+fx[j:]

lider=rd('s2lider.js');a0="cena_=(id,f)=>{const a=MAPAS[id];MAPAS[id]=()=>{const m=a(),g=new T.Group;m.c.add(g);f(g,m);return m}}"
assert a0 in lider;lider='const DECOR={};/* set pieces of each leader, used by the arenas */\n'+lider.replace(a0,"cena_=(id,f)=>{DECOR[id]=f}")
fx=sub("position:fixed;inset:0;pointer-events:none;z-index:3;opacity:0;background:radial-gradient(circle at 60% 40%,#ffffffd8,#e4f4fff2)'","position:absolute;inset:0;pointer-events:none;opacity:0;background:radial-gradient(circle at 60% 40%,#ffffff88,#e4f4ffa8)';v.className='veil'",fx);assert fx.count('document.body.append(v)')==1;fx=fx.replace('document.body.append(v)',"document.getElementById('gl').after(v)")
l2=rd('luta2.js');l2=l2[:l2.index("/* ---------- estrela de captura")]
ajuda='''
const sua=k=>k*k*(3-2*k),sai_=k=>1-(1-k)**3,anima=(t,f)=>GM.tween(t*(GM.fxT||1),f,k=>k),jogo=s=>anima(s,()=>{}),topoP=()=>null,Cinema={};
'''
out=[head,rd('base.js'),rd('rig.js'),rd('extra.js'),dad,gente,rd('humanos.js'),mot.replace('const DES={};',''),rd('som.js'),rd('neb.js'),sf,novos,lider,ajuda,fx,l2]
open('stella.js','w',encoding='utf-8').write('\n'.join(out))
print(len('\n'.join(out))//1024,'KB')

# stellar.js: the Stellar Form cutscene of A Sky of Memories, redrawn inside the 1280x720 stage of this game
c=rd('sfcine.js');c=c[:c.index(" /* ---------- a evolução normal")]+" return S})();\n"
for a,b,n in [("innerHeight",'720',None),("innerWidth",'1280',None),("position:fixed;inset:0;z-index:9","position:absolute;inset:0;z-index:9",1),
  ("document.body.append(d)","document.getElementById('stage').append(d)",1),("document.body.classList","document.getElementById('stage').classList",2),
  ("body.sfcena>*:not(#jogo):not(.sfc):not(#defs),body.sfcena>*:not(#jogo):not(.sfc):not(#defs) *{visibility:hidden!important}","#stage.sfcena #ui,#stage.sfcena #ui *{visibility:hidden!important}",1),
  ("carrega(n),carrega(n+300)","GM.load(n)",1),("OPC.bat?1.3:1","GM.save.speed>1?1.3:1",1),("ren.render(cen,cam)","GM.show(cen,cam)",1),("ren.compile(cen,cam)","GM.warm(cen,cam)",1),("Outfit,Kanit,system-ui","Kanit,system-ui",1)]:
    k=c.count(a);assert k and (n is None or k==n),(k,a);c=c.replace(a,b)
open('stellar.js','w',encoding='utf-8').write('/* Built by tools/build.py from sfcine.js of the sequel. Do not edit by hand. */\n'+c)
