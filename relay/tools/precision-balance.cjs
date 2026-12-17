/* RELAY precision balance: fixed medium profile, real engine, no gameplay changes.
   node relay/tools/precision-balance.cjs [start=1] [end=1000] [output=precision-results.json]
   Independently run disjoint ranges in separate processes; merge accepted level patches
   with --merge output.html results1.json results2.json ... (requires complete coverage).
   Five calibration seeds and two held-out seeds. Held-out results are not used to select variants. */
const TRAIN=[0,47,101,211,307], HOLDOUT=[401,509];
const mean=a=>a.reduce((s,x)=>s+x,0)/a.length;
const target=l=>5+90*(l-1)/999;
const goal=l=>target(l)*(l%10===0?1.06:1);
const effort=r=>r.time+5*r.attempts.filter(a=>!a.win).length+Math.max(0,r.sectorCount-r.sectorsCompleted-1)*Math.max(10,r.time/Math.max(1,r.attempts.length));
function readPlans(html){
 const read=k=>JSON.parse(html.match(new RegExp('const '+k+'=(\\{[^\\n]*\\});'))[1]);
 return {plan:read('LINEAR_SECTORS'),relief:read('LINEAR_RELIEF')};
}
function summarize(rows,l){
 const values=rows.map(effort),avg=mean(values),wins=rows.filter(r=>r.win).length;
 return {wins,runs:rows.length,first:rows.filter(r=>r.perfect).length,mean:avg,mae:mean(values.map(x=>Math.abs(x-goal(l)))),spread:Math.sqrt(mean(values.map(x=>(x-avg)**2))),failures:rows.filter(r=>!r.win).map(r=>r.attempts.at(-1).sector),values};
}
function score(s,l){return Math.abs(s.mean-goal(l))+.30*s.spread+40*(1-s.wins/s.runs)}
function calibrate(html,simulate,patch,levels,{train=TRAIN,holdout=HOLDOUT,maxCandidates=5}={}){
 const {plan,relief}=readPlans(html),base=html.match(/function baseSectorsFor\(l\)\{[^\n]+?\}/)[0];
 const baseCounts=new Function('const CAMPAIGN_MAX=1000;'+base+';return Array.from({length:1000},(_,i)=>baseSectorsFor(i+1))')();
 const run=(source,l,seeds)=>seeds.map(seedOffset=>simulate(source,{profile:'medium',attempts:3,levels:[l],seedOffset})[0]);
 const rows=[];
 for(const l of levels){
  const slots=plan[l]||Array.from({length:baseCounts[l-1]},(_,i)=>i+1);
  const original=run(html,l,train),before=summarize(original,l);
  const bad={};for(const r of original)for(const a of r.attempts)if(!a.win)bad[a.sector]=(bad[a.sector]||0)+1;
  let priority=Object.keys(bad).map(Number).sort((a,b)=>bad[b]-bad[a]);
  if(!priority.length&&before.mean>goal(l)+Math.max(4,goal(l)*.15)){
   const costs=slots.map((_,i)=>mean(original.map(r=>r.attempts.filter(a=>a.sector===i+1).reduce((s,a)=>s+a.time,0))));
   priority=[costs.indexOf(Math.max(...costs))+1];
  }
  if(!priority.length&&before.mean<goal(l)-Math.max(4,goal(l)*.15)){
   const softened=slots.map((_,i)=>i+1).filter(s=>relief[l+':'+s]);
   if(softened.length)priority=[softened[0]];
  }
  const candidates=[],add=(s,v,r)=>{if(v===slots[s-1]&&r===(relief[l+':'+s]||0))return;let seq=slots.slice();seq[s-1]=v;if(new Set(seq).size!==seq.length)return;candidates.push({sector:s,slots:seq,amount:r})};
  for(const s of priority.slice(0,2)){
   const slot=slots[s-1],r=relief[l+':'+s]||0,src=slot%10;
   if(before.mean<goal(l)-4&&before.wins===before.runs&&r>0)add(s,slot,r-1);
   if(r<3)add(s,slot,Math.min(3,r+1));
   for(let v=0;v<=3;v++)if(v!==Math.floor(slot/10))add(s,src+10*v,r);
  }
  let best=null,bestScore=score(before,l);
  for(const c of candidates.slice(0,maxCandidates)){
   const next=patch(html,{...plan,[l]:c.slots},{...relief,[l+':'+c.sector]:c.amount});
   const stats=summarize(run(next,l,train),l),sc=score(stats,l);
   if(stats.wins>=before.wins&&sc<bestScore-.25){best={...c,stats,next};bestScore=sc}
  }
  const checkBefore=summarize(run(html,l,holdout),l);
  const checkAfter=best?summarize(run(best.next,l,holdout),l):checkBefore;
  // Holdout is reported, not used to select another candidate. Reject regressions.
  const accepted=!!best&&checkAfter.wins>=checkBefore.wins&&score(checkAfter,l)<=score(checkBefore,l)+2;
  rows.push({level:l,target:goal(l),before,trainingAfter:best?.stats||before,holdoutBefore:checkBefore,holdoutAfter:checkAfter,accepted,change:accepted?{slots:best.slots,sector:best.sector,amount:best.amount}:null});
 }
 return rows;
}
function merge(html,patch,reports){
 const {plan,relief}=readPlans(html),seen=new Set();
 for(const report of reports)for(const row of report.rows){const l=row.level;if(seen.has(l)||l<1||l>1000)throw Error('duplicate/invalid level '+l);seen.add(l);if(row.accepted){if(!row.change)throw Error('missing change');plan[l]=row.change.slots;relief[l+':'+row.change.sector]=row.change.amount}}
 if(seen.size!==1000)throw Error('Incomplete calibration: '+seen.size+'/1000');
 const updated=patch(html,plan,relief);
 const oldSave="const v41=localStorage.getItem('relay.save.v4.1'),v32=localStorage.getItem('relay.save.v3.2');if(v41)saved={...initial,...JSON.parse(v41)};";
 if(!updated.includes(oldSave))throw Error('Missing 4.1 save migration anchor');
 return updated.replace('versione 4.1.0 · Linear Balance','versione 4.2.0 · Precision Balance')
 .replace(oldSave,"const v42=localStorage.getItem('relay.save.v4.2'),v41=localStorage.getItem('relay.save.v4.1'),v32=localStorage.getItem('relay.save.v3.2');if(v42)saved={...initial,...JSON.parse(v42)};else if(v41)saved={...initial,...JSON.parse(v41),ghosts:{},careerCheckpoint:null};")
 .replace("localStorage.setItem('relay.save.v4.1',","localStorage.setItem('relay.save.v4.2',")
 .replace('version:41,level','version:42,level').replace('c.version!==41','c.version!==42');
}
module.exports={calibrate,merge,readPlans,summarize,score,TRAIN,HOLDOUT};
if(require.main===module){
 const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{simulate}=require('./simulator.cjs'),{patch}=require('./linear-progression-engine.cjs');
 const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8'),digest=x=>crypto.createHash('sha256').update(x).digest('hex'),engine=digest(html);
 const write=(file,content)=>{fs.writeFileSync(file+'.tmp',content);fs.renameSync(file+'.tmp',file)};
 if(process.argv[2]==='--merge'){const reports=process.argv.slice(4).map(f=>JSON.parse(fs.readFileSync(f,'utf8')));if(reports.some(r=>r.engine!==engine||JSON.stringify(r.train)!==JSON.stringify(TRAIN)||JSON.stringify(r.holdout)!==JSON.stringify(HOLDOUT)))throw Error('Incompatible reports');write(process.argv[3],merge(html,patch,reports));}
 else{const start=Number(process.argv[2]||1),end=Number(process.argv[3]||1000),out=process.argv[4]||'precision-results.json';if(!Number.isInteger(start)||!Number.isInteger(end)||start<1||end>1000||start>end)throw Error('Invalid range');
 let rows=[];if(fs.existsSync(out)){const p=JSON.parse(fs.readFileSync(out,'utf8'));if(p.engine!==engine||p.start!==start||p.end!==end||JSON.stringify(p.train)!==JSON.stringify(TRAIN)||JSON.stringify(p.holdout)!==JSON.stringify(HOLDOUT)||p.rows.some((r,i)=>r.level!==start+i)||p.rows.length>end-start+1)throw Error('Incompatible checkpoint');rows=p.rows}
 for(let l=start+rows.length;l<=end;l++){rows.push(...calibrate(html,simulate,patch,[l]));write(out,JSON.stringify({engine,start,end,train:TRAIN,holdout:HOLDOUT,rows},null,2));console.error('Level',l,'/',end,'accepted',rows.at(-1).accepted)}
 }
}
