/* Independent controls and fixed-medium controlled tests. */
const S=require('./rebuilt-diagnostic.cjs');
const mean=a=>a.reduce((s,x)=>s+x,0)/a.length;
const median=a=>{a=a.slice().sort((x,y)=>x-y);return (a[(a.length-1)>>1]+a[a.length>>1])/2};
const DEV=[17,47,83],HOLD=[109,163,227];
function prepare(html){
 const replace=(a,b)=>{if(!html.includes(a))throw Error('Missing '+a.slice(0,100));html=html.replace(a,b)};
 replace('function rbTune(r){return RB_PLAN[r]||{}}','let rbDiagnosticTune=null;function rbTune(r){return (rbDiagnosticTune?.rank===r?rbDiagnosticTune.tune:RB_PLAN[r])??{}}');
 replace('rank*104729+attempt*15485863+variant*50000017','rank*104729+attempt*15485863+variant*50000017+(tune.layout||0)*99991');
 replace('const shape=(Math.floor(rank/9)+Math.floor(attempt/4))%5;','const shape=((tune.shape??Math.floor(rank/9))+Math.floor(attempt/4))%5;');
 replace('if(!f.balls.every(q=>q.state===\'spent\'||dynCompatible(f,q.type)))return null;',`
 // Independent corrections that preserve the defining mechanic.
 if(tune.radius)for(const h of f.hazards)if(!h.dynBlast&&!h.dynDemolish&&!h.boss)h.r=Math.max(7,h.r+tune.radius);
 if(tune.gateOff&&f.switcher&&!special&&!boss){for(const w of f.walls)if(w.kind==='gate')w.kind='solid';f.switcher=null;}
 if(tune.gate&&f.switcher){const anchor=f.balls[Math.min(n,Math.max(1,Math.floor(n*.6)))],q=evSpot(f,clamp(anchor.x+tune.gate,25,335),anchor.y,12,f.switcher);if(q)f.switcher={...q,r:12}}
 if(tune.corridor&&f.dynNarrow){for(const w of f.walls.filter(w=>w.dynNarrow)){const left=w.x<f.dynNarrow.x;const cut=Math.min(w.w-22,tune.corridor);if(left)w.x+=cut;w.w-=cut}}
 if(tune.targetMotion)for(const b of f.balls)if(b.dynMotion)b.dynAmp=Math.max(6,b.dynAmp+tune.targetMotion);
 if(!f.balls.every(q=>q.state==='spent'||dynCompatible(f,q.type)))return null;`);
 return html;
}
function patch(html,plan){const marker=/RB_PLAN=\/\*RB_TUNING\*\/\{[^\n]*?\};/;if(!marker.test(html))throw Error('Missing RB_PLAN');return html.replace(marker,'RB_PLAN=/*RB_TUNING*/'+JSON.stringify(plan)+';')}
function cases(html,analysis){
 const js=html.match(/<script>([\s\S]*?)<\/script>/)[1];
 const data=analysis.rows.map(({level,sector,rank,entryType,lesson,route,hazards,near,gate,hard,hunter,rule,narrow,balls})=>({level,sector,rank,entryType,lesson,route,hazards,near,gate,hard,hunter,rule,narrow,balls}));
 return new Function(S.SHIM+js+'\nreturn '+JSON.stringify(data)+'.map(c=>{const f=rbField(c.level*10,c.sector,shortSectors(c.level),c.entryType);return {...c,boss:!!f.boss,rotation:null}})')();
}
function score(row){const f=row.attempts.filter(a=>!a.win).length,last=row.attempts.at(-1);return row.time+8*f+(row.win?0:Math.max(35,5*(last.total-last.collected+1)))}
function target(rank){return 3.8+23.2*(rank-1)/571}
function options(c){
 const p=(c.rank-1)/571,base={};
 // Geometry factors varied separately; preserve lesson type and compatibility.
 const opts=[base,{path:-25},{path:25},{balls:-1},{balls:1}];
 if(c.rank>=6)opts.push({hazards:-2},{hazards:2});
 if(c.rank>=25)opts.push({motion:-4},{motion:3});
 if(c.rank>=72)opts.push({time:3},{time:-2});
 if(c.rank>=96&&c.hunter)opts.push({chase:-4},{chase:3});
 if(c.rank>=100)opts.push({scenery:-2});
 if(c.rank>=6)opts.push({radius:-3});if(c.rank>=56)opts.push({targetMotion:-12});if(c.gate)opts.push({gate:45},{gate:-45},...(!c.lesson&&!c.boss?[{gateOff:true},{gateOff:true,chase:-5},{gateOff:true,path:-45}]:[]));if(p>.25)opts.push({path:-25,hazards:-2,motion:-3,time:2},{path:20,balls:1,hazards:1},{layout:1},{layout:2},{shape:0},{shape:1},{hazards:-3,scenery:-2,motion:-4,time:3});if(c.narrow&&p>.35)opts.push({corridor:35},{corridor:35,hazards:-3,scenery:-2,radius:-3,motion:-4},{corridor:35,path:-30,hazards:-3,time:3});if(c.hunter&&p>.35)opts.push({chase:-9},{chase:-9,hazards:-3,scenery:-2,motion:-4,time:3,gate:45},{chase:-9,hazards:-4,scenery:-2,path:-35,gate:-45});if(p<.25)opts.push({path:50,balls:1},{path:65,balls:2});
 return opts.filter(t=>!(c.rank<6&&t.hazards)&&!(c.lesson&&t.balls===-1&&c.balls<=2));
}
function evalCases(html,req,seeds=DEV,attempts=8){
 const results=req.map(c=>({case:c,samples:[]}));
 // Compile once per batch; invalid field generation is rejected before physics test.
 const js=html.match(/<script>([\s\S]*?)<\/script>/)[1];
 const valid=new Function(S.SHIM+js+'\nreturn '+JSON.stringify(req)+'.map(c=>{try{rbDiagnosticTune=c.rbTune?{rank:c.rank,tune:c.rbTune}:null;const f=rbField(c.level*10,c.sector,shortSectors(c.level),c.entryType);return f.balls[0].type===c.entryType&&f.balls.every(b=>b.state==="spent"||dynCompatible(f,b.type));}catch(e){return false}})')();
 const good=req.filter((c,i)=>valid[i]);for(const seed of seeds){const rows=S.simulate(html,{profile:'medium',solver:true,growth:false,attempts,sectorCases:good,seedOffset:seed,limit:70});let j=0;for(let i=0;i<req.length;i++){if(!valid[i])continue;const r=rows[j++];results[i].samples.push({seed,win:r.win,first:r.first,attempts:r.attempts.length,effort:score(r),winTime:r.win?r.attempts.at(-1).time:null,reason:r.attempts.at(-1).why});}}
 return results.map(x=>({...x,valid:x.samples.length===seeds.length,wins:x.samples.filter(s=>s.win).length,effort:x.samples.length?median(x.samples.map(s=>s.effort)):null,mean:x.samples.length?mean(x.samples.map(s=>s.effort)):null,spread:x.samples.length?Math.max(...x.samples.map(s=>s.effort))-Math.min(...x.samples.map(s=>s.effort)):null}));
}
function sweep(html,cs,seeds=DEV){const req=cs.flatMap(c=>options(c).map(rbTune=>({...c,rbTune})));const a=evalCases(html,req,seeds,6);return cs.map(c=>({...c,target:target(c.rank),candidates:a.filter(x=>x.case.rank===c.rank)}))}
function select(rows){
 let prev=null,links=[];
 for(let i=0;i<rows.length;i++){
  const r=rows[i],scores=[],back=[];
  for(const x of r.candidates){
   let best=0,k=-1;if(prev){best=Infinity;for(let j=0;j<prev.length;j++){let a=rows[i-1].candidates[j],d=x.effort-a.effort,inv=Math.max(0,.01-d);let v=prev[j]+3*inv+.35*Math.abs(d-23.2/571)+(d<=0?2:0);if(v<best){best=v;k=j}}}
   const cost=!x.valid?1e9:Math.abs(x.effort-r.target)+.20*Math.max(0,x.mean-x.effort)+.07*x.spread+100*(x.samples.length-x.wins)+.15*Object.keys(x.case.rbTune).length;
   scores.push(best+cost);back.push(k);
  }prev=scores;links.push(back);
 }
 let at=prev.indexOf(Math.min(...prev)),plan={},chosen=[];
 for(let i=rows.length-1;i>=0;i--){const r=rows[i],x=r.candidates[at];if(!x.valid)throw Error('No valid development candidate for sector '+r.rank);if(Object.keys(x.case.rbTune).length)plan[r.rank]=x.case.rbTune;chosen.push({rank:r.rank,target:r.target,effort:x.effort,baseline:r.candidates[0].effort,tune:x.case.rbTune,wins:x.wins,samples:x.samples.length});at=links[i][at]}
 return {plan,chosen:chosen.reverse()};
}
function stats(rows){
 const a=rows.filter(x=>x.valid),d=a.slice(1).map((x,i)=>({delta:x.effort-a[i].effort,boundary:x.case.level!==a[i].case.level})),all=a.flatMap(x=>x.samples);
 return {sectors:a.length,runs:all.length,wins:all.filter(s=>s.win).length,first:all.filter(s=>s.first).length,mae:mean(a.map(x=>Math.abs(x.effort-target(x.case.rank)))),inversions:d.filter(x=>x.delta<=0).length,pairs:d.length,boundaryInversions:d.filter(x=>x.boundary&&x.delta<=0).length,meanDrop:mean(d.map(x=>Math.max(0,-x.delta))),meanEffort:mean(a.map(x=>x.effort)),bands:Array.from({length:10},(_,i)=>{const b=a.filter(x=>Math.floor((x.case.rank-1)/57.2)===i);return {band:i+1,n:b.length,effort:b.length?mean(b.map(x=>x.effort)):null}})}
}
function audit(html){
 const js=html.match(/<script>([\s\S]*?)<\/script>/)[1];
 return new Function(S.SHIM+js+'\nreturn (()=>{let bad=[],cases=0,bosses=0,lessons=0;const first={};for(let l=1;l<=100;l++)for(let s=1;s<=shortSectors(l);s++){const rank=rbRank(l*10,s);for(const t of s===1?[0]:RB_CURRICULUM.filter(([t,u])=>u<rank).map(x=>x[0])){cases++;try{const f=rbField(l*10,s,shortSectors(l),t);if(f.balls[0].type!==t||f.balls.some(b=>b.state!=="spent"&&!dynCompatible(f,b.type)))throw Error("context");if(t===0){bosses+=+f.boss;lessons+=+!!f.lesson;for(const b of f.balls)if(b.state!=="spent")first[b.type]??=rank}}catch(e){bad.push({rank,t,message:String(e)})}}}return{cases,bosses,lessons,bad,unlockMismatch:RB_CURRICULUM.filter(([t,r])=>first[t]!==r)}})()')();
}
module.exports={prepare,patch,cases,options,evalCases,sweep,select,stats,audit,target,DEV,HOLD};
if(require.main===module){
 const fs=require('node:fs'),[cmd,file,analysisFile,...args]=process.argv.slice(2),html=prepare(fs.readFileSync(file,'utf8')),analysis=JSON.parse(fs.readFileSync(analysisFile,'utf8')),cs=cases(html,analysis),read=p=>JSON.parse(fs.readFileSync(p,'utf8')),write=(p,x)=>fs.writeFileSync(p,JSON.stringify(x));
 if(cmd==='sweep'){let [start,end,out]=args;write(out,sweep(html,cs.slice(+start-1,+end)))}
 else if(cmd==='merge'){let [out,planFile,auditFile,...files]=args;const rows=files.flatMap(read).sort((a,b)=>a.rank-b.rank);if(rows.length!==572||rows.some((r,i)=>r.rank!==i+1))throw Error('Incomplete sweep');let sel=select(rows),candidate=patch(html,sel.plan),a=audit(candidate);const bad=new Set(a.bad.map(x=>x.rank).concat(a.unlockMismatch.map(x=>x[1])));for(const rank of bad)delete sel.plan[rank];if(bad.size){candidate=patch(html,sel.plan);a=audit(candidate)}if(a.bad.length||a.unlockMismatch.length||a.bosses!==10||a.lessons!==49)throw Error('Geometry audit failed');sel.reverted=[...bad];fs.writeFileSync(out,candidate);write(planFile,sel);write(auditFile,a);}
 else if(cmd==='validate'){let [candidateFile,start,end,out]=args;const c=fs.readFileSync(candidateFile,'utf8'),q=cs.slice(+start-1,+end);write(out,{start:+start,end:+end,before:evalCases(html,q,HOLD,8),after:evalCases(c,q,HOLD,8)})}
 else if(cmd==='report'){let [out,...files]=args;const a=files.map(read).sort((a,b)=>a.start-b.start),b=a.flatMap(x=>x.before),c=a.flatMap(x=>x.after);if(b.length!==572||c.length!==572||b.some((r,i)=>r.case.rank!==i+1||c[i].case.rank!==i+1))throw Error('Coverage');const before=stats(b),after=stats(c),improved=after.inversions<before.inversions&&after.meanDrop<before.meanDrop&&after.mae<before.mae&&after.wins>=before.wins;write(out,{before,after,improved,strict:after.inversions===0,rows:c});console.log(JSON.stringify({before,after,improved},null,2))}
}
