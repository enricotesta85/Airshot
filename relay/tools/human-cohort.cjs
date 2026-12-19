/* Aggregate a complete cohort. A survey visits every sector even when a player
   fails; a career stops at the first sector it cannot clear within its retry budget. */
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {PROFILES,limits,run,summarize}=require('./human-player.cjs');
const names=Object.keys(PROFILES),seeds=Array.from({length:20},(_,i)=>i+1);
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
const mean=a=>a.length?a.reduce((n,x)=>n+x,0)/a.length:null;
function player(html,profile,seed){
 const info=limits(html);
 if(!names.includes(profile)||!seeds.includes(seed))throw Error('Unknown cohort player');
 const survey=run(html,{profile,seed,learn:false,cases:info.cases,attempts:3});
 const career=run(html,{profile,seed,learn:true});
 return {source:hash(html),profile,seed,survey,career,summary:{survey:summarize(survey),career:summarize(career)}};
}
function effort(r){return r.seconds+8*r.attempts.filter(a=>!a.win).length+(r.win?0:Math.max(14,(r.attempts.at(-1).total-r.attempts.at(-1).collected+1)*3))}
function aggregate(html,reports,requireComplete=true){
 const info=limits(html),source=hash(html),expected=names.length*seeds.length;
 const keys=new Set();
 for(const r of reports){
  const k=r.profile+':'+r.seed;
  if(keys.has(k)||!names.includes(r.profile)||!seeds.includes(r.seed)||r.source!==source)throw Error('Duplicate or mismatched report '+k);
  keys.add(k);
  const a=r.survey.results.flatMap(x=>x.sectors);
  if(a.length!==info.cases.length||a.some((x,i)=>x.level!==info.cases[i].level||x.sector!==info.cases[i].sector))throw Error('Incomplete survey '+k);
  if(r.career.results.some((x,i)=>x.level!==i+1||!x.win&&i!==r.career.results.length-1))throw Error('Career skipped a level '+k);
 }
 if(requireComplete&&reports.length!==expected)throw Error('Expected '+expected+' player reports, found '+reports.length);
 const byProfile=Object.fromEntries(names.map(p=>{
  const group=reports.filter(r=>r.profile===p),surveys=group.flatMap(r=>r.survey.results.flatMap(x=>x.sectors)),careers=group.map(r=>r.summary.career);
  const sectors=info.cases.map((c,i)=>{
   const rows=group.map(r=>r.survey.results[i].sectors[0]);
   return {...c,rank:rows[0]?.rank,sourceLevel:rows[0]?.sourceLevel,n:rows.length,wins:rows.filter(r=>r.win).length,first:rows.filter(r=>r.first).length,meanEffort:mean(rows.map(effort)),meanSeconds:mean(rows.map(r=>r.seconds)),meanSuccessfulSeconds:mean(rows.filter(r=>r.win).map(r=>r.seconds))};
  });
  const inversions=[];for(let i=1;i<sectors.length;i++){const a=sectors[i-1],b=sectors[i];if(a.n&&b.n&&b.meanEffort<=a.meanEffort)inversions.push({from:[a.level,a.sector],to:[b.level,b.sector],drop:a.meanEffort-b.meanEffort,boundary:a.level!==b.level})}
  const reasons={};for(const r of group)for(const [k,v] of Object.entries(r.summary.survey.reasons))reasons[k]=(reasons[k]||0)+v;
  return [p,{players:group.length,surveySectorRuns:surveys.length,surveyWins:surveys.filter(r=>r.win).length,surveyFirst:surveys.filter(r=>r.first).length,meanEffort:mean(surveys.map(effort)),careerCompletions:careers.filter(r=>r.complete).length,meanLevelsCompleted:mean(careers.map(r=>r.levelsCompleted)),maxLevelsCompleted:Math.max(0,...careers.map(r=>r.levelsCompleted)),careerStops:careers.map(r=>({seed:r.seed,levels:r.levelsCompleted,blocked:r.blocked?{level:r.blocked.level,sector:r.blocked.sector,reason:r.blocked.attempts.at(-1).reason}:null})),reasons,adjacentInversions:inversions.length,boundaryInversions:inversions.filter(x=>x.boundary).length,largestDrops:inversions.sort((a,b)=>b.drop-a.drop).slice(0,20),sectors}];
 }));
 return {source,players:reports.length,expectedPlayers:expected,levels:info.max,sectors:info.cases.length,surveyRuns:reports.length*info.cases.length,completeCoverage:reports.length===expected,byProfile,notes:['Human-inspired policy, not validated against actual humans.','Survey resets persistent learning at each sector; real career carries experience and stops at retry limit.','Effort is a proxy, not a human success probability.','Failure by an agent does not establish that a sector is impossible.']};
}
if(require.main===module){
 const [cmd,file,...args]=process.argv.slice(2),html=fs.readFileSync(file,'utf8');
 if(cmd==='player'){const [profile,seed,out]=args,r=player(html,profile,+seed);fs.writeFileSync(out,JSON.stringify(r));console.log(JSON.stringify({profile,seed,survey:r.summary.survey.sectorsAttempted,wins:r.summary.survey.sectorsCompleted,careerLevels:r.summary.career.levelsCompleted}));}
 else if(cmd==='aggregate'){const [out,...files]=args,r=aggregate(html,files.map(p=>JSON.parse(fs.readFileSync(p,'utf8'))));fs.writeFileSync(out,JSON.stringify(r,null,2));console.log(JSON.stringify({players:r.players,levels:r.levels,sectors:r.sectors,surveyRuns:r.surveyRuns,completeCoverage:r.completeCoverage,profiles:Object.fromEntries(Object.entries(r.byProfile).map(([k,v])=>[k,{players:v.players,surveyWins:v.surveyWins,careerCompletions:v.careerCompletions,meanLevelsCompleted:v.meanLevelsCompleted,adjacentInversions:v.adjacentInversions,boundaryInversions:v.boundaryInversions}]))},null,2))}
 else throw Error('Use player or aggregate');
}
module.exports={player,aggregate,effort};
