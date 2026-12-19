/* Fixed-profile sector calibration. All candidates use the actual game engine.
   Targets are strictly linear; measured effort is independently validated.
   No live difficulty adaptation and no selection on validation seeds. */
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {simulate,SHIM,campaignLimits}=require('./evolution-simulator.cjs');
const DEV=[0,47,101],HOLD=[601,809,1009],MAX=5705;
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
const mean=a=>a.reduce((n,x)=>n+x,0)/a.length;
const goal=r=>4.5+85*(r-1)/(MAX-1);
function cases(html,start,end){
 const js=html.match(/<script>([\s\S]*?)<\/script>/)[1];
 const rows=new Function('rangeStart','rangeEnd',SHIM+js+`\nconst rows=[];for(let l=1;l<=1000;l++){const n=sectorsFor(l);for(let s=1;s<=n;s++){const rank=evRank(l,s);if(rank<rangeStart||rank>rangeEnd)continue;const carry=s===1?0:fieldForSector(l,s-1,n,0).balls.at(-1).type;const f=fieldForSector(l,s,n,carry);rows.push({level:l,sector:s,rank,carry,lesson:!!f.lesson,liveTune:DYN_PLAN[rank]||0});}}return rows;`)(start,end);
 if(rows.length!==end-start+1||rows.some((r,i)=>r.rank!==start+i))throw Error('Incorrect sector range');return rows;
}
function effort(row){
 const last=row.attempts.at(-1),failed=row.attempts.filter(x=>!x.win).length;
 return row.time+8*failed+(row.win?0:Math.max(14,(last.total-last.collected+1)*3));
}
function evaluate(html,requests,seeds){
 const out=new Map();
 for(let i=0;i<seeds.length;i++){
  const input=requests.map(c=>({level:c.level,sector:c.sector,rank:c.rank,tune:c.tune,entryType:i%2?c.carry:0}));
  const rows=simulate(html,{profile:'medium',attempts:3,limit:65,sectorCases:input,seedOffset:seeds[i]});
  for(let j=0;j<rows.length;j++){let k=requests[j].rank+':'+(requests[j].tune??'live');if(!out.has(k))out.set(k,[]);const r=rows[j];out.get(k).push({seed:seeds[i],entryType:input[j].entryType,win:r.win,first:r.first,effort:effort(r),time:r.time,failed:r.attempts.filter(a=>!a.win).length,reason:r.attempts.at(-1).why});}
 }
 return out;
}
function stat(r,tune,values){return{tune,effort:mean(values.map(x=>x.effort)),wins:values.filter(x=>x.win).length,first:values.filter(x=>x.first).length,spread:Math.max(...values.map(x=>x.effort))-Math.min(...values.map(x=>x.effort)),runs:values};}
function calibrate(html,start,end){
 const cs=cases(html,start,end),requests=cs.flatMap(c=>{const ts=c.rank<=25?[c.liveTune]:c.lesson?[-2,0,2,c.liveTune]:[-4,-2,0,2,4,c.liveTune];return [...new Set([c.liveTune,...ts])].map(tune=>({...c,tune}))}),tested=evaluate(html,requests,DEV);
 return {version:2,engine:sha(html),start,end,seeds:DEV,rows:cs.map(c=>({...c,target:goal(c.rank),candidates:requests.filter(e=>e.rank===c.rank).map(e=>stat(c,e.tune,tested.get(c.rank+':'+e.tune)))}))};
}
function complete(reports,html,kind){
 const rows=reports.flatMap(r=>r.rows).sort((a,b)=>a.rank-b.rank);
 if(rows.length!==MAX||rows.some((r,i)=>r.rank!==i+1))throw Error('Missing/duplicate sector coverage');
 if(reports.some(r=>r.engine!==sha(html)))throw Error('Engine mismatch');
 return rows;
}
function localCost(r,c){
 const fail=c.runs.length-c.wins,p=(r.rank-1)/(MAX-1);
 return Math.abs(c.effort-r.target)+.45*c.spread+Math.abs(c.tune-r.liveTune)*.5+(c.wins===0?(p<.30?90:35):0)+fail*(p<.2?9:2);
}
// Dynamic programming optimizes the entire chronological sector chain including
// the boundaries between levels. An inversion is penalized, never hidden.
function select(rows){
 let prev=null,back=[];
 for(let i=0;i<rows.length;i++){
  const r=rows[i],scores=[],links=[];
  for(const c of r.candidates){
   let best=Infinity,at=-1;
   if(!prev){best=0;}else for(let j=0;j<prev.length;j++){
    const a=rows[i-1].candidates[j],inversion=Math.max(0,a.effort-c.effort+.001),jump=Math.abs((c.effort-a.effort)-85/(MAX-1));
    const cost=prev[j]+5*inversion+.70*jump+(inversion>0?10:0);
    if(cost<best){best=cost;at=j}
   }
   scores.push(best+localCost(r,c));links.push(at)
  }
  prev=scores;back.push(links)
 }
 let index=prev.indexOf(Math.min(...prev)),chosen=[];
 for(let i=rows.length-1;i>=0;i--){const r=rows[i];chosen.push({...r,selected:r.candidates[index]});index=back[i][index]}
 return chosen.reverse();
}
function patch(html,plan){
 const marker=/DYN_PLAN=\/\*DYN_TUNING\*\/\{[^\n]*?\};/;
 if(!marker.test(html))throw Error('Tuning marker missing');
 return html.replace(marker,'DYN_PLAN=/*DYN_TUNING*/'+JSON.stringify(plan)+';');
}
function metrics(rows,key){
 const values=rows.map(r=>({rank:r.rank,level:r.level,sector:r.sector,target:r.target,effort:mean(r[key].map(x=>x.effort)),wins:r[key].filter(x=>x.win).length,runs:r[key].length}));
 const inversions=[],boundaryInversions=[];
 for(let i=1;i<values.length;i++)if(values[i].effort<=values[i-1].effort){const a=values[i-1],b=values[i],z={from:a.rank,to:b.rank,fromLevel:a.level,fromSector:a.sector,toLevel:b.level,toSector:b.sector,drop:a.effort-b.effort};inversions.push(z);if(a.level!==b.level)boundaryInversions.push(z);}
 const bands=[];for(let i=0;i<values.length;i+=100){const v=values.slice(i,i+100);bands.push({start:v[0].rank,end:v.at(-1).rank,effort:mean(v.map(x=>x.effort)),target:mean(v.map(x=>x.target)),wins:v.reduce((n,x)=>n+x.wins,0),runs:v.reduce((n,x)=>n+x.runs,0)})}
 return {sectors:values.length,runs:values.reduce((n,x)=>n+x.runs,0),wins:values.reduce((n,x)=>n+x.wins,0),mae:mean(values.map(x=>Math.abs(x.effort-x.target))),adjacentInversions:inversions.length,levelBoundaryInversions:boundaryInversions.length,largestDrop:Math.max(0,...inversions.map(x=>x.drop)),meanDrop:inversions.length?mean(inversions.map(x=>x.drop)):0,bandInversions:bands.slice(1).filter((x,i)=>x.effort<=bands[i].effort).length,allSeedFailures:values.filter(x=>x.wins===0).map(x=>x.rank),earlyAllSeedFailures:values.filter(x=>x.rank<=500&&x.wins===0).map(x=>x.rank),worstInversions:inversions.sort((a,b)=>b.drop-a.drop).slice(0,20),bands};
}
function validate(base,candidate,start,end){
 const a=cases(base,start,end),b=cases(candidate,start,end),before=evaluate(base,a,HOLD),after=evaluate(candidate,b,HOLD);
 return {engine:sha(base),candidate:sha(candidate),start,end,seeds:HOLD,rows:a.map(c=>({rank:c.rank,level:c.level,sector:c.sector,target:goal(c.rank),before:before.get(c.rank+':live'),after:after.get(c.rank+':live')}))};
}
if(require.main===module){
 const a=process.argv.slice(2),cmd=a[0],base=fs.readFileSync(path.join(__dirname,'../dynamic.html'),'utf8');
 if(campaignLimits(base).fields!==MAX)throw Error('Expected 5705 sectors');
 if(cmd==='calibrate'){const start=+a[1],end=+a[2];const report=calibrate(base,start,end);fs.writeFileSync(a[3],JSON.stringify(report));console.log('Calibrated',start,end,report.rows.length)}
 else if(cmd==='merge'){const rows=complete(a.slice(3).map(p=>JSON.parse(fs.readFileSync(p,'utf8'))),base),selected=select(rows),plan=Object.fromEntries(selected.filter(r=>r.selected.tune!==0).map(r=>[r.rank,r.selected.tune]));fs.writeFileSync(a[1],patch(base,plan));fs.writeFileSync(a[2],JSON.stringify({engine:sha(base),seeds:DEV,plan,rows:selected.map(r=>({rank:r.rank,level:r.level,sector:r.sector,target:r.target,baseline:r.candidates[0],selected:r.selected}))}));console.log('Tuned sectors',Object.keys(plan).length)}
 else if(cmd==='validate'){const candidate=fs.readFileSync(a[1],'utf8'),report=validate(base,candidate,+a[2],+a[3]);fs.writeFileSync(a[4],JSON.stringify(report));console.log('Validated',a[2],a[3])}
 else if(cmd==='summary'){const candidate=fs.readFileSync(a[1],'utf8'),reports=a.slice(3).map(p=>JSON.parse(fs.readFileSync(p,'utf8'))),rows=complete(reports,base);if(reports.some(r=>r.candidate!==sha(candidate)||JSON.stringify(r.seeds)!==JSON.stringify(HOLD)))throw Error('Invalid validation sources');const before=metrics(rows,'before'),after=metrics(rows,'after'),accepted=after.adjacentInversions===0&&after.earlyAllSeedFailures.length===0&&after.mae<=before.mae;const improved=after.adjacentInversions<before.adjacentInversions&&after.levelBoundaryInversions<=before.levelBoundaryInversions&&after.meanDrop<=before.meanDrop&&after.mae<before.mae&&after.earlyAllSeedFailures.length<=before.earlyAllSeedFailures.length;const out={profile:'medium',seeds:HOLD,attemptsPerSector:3,before,after,accepted,improved,criterion:'Every adjacent independently measured sector effort must increase; no exception at level boundaries.'};fs.writeFileSync(a[2],JSON.stringify(out,null,2));console.log(JSON.stringify(out,null,2));}
 else throw Error('Unknown command');
}
module.exports={cases,effort,evaluate,calibrate,select,patch,metrics,validate,goal,DEV,HOLD};
