/* RELAY 8.2: preserve the 8.1 curriculum and tune a higher linear target.
   All effort measurements use actual game physics, fixed-medium strategy and
   no growth. Candidate builds never overwrite the existing public game. */
const L=require('./rebuilt-linear.cjs'),S=require('./rebuilt-diagnostic.cjs');
const DEV=[109,163,227],HOLD=[311,419,503],END=27.44625,START=4.3;
const mean=a=>a.reduce((s,x)=>s+x,0)/a.length;
const sum=a=>a.reduce((s,x)=>s+x,0);
const goal=(l,s,n)=>START+(END-START)*(l-1)/99+.18*(s-(n+1)/2)/n;
function prepare(html){
 const anchor='const route=dynRoute(f),base=3+route/150+n*.7;';
 if(!html.includes(anchor))throw Error('Missing Rebuilt 8.1 route');
 // Additional required waypoints are actual steering tasks, not waiting timers.
 // Keep them clear of obstacle swept envelopes, existing marbles, switches
 // and walls; use existing checkpoint collision/renderer semantics.
 return html.replace(anchor,`
 let rbExtraDistance=0;
 const extra=Math.max(0,Math.min(6,Math.round(tune.extra||0)));
 if(extra){
  let prev=f.balls[n],added=0;
  const span=Math.max(35,Math.min(145,tune.span||110));
  for(let k=0;k<extra;k++){
   const sign=((k+(tune.side||0)+rank)%2)?1:-1;
   const wantX=180+sign*span,wantY=clamp(115+(k%3)*106+(tune.depth||0),55,470);
   const spots=[];
   for(let j=0;j<90;j++){
    const ring=Math.floor(j/10),angle=j*2.39996323;
    const q={x:clamp(wantX+ring*15*Math.cos(angle),26,W-26),y:clamp(wantY+ring*18*Math.sin(angle),26,H-26)};
    if(!evFree(f,q,16)||f.hazards.some(h=>Math.hypot(q.x-(h.ox??h.x),q.y-(h.oy??h.y))<h.r+24+(['moving','rotating','mirror'].includes(h.kind)?(h.dynAmp||22):0)))continue;
    if(f.zones.some(z=>['lava','seed','echo','fragile'].includes(z.kind)&&dist(q,z)<z.r+20))continue;
    if(f.hunter&&dist(q,f.hunter)<65)continue;
    if(f.checkpoints.some(c=>dist(c,q)<50))continue;
    spots.push(q);
   }
   if(!spots.length)break;
   const q=spots.sort((a,b)=>Math.hypot(a.x-wantX,a.y-wantY)-Math.hypot(b.x-wantX,b.y-wantY))[0];
   rbExtraDistance+=dist(prev,q);prev=q;added++;
   f.checkpoints.push({...q,r:13,after:n,done:false,rbExtra:true});
  }
  if(added!==extra)return null;
  rbExtraDistance+=dist(prev,f.exit)-dist(f.balls[n],f.exit)-extra*110;
 }
 const route=Math.max(100,dynRoute(f)+rbExtraDistance),base=3+route/150+n*.7;
 f.route=route;
`).replace('versione 8.0.0-beta · Rebuilt 100','versione 8.2.0-beta · Linear Plus 50')
 .replaceAll('relay.save.v8.rebuilt100','relay.save.v82.linearplus100')
 .replace('version:8100,level','version:8200,level').replace('c.version!==8100','c.version!==8200')
 .replace('<title>RELAY — REBUILT 100</title>','<title>RELAY — LINEAR PLUS 50</title>');
}
function planOf(html){const m=html.match(/RB_PLAN=\/\*RB_TUNING\*\/(\{[^\n]*?\});/);if(!m)throw Error('Missing plan');return JSON.parse(m[1])}
function getCases(html,validation){
 const plan=planOf(html),counts={};
 for(const r of validation.rows)counts[r.case.level]=(counts[r.case.level]||0)+1;
 const levels=Array.from({length:100},(_,i)=>mean(validation.rows.filter(r=>r.case.level===i+1).map(r=>r.effort)));
 return validation.rows.map(r=>({...r.case,old:r.effort,oldLevel:levels[r.case.level-1],target:goal(r.case.level,r.case.sector,counts[r.case.level]),base:plan[r.case.rank]||{}}));
}
function variants(c){
 const b=c.base,p=(c.level-1)/99,gap=c.target-c.old,delta=Math.max(0,gap),out=[b];
 const add=t=>out.push({...b,...t});
 // Strengthen route geometry before adding risk. Lessons keep their special
 // target, prerequisites and boss rules. Never remove the defining feature.
 add({path:(b.path||0)+20});add({path:(b.path||0)+45});
 add({balls:(b.balls||0)+1});add({balls:(b.balls||0)+1,path:(b.path||0)+35});
 if(c.rank>=6)add({hazards:(b.hazards||0)+1});
 if(c.rank>=25){add({motion:(b.motion||0)+3});add({hazards:(b.hazards||0)+1,motion:(b.motion||0)+2});}
 if(c.boss&&c.rank>=25){add({motion:(b.motion||0)+5});add({path:(b.path||0)+35,hazards:(b.hazards||0)+1});add({chase:(b.chase||0)+2});add({chase:(b.chase||0)-2,path:(b.path||0)+35});}
 if(c.rank>=12){
  if(c.boss&&c.hunter)add({extra:1,span:65,depth:-40,chase:(b.chase||0)-3});
  const n=Math.min(c.boss&&c.hunter?2:5,Math.max(1,Math.round(delta/2.5)));
  for(const extra of [...new Set([1,Math.max(1,n-1),n,Math.min(6,n+1),Math.min(6,n+2)])]){
   add({extra,span:105});add({extra,span:145,side:1});
  }
  if(p>.45){add({extra:Math.min(6,n+1),span:125,depth:65});add({extra:n,span:125,path:(b.path||0)+30});}
 }
 // Preserve a path alternative even for a sector already over target.
 if(gap<0&&c.rank>=25){add({path:(b.path||0)-20});add({motion:(b.motion||0)-2});}
 if(c.rank<12){add({path:(b.path||0)+65,balls:(b.balls||0)+2});add({path:(b.path||0)+100,balls:(b.balls||0)+1});}
 return [...new Map(out.map(t=>[JSON.stringify(t),t])).values()];
}
function sweep(html,cs,seeds=DEV){
 const q=cs.flatMap(c=>variants(c).map(rbTune=>({...c,rbTune})));
 const a=L.evalCases(html,q,seeds,8);
 return cs.map(c=>({...c,candidates:a.filter(r=>r.case.rank===c.rank)}));
}
function select(rows){
 // Dynamic programming across the 571 chronological transitions.
 // Use a large penalty for a candidate that is unsolved in any development
 // run, and a second pass that raises level targets if below old difficulty.
 const groups=Array.from({length:100},(_,i)=>rows.filter(r=>r.level===i+1)),offset={};
 let chosen=[];
 for(let iter=0;iter<5;iter++){
  let prev=null,back=[];
  for(let i=0;i<rows.length;i++){
   const r=rows[i],scores=[],links=[],t=r.target+(offset[r.level]||0);
   for(const x of r.candidates){
    let best=0,k=-1;
    if(prev){best=Infinity;for(let j=0;j<prev.length;j++){
     const a=rows[i-1].candidates[j],d=x.effort-a.effort,step=r.target-rows[i-1].target;
     const v=prev[j]+2.7*Math.max(0,.01-d)+.35*Math.abs(d-step)+(d<=0?1:0);
     if(v<best){best=v;k=j}
    }}
    const cost=!x.valid?1e9:Math.abs(x.effort-t)+.12*x.spread+.16*Math.max(0,x.mean-x.effort)+250*(x.samples.length-x.wins)+.12*(JSON.stringify(x.case.rbTune)===JSON.stringify(r.base)?0:1);
    scores.push(best+cost);links.push(k);
   }
   prev=scores;back.push(links);
  }
  let at=prev.indexOf(Math.min(...prev));chosen=[];
  for(let i=rows.length-1;i>=0;i--){const r=rows[i],x=r.candidates[at];if(!x.valid)throw Error('No valid sector '+r.rank);chosen.push({rank:r.rank,level:r.level,sector:r.sector,old:r.old,target:r.target,effort:x.effort,wins:x.wins,n:x.samples.length,tune:x.case.rbTune});at=back[i][at]}
  chosen.reverse();
  if(iter===4)break;
  let previous=0;
  for(let l=1;l<=100;l++){
   const g=chosen.filter(x=>x.level===l);if(!g.length)continue;
   const avg=mean(g.map(x=>x.effort)),old=groups[l-1][0].oldLevel,t=mean(g.map(x=>x.target));
   const desired=l===100?END:Math.max(old*1.04,previous+.10,t);
   // Aim at the final target, not indefinite overshoot.
   offset[l]=Math.max(-3,Math.min(5,(offset[l]||0)+.65*(desired-avg)));
   previous=avg;
  }
 }
 const plan=Object.fromEntries(chosen.filter(x=>Object.keys(x.tune).length).map(x=>[x.rank,x.tune]));
 return {plan,chosen};
}
function auditCandidate(html){return L.audit(html)}
function metrics(b,a,cs){
 const rows=cs.map((c,i)=>({level:c.level,sector:c.sector,rank:c.rank,target:c.target,oldHistoric:c.old,before:b[i],after:a[i]}));
 const levels=Array.from({length:100},(_,i)=>{const g=rows.filter(r=>r.level===i+1);if(!g.length)return null;return {level:i+1,n:g.length,before:mean(g.map(r=>r.before.effort)),after:mean(g.map(r=>r.after.effort)),historic:mean(g.map(r=>r.oldHistoric)),target:mean(g.map(r=>r.target))}}).filter(Boolean);
 const base=levels.at(-1),pairs=rows.slice(1).map((r,i)=>({before:r.before.effort-rows[i].before.effort,after:r.after.effort-rows[i].after.effort,boundary:r.level!==rows[i].level}));
 return {levels,rows,level100:base?.level===100?{...base,change:100*(base.after/base.before-1),historicChange:100*(base.after/base.historic-1)}:null,harderLevels:levels.filter(r=>r.after>r.before).length,harderHistoric:levels.filter(r=>r.after>r.historic).length,levelInversionsBefore:levels.slice(1).filter((r,i)=>r.before<=levels[i].before).length,levelInversionsAfter:levels.slice(1).filter((r,i)=>r.after<=levels[i].after).length,sectorInversionsBefore:pairs.filter(r=>r.before<=0).length,sectorInversionsAfter:pairs.filter(r=>r.after<=0).length,boundaryInversionsAfter:pairs.filter(r=>r.boundary&&r.after<=0).length,dropBefore:mean(pairs.map(r=>Math.max(0,-r.before))),dropAfter:mean(pairs.map(r=>Math.max(0,-r.after))),maeBefore:mean(rows.map(r=>Math.abs(r.before.effort-r.target))),maeAfter:mean(rows.map(r=>Math.abs(r.after.effort-r.target))),winsBefore:sum(b.map(r=>r.wins)),winsAfter:sum(a.map(r=>r.wins)),runs:sum(a.map(r=>r.samples.length))};
}
module.exports={prepare,planOf,getCases,variants,sweep,select,auditCandidate,metrics,goal,DEV,HOLD,END,START};
if(require.main===module){
 const fs=require('node:fs'),[cmd,baseFile,validationFile,...args]=process.argv.slice(2),read=p=>JSON.parse(fs.readFileSync(p,'utf8')),write=(p,x)=>fs.writeFileSync(p,JSON.stringify(x)),base=fs.readFileSync(baseFile,'utf8'),html=prepare(base),cs=getCases(html,read(validationFile));
 if(cmd==='sweep'){let [start,end,out]=args;write(out,sweep(html,cs.slice(+start-1,+end)))}
 else if(cmd==='merge'){let [out,planFile,auditFile,...files]=args;let rows=files.flatMap(read).sort((a,b)=>a.rank-b.rank);if(rows.length!==572||rows.some((r,i)=>r.rank!==i+1))throw Error('Incomplete sweep');const sel=select(rows),original=planOf(base);let c=L.patch(html,sel.plan),a=auditCandidate(c);const bad=new Set(a.bad.map(x=>x.rank).concat(a.unlockMismatch.map(x=>x[1])));for(const r of bad){if(original[r])sel.plan[r]=original[r];else delete sel.plan[r]}if(bad.size){c=L.patch(html,sel.plan);a=auditCandidate(c)}if(a.bad.length||a.unlockMismatch.length||a.bosses!==10||a.lessons!==49)throw Error('Geometry or curriculum audit failed');sel.reverted=[...bad];fs.writeFileSync(out,c);write(planFile,sel);write(auditFile,a)}
 else if(cmd==='validate'){let [candidate,start,end,out]=args,q=cs.slice(+start-1,+end),c=fs.readFileSync(candidate,'utf8');write(out,{start:+start,end:+end,before:L.evalCases(html,q,HOLD,12),after:L.evalCases(c,q,HOLD,12)})}
 else if(cmd==='report'){let [out,...files]=args;let a=files.map(read).sort((x,y)=>x.start-y.start),b=a.flatMap(r=>r.before),c=a.flatMap(r=>r.after);if(b.length!==572||c.length!==572||b.some((r,i)=>r.case.rank!==i+1||c[i].case.rank!==i+1))throw Error('Incomplete validation');const r=metrics(b,c,cs);write(out,r);console.log(JSON.stringify({...r,rows:undefined,levels:undefined},null,2))}
}
