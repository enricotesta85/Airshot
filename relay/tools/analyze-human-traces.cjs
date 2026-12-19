/* Analyze opt-in traces from Challenge 100 PLAYTEST. Never uploads data.
   Outputs measured proxies; a reaction estimate from transfer cues is not a
   psychophysical measurement and must not silently overwrite bot parameters. */
const fs=require('node:fs');
const {PROFILES}=require('./human-player-v2.cjs');
const mean=a=>a.length?a.reduce((s,x)=>s+x,0)/a.length:null;
function median(a){if(!a.length)return null;const b=a.slice().sort((x,y)=>x-y),n=b.length;return (b[(n-1)>>1]+b[n>>1])/2}
function analyze(traces){
 const attempts=[],cueChanges=[],magnitudes=[],jitter=[],byType={};
 for(const t of traces){
  if(t.schema!==2||t.game!=='Challenge 100 7.1.0'||t.source!=='ea3224533b6da64752dc1d2d75dd6df075175e84'||!Array.isArray(t.samples)||!Array.isArray(t.events))throw Error('Unsupported or mismatched playtest trace');
  if(t.samples.length>100000||t.events.length>20000)throw Error('Trace exceeds bounds');
  const groups=new Map();
  for(const s of t.samples){if(s.length!==8||s.some(x=>!Number.isFinite(x)))throw Error('Invalid sample');if(!groups.has(s[0]))groups.set(s[0],[]);groups.get(s[0]).push(s);}
  const starts=t.events.filter(e=>e.kind==='start');
  for(const a of starts){
   const ss=groups.get(a.attempt)||[],events=t.events.filter(e=>e.attempt===a.attempt);
   const win=events.some(e=>e.kind==='sectorWin'||e.kind==='finish'&&e.win),fail=events.find(e=>e.kind==='finish'&&!e.win);
   attempts.push({level:a.level,sector:a.sector,input:a.input,win,reason:fail?.reason||null,censored:!win&&!fail,seconds:ss.at(-1)?.[1]||0,powers:events.filter(e=>e.kind==='power').length});
   for(let i=1;i<ss.length;i++){const p=ss[i-1],s=ss[i],dt=s[1]-p[1];if(dt<=0||dt>.2||p[2]!==s[2])continue;const m=Math.hypot(s[3],s[4]),pm=Math.hypot(p[3],p[4]),v=Math.hypot(s[5]-p[5],s[6]-p[6])/dt;
    magnitudes.push(m);if(m>.2&&pm>.2)jitter.push(Math.abs(Math.atan2(p[3]*s[4]-p[4]*s[3],p[3]*s[3]+p[4]*s[4])));
    const b=byType[s[2]]??={speed:[],command:[]};b.speed.push(v);b.command.push(m);
   }
   for(const e of events.filter(e=>e.kind==='transfer')){
    const prior=ss.filter(s=>s[1]<e.time).at(-1);if(!prior||Math.hypot(prior[3],prior[4])<.2)continue;
    const next=ss.find(s=>s[1]>=e.time&&s[1]<=e.time+1.5&&Math.hypot(s[3]-prior[3],s[4]-prior[4])>.28);
    if(next)cueChanges.push(next[1]-e.time);
   }
  }
 }
 const completed=attempts.filter(x=>!x.censored);
 return {traces:traces.length,attempts:attempts.length,observedOutcomes:completed.length,success:completed.length?completed.filter(x=>x.win).length/completed.length:null,meanCommand:mean(magnitudes),medianCommand:median(magnitudes),medianSteeringChange:median(jitter),transferResponseProxySeconds:median(cueChanges),transferResponseSamples:cueChanges.length,types:Object.fromEntries(Object.entries(byType).map(([k,v])=>[k,{samples:v.speed.length,medianSpeed:median(v.speed),medianCommand:median(v.command)}])),profiles:PROFILES,perAttempt:attempts,calibrationReady:completed.length>=100&&cueChanges.length>=50,notes:['Input change after a transfer includes anticipation and hesitation, not pure reaction time.','Command jitter includes intentional turns.','Select or fit a profile against matched human attempts only after collecting sufficient traces.','No automatic parameter update or difficulty change.']};
}
if(require.main===module){const [out,...files]=process.argv.slice(2);if(!files.length)throw Error('Provide at least one exported relay-playtest.json');const r=analyze(files.map(p=>JSON.parse(fs.readFileSync(p,'utf8'))));fs.writeFileSync(out,JSON.stringify(r,null,2));console.log(JSON.stringify({...r,perAttempt:undefined,types:undefined},null,2))}
module.exports={analyze};
