/* Challenge 100 calibration, isolated from the published game.
   Development: 20 agents per profile + separate tuning seeds.
   Validation: 20 fresh agents per profile; Super Elite feasibility comparison.
   A candidate is never published automatically. */
const fs=require('node:fs'),crypto=require('node:crypto');
const H=require('./human-player-v2.cjs'),S=require('./super-elite.cjs');
const names=Object.keys(H.PROFILES),DEV=Array.from({length:20},(_,i)=>i+1),HOLD=Array.from({length:20},(_,i)=>101+i),TUNE=[31,47],ORACLE=[701,907];
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
const mean=a=>a.length?a.reduce((n,x)=>n+x,0)/a.length:null;
const effort=r=>r.seconds+8*r.attempts.filter(a=>!a.win).length+(r.win?0:Math.max(14,(r.attempts.at(-1).total-r.attempts.at(-1).collected+1)*3));
const goal=(i,n)=>12+66*i/(n-1);
const targets={novice:[.94,.01],casual:[.97,.04],medium:[.98,.12],expert:[.99,.25],elite:[.995,.40]};
function script(html){return html.match(/<script>([\s\S]*?)<\/script>/)[1]}
function metadata(html){
 return new Function(S.SHIM+script(html)+'\nreturn (()=>{const out=[];for(let l=1;l<=SHORT_MAX;l++)for(let s=1;s<=shortSectors(l);s++){const orig=shortSource(l),prev=s>1?fieldForSector(orig,s-1,shortSectors(l),0):null,t=prev?.balls.filter(b=>b.state==="idle").at(-1)?.type||0,f=fieldForSector(orig,s,shortSectors(l),t),types=f.balls.filter(b=>b.state!=="spent").map(b=>b.type);out.push({level:l,sector:s,entryType:t,rank:f.evRank,sourceLevel:orig,liveTune:DYN_PLAN[f.evRank]||0,lesson:!!f.lesson,balls:types.length-1,hard:types.filter(t=>TYPES[t].rank>=2).length,controlDifficulty:types.reduce((a,t)=>a+(TYPES[t].rank||0),0)/types.length,hazards:f.hazards.length,moving:f.hazards.filter(h=>h.kind!=="fixed").length,walls:f.walls.length,zones:f.zones.length,movingTargets:f.balls.filter(b=>b.dynMotion).length,hunter:+!!f.hunter,boss:+!!f.boss,route:f.route,deadline:Number.isFinite(f.evDeadline)?f.evDeadline:null,slack:f.dynSlack,motion:f.motionScale,chase:f.chaseScale,rule:f.rule,feature:f.dynFeature,combo:+!!f.dynCombo,reactive:+!!f.dynReactive});}return out})()')();
}
function survey(html,seed){
 const info=H.limits(html);return names.map(profile=>{
  const r=H.run(html,{profile,seed,learn:false,cases:info.cases,attempts:3});
  const career=H.run(html,{profile,seed,learn:true});
  return {source:sha(html),profile,seed,rows:r.results.flatMap(x=>x.sectors),career:H.summarize(career),summary:H.summarize(r)};
 });
}
function rank(v){const idx=v.map((x,i)=>[x,i]).sort((a,b)=>a[0]-b[0]),out=[];for(let i=0;i<idx.length;){let j=i+1;while(j<idx.length&&idx[j][0]===idx[i][0])j++;for(let k=i;k<j;k++)out[idx[k][1]]=(i+j-1)/2;i=j}return out}
function corr(a,b){const x=rank(a),y=rank(b),mx=mean(x),my=mean(y),dx=x.map(v=>v-mx),dy=y.map(v=>v-my),den=Math.sqrt(dx.reduce((s,v)=>s+v*v,0)*dy.reduce((s,v)=>s+v*v,0));return den?dx.reduce((s,v,i)=>s+v*dy[i],0)/den:null}
function summarize(html,reports,expected,strict=true){
 const fields=metadata(html),n=fields.length,source=sha(html),keys=new Set();
 for(const r of reports){const k=r.profile+':'+r.seed;if(keys.has(k)||!names.includes(r.profile)||!expected.includes(r.seed)||r.source!==source||r.rows.length!==n||r.rows.some((x,i)=>x.level!==fields[i].level||x.sector!==fields[i].sector))throw Error('Coverage mismatch '+k);keys.add(k)}
 if(strict&&keys.size!==names.length*expected.length)throw Error('Missing reports: '+keys.size);
 const rows=fields.map((f,i)=>{
  const rs=reports.map(r=>r.rows[i]),win=mean(rs.map(r=>+r.win)),e=mean(rs.map(effort));
  return {...f,n:rs.length,success:win,effort:e,target:goal(i,n),byProfile:Object.fromEntries(names.map(p=>{const a=reports.filter(r=>r.profile===p).map(r=>r.rows[i]);return[p,{success:mean(a.map(r=>+r.win)),effort:mean(a.map(effort))}]}))};
 });
 let inversions=[],boundary=0,drop=0;
 for(let i=1;i<n;i++)if(rows[i].effort<=rows[i-1].effort){let d=rows[i-1].effort-rows[i].effort,b=rows[i].level!==rows[i-1].level;inversions.push({from:[rows[i-1].level,rows[i-1].sector],to:[rows[i].level,rows[i].sector],drop:d,boundary:b});drop+=d;if(b)boundary++}
 const features=['rank','balls','hard','controlDifficulty','hazards','moving','walls','zones','movingTargets','hunter','boss','route','deadline','slack','motion','chase','combo','reactive'];
 const correlations=features.map(k=>{const a=rows.filter(r=>Number.isFinite(r[k]));const centered=(key)=>a.map(r=>r[key]-mean(a.filter(q=>Math.floor((q.level-1)/10)===Math.floor((r.level-1)/10)).map(q=>q[key])));return {feature:k,n:a.length,effortRho:corr(a.map(r=>r[k]),a.map(r=>r.effort)),successRho:corr(a.map(r=>r[k]),a.map(r=>r.success)),withinDecileEffortRho:corr(centered(k),centered('effort')),withinDecileSuccessRho:corr(centered(k),centered('success'))}}).sort((a,b)=>Math.abs(b.effortRho||0)-Math.abs(a.effortRho||0));
 const rules=Object.fromEntries([...new Set(rows.map(r=>r.rule))].map(k=>{const a=rows.filter(r=>r.rule===k);return[k,{n:a.length,effort:mean(a.map(r=>r.effort)),success:mean(a.map(r=>r.success))}]}));
 const profiles=Object.fromEntries(names.map(p=>{const a=reports.filter(r=>r.profile===p),rs=a.flatMap(r=>r.rows);return [p,{players:a.length,success:mean(rs.map(r=>+r.win)),first:mean(rs.map(r=>+r.first)),careerMean:mean(a.map(r=>r.career.levelsCompleted)),careerMax:Math.max(0,...a.map(r=>r.career.levelsCompleted)),careerComplete:a.filter(r=>r.career.complete).length}]}));
 return {source,players:reports.length,n,sectorRuns:n*reports.length,rows,profiles,correlations,rules,inversions:inversions.length,boundaryInversions:boundary,meanDrop:drop/(n-1),mae:mean(rows.map(r=>Math.abs(r.effort-r.target))),zeroSuccess:rows.filter(r=>r.success===0).length,earlySuccess:mean(rows.filter(r=>r.level<=10).map(r=>r.success)),lateSuccess:mean(rows.filter(r=>r.level>=80).map(r=>r.success)),largestDrops:inversions.sort((a,b)=>b.drop-a.drop).slice(0,20),bands:Array.from({length:10},(_,i)=>{const a=rows.filter(r=>Math.floor((r.level-1)/10)===i);return{start:i*10+1,end:(i+1)*10,n:a.length,effort:mean(a.map(r=>r.effort)),success:mean(a.map(r=>r.success))}})};
}
function tune(html,start,end,seeds=TUNE){
 const fields=metadata(html),n=fields.length,subset=fields.slice(start-1,end),requests=subset.flatMap(f=>[...new Set([f.liveTune,-6,-3,0,3,6])].filter(t=>!f.lesson||Math.abs(t)<=3||t===f.liveTune).map(tune=>({...f,tune})));
 const samples=new Map();
 for(const profile of ['medium','expert','elite'])for(const seed of seeds){
  const r=H.run(html,{profile,seed,learn:false,cases:requests,attempts:3});
  const a=r.results.flatMap(x=>x.sectors);if(a.length!==requests.length)throw Error('Tune coverage');
  for(let i=0;i<a.length;i++){const c=requests[i],k=c.rank+':'+c.tune;if(!samples.has(k))samples.set(k,[]);samples.get(k).push({profile,effort:effort(a[i]),win:a[i].win});}
 }
 return {source:sha(html),start,end,rows:subset.map((f,j)=>({...f,target:goal(start+j-1,n),candidates:requests.filter(c=>c.rank===f.rank).map(c=>{const a=samples.get(c.rank+':'+c.tune),e=mean(a.map(x=>x.effort));return{tune:c.tune,effort:e,spread:Math.max(...a.map(x=>x.effort))-Math.min(...a.map(x=>x.effort)),wins:a.filter(x=>x.win).length,success:mean(a.map(x=>+x.win)),byProfile:Object.fromEntries(['medium','expert','elite'].map(p=>[p,mean(a.filter(x=>x.profile===p).map(x=>+x.win))]))}})}))};
}
function select(html,reports,full=true){
 const f=metadata(html),rows=reports.flatMap(r=>{if(r.source!==sha(html))throw Error('Source mismatch');return r.rows}).sort((a,b)=>a.rank-b.rank);
 if(full&&(rows.length!==f.length||rows.some((r,i)=>r.rank!==f[i].rank)))throw Error('Tuning coverage');
 let prev=null,back=[];
 for(let i=0;i<rows.length;i++){const r=rows[i],scores=[],links=[],p=f.findIndex(x=>x.rank===r.rank)/(f.length-1);
  for(const x of r.candidates){
   let best=0,at=-1;if(prev){best=Infinity;for(let j=0;j<prev.length;j++){const a=rows[i-1].candidates[j],inv=Math.max(0,a.effort-x.effort+.01),jump=Math.abs(x.effort-a.effort-66/(f.length-1));const cost=prev[j]+4*inv+.45*jump+(inv>0?5:0);if(cost<best){best=cost;at=j}}}
   let prob=0;for(const [k,v] of Object.entries(x.byProfile)){const [a,b]=targets[k];prob+=Math.abs(v-(a+(b-a)*p))*8;}
   const cost=Math.abs(x.effort-r.target)+prob+.16*x.spread+.60*Math.abs(x.tune-r.liveTune)+(p<.15&&x.wins===0?90:0);
   scores.push(best+cost);links.push(at);
  }
  prev=scores;back.push(links);
 }
 let at=prev.indexOf(Math.min(...prev)),plan={},chosen=[];
 for(let i=rows.length-1;i>=0;i--){const r=rows[i],x=r.candidates[at];plan[r.rank]=x.tune;chosen.push({rank:r.rank,level:r.level,sector:r.sector,old:r.liveTune,new:x.tune,effort:x.effort,target:r.target,success:x.success});at=back[i][at]}
 return {plan,chosen:chosen.reverse()};
}
function patch(html,plan){
 const marker=/DYN_PLAN=\/\*DYN_TUNING\*\/\{[^\n]*?\};/,m=html.match(marker);if(!m)throw Error('Missing plan');
 const old=JSON.parse(m[0].slice('DYN_PLAN=/*DYN_TUNING*/'.length,-1)),merged={...old,...plan};for(const k of Object.keys(merged))if(!merged[k])delete merged[k];
 return html.replace(marker,'DYN_PLAN=/*DYN_TUNING*/'+JSON.stringify(merged)+';');
}
function geometry(html){
 return new Function(S.SHIM+script(html)+'\nreturn (()=>{let cases=0,bad=[],bosses=0;for(let l=1;l<=SHORT_MAX;l++){const orig=shortSource(l),n=shortSectors(l);for(let s=1;s<=n;s++){for(const t of s===1?[0]:DYN_PUBLIC.filter(t=>DYN_UNLOCK[t]<=orig)){const f=fieldForSector(orig,s,n,t);cases++;if(t===0&&f.boss)bosses++;if(f.dynFallback||f.balls.some(b=>!DYN_SET.has(b.type)||DYN_UNLOCK[b.type]>orig||b.state!=="spent"&&!dynCompatible(f,b.type)||!Number.isFinite(b.x)||!Number.isFinite(b.y)||b.x<b.r||b.x>W-b.r||b.y<b.r||b.y>H-b.r||f.hazards.some(h=>dist(h,b)<h.r+b.r)||f.walls.some(w=>wallCollision(b,w))||f.balls.some(q=>q!==b&&dist(q,b)<q.r+b.r)))bad.push({level:l,sector:s,entry:t,rank:f.evRank});}}}return {cases,bosses,invalid:bad.length,bad};})()')();
}
function oracle(html,start,end){
 const cases=H.limits(html).cases.slice(start-1,end);return {source:sha(html),start,end,rows:cases.map((c,i)=>({...c,results:[]}))};
}
function oracleRun(html,start,end,seeds=ORACLE){
 const base=oracle(html,start,end),cases=H.limits(html).cases.slice(start-1,end);
 for(const seed of seeds){const a=S.simulate(html,{profile:'superelite',solver:true,sectorCases:cases,attempts:12,seedOffset:seed,limit:65});if(a.length!==cases.length)throw Error('Oracle coverage');a.forEach((r,i)=>base.rows[i].results.push({seed,win:r.win,attempts:r.attempts.length,reason:r.attempts.at(-1).why}));}
 return base;
}
function compare(before,after,oracleBefore,oracleAfter,geo){
 if(oracleBefore.some(x=>x.source!==before.source)||oracleAfter.some(x=>x.source!==after.source))throw Error('Oracle source mismatch');const ob=oracleBefore.flatMap(x=>x.rows),oa=oracleAfter.flatMap(x=>x.rows);if(ob.length!==before.n||oa.length!==after.n||ob.some((r,i)=>r.level!==oa[i].level||r.sector!==oa[i].sector))throw Error('Oracle coverage mismatch');
 const win=r=>r.results.some(x=>x.win),oldSolved=ob.filter(win).length,newSolved=oa.filter(win).length,regressed=ob.filter((r,i)=>win(r)&&!win(oa[i])).map(r=>[r.level,r.sector]),unsolved=oa.filter(r=>!win(r)).map(r=>[r.level,r.sector]);
 const improved=after.inversions<before.inversions&&after.boundaryInversions<=before.boundaryInversions&&after.meanDrop<=before.meanDrop&&after.mae<before.mae&&after.earlySuccess>=before.earlySuccess-.02;
 return {improved,strictMonotonic:after.inversions===0,geometry:geo,solver:{oldSolved,newSolved,regressed,unsolved},accepted:improved&&after.inversions===0&&geo.invalid===0&&geo.bosses===100&&regressed.length===0&&unsolved.length===0,notes:['No automatic publication.','Strict gate requires every adjacent sector to increase measured effort and every sector to be solved by at least one Super Elite run.','Synthetic results cannot be interpreted as measured human difficulty.']};
}
const read=p=>JSON.parse(fs.readFileSync(p,'utf8')),write=(p,x)=>fs.writeFileSync(p,JSON.stringify(x,null,2));
if(require.main===module){
 const [cmd,file,...a]=process.argv.slice(2),html=fs.readFileSync(file,'utf8');
 if(cmd==='survey'){const [seed,out]=a;write(out,survey(html,+seed))}
 else if(cmd==='summary'){const [kind,out,...paths]=a;const r=summarize(html,paths.flatMap(read),kind==='hold'?HOLD:DEV);write(out,r);console.log(JSON.stringify({players:r.players,sectorRuns:r.sectorRuns,profiles:r.profiles,inversions:r.inversions,boundaryInversions:r.boundaryInversions,mae:r.mae,correlations:r.correlations,bands:r.bands},null,2))}
 else if(cmd==='tune'){const [start,end,out]=a;write(out,tune(html,+start,+end))}
 else if(cmd==='merge'){const [candidate,planFile,geoFile,...paths]=a;const r=select(html,paths.map(read));let c=patch(html,r.plan),g=geometry(c);r.revertedForGeometry=[...new Set(g.bad.map(x=>x.rank))];const live=Object.fromEntries(metadata(html).map(x=>[x.rank,x.liveTune]));for(const rank of r.revertedForGeometry)r.plan[rank]=live[rank];if(r.revertedForGeometry.length){c=patch(html,r.plan);g=geometry(c)}fs.writeFileSync(candidate,c);write(planFile,r);write(geoFile,g)}
 else if(cmd==='oracle'){const [start,end,out]=a;write(out,oracleRun(html,+start,+end))}
 else if(cmd==='compare'){const [before,after,geo,out,...paths]=a;const b=paths.filter(p=>p.includes('oracle-base-')).sort().map(read),c=paths.filter(p=>p.includes('oracle-candidate-')).sort().map(read);b.sort((x,y)=>x.start-y.start);c.sort((x,y)=>x.start-y.start);const r=compare(read(before),read(after),b,c,read(geo));write(out,r);console.log(JSON.stringify(r,null,2))}
 else throw Error('Unknown command');
}
module.exports={metadata,survey,summarize,tune,select,patch,geometry,oracleRun,compare};
