/* RELAY human-like playtest v1 — hypotheses, not a calibrated human dataset.
   Uses visible board snapshots and ordinary controls, no physics inversion,
   lookahead into future frames, collision bypass, forced wins or powers.
   node relay/tools/human-like.cjs relay/relay-84200.html report.json 100 47
*/
const {SHIM}=require('./rebuilt-medium.cjs');
const PROFILE=Object.freeze({
 name:'HUMAN-MEDIUM-v1', reactionMeanMs:280, reactionSdMs:75,
 observeMs:100, commandMs:125, transferPauseMs:320, transferPauseSdMs:110,
 positionError:2.5, motorAngleSdDeg:8, motorGainSd:.10, motorSmoothingMs:100,
 maxInput:.72, speedPreference:155, riskMargin:8, lookDistance:80,
 planningPeriodMs:375, lapseChancePerSecond:.025, lapseMs:250,
 fatiguePerMinute:.012, maxFatigue:.20, learnRate:.13, maxLearn:.55,
 retryPauseSeconds:1.6, maxAttemptsPerSector:12, maxAttemptSeconds:80
});
function agent(opt){
 updateHUD=()=>{};recordSnapshot=()=>{};burst=()=>{};save=()=>{};testMode=true;mode='career';inputMode='touch';
 const P=opt.profile;const random=rng(opt.seed>>>0);const normal=()=>Math.sqrt(-2*Math.log(Math.max(1e-8,random())))*Math.cos(2*Math.PI*random());
 const sat=(x,a,b)=>Math.max(a,Math.min(b,x)), tickMs=1000/120;
 const meters={seconds:0,attempts:0,firstPass:0,failures:0,lapses:0,commands:0,transfers:0,observations:0};
 const familiarity={}, learned={}, failures={};let result,reason,sectorMemory={};
 finish=(won,why)=>{state='over';result=won;reason=why};
 const rows=[];let stop=null,wallStart=Date.now();
 function snapshot(){
  const n=typeof R200_N==='function'?R200_N(active.type):0;
  const dark=field.rule==='dark'||field.dynDark||n===137;
  const visible=p=>!dark||dist(p,active)<150;
  const noise=()=>normal()*P.positionError;
  const copy=b=>({x:b.x+noise(),y:b.y+noise(),r:b.r||0,type:b.type,order:b.order,state:b.state,after:b.after,done:b.done,kind:b.kind});
  const balls=field.balls.filter(b=>b!==active&&visible(b)).map(copy);
  const hazards=field.hazards.filter(h=>h.visible&&!h.evDestroyed&&!h.evDimensionOff&&visible(h)).map(copy);
  const walls=field.walls.filter(w=>!w.removed&&!w.evDimensionOff&&!(w.kind==='gate'&&switched)&&!(w.kind==='laser'&&Math.sin(roundElapsed*2)<0)&&visible({x:w.x+w.w/2,y:w.y+w.h/2})).map(w=>({x:w.x,y:w.y,w:w.w,h:w.h,kind:w.kind}));
  if(field.hunter&&roundElapsed>3&&visible(field.hunter))hazards.push(copy(field.hunter));
  for(const z of field.zones||[])if(['lava','seed','echo'].includes(z.kind)&&evZoneActive(z)&&z.owner!==active.type&&visible(z))hazards.push(copy(z));
  const keys=(field.checkpoints||[]).filter(c=>!c.done&&c.after<=collected&&(!c.rbExtra||!field.checkpoints.some(q=>q.rbExtra&&!q.done&&q.rbOrder<c.rbOrder))).map(copy);
  const guide=ev?.points?.[ev.point];
  return {x:active.x+noise(),y:active.y+noise(),r:active.r,type:active.type,n,balls,hazards,walls,keys,
   guide:guide&&visible(guide)?copy(guide):null,exit:field.exit?copy(field.exit):null,
   switcher:field.switcher&&!switched&&visible(field.switcher)?copy(field.switcher):null,
   rule:field.rule,collected,total,t:roundElapsed};
 }
 function target(o,attempt){
  if(o.guide)return {...o.guide,key:'guide'};
  if(o.keys.length)return {...o.keys[0],key:'key'};
  if(o.switcher&&(o.collected===o.total||dist(o,o.switcher)<95))return {...o.switcher,key:'switch'};
  let bs=o.balls.filter(b=>b.state==='idle');
  if(['sequence','color','combo'].includes(o.rule))bs.sort((a,b)=>a.order-b.order);
  else if(['last','twin'].includes(o.rule)&&bs.length>1)bs=bs.filter(b=>b.order!==o.total);
  if(!['sequence','color','combo'].includes(o.rule))bs.sort((a,b)=>(dist(o,a)+(sectorMemory['target:'+a.order]||0)*20)-(dist(o,b)+(sectorMemory['target:'+b.order]||0)*20));
  if(bs.length)return {...bs[0],key:'ball:'+bs[0].order};
  if(o.switcher)return {...o.switcher,key:'switch'};
  if(o.collected===o.total&&o.exit)return {...o.exit,key:'exit'};
  return {x:180+65*Math.sin(o.t/2),y:Math.max(35,o.y-70),r:10,key:'search'};
 }
 function direction(o,t,last,attempt,skill){
  let dx=t.x-o.x,dy=t.y-o.y,d=Math.hypot(dx,dy)||1,a=Math.atan2(dy,dx);
  let obs=o.hazards.concat(o.balls.filter(b=>!(t.key==='ball:'+b.order&&b.state==='idle')&&!(b.state==='spent'&&([82,191].includes(o.n)||b.type===181||b.type===9))));
  // Locally compare a small number of plausible steering directions, not a global path search.
  const margin=P.riskMargin*(1-skill*.4),look=Math.min(P.lookDistance,Math.max(22,d));
  function clearance(x,y){let v=Math.min(x-o.r,W-o.r-x,y-o.r,H-o.r-y);
   for(const b of obs)v=Math.min(v,Math.hypot(x-b.x,y-b.y)-o.r-b.r);
   for(const w of o.walls)v=Math.min(v,Math.hypot(x-sat(x,w.x,w.x+w.w),y-sat(y,w.y,w.y+w.h))-o.r);
   return v;
  }
  let best=-Infinity,angle=a,gap=Infinity;
  for(const delta of [0,.45,-.45,.9,-.9,1.35,-1.35,1.9,-1.9,2.7,-2.7]){
   const k=a+delta;let safe=Infinity;for(let u=1;u<=5;u++){const r=look*u/5;safe=Math.min(safe,clearance(o.x+Math.cos(k)*r,o.y+Math.sin(k)*r))}
   const score=look*Math.cos(delta)-Math.max(0,margin-safe)*6+(last?5*Math.cos(k-last.angle):0)+((attempt%2)?delta:-delta)*.2;
   if(score>best){best=score;angle=k;gap=safe}
  }
  let speed=sat(d*3.1,45,P.speedPreference*(1+skill*.23));
  if(gap<margin+12)speed*=sat((gap+20)/(margin+32),.25,1);
  // Known labels inform simple deliberate corrections, never exact engine parameters.
  let x=Math.cos(angle)*speed/340,y=Math.sin(angle)*speed/340;
  const type=o.n||o.type,seen=familiarity[o.type]||0;
  if(seen>0||attempt>0){
   if(o.n===21||!o.n&&o.type===1){x=-x;y=-y}
   if(o.n===22||!o.n&&o.type===4){[x,y]=[y,-x]}
   if(o.n===23||!o.n&&o.type===22)x=-x;
   if(o.n===24)y=-y;
   if(o.n===28||!o.n&&o.type===6){const m=Math.hypot(x,y)||1;if(m<.35){x*=.35/m;y*=.35/m}}
  }
  // Familiarity is learned by observing outcomes, not querying hidden control transforms.
  const correction=learned['angle:'+o.type]||0,c=Math.cos(correction),s=Math.sin(correction);
  if(![21,22,23,24,26,28,30,32,36,38].includes(o.n)){[x,y]=[x*c-y*s,x*s+y*c]}
  return{x,y,angle,d,gap,key:t.key};
 }
 function runAttempt(l,s,attempt){
  state='running';transitionLeft=0;result=null;reason='limite tentativo';let firstTime=elapsed,firstBall=active,oldActive=active,obsQueue=[],lastObs=null,lastPlan=null,desired={x:0,y:0},motor={x:0,y:0},nextObserve=0,nextCommand=0,nextPlan=0,holdUntil=0,lapseUntil=0,aimTime=0,lastPosition=null,lastMotionAngle=null,lastCommandAngle=null,currentKey='',attemptTypes=new Set([active.type]),transfers=0,localTicks=0;
  joystick={x:0,y:0};
  const delay=()=>sat(P.reactionMeanMs+normal()*P.reactionSdMs,130,570)/tickMs;
  holdUntil=Math.round(delay());
  for(let k=0;k<120*P.maxAttemptSeconds&&state==='running'&&sector===s;k++){
   localTicks=k+1;
   if(active!==oldActive){familiarity[oldActive.type]=(familiarity[oldActive.type]||0)+1;oldActive=active;attemptTypes.add(active.type);transfers++;meters.transfers++;obsQueue=[];lastObs=null;lastPlan=null;lastPosition=null;desired={x:0,y:0};motor={x:0,y:0};holdUntil=k+Math.round(sat(P.transferPauseMs+normal()*P.transferPauseSdMs,100,650)/tickMs);nextObserve=k;nextCommand=holdUntil;nextPlan=holdUntil}
   const fatigue=Math.min(P.maxFatigue,(meters.seconds+k/120)/60*P.fatiguePerMinute);
   if(k>=nextObserve){nextObserve=k+Math.round(P.observeMs/tickMs);obsQueue.push({at:k+Math.round(delay()*(1+fatigue)),o:snapshot()});meters.observations++}
   while(obsQueue.length&&obsQueue[0].at<=k){const q=obsQueue.shift();lastObs=q.o}
   if(lastObs&&k>=holdUntil&&k>=nextCommand){
    nextCommand=k+Math.max(5,Math.round((P.commandMs+normal()*22)*(1+fatigue)/tickMs));
    const o=lastObs,skill=Math.min(P.maxLearn,Math.log1p(familiarity[o.type]||0)*P.learnRate+Math.log1p(attempt)*P.learnRate);
    if(k>=nextPlan||!lastPlan){lastPlan=direction(o,target(o,attempt),lastPlan,attempt,skill);nextPlan=k+Math.round(P.planningPeriodMs/tickMs)}
    currentKey=lastPlan.key;let x=lastPlan.x,y=lastPlan.y;
    // Infer a small correction from visible movement, only after sufficient displacement.
    if(lastPosition&&lastCommandAngle!==null&&dist(lastPosition,o)>18&&lastPlan.gap>20&&![21,22,23,24,26,30,32,36,38].includes(o.n)){
      const observed=Math.atan2(o.y-lastPosition.y,o.x-lastPosition.x),err=Math.atan2(Math.sin(lastCommandAngle-observed),Math.cos(lastCommandAngle-observed));const key='angle:'+o.type;
      learned[key]=sat((learned[key]||0)+err*.025,-.55,.55);
    }
    lastPosition={x:o.x,y:o.y};lastCommandAngle=Math.atan2(y,x);
    const err=normal()*P.motorAngleSdDeg*Math.PI/180*(1+fatigue)*(1-skill*.4),gain=1+normal()*P.motorGainSd;
    desired={x:(x*Math.cos(err)-y*Math.sin(err))*gain,y:(x*Math.sin(err)+y*Math.cos(err))*gain};
    if(random()<P.lapseChancePerSecond*(P.commandMs/1000)){lapseUntil=k+Math.round(P.lapseMs/tickMs);meters.lapses++}
    meters.commands++;
   }
   if(k<holdUntil||k<lapseUntil){desired={x:0,y:0}}
   let alpha=1-Math.exp(-tickMs/P.motorSmoothingMs);motor.x+=(desired.x-motor.x)*alpha;motor.y+=(desired.y-motor.y)*alpha;
   const mag=Math.hypot(motor.x,motor.y),cap=P.maxInput;if(mag>cap){motor.x*=cap/mag;motor.y*=cap/mag}
   joystick={...motor};step(1/120);
  }
  const win=result===true||sector>s,seconds=+(Math.max(0,elapsed-firstTime)).toFixed(2);
  meters.seconds+=seconds;meters.attempts++;
  if(!win){meters.failures++;failures[reason]=(failures[reason]||0)+1;sectorMemory['target:'+currentKey.replace('ball:','')]=(sectorMemory['target:'+currentKey.replace('ball:','')]||0)+1;for(const t of attemptTypes)familiarity[t]=(familiarity[t]||0)+.35}
  return {level:l,sector:s,attempt:attempt+1,win,seconds,reason:win?'ok':reason,transfers,activeType:oldActive.type,entryType:firstBall.type,simulatedTicks:localTicks};
 }
 const max=Math.min(SHORT_MAX,opt.end||SHORT_MAX);
 for(let l=1;l<=max;l++){
  level=l;round=1;score=elapsed=0;initSectors();setup();state='running';
  for(let s=1;s<=sectorCount;s++){
   sectorMemory={};const attemptRows=[];for(let a=0;a<(P.maxAttemptsPerSector===null?Infinity:P.maxAttemptsPerSector);a++){
    if(Date.now()-wallStart>opt.wallBudgetMs){stop={level:l,sector:s,reason:'execution_budget'};break}
    const row=runAttempt(l,s,a);attemptRows.push(row);rows.push(row);
    if(row.win){if(a===0)meters.firstPass++;break}
    if(P.maxAttemptsPerSector===null||a+1<P.maxAttemptsPerSector){state='over';restart();transitionLeft=0;meters.seconds+=P.retryPauseSeconds}
   }
   if(stop||!attemptRows.at(-1)?.win){stop=stop||{level:l,sector:s,reason:'retry_limit',lastFailure:attemptRows.at(-1)?.reason};break}
  }
  if(stop)break;
 }
 return {profile:P,seed:opt.seed,levelsRequested:max,levelsCompleted:stop?stop.level-1:max,sectorsCompleted:rows.filter(r=>r.win).length,complete:!stop,stop,meters,failures,familiarity,rows};
}
function simulate(html,opts={}){
 const js=html.match(/<script>([\s\S]*?)<\/script>/)[1];
 const options={seed:47,end:100,wallBudgetMs:900000,...opts,profile:{...PROFILE,...opts.profile}};
 return new Function('opt',SHIM+js+'\nreturn ('+agent.toString()+')(opt);')(options);
}
module.exports={PROFILE,simulate};
if(require.main===module){
 const fs=require('node:fs');const [path='relay/relay-84200.html',out='human-report.json',end='100',seed='47']=process.argv.slice(2);
 const r=simulate(fs.readFileSync(path,'utf8'),{end:+end,seed:+seed});fs.writeFileSync(out,JSON.stringify(r,null,2));console.log(JSON.stringify({...r,rows:undefined,familiarity:undefined},null,2));
}
