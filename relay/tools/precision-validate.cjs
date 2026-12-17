/* Independent release validation: same two unseen seeds on baseline and candidate.
   node precision-validate.cjs start end candidate.html output.json
   node precision-validate.cjs --summary output.json shard1.json ...
   No adaptive skill, three attempts per sector, no level skipping inside a run. */
const SEEDS=process.env.RELAY_VALIDATION_SEEDS?process.env.RELAY_VALIDATION_SEEDS.split(',').map(Number):[601,701];
if(SEEDS.length<2||new Set(SEEDS).size!==SEEDS.length||SEEDS.some(x=>!Number.isSafeInteger(x)||x<0))throw Error('Invalid validation seeds');
const {simulate}=require('./simulator.cjs');
const {effort,target}=require('./linear-balance.cjs');
const fs=require('node:fs'),path=require('node:path');
const mean=a=>a.reduce((s,v)=>s+v,0)/a.length;
const brief=r=>({win:r.win,first:r.perfect,effort:effort(r)});
function validate(baseline,candidate,start,end){
 const rows=Array.from({length:end-start+1},(_,i)=>({level:start+i,before:[],after:[]}));
 for(const seedOffset of SEEDS)for(const [key,html] of [['before',baseline],['after',candidate]]){
  const res=simulate(html,{profile:'medium',attempts:3,start,end,seedOffset});
  res.forEach((r,i)=>rows[i][key].push(brief(r)));
 }
 return rows;
}
function summary(rows){
 rows.sort((a,b)=>a.level-b.level);
 if(rows.length!==1000||rows.some((r,i)=>r.level!==i+1||r.before.length!==SEEDS.length||r.after.length!==SEEDS.length))throw Error('Incomplete validation');
 const metrics=key=>{
  const bands=Array.from({length:20},(_,i)=>{const a=rows.slice(i*50,i*50+50);return {start:a[0].level,end:a.at(-1).level,target:mean(a.map(r=>target(r.level))),effort:mean(a.flatMap(r=>r[key].map(x=>x.effort))),wins:a.flatMap(r=>r[key]).filter(x=>x.win).length}});
  const levels=rows.map(r=>mean(r[key].map(x=>x.effort)));
  return {runs:rows.length*SEEDS.length,wins:rows.flatMap(r=>r[key]).filter(x=>x.win).length,first:rows.flatMap(r=>r[key]).filter(x=>x.first).length,levelMAE:mean(rows.map(r=>Math.abs(mean(r[key].map(x=>x.effort))-target(r.level)))),bandMAE:mean(bands.map(b=>Math.abs(b.effort-b.target))),meanAdjacentDifference:mean(levels.slice(1).map((v,i)=>Math.abs(v-levels[i]))),bandInversions:bands.slice(1).filter((b,i)=>b.effort<bands[i].effort).length,adjacentInversions:levels.slice(1).filter((v,i)=>v<levels[i]).length,maximumAdjacentJump:Math.max(...levels.slice(1).map((v,i)=>Math.abs(v-levels[i]))),allSeedFailures:rows.filter(r=>r[key].every(x=>!x.win)).map(r=>r.level),bands};
 };
 const before=metrics('before'),after=metrics('after');
 const acceptance={winsNotWorse:after.wins>=before.wins,levelMAENotWorse:after.levelMAE<=before.levelMAE,bandMAENotWorse:after.bandMAE<=before.bandMAE,adjacentVariationNotWorse:after.meanAdjacentDifference<=before.meanAdjacentDifference,bandInversionsNotWorse:after.bandInversions<=before.bandInversions,bandMonotonic:after.bandInversions===0,allSeedFailuresNotWorse:after.allSeedFailures.length<=before.allSeedFailures.length};
 return {profile:'medium',seeds:SEEDS,attemptsPerSector:3,before,after,acceptance,accepted:Object.values(acceptance).every(Boolean)};
}
if(require.main===module){
 const args=process.argv.slice(2);
 if(args[0]==='--summary'){
  const shards=args.slice(2).map(p=>JSON.parse(fs.readFileSync(p,'utf8')));
  if(shards.some(s=>JSON.stringify(s.seeds)!==JSON.stringify(SEEDS)))throw Error('Wrong seed set');
  const result=summary(shards.flatMap(s=>s.rows));fs.writeFileSync(args[1],JSON.stringify(result,null,2));console.log(JSON.stringify(result,null,2));if(!result.accepted)process.exitCode=2;
 }else{
  const [a,b,c,out]=args,start=Number(a),end=Number(b);if(!Number.isInteger(start)||!Number.isInteger(end)||start<1||end>1000||end<start||!c||!out)throw Error('Invalid arguments');
  const baseline=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8'),candidate=fs.readFileSync(c,'utf8');
  fs.writeFileSync(out,JSON.stringify({seeds:SEEDS,rows:validate(baseline,candidate,start,end)},null,2));
 }
}
module.exports={validate,summary,SEEDS};
