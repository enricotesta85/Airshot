/* Second-pass precision refinement: reuses audited 4.2 candidate, learns from
   previous validation failures, never selects variants on final test seeds. */
const TRAIN=[47,211,307,601,701],CHECK=[811,919];
const {simulate}=require('./simulator.cjs');
const {patch}=require('./linear-progression-engine.cjs');
const {readPlans,summarize,score}=require('./precision-balance.cjs');
const {target,effort}=require('./linear-balance.cjs');
const fs=require('node:fs'),crypto=require('node:crypto');
const digest=x=>crypto.createHash('sha256').update(x).digest('hex');
const mean=a=>a.reduce((s,x)=>s+x,0)/a.length;
const goal=l=>target(l)*(l%10===0?1.06:1);
function refine(html,previous,start,end){
 const {plan,relief}=readPlans(html),base=html.match(/function baseSectorsFor\(l\)\{[^\n]+?\}/)[0];
 const counts=new Function('const CAMPAIGN_MAX=1000;'+base+';return Array.from({length:1000},(_,i)=>baseSectorsFor(i+1))')();
 const run=(source,l,seeds)=>seeds.map(seedOffset=>simulate(source,{profile:'medium',attempts:3,levels:[l],seedOffset})[0]);
 const rows=[];
 for(const old of previous.filter(r=>r.level>=start&&r.level<=end)){
  const l=old.level,focus=l>=451&&l<=550,observed=mean(old.after.map(x=>x.effort)),failed=old.after.some(x=>!x.win);
  if(!focus&&!failed&&Math.abs(observed-goal(l))<Math.max(12,goal(l)*.24))continue;
  const slots=plan[l]||Array.from({length:counts[l-1]},(_,i)=>i+1),orig=run(html,l,TRAIN),before=summarize(orig,l);
  const originalCheck=summarize(run(html,l,CHECK),l);
  const costs=slots.map((_,i)=>({s:i+1,fail:orig.reduce((n,r)=>n+r.attempts.filter(a=>a.sector===i+1&&!a.win).length,0),cost:mean(orig.map(r=>r.attempts.filter(a=>a.sector===i+1).reduce((n,a)=>n+a.time+(!a.win?5:0),0)))}));
  const tooEasy=before.mean<goal(l)-2&&before.wins===before.runs;
  const rank=costs.sort((a,b)=>b.fail-a.fail||(tooEasy?a.cost-b.cost:b.cost-a.cost));
  const candidates=[],seen=new Set();
  const add=(s,v,r)=>{const seq=slots.slice();seq[s-1]=v;const key=seq.join(',')+':'+s+':'+r;if(seen.has(key)||new Set(seq).size!==seq.length||(v===slots[s-1]&&r===(relief[l+':'+s]||0)))return;seen.add(key);candidates.push({slots:seq,sector:s,amount:r})};
  for(const {s} of rank.slice(0,2)){
   const v=slots[s-1],r=relief[l+':'+s]||0;
   if(tooEasy&&r>0)add(s,v,r-1);
   if(!tooEasy&&r<3)add(s,v,Math.min(3,r+1));
   for(let variant=0;variant<4;variant++)if(variant!==Math.floor(v/10))add(s,v%10+10*variant,r);
   if(!tooEasy&&r<3)add(s,v,3);
  }
  // Focus on the direction of the failed band inversion, without giving up wins.
  const bias=l>=451&&l<=500?-1:l>=501&&l<=550?1:0;
  const objective=s=>score(s,l)+Math.max(0,bias*(goal(l)-s.mean))*.35;
  let best=null,baseScore=objective(before);
  for(const c of candidates.slice(0,8)){
   const next=patch(html,{...plan,[l]:c.slots},{...relief,[l+':'+c.sector]:c.amount});
   const stats=summarize(run(next,l,TRAIN),l),value=objective(stats);
   if(stats.wins<before.wins||value>=baseScore-.25||best&&value>=best.value)continue;
   best={...c,next,stats,value};
  }
  const check=best?summarize(run(best.next,l,CHECK),l):originalCheck;
  const accepted=!!best&&check.wins>=originalCheck.wins&&objective(check)<=objective(originalCheck)+1;
  rows.push({level:l,before,after:best?.stats||before,checkBefore:originalCheck,checkAfter:check,accepted,change:accepted?{slots:best.slots,sector:best.sector,amount:best.amount}:null});
 }
 return rows;
}
function merge(html,reports){
 const {plan,relief}=readPlans(html),seen=new Set(),ranges=new Set(),hash=digest(html);
 for(const r of reports){if(r.engine!==hash||JSON.stringify(r.train)!==JSON.stringify(TRAIN)||JSON.stringify(r.check)!==JSON.stringify(CHECK)||r.end!==r.start+49||r.start%50!==1||r.start<1||r.end>1000||ranges.has(r.start))throw Error('Incompatible shard');ranges.add(r.start);
  for(const row of r.rows){if(row.level<r.start||row.level>r.end||seen.has(row.level))throw Error('Duplicate or invalid level');seen.add(row.level);if(row.accepted){const c=row.change;plan[row.level]=c.slots;relief[row.level+':'+c.sector]=c.amount}}
 }
 if(ranges.size!==20)throw Error('Missing refinement shards');
 return patch(html,plan,relief);
}
if(require.main===module){
 const a=process.argv.slice(2);
 if(a[0]==='--merge'){const html=fs.readFileSync(a[1],'utf8'),reports=a.slice(3).map(p=>JSON.parse(fs.readFileSync(p,'utf8')));fs.writeFileSync(a[2],merge(html,reports));console.log('Refinements accepted:',reports.flatMap(r=>r.rows).filter(r=>r.accepted).length);}
 else{const [candidate,prior,startS,endS,out]=a,start=Number(startS),end=Number(endS),html=fs.readFileSync(candidate,'utf8'),previous=JSON.parse(fs.readFileSync(prior,'utf8')).rows;
 if(start%50!==1||end!==start+49||previous.length!==50||previous.some((r,i)=>r.level!==start+i))throw Error('Incomplete prior data');
 const rows=refine(html,previous,start,end);fs.writeFileSync(out,JSON.stringify({engine:digest(html),start,end,train:TRAIN,check:CHECK,rows},null,2));console.log('Tested',rows.length,'accepted',rows.filter(r=>r.accepted).length);}
}
module.exports={refine,merge,TRAIN,CHECK};
