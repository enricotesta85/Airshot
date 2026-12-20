/* RELAY 8.4 — stability-first balance.
   8.1 is the paired reference. Retest a diverse pool on 7 seeds, then 14
   additional development seeds; final verification uses 15 unused seeds.
   No artificial score changes, waiting, or modifications to player skill. */
const L=require('./rebuilt-linear.cjs'),P=require('./rebuilt-precision83.cjs'),B=require('./rebuilt-plus50-refine.cjs'),S=require('./rebuilt-diagnostic.cjs');
const SCREEN=[1301,1451,1601,1753,1901,2053,2203];
const EXTRA=Array.from({length:14},(_,i)=>2309+i*137);
const DEV=SCREEN.concat(EXTRA),HOLD=Array.from({length:15},(_,i)=>4507+i*149);
const mean=a=>a.reduce((s,x)=>s+x,0)/a.length;
const median=a=>{a=a.slice().sort((x,y)=>x-y);return (a[(a.length-1)>>1]+a[a.length>>1])/2};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const key=o=>JSON.stringify(Object.fromEntries(Object.entries(o||{}).sort(([a],[b])=>a.localeCompare(b))));
const target=(r,end=30.088125)=>4.4+(end-4.4)*(r-1)/567.5;
function prepare(html){
 const replace=(a,b)=>{if(!html.includes(a))throw Error('Missing '+a.slice(0,100));html=html.replace(a,b)};
 // Guard ONLY optional generated obstacles. The lesson fixtures, dynamic
 // special rules, boss hazards and physical control of each marble remain.
 replace('dynHazard(f,36+rnd()*288,85+rnd()*390,kind,9+Math.floor(4*p),10+10*p);',`
  const hx=36+rnd()*288,hy=85+rnd()*390,hr=9+Math.floor(4*p),ha=10+10*p;
  if(tune.guard){
   const route=f.balls.filter(q=>q.state!=='spent').concat([f.exit]);
   const clear=route.slice(1).every((q,i)=>{const a=route[i],dx=q.x-a.x,dy=q.y-a.y,t=clamp(((hx-a.x)*dx+(hy-a.y)*dy)/(dx*dx+dy*dy||1),0,1);return Math.hypot(hx-a.x-t*dx,hy-a.y-t*dy)>hr+Math.max(a.r||0,q.r||0)+tune.guard+(kind==='fixed'?0:ha);});
   if(!clear)continue;
  }
  dynHazard(f,hx,hy,kind,hr,ha);
`);
 // Continuous position adjustment, fine-grained geometric control, not time padding.
 replace('const wantY=clamp(routeInterleave?(a.y+(b.y-a.y)*blend)+(tune.depth||0):tune.longRoute?(k%2?430:70)+(tune.depth||0):115+(k%3)*106+(tune.depth||0),45,490);','const wantY=clamp((routeInterleave?(a.y+(b.y-a.y)*blend)+(tune.depth||0):tune.longRoute?(k%2?430:70)+(tune.depth||0):115+(k%3)*106+(tune.depth||0))+(tune.fineY||0)*(k%2?1:-1),45,490);');
 replace('const rr=clamp(tune.checkR||13,9,20);','const rr=clamp(tune.checkR||13,9,20);');
 return html.replace('versione 8.3.0-beta · Precision Balance','versione 8.4.0-beta · Stable Balance').replaceAll('relay.save.v83.precision100','relay.save.v84.stable100').replace('version:8300,level','version:8400,level').replace('c.version!==8300','c.version!==8400');
}
function aggregate(c,samples){
 const a=samples.map(s=>s.effort);
 return {case:c,samples,valid:samples.length>0,wins:samples.filter(s=>s.win).length,effort:a.length?median(a):null,mean:a.length?mean(a):null,spread:a.length?Math.max(...a)-Math.min(...a):null,first:samples.filter(s=>s.first).length};
}
function cost(c,x,goal=c.target){
 if(!x.valid)return 1e9;
 const a=x.samples.map(s=>s.effort),m=median(a),mad=median(a.map(t=>Math.abs(t-m))),n=a.length;
 // Heavy penalty for failure probability and outliers. Unlike previous
 // optimization, good median with repeated crashes is never a cheap solution.
 const tail=mean(a.map(t=>Math.max(0,t-m-3)));
 return Math.abs(m-goal)+.55*Math.abs(x.mean-goal)+.45*mad+.22*tail+18*(1-x.first/n)+250*(1-x.wins/n);
}
function cases(html,base,ref,pool){
 const plan=B.planOf(html),old=B.planOf(base);
 if(ref.rows.length!==572)throw Error('Missing reference');
 return ref.rows.map((r,i)=>{
  if(r.rank!==i+1)throw Error('Bad chronology');
  return {...r.before.case,rank:r.rank,level:r.level,sector:r.sector,old:r.before.effort,previous:r.after.effort,target:target(r.rank),base:plan[r.rank]||{},baseline:old[r.rank]||{},pool:pool?.[i]?.candidates||[]};
 });
}
function diverse(c,rows,n){
 const sorted=rows.filter(x=>x.valid).sort((a,b)=>cost(c,a)-cost(c,b)),out=[],seen=new Set(),bins=new Set();
 for(const x of sorted){const k=key(x.case.rbTune),bin=Math.round(x.effort*2);if(seen.has(k)||bins.has(bin))continue;out.push(x);seen.add(k);bins.add(bin);if(out.length>=n)break}
 for(const x of sorted){const k=key(x.case.rbTune);if(seen.has(k))continue;out.push(x);seen.add(k);if(out.length>=n)break}
 return out;
}
function variants(c){
 const b=c.base,a=c.baseline,n=b.extra||0,out=[b,a];
 // Include stable candidates from previous physics simulations rather than
 // discarding useful evidence; do not reuse their old sample as final validation.
 const prior=c.pool.map(x=>({...x,first:x.samples.filter(s=>s.first).length}));
 out.push(...diverse(c,prior,12).map(x=>x.case.rbTune));
 const best=out[2]||b;
 for(const z of [b,best]){
  for(const path of [-15,15])out.push({...z,path:(z.path||0)+path});
  if(c.rank>=12){
   out.push({...z,extra:Math.max(0,n-1),span:125,interleave:true,longRoute:false});
   out.push({...z,extra:clamp(n+1,1,8),span:105,interleave:true,longRoute:false});
   if(c.rank>=25){
    out.push({...z,guard:9,extra:clamp(n,1,8),interleave:true,span:125});
    out.push({...z,guard:18,extra:clamp(n+1,1,8),interleave:true,span:125});
    out.push({...z,guard:12,hazards:(z.hazards||0)-1,motion:(z.motion||0)-2,extra:clamp(n+1,1,8),interleave:true,span:110});
   }
  }
 }
 if(c.previous>c.target+4){out.push({...b,extra:Math.max(0,n-2),guard:14,time:(b.time||0)+2});if(c.rank>=25)out.push({...b,guard:12,shape:0,extra:Math.max(0,n-1),interleave:true});}
 if(c.rank<=12)for(const d of [-8,8,16])out.push({...b,path:(b.path||0)+d});
 return [...new Map(out.map(x=>[key(x),x])).values()];
}
function screen(html,base,cs){
 const stripped=cs.map(({pool,...c})=>c),req=cs.flatMap((c,i)=>variants(c).map(rbTune=>({...stripped[i],rbTune})));
 const a=L.evalCases(html,req,SCREEN,12).map(x=>({...x,first:x.samples.filter(s=>s.first).length}));
 const baseline=L.evalCases(base,stripped,SCREEN,12);
 return stripped.map((c,i)=>({...c,reference:baseline[i],candidates:a.filter(x=>x.case.rank===c.rank)}));
}
function refine(html,base,rows){
 const oldReq=[],newReq=[];
 for(const c of rows){
  const best=diverse(c,c.candidates,8);
  // Always include the actual 8.3 configuration as a rollback option.
  const current=c.candidates.find(x=>key(x.case.rbTune)===key(c.base));
  if(current?.valid&&!best.some(x=>key(x.case.rbTune)===key(c.base)))best.push(current);
  if(!best.length)throw Error('No viable candidate '+c.rank);
  c.shortlist=best;
  for(const x of best)oldReq.push(x.case);
  const t=best[0].case.rbTune,n=t.extra||0;
  let v=[{...t,path:(t.path||0)-6},{...t,path:(t.path||0)+6},{...t,exitShift:clamp((t.exitShift||0)+8,-135,135)},{...t,exitShift:clamp((t.exitShift||0)-8,-135,135)}];
  if(n)v.push({...t,span:clamp((t.span||110)-8,35,145)},{...t,span:clamp((t.span||110)+8,35,145)},{...t,fineY:-10},{...t,fineY:10});
  const template=best[0].case,known=new Set(best.map(x=>key(x.case.rbTune)));
  for(const rbTune of v)if(!known.has(key(rbTune))){known.add(key(rbTune));newReq.push({...template,rbTune})}
 }
 const extended=L.evalCases(html,oldReq,EXTRA,12),fresh=L.evalCases(html,newReq,DEV,12).map(x=>({...x,first:x.samples.filter(s=>s.first).length}));
 const baseline=L.evalCases(base,rows.map(c=>c.reference.case),EXTRA,12);
 let ix=0;
 return rows.map((c,i)=>{
  const candidates=c.shortlist.map(x=>{const y=extended[ix++];return aggregate(x.case,x.samples.concat(y.samples));}).concat(fresh.filter(x=>x.case.rank===c.rank));
  const reference=aggregate(c.reference.case,c.reference.samples.concat(baseline[i].samples));
  const {shortlist,candidates:unused,...rest}=c;return {...rest,reference,candidates};
 });
}
function select(rows){
 if(rows.length!==572||rows.some((x,i)=>x.rank!==i+1))throw Error('Incomplete 572-sector coverage');
 if(rows.some(x=>x.reference.samples.length!==DEV.length))throw Error('Incomplete baseline');
 const oldLevels=Array.from({length:100},(_,i)=>mean(rows.filter(x=>x.level===i+1).map(x=>x.reference.effort)));
 const end=1.5*oldLevels[99];
 // Set the final target from the exact paired 21-seed reference, not from
 // a noisy earlier estimate. Keep the requested chronology.
 let beam=[{last:null,levelSum:0,prevAvg:0,cost:0,node:null}],count=0;
 for(let i=0;i<rows.length;i++){
  const r=rows[i],first=i===0||rows[i-1].level!==r.level,atEnd=i===571||rows[i+1].level!==r.level;
  count=first?1:count+1;r.target=target(r.rank,end);r.old=r.reference.effort;
  let opts=r.candidates.filter(x=>x.valid&&x.samples.length===DEV.length);
  const wins=opts.filter(x=>x.wins===DEV.length);if(wins.length)opts=wins;
  if(!opts.length)throw Error('No full measurement '+r.rank);
  const next=new Map();
  for(const a of beam)for(const x of opts){
   const d=a.last?x.effort-a.last.effort:0,avg=(a.levelSum+x.effort)/count;
   // Paired sample-order penalty reduces apparent linearity that disappears
   // when the simulation seed changes. It complements median inversions.
   const pair=a.last?mean(x.samples.map((s,j)=>Math.max(0,a.last.samples[j].effort-s.effort))):0;
   let c=a.cost+cost(r,x)+(a.last?(d<=0?6:0)+4*Math.max(0,-d)+.5*pair:0);
   let prevAvg=a.prevAvg;
   if(atEnd){const desired=target(r.rank-(count-1)/2,end);c+=10*Math.abs(avg-desired)+45*Math.max(0,oldLevels[r.level-1]+.01-avg)+(avg<=prevAvg?16+25*(prevAvg-avg):0);if(r.level===100)c+=45*Math.abs(avg-end);prevAvg=avg;}
   const sum=atEnd?0:a.levelSum+x.effort,k=Math.round(x.effort*10)+':'+Math.round(sum*5)+':'+Math.round(prevAvg*5);
   const v=next.get(k);if(!v||c<v.cost)next.set(k,{last:x,levelSum:sum,prevAvg,cost:c,node:{x,r,prev:a.node}});
  }
  beam=[...next.values()].sort((a,b)=>a.cost-b.cost).slice(0,120);
 }
 let node=beam[0].node,chosen=[];while(node){const{x,r}=node;chosen.push({rank:r.rank,level:r.level,sector:r.sector,target:r.target,effort:x.effort,old:r.old,tune:x.case.rbTune,wins:x.wins,n:x.samples.length,first:x.first,mean:x.mean,spread:x.spread});node=node.prev;}
 chosen.reverse();return{end,chosen,plan:Object.fromEntries(chosen.filter(x=>Object.keys(x.tune).length).map(x=>[x.rank,x.tune]))};
}
function reportMetrics(cs,b,a){
 const bRows=cs.map((c,i)=>({...c,effort:b[i].effort,old:b[i].effort,wins:b[i].wins,n:b[i].samples.length})),aRows=cs.map((c,i)=>({...c,effort:a[i].effort,old:b[i].effort,wins:a[i].wins,n:a[i].samples.length}));
 const end=1.5*mean(bRows.filter(x=>x.level===100).map(x=>x.effort));
 for(let i=0;i<cs.length;i++)bRows[i].target=aRows[i].target=target(cs[i].rank,end);
 const before=P.summarize(bRows),after=P.summarize(aRows);
 return {before,after,targetEnd:end,level100Change:100*(after.end.effort/before.end.effort-1),runs:a.reduce((n,x)=>n+x.samples.length,0),winsAfter:a.reduce((n,x)=>n+x.wins,0),firstBefore:b.reduce((n,x)=>n+x.samples.filter(s=>s.first).length,0),firstAfter:a.reduce((n,x)=>n+x.samples.filter(s=>s.first).length,0),rows:cs.map((c,i)=>({rank:c.rank,level:c.level,sector:c.sector,before:b[i],after:a[i]}))};
}
module.exports={prepare,cases,variants,screen,refine,select,reportMetrics,cost,DEV,HOLD,SCREEN,EXTRA,target};
if(require.main===module){
 const fs=require('node:fs'),[cmd,baseFile,previousFile,refFile,...args]=process.argv.slice(2),read=p=>JSON.parse(fs.readFileSync(p,'utf8')),write=(p,x)=>fs.writeFileSync(p,JSON.stringify(x)),base=fs.readFileSync(baseFile,'utf8'),previous=fs.readFileSync(previousFile,'utf8'),html=prepare(previous),ref=read(refFile);
 if(cmd==='screen'){const [pool,start,end,out]=args;write(out,screen(html,base,cases(html,base,ref,read(pool)).slice(+start-1,+end)))}
 else if(cmd==='refine'){const [input,out]=args;write(out,refine(html,base,read(input)))}
 else if(cmd==='merge'){
  const [out,planFile,auditFile,...files]=args,rows=files.flatMap(read).sort((a,b)=>a.rank-b.rank),sel=select(rows),original=B.planOf(previous);let c=L.patch(html,sel.plan),a=P.audit(c);
  const bad=new Set(a.bad.map(x=>x.rank).concat(a.unlockMismatch.map(x=>x[1])));
  for(const rank of bad){if(original[rank])sel.plan[rank]=original[rank];else delete sel.plan[rank];const r=rows[rank-1],x=r.candidates.find(v=>key(v.case.rbTune)===key(original[rank]||{}));if(!x||x.samples.length!==DEV.length)throw Error('No measured rollback '+rank);sel.chosen[rank-1]={rank,level:r.level,sector:r.sector,target:r.target,effort:x.effort,old:r.old,tune:x.case.rbTune,wins:x.wins,n:x.samples.length,first:x.first,mean:x.mean,spread:x.spread};}
  if(bad.size){c=L.patch(html,sel.plan);a=P.audit(c)}
  if(a.bad.length||a.unlockMismatch.length||a.bosses!==10||a.lessons!==49)throw Error('Geometry audit failed');
  sel.reverted=[...bad];sel.metrics=P.summarize(sel.chosen);fs.writeFileSync(out,c);write(planFile,sel);write(auditFile,a);console.log(JSON.stringify({end:sel.end,reverted:bad.size,...sel.metrics,levels:undefined},null,2));
 }else if(cmd==='validate'){
  const [candidate,start,end,out]=args,q=cases(html,base,ref).slice(+start-1,+end).map(({pool,...c})=>c),c=fs.readFileSync(candidate,'utf8');
  write(out,{start:+start,end:+end,before:L.evalCases(base,q,HOLD,12),after:L.evalCases(c,q,HOLD,12)});
 }else if(cmd==='report'){
  const [out,...files]=args,q=cases(html,base,ref).map(({pool,...c})=>c),a=files.map(read).sort((x,y)=>x.start-y.start),b=a.flatMap(x=>x.before),c=a.flatMap(x=>x.after);
  if(b.length!==572||c.length!==572||b.some((r,i)=>r.case.rank!==i+1||c[i].case.rank!==i+1||r.samples.length!==HOLD.length||c[i].samples.length!==HOLD.length))throw Error('Incomplete validation');
  const r=reportMetrics(q,b,c);write(out,r);console.log(JSON.stringify({...r,rows:undefined,before:{...r.before,levels:undefined},after:{...r.after,levels:undefined}},null,2));
 }else throw Error('Unknown command');
}
