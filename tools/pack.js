// Packs: models (4 per file), roster table and drawing atlas list
const fs=require('fs'),vm=require('vm');global.window={};const R=require('path').resolve(process.env.SEQUEL||'../stellamon-sequel')+'/';
const src=fs.readFileSync(R+'dados.js','utf8')+'\n'+fs.readFileSync(R+'extra.js','utf8')+'\nglobalThis.__={B,LIN,EVO,G,EXTRA}';vm.runInThisContext(src);const{B,LIN,EXTRA}=__;
B[201]=['Nebulursa',['Dark','Fairy'],[122,108,106,112,102,70]];
const evo=new Set;LIN.forEach(l=>l.forEach((n,i)=>l[i+1]&&evo.add(n)));
[173,188,191,197,199].forEach(n=>evo.add(n));
const ids=Object.keys(B).map(Number).filter(n=>n<300&&(!evo.has(n)||n==28)&&n!=177).sort((a,b)=>a-b);
for(const f of fs.readdirSync(R+'m'))if(f.endsWith('.js')){window.MODELS??={};require(R+'m/'+f)}
const M=window.MODELS,need=[...ids,501,483,901,903,904,906,908,911,912,913,914,915,916,922,926,929,930,935,936,937];const miss=need.filter(n=>!M['e'+n]);console.log('roster',ids.length,'missing',miss);
fs.rmSync('p',{recursive:true,force:true});fs.mkdirSync('p');const map={};let k=0;const keep=['p','n','c','m','w','i','k','sc'];
const all=need.filter(n=>M['e'+n]&&n!=501&&n!=483);for(let i=0;i<all.length;i+=4){const q=all.slice(i,i+4);if(q.includes(201))q.push(501);if(q.includes(183))q.push(483);const o={};q.forEach(n=>{map[n]=k;const s=M['e'+n],t={};keep.forEach(c=>{if(s[c]!==undefined)t[c]=s[c]});o['e'+n]=t;/* second model of the same creature: Napanda asleep, Cabeçouro without its mask, females *//* standing pose of a creature that rears (Manjerical) */const w=M['e'+n+'m'];if(w){const u={};keep.forEach(c=>{if(w[c]!==undefined)u[c]=w[c]});o['e'+n+'m']=u;console.log('standing model',n)}const f=M['e'+n+'f'];if(f){const u={};keep.forEach(c=>{if(f[c]!==undefined)u[c]=f[c]});o['e'+n+'f']=u;console.log('second model',n)}});fs.writeFileSync('p/m'+k+'.js','Object.assign(MODELS,'+JSON.stringify(o)+');\n');k++}
fs.writeFileSync('roster.js','/* roster: every Stellamon that no longer evolves, plus Lazitty. PACK: which model file each one lives in */\nconst ROSTER='+JSON.stringify(ids)+',PACK='+JSON.stringify(map)+';\n');
console.log('packs',k)
