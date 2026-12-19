/* RELAY 8.3: closed-loop robust calibration, measured physics, same medium profile.
   Fixed comparison: 8.1 paired on seeds 601/809/1009, final-level 21.97875.
   Target 32.968125 (=1.5x). Strict chronological sector target; level 100
   mean is exactly the endpoint target. No artificial waiting or score padding.
   Three search rounds retain the previous candidate pool; separate final holdout. */
const L=require('./rebuilt-linear.cjs'),P=require('./rebuilt-plus50-refine.cjs'),S=require('./rebuilt-diagnostic.cjs');
const DEV=[601,809,1009,1103,1213],HOLD=[1301,1451,1601,1753,1901,2053,2203];
const START=4.4,END=32.968125,LASTMEAN=568.5,STEP=(END-START)/(LASTMEAN-1);
const goal=r=>START+STEP*(r-1),mean=a=>a.reduce((s,x)=>s+x,0)/a.length;
const median=a=>{a=a.slice().sort((x,y)=>x-y);return (a[(a.length-1)>>1]+a[a.length>>1])/2};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const unique=a=>[...new Map(a.map(x=>[JSON.stringify(Object.fromEntries(Object.entries(x).sort(([a],[b])=>a.localeCompare(b)))),x])).values()];
function prepare(html){
 const replace=(a,b)=>{if(!html.includes(a))throw Error('Missing '+a.slice(0,120));html=html.replace(a,b)};
 // Preserve every old configuration when the new controls are absent.
 // Interleave precision checkpoints with transfers rather than forcing long
 // end-of-sector backtracking through spent marbles.
 replace('let prev=f.balls[n],added=0;','let prev=f.balls[n],added=0;const routeInterleave=!!tune.interleave;let detours=0;');
 replace('const wantX=180+sign*span,wantY=clamp(tune.longRoute?(k%2?430:70)+(tune.depth||0):115+(k%3)*106+(tune.depth||0),45,490);',`
   const after=routeInterleave?clamp(Math.round((k+1)*n/(extra+1)),0,n):n;
   const a=f.balls[after],b=f.balls[after+1]||f.exit;
   const blend=clamp(tune.blend??.5,.1,.9);
   const wantX=clamp(routeInterleave?(a.x+(b.x-a.x)*blend)+sign*span:180+sign*span,26,W-26);
   const wantY=clamp(routeInterleave?(a.y+(b.y-a.y)*blend)+(tune.depth||0):tune.longRoute?(k%2?430:70)+(tune.depth||0):115+(k%3)*106+(tune.depth||0),45,490);
   const rr=clamp(tune.checkR||13,9,20);
`);
 replace('if(!evFree(f,q,16)||','if(!evFree(f,q,rr+3)||');
 replace('rbExtraDistance+=dist(prev,q);prev=q;added++;\n   f.checkpoints.push({...q,r:13,after:n,done:false,rbExtra:true,rbOrder:k});','rbExtraDistance+=dist(prev,q);prev=q;added++;if(routeInterleave)detours+=dist(a,q)+dist(q,b)-dist(a,b);\n   f.checkpoints.push({...q,r:rr,after,done:false,rbExtra:true,rbOrder:k});');
 replace('rbExtraDistance+=dist(prev,f.exit)-dist(f.balls[n],f.exit)-extra*110;','rbExtraDistance=routeInterleave?detours-extra*110:rbExtraDistance+dist(prev,f.exit)-dist(f.balls[n],f.exit)-extra*110;');
 // Smooth early geometry continuously without changing the marble physics.
 replace('+(tune.path||0)-Math.floor(attempt/16)*14,8,140)','+(tune.path||0)-Math.floor(attempt/16)*14,8,140)');
 replace('x=clamp(x+(rnd()-.5)*(3+10*p),42,318);','x=clamp(x+(rnd()-.5)*(3+10*p)+(tune.lateral||0)*(i%2?1:-1),42,318);');
 // Optional real fine adjustment of exit position: only fixed normal exits.
 // Moving, secret and alternate exits retain their original semantics.
 replace('let rbExtraDistance=0;','if(tune.exitShift&&!f.dynExit&&!f.dynAlt&&!f.dynSecret){const x=clamp(180+tune.exitShift,40,320);if(dynPointClear(f,{x,y:35},f.exit.r))f.exit.x=x;}\n let rbExtraDistance=0;');
 return html.replace('versione 8.2.1-beta · Linear Plus 50','versione 8.3.0-beta · Precision Balance')
 .replaceAll('relay.save.v821.linearplus100','relay.save.v83.precision100')
 .replace('version:8200,level','version:8300,level').replace('c.version!==8200','c.version!==8300');
}
function getCases(html,baseline,previous){
 const old=P.planOf(baseline),live=P.planOf(html);
 if(previous.rows.length!==572)throw Error('Missing 572 sector reference rows');
 return previous.rows.map((r,i)=>{
  if(r.rank!==i+1)throw Error('Bad reference chronology');
  return {...r.before.case,rank:r.rank,level:r.level,sector:r.sector,old:r.before.effort,oldLevel:previous.levels[r.level-1].before,previous:r.after.effort,target:goal(r.rank),baseline:old[r.rank]||{},base:live[r.rank]||{}};
 });
}
function coarse(c){
 const b=c.base,a=c.baseline,p=(c.rank-1)/571,gap=c.target-c.previous,need=Math.round(gap/3),n=b.extra||0,out=[b,a];
 const add=(t,o=b)=>out.push({...o,...t});
 // Pick safer geometry before lengthening the route; preserve context.
 for(const path of [-25,-10,10,25])add({path:(b.path||0)+path});
 add({balls:(b.balls||0)+1});add({balls:(b.balls||0)-1});
 for(const shift of [-45,45])add({exitShift:shift});
 if(c.rank>=6){add({hazards:(b.hazards||0)-1});add({hazards:(b.hazards||0)+1});}
 if(c.rank>=25){add({motion:(b.motion||0)-3});add({motion:(b.motion||0)+2});}
 if(c.rank>=72)add({time:(b.time||0)+3});
 if(c.rank<12){for(const k of [1,2,3])add({balls:(a.balls||0)+k,path:(a.path||0)+40*k,shape:k%2},a);}
 if(c.rank>=12){
  for(const extra of [...new Set([Math.max(0,n-1),n+1,clamp(n+need,0,8),clamp(n+need+1,0,8)])]){
   add({extra:clamp(extra,0,8),span:125,longRoute:!!b.longRoute});
   add({extra:clamp(extra,0,8),span:125,interleave:true,longRoute:false});
  }
  // Alternate ordered route geometries reduce exposure to spent balls.
  add({extra:clamp(n,1,8),span:95,interleave:true,longRoute:false});
  add({extra:clamp(n+1,1,8),span:140,interleave:true,longRoute:false,side:1});
  if(p>.35&&!c.lesson){add({hazards:(b.hazards||0)-2,motion:(b.motion||0)-3,time:(b.time||0)+3,extra:clamp(n+1,1,8),interleave:true,span:125});}
  if(p>.55){add({shape:0,extra:clamp(n,1,8),span:125});add({shape:2,extra:clamp(n,1,8),span:125});}
  if(c.hunter)add({chase:(b.chase||0)-4,extra:clamp(n,0,8),interleave:true});
 }
 return unique(out);
}
function robust(x){
 if(!x.valid||x.samples.length!==DEV.length)return Infinity;
 const e=x.samples.map(s=>s.effort),m=median(e),mad=median(e.map(v=>Math.abs(v-m)));
 // Favor consistent steering effort rather than rare huge collision penalties.
 return .20*mad+.045*x.spread+.12*Math.max(0,x.mean-m)+250*(DEV.length-x.wins);
}
function localCost(c,x){return Math.abs(x.effort-c.target)+robust(x)}
function fine(c,prior,round){
 const valid=prior.candidates.filter(x=>x.valid).sort((a,b)=>localCost(c,a)-localCost(c,b));
 const best=prior.chosen?.tune||valid[0]?.case.rbTune||c.base,alt=valid.find(x=>JSON.stringify(x.case.rbTune)!==JSON.stringify(best))?.case.rbTune||best,out=[best];
 const add=(t,b=best)=>out.push({...b,...t});
 const d=round===2?12:5;
 for(const b of [best,alt]){
  for(const q of [-d,-Math.round(d/2),Math.round(d/2),d])add({path:(b.path||0)+q},b);
  for(const q of [-d,d])add({exitShift:clamp((b.exitShift||0)+q,-135,135)},b);
  for(const q of [-d,d])add({lateral:clamp((b.lateral||0)+q,-40,40)},b);
  if(b.extra){
   for(const q of [-d,d]){add({span:clamp((b.span||110)+q,35,145)},b);add({depth:clamp((b.depth||0)+q,-90,90)},b)}
   for(const q of [-2,2])add({checkR:clamp((b.checkR||13)+q,9,20)},b);
   if(b.interleave)for(const q of [-.1,.1])add({blend:clamp((b.blend??.5)+q,.1,.9)},b);
  }else if(c.rank>=12)add({extra:1,span:40,interleave:true,blend:.5},b);
 }
 // If still too far from target, explore a distinct geometry instead of
 // repeatedly tuning the same unstable layout.
 const err=(prior.chosen?.effort??valid[0]?.effort??c.previous)-c.target;
 if(Math.abs(err)>1.5&&c.rank>=12){
  add({extra:clamp((best.extra||0)+(err>0?-1:1),0,8),span:125,interleave:true});
  if(c.rank>=25&&err>0)add({hazards:(best.hazards||0)-1,motion:(best.motion||0)-2});
  if(c.rank>=72&&err>0)add({time:(best.time||0)+3});
  add({layout:(best.layout||0)+round,shape:(round+c.rank)%5});
 }
 return unique(out).filter(t=>!prior.candidates.some(x=>JSON.stringify(x.case.rbTune)===JSON.stringify(t)));
}
function sweep(html,cs,prior,round){
 const requests=cs.flatMap(c=>(round===1?coarse(c):fine(c,prior[c.rank],round)).map(rbTune=>({...c,rbTune})));
 const a=requests.length?L.evalCases(html,requests,DEV,10):[];
 return cs.map(c=>({...c,candidates:(prior?.[c.rank]?.candidates||[]).concat(a.filter(r=>r.case.rank===c.rank))}));
}
function select(rows){
 // Global chronological dynamic program: count and magnitude of decreases
 // are separate penalties, and level means receive an additional hard cost.
 // A beam retains distinct last-effort / accumulated-level sums, not just
 // locally optimal fields. Measured values are never modified to make a chart.
 let beam=[{last:0,levelSum:0,prevAvg:0,cost:0,node:null}],levelCount=0;
 for(let i=0;i<rows.length;i++){
  const r=rows[i],end=i===rows.length-1||rows[i+1].level!==r.level,first=!i||rows[i-1].level!==r.level;
  levelCount=first?1:levelCount+1;
  let opts=r.candidates.filter(x=>x.valid&&x.samples.length===DEV.length);
  const all=opts.filter(x=>x.wins===DEV.length);if(all.length)opts=all;
  if(!opts.length)throw Error('No valid sector '+r.rank);
  // Keep the strongest candidates by target and stability, but retain
  // nearby distinct effort bins so the global optimizer can remove inversions.
  const bins=new Map();for(const x of opts){const key=Math.round(x.effort*20),z=bins.get(key);if(!z||localCost(r,x)<localCost(r,z))bins.set(key,x)}
  opts=[...bins.values()].sort((a,b)=>localCost(r,a)-localCost(r,b)).slice(0,44);
  const next=new Map();
  for(const a of beam)for(const x of opts){
   const delta=x.effort-a.last,levelSum=a.levelSum+x.effort,avg=levelSum/levelCount;
   const inversion=i&&delta<=0,drop=i?Math.max(0,-delta):0;
   let cost=a.cost+1.5*Math.abs(x.effort-r.target)+robust(x)+(inversion?7:0)+4*drop+(i?.20*Math.abs(delta-STEP):0);
   let prevAvg=a.prevAvg;
   if(end){
    const target=goal(r.rank-(levelCount-1)/2);
    cost+=7*Math.abs(avg-target)+35*Math.max(0,r.oldLevel+.03-avg)+(avg<=a.prevAvg?14+20*(a.prevAvg-avg):0);
    if(r.level===100)cost+=25*Math.abs(avg-END);
    prevAvg=avg;
   }
   const key=Math.round(x.effort*12)+':'+Math.round((end?0:levelSum)*5)+':'+Math.round(prevAvg*5);
   const old=next.get(key);
   if(!old||cost<old.cost)next.set(key,{last:x.effort,levelSum:end?0:levelSum,prevAvg,cost,node:{x,r,prev:a.node}});
  }
  beam=[...next.values()].sort((a,b)=>a.cost-b.cost).slice(0,180);
 }
 const best=beam[0];let node=best.node,chosen=[];
 while(node){const {x,r}=node;chosen.push({rank:r.rank,level:r.level,sector:r.sector,target:r.target,effort:x.effort,old:r.old,tune:x.case.rbTune,wins:x.wins,n:x.samples.length,spread:x.spread});node=node.prev;}
 chosen.reverse();return {plan:Object.fromEntries(chosen.filter(x=>Object.keys(x.tune).length).map(x=>[x.rank,x.tune])),chosen,cost:best.cost};
}
function summarize(rows){
 const levels=Array.from({length:100},(_,i)=>{const a=rows.filter(x=>x.level===i+1);return {level:i+1,n:a.length,effort:mean(a.map(x=>x.effort)),target:mean(a.map(x=>x.target)),old:mean(a.map(x=>x.old))}});
 const delta=rows.slice(1).map((x,i)=>({d:x.effort-rows[i].effort,b:x.level!==rows[i].level}));
 return {levels,sectorInversions:delta.filter(x=>x.d<=0).length,boundaryInversions:delta.filter(x=>x.b&&x.d<=0).length,levelInversions:levels.slice(1).filter((x,i)=>x.effort<=levels[i].effort).length,harderLevels:levels.filter(x=>x.effort>x.old).length,meanDrop:mean(delta.map(x=>Math.max(0,-x.d))),mae:mean(rows.map(x=>Math.abs(x.effort-x.target))),end:levels.at(-1),allSolved:rows.every(x=>x.wins===x.n)};
}
function audit(html){
 const a=L.audit(html),js=html.match(/<script>([\s\S]*?)<\/script>/)[1];
 const routes=new Function(S.SHIM+js+'\nreturn (()=>{let checked=0,invalid=[];for(let l=1;l<=100;l++)for(let s=1;s<=shortSectors(l);s++){const rank=rbRank(l*10,s);for(const t of s===1?[0]:RB_CURRICULUM.filter(([t,u])=>u<rank).map(x=>x[0])){try{const f=rbField(l*10,s,shortSectors(l),t),q=f.checkpoints.filter(x=>x.rbExtra),n=f.balls.filter(x=>x.state==="idle").length;checked+=q.length;if(q.some((x,i)=>x.rbOrder!==i||x.after<0||x.after>n||i&&x.after<q[i-1].after||!Number.isFinite(x.x)||!Number.isFinite(x.y)||f.balls.some(b=>dist(b,x)<b.r+x.r)||f.walls.some(w=>wallCollision(x,w))||f.hazards.some(h=>dist(h,x)<h.r+x.r)))invalid.push({rank,t,message:"checkpoint geometry/order"});}catch(e){invalid.push({rank,t,message:String(e)})}}}return {checked,invalid}})()')();
 return {...a,checkpointCases:routes.checked,bad:a.bad.concat(routes.invalid)};
}
function finalMetrics(cs,b,a){
 const bRows=cs.map((c,i)=>({...c,effort:b[i].effort,old:b[i].effort,wins:b[i].wins,n:b[i].samples.length})),aRows=cs.map((c,i)=>({...c,effort:a[i].effort,old:b[i].effort,wins:a[i].wins,n:a[i].samples.length}));
 const before=summarize(bRows),after=summarize(aRows),level100Change=100*(after.end.effort/before.end.effort-1);
 return {before,after,level100Change,referenceChange:100*(after.end.effort/(END/1.5)-1),runs:a.reduce((s,x)=>s+x.samples.length,0),winsBefore:b.reduce((s,x)=>s+x.wins,0),winsAfter:a.reduce((s,x)=>s+x.wins,0),rows:cs.map((c,i)=>({rank:c.rank,level:c.level,sector:c.sector,target:c.target,before:b[i],after:a[i]}))};
}
module.exports={prepare,getCases,coarse,fine,sweep,select,summarize,finalMetrics,DEV,HOLD,goal,audit};
if(require.main===module){
 const fs=require('node:fs'),[cmd,baseFile,previousFile,referenceFile,...args]=process.argv.slice(2),read=p=>JSON.parse(fs.readFileSync(p,'utf8')),write=(p,x)=>fs.writeFileSync(p,JSON.stringify(x)),base=fs.readFileSync(baseFile,'utf8'),previous=fs.readFileSync(previousFile,'utf8'),html=prepare(previous),cs=getCases(html,base,read(referenceFile));
 if(cmd==='sweep'){const [round,start,end,out,priorFile]=args,prior=priorFile?Object.fromEntries(read(priorFile).map(x=>[x.rank,x])):null;write(out,sweep(html,cs.slice(+start-1,+end),prior,+round))}
 else if(cmd==='merge'){
  const [out,planFile,auditFile,poolFile,...files]=args,rows=files.flatMap(read).sort((a,b)=>a.rank-b.rank);
  if(rows.length!==572||rows.some((r,i)=>r.rank!==i+1))throw Error('Incomplete calibration coverage');
  const sel=select(rows),original=P.planOf(previous);let c=L.patch(html,sel.plan),a=audit(c);
  const bad=new Set(a.bad.map(x=>x.rank).concat(a.unlockMismatch.map(x=>x[1])));
  for(const rank of bad){if(original[rank])sel.plan[rank]=original[rank];else delete sel.plan[rank]}
  if(bad.size){c=L.patch(html,sel.plan);a=audit(c)}
  if(a.bad.length||a.unlockMismatch.length||a.bosses!==10||a.lessons!==49)throw Error('Geometry or curriculum audit failed');
  sel.reverted=[...bad];for(const rank of bad){const row=rows[rank-1],x=row.candidates.find(c=>JSON.stringify(c.case.rbTune)===JSON.stringify(original[rank]||{}));if(!x||!x.valid)throw Error('Missing valid rollback measurement '+rank);sel.chosen[rank-1]={rank,level:row.level,sector:row.sector,target:row.target,effort:x.effort,old:row.old,tune:x.case.rbTune,wins:x.wins,n:x.samples.length,spread:x.spread};}sel.metrics=summarize(sel.chosen);for(let i=0;i<rows.length;i++)rows[i].chosen=sel.chosen[i];fs.writeFileSync(out,c);write(planFile,sel);write(auditFile,a);write(poolFile,rows);
  console.log(JSON.stringify({reverted:sel.reverted.length,...sel.metrics,levels:undefined},null,2));
 }else if(cmd==='validate'){
  const [candidate,start,end,out]=args,q=cs.slice(+start-1,+end),c=fs.readFileSync(candidate,'utf8');
  write(out,{start:+start,end:+end,before:L.evalCases(base,q,HOLD,12),after:L.evalCases(c,q,HOLD,12)});
 }else if(cmd==='report'){
  const [out,...files]=args,a=files.map(read).sort((x,y)=>x.start-y.start),b=a.flatMap(x=>x.before),c=a.flatMap(x=>x.after);
  if(b.length!==572||c.length!==572||b.some((r,i)=>r.case.rank!==i+1||c[i].case.rank!==i+1)||b.some(x=>!x.valid)||c.some(x=>!x.valid))throw Error('Incomplete validation');
  const r=finalMetrics(cs,b,c);write(out,r);console.log(JSON.stringify({...r,rows:undefined,before:{...r.before,levels:undefined},after:{...r.after,levels:undefined}},null,2));
 }else throw Error('Unknown command');
}
