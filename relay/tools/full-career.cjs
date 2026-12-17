/* RELAY Full Career runner. Never skips a failed level. No dependencies.
 Usage: node relay/tools/full-career.cjs [profile|all] [attempts=100] [seed=0] [output-directory] [chunk=10]
 Persists a verified completed prefix after each batch, and stops on a blocked level.
 An interrupted batch can be rerun deterministically; the incomplete batch is not counted twice. */
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {simulate,summarizeCareer,campaignLimits,PROFILES}=require('./simulator.cjs');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const limits=campaignLimits(html);
const digest=x=>crypto.createHash('sha256').update(x).digest('hex');
const engine=digest(html),simulator=digest(fs.readFileSync(path.join(__dirname,'simulator.cjs')));
const name=process.argv[2]||'all',attempts=Number(process.argv[3]||100),seedOffset=Number(process.argv[4]||0),dir=process.argv[5]||path.join(__dirname,'full-career-output'),chunk=Number(process.argv[6]||10);
if(!Number.isInteger(attempts)||attempts<1||attempts>100||!Number.isInteger(seedOffset)||!Number.isInteger(chunk)||chunk<1||chunk>limits.max)throw Error('Invalid arguments');
const names=name==='all'?Object.keys(PROFILES):[name];
if(names.some(p=>!PROFILES[p]))throw Error('Unknown profile');
fs.mkdirSync(dir,{recursive:true});
function write(file,obj){const tmp=file+'.tmp';fs.writeFileSync(tmp,JSON.stringify(obj,null,2));fs.renameSync(tmp,file)}
const growth=process.env.RELAY_FIXED_PROFILE!=='1';
const results={};
for(const profile of names){
 const file=path.join(dir,profile+'-seed-'+seedOffset+'.json');
 const meta={profile,engine,simulator,attemptLimit:attempts,seedOffset,growth};
 let rows=[];
 if(fs.existsSync(file)){
  const prev=JSON.parse(fs.readFileSync(file,'utf8'));
  for(const k of Object.keys(meta))if(prev.meta?.[k]!==meta[k])throw Error('Incompatible resume: '+k+'; use a new directory');
  rows=prev.rows;if(rows.some((r,i)=>r.l!==i+1||(i<rows.length-1&&!r.win)))throw Error('Invalid sequential checkpoint');
 }
 while(rows.length<limits.max&&(!rows.length||rows.at(-1).win)){
  const end=Math.min(limits.max,rows.length+chunk);
  rows=simulate(html,{profile,fullCareer:true,growth,attempts,seedOffset,completedPrefix:rows,end});
  const summary=summarizeCareer(rows,limits);write(file,{meta,summary,rows});
  console.error(profile,summary.wins+'/'+limits.max,summary.complete?'complete':summary.blocked?'blocked':'checkpoint');
 }
 results[profile]=summarizeCareer(rows,limits);
}
console.log(JSON.stringify(results,null,2));
