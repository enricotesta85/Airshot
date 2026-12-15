/* Linear effort calibration, with a fixed medium agent. Effort is actual elapsed seconds plus 5 s per failed attempt; censored levels carry an explicit remaining-sector estimate. */
const mean=a=>a.reduce((s,v)=>s+v,0)/Math.max(1,a.length);
const target=l=>5+90*(l-1)/999;
const effort=r=>r.time+5*r.attempts.filter(a=>!a.win).length+Math.max(0,r.sectorCount-r.sectorsCompleted-1)*Math.max(10,r.time/Math.max(1,r.attempts.length));
function select(rows,geometry){
 const plan={};
 for(const r of rows){
  const n=r.sectorCount,g=geometry[r.l-1],cost=g.map((f,i)=>{
   const a=r.attempts.filter(x=>x.sector===i+1);
   return a.length?{v:a.reduce((s,x)=>s+x.time+(!x.win?5:0),0),bad:!a.some(x=>x.win)}:{v:Math.max(6,2+1.4*f.balls+f.route/240+f.keys*3),bad:false};
  });
  const required=new Set();if(g[0].lesson||r.l<=10)required.add(1);if(r.l%10===0)required.add(n);
  let best=null;
  for(let mask=1;mask<(1<<n);mask++){
   let slots=[];for(let i=0;i<n;i++)if(mask&(1<<i))slots.push(i+1);
   if([...required].some(i=>!slots.includes(i)))continue;
   let predicted=slots.reduce((s,i)=>s+cost[i-1].v,0);
   let score=Math.abs(predicted-target(r.l))+slots.reduce((s,i)=>s+(cost[i-1].bad?8:0),0)+(n-slots.length)*.6;
   if(!best||score<best.score)best={slots,predicted,score};
  }
  if(best.slots.length!==n)plan[r.l]=best.slots;
 }
 return plan
}
function report(rows){
 const groups=Array.from({length:20},(_,i)=>{let r=rows.slice(i*50,i*50+50);return{start:i*50+1,end:(i+1)*50,target:mean(r.map(x=>target(x.l))),effort:mean(r.map(effort)),wins:r.filter(x=>x.win).length,first:r.filter(x=>x.perfect).length}});
 return {wins:rows.filter(r=>r.win).length,first:rows.filter(r=>r.perfect).length,meanAbsoluteError:mean(rows.map(r=>Math.abs(effort(r)-target(r.l)))),bandMAE:mean(groups.map(g=>Math.abs(g.effort-g.target))),bands:groups};
}
if(typeof module!=='undefined')module.exports={target,effort,select,report};
