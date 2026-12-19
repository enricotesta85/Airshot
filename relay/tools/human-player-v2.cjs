/* RELAY human-inspired virtual players. No access to future positions or exact physics
   in policy: renderer-derived observations -> delayed perception -> approximate commands.
   The adapter alone reads live game state and advances the unmodified game step. */
const {SHIM}=require('./evolution-simulator.cjs');
const PROFILES={
 novice:{reaction:.35,update:.28,noise:.38,position:5,speed:.42,margin:7,look:1,hesitate:.55,lapse:.045,learn:.045,patience:5},
 casual:{reaction:.29,update:.22,noise:.27,position:3.8,speed:.53,margin:6,look:2,hesitate:.38,lapse:.030,learn:.060,patience:9},
 medium:{reaction:.23,update:.17,noise:.18,position:2.6,speed:.64,margin:5,look:3,hesitate:.24,lapse:.018,learn:.080,patience:16},
 expert:{reaction:.18,update:.13,noise:.10,position:1.6,speed:.76,margin:4,look:4,hesitate:.14,lapse:.009,learn:.105,patience:25},
 elite:{reaction:.13,update:.10,noise:.055,position:.8,speed:.87,margin:3,look:5,hesitate:.08,lapse:.004,learn:.13,patience:40}
};
function humanAgent(options){
 const P=options.person,learn=options.learn!==false,seed=options.seed||1;
 const rand=rng(seed*65537+731),variation=.88+rand()*.24;
 const person={...P,reaction:P.reaction*variation,noise:P.noise*(.85+rand()*.30),speed:P.speed*(.93+rand()*.14),patience:Math.max(3,Math.round(P.patience*(.8+rand()*.4)))};
 const clamp1=x=>Math.max(-1,Math.min(1,x)),angleWrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),hyp=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 let models={},failMemory={},experience=0,transfers=0,frustration=0,now=0,attemptCount=0;
 let ending=null;const results=[];
 // Renderer-derived observation only. The policy never calls challengeParams,
 // evolutionForce, evMoveType, or the procedural generator.
 function observe(){
  const a=active,visible=(p)=>field.rule!=='dark'&&!field.dynDark||hyp(a,p)<(a.type===88?275:145);
  const mark=(b,i)=>({id:i,x:b.x,y:b.y,r:b.r,state:b.state,order:b.order||0,type:b.dynMystery?-1:b.type});
  const balls=field.balls.map(mark).filter(b=>b.state==='active'||visible(b));
  const hazards=field.hazards.map((h,i)=>({id:'h'+i,h})).filter(({h})=>h.visible&&!h.evDestroyed&&!h.evDimensionOff&&visible(h)).map(({id,h})=>({id,x:h.x,y:h.y,r:h.r}));
  if(field.hunter&&!field.hunter.dynPaused&&visible(field.hunter))hazards.push({id:'hunter',x:field.hunter.x,y:field.hunter.y,r:field.hunter.r});
  const walls=field.walls.filter(w=>!w.removed&&!w.evDimensionOff&&!(w.evOffUntil>roundElapsed)&&!(w.kind==='gate'&&switched)&&!(w.kind==='laser'&&(field.evLaserUntil>roundElapsed||Math.sin(roundElapsed*2)<0))&&visible({x:w.x+w.w/2,y:w.y+w.h/2})).map(w=>({x:w.x,y:w.y,w:w.w,h:w.h,kind:w.kind}));
  const zones=field.zones.filter(z=>visible(z)&&evZoneActive(z)).map(z=>({x:z.x,y:z.y,r:z.r,kind:z.kind,owner:z.owner}));
  const aidx=field.balls.indexOf(a),exit=currentExit();
  return {time:now,active:mark(a,aidx),balls,hazards,walls,zones,rule:field.rule,remaining:total-collected,orderTotal:initialBallCount,exit:exit&&visible(exit)?{id:'exit',x:exit.x,y:exit.y,r:exit.r}:null,
   switcher:field.switcher&&!switched&&visible(field.switcher)?{...field.switcher,id:'switch'}:null,
   checkpoints:field.checkpoints.filter(c=>!c.done&&c.after<=collected&&visible(c)).map((c,i)=>({x:c.x,y:c.y,r:c.r,id:'checkpoint'+i})),
   points:(ev?.points||[]).slice(ev?.point||0).filter(visible).map((c,i)=>({...c,id:'guide'+i})),
   power:powerUsed?null:POWERS[powerIndex],collected,deadline:Number.isFinite(field.evDeadline)?Math.max(0,field.evDeadline-roundElapsed-charges):null};
 }
 const norm=v=>{const d=Math.hypot(v.x,v.y);return d>1?{x:v.x/d,y:v.y/d}:v};
 function initialModel(type){
  // Rough reading of descriptions, not an inverse of the live physics equations.
  return {angle:type===1?Math.PI:type===4?Math.PI/2:0,biasX:0,biasY:0,seen:0,uses:0,failures:0};
 }
 function getModel(type){return models[type]??=initialModel(type)}
 function route(obs,target,margin,depth){
  const from=obs.active,r=from.r, obstacles=[];
  for(const b of obs.balls)if(b.id!==from.id&&b.id!==target.id&&!(b.state==='spent'&&(from.type===9||b.type===9))) {
   // Grace just after a transfer: ignore the touching predecessor.
   if(b.state==='spent'&&hyp(b,from)<b.r+r+5)continue;
   obstacles.push({x:b.x,y:b.y,r:b.r+r+margin});
  }
  for(const h of obs.hazards){obstacles.push({x:h.x,y:h.y,r:h.r+r+margin});if(h.pred)obstacles.push({x:h.pred.x,y:h.pred.y,r:h.r+r+margin+2});if(from.type===16)obstacles.push({x:W-h.x,y:H-h.y,r:h.r+r+margin})}
  for(const z of obs.zones)if(['lava','seed','echo'].includes(z.kind)&&z.owner!==from.type)obstacles.push({x:z.x,y:z.y,r:z.r+margin});
  const safe=(p)=>p.x>=r&&p.x<=W-r&&p.y>=r&&p.y<=H-r&&obstacles.every(o=>hyp(o,p)>o.r)&&obs.walls.every(w=>w.kind==='oneway'&&target.y<from.y||Math.hypot(p.x-clamp(p.x,w.x,w.x+w.w),p.y-clamp(p.y,w.y,w.y+w.h))>r+margin);
  function clear(a,b){const n=Math.max(1,Math.ceil(hyp(a,b)/12));for(let i=1;i<=n;i++)if(!safe({x:a.x+(b.x-a.x)*i/n,y:a.y+(b.y-a.y)*i/n}))return false;return true}
  const goals=[target];if(target.state==='idle'){const d=r+target.r-1;for(let i=0;i<8;i++){const a=i*Math.PI/4;goals.push({x:target.x+Math.cos(a)*d,y:target.y+Math.sin(a)*d})}}
  const reachable=goals.filter(p=>clear(from,p));if(reachable.length)return reachable.sort((a,b)=>hyp(from,a)-hyp(from,b))[0];
  const nodes=[from,...goals.filter(safe)];
  if(nodes.length===1)nodes.push(target);
  for(const o of obstacles.sort((a,b)=>hyp(a,from)-hyp(b,from)).slice(0,depth*3+2))for(let i=0;i<8;i++){const a=i*Math.PI/4,p={x:o.x+Math.cos(a)*(o.r+8),y:o.y+Math.sin(a)*(o.r+8)};if(safe(p))nodes.push(p)}
  for(const w of obs.walls)for(const x of [w.x-r-margin-5,w.x+w.w+r+margin+5])for(const y of [w.y-r-margin-5,w.y+w.h+r+margin+5])if(safe({x,y}))nodes.push({x,y});
  let g=nodes.map(()=>Infinity),prev=nodes.map(()=>-1),closed=new Set();g[0]=0;let best=0,bestD=hyp(from,target);
  for(let k=0;k<4+depth*4;k++){let u=-1,val=Infinity;for(let i=0;i<nodes.length;i++){const v=g[i]+hyp(nodes[i],target);if(!closed.has(i)&&v<val){u=i;val=v}}if(u<0)break;closed.add(u);const d=hyp(nodes[u],target);if(d<bestD){bestD=d;best=u}if(u&&goals.includes(nodes[u])){best=u;break}for(let j=1;j<nodes.length;j++){if(closed.has(j)||j===u)continue;const nd=g[u]+hyp(nodes[u],nodes[j]);if(nd<g[j]&&clear(nodes[u],nodes[j])){g[j]=nd;prev[j]=u}}}
  if(best){while(prev[best]>0)best=prev[best];return nodes[best]}
  const a=Math.atan2(target.y-from.y,target.x-from.x);let bestP=target,score=-Infinity;
  for(let j=0;j<16;j++){const h=a+j*Math.PI/8,p={x:from.x+Math.cos(h)*24,y:from.y+Math.sin(h)*24};const s=(safe(p)?1000:0)-hyp(p,target);if(s>score){score=s;bestP=p}}
  return bestP;
 }
 function choose(o,remember,rank,attempt){
  if(o.points.length)return o.points[0];
  if(o.checkpoints.length)return o.checkpoints[0];
  if(o.switcher&&(o.remaining===0||hyp(o.active,o.switcher)<75))return o.switcher;
  let bs=o.balls.filter(b=>b.state==='idle');
  if(['sequence','color','combo'].includes(o.rule)&&bs.length)return bs.sort((a,b)=>a.order-b.order)[0];
  if(['last','twin'].includes(o.rule)&&o.remaining>1)bs=bs.filter(b=>b.order!==o.orderTotal);
  if(bs.length)return bs.sort((a,b)=>hyp(a,o.active)-hyp(b,o.active)+(failMemory[rank+'|'+o.collected+'|'+a.order]||0)*22-(failMemory[rank+'|'+o.collected+'|'+b.order]||0)*22)[0];
  if(o.remaining===0&&o.exit)return o.exit;
  const remembered=[...remember.values()].filter(b=>b.state==='idle'&&hyp(b,o.active)>20);
  if(remembered.length)return remembered.sort((a,b)=>hyp(a,o.active)-hyp(b,o.active))[0];
  if(o.exit&&o.remaining===0)return o.exit;
  // Search visible space rather than reading a hidden objective.
  return {x:Math.max(30,Math.min(W-30,180+110*Math.sin(attempt+o.time*.2))),y:Math.max(35,o.active.y-85),id:'search'};
 }
 function play(rank,attempt){
  now=0;ending=null;state='running';transitionLeft=0;joystick={x:0,y:0};
  const sec=sector,begin=elapsed,beginType=active.type,beginTotal=total,obsBuffer=[],memory=new Map(),history=[],used=new Set();
  let nextDecision=0,previous=null,previousScene=null,powerPresses=0,lastCue=-1,cueAt=-1,actual={x:0,y:0},desired={x:0,y:0},lastId=-1,delay=0,target=null,seen=0,lapses=0,distTravel=0,oldPos={x:active.x,y:active.y},lastProgress=0,stall=0,learningUpdates=0,controlSamples=0;
  let reaction=person.reaction,noise=person.noise,speed=person.speed;
  const growth=learn?Math.min(.22,experience/(typeof SHORT_MAX!=='undefined'?572:5705)*.22):0;reaction*=1-growth*.45;noise*=1-growth;speed*=1+growth*.4;
  for(let tick=0;tick<(options.limit||65)*120&&state==='running'&&sector===sec;tick++){
   now=tick/120;
   if(tick%6===0){obsBuffer.push(observe());if(obsBuffer.length>18)obsBuffer.shift()}
   // Transfer has an audible/haptic cue; model an imperfect but faster cue response.
   const cue=collected;if(cue!==lastCue){lastCue=cue;cueAt=now;}if(cue>0&&now-cueAt>=Math.min(.13,reaction*.55)&&now-cueAt<reaction){desired={x:0,y:0};actual={x:actual.x*.82,y:actual.y*.82};}
   const o=obsBuffer.findLast(o=>o.time<=now-reaction);
   if(o&&now>=nextDecision){
    nextDecision=now+person.update*(.9+rand()*.2);controlSamples++;
    const a=o.active,model=getModel(a.type);used.add(a.type);
    if(a.id!==lastId){lastId=a.id;delay=now+person.hesitate*(learn?1/(1+model.uses*.1):1)*.52;desired={x:0,y:0};previous=null;model.uses++;memory.delete(a.id)}
    for(const b of o.balls){if(b.state==='idle')memory.set(b.id,b);else memory.delete(b.id)}
    // Infer approximate steering direction from the observed response to past input.
    // The sample comes from delayed positions, not internal velocity or control laws.
    if(previous&&previous.id===a.id&&o.time>previous.time){
     const dt=o.time-previous.time,moved={x:(a.x-previous.x)/dt,y:(a.y-previous.y)/dt};
     const cmd=history.findLast(h=>h.t<=(o.time+previous.time)/2-.14);
     if(cmd&&Math.hypot(cmd.x,cmd.y)>.18&&Math.hypot(moved.x,moved.y)>25){
      const observed=angleWrap(Math.atan2(moved.y,moved.x)-Math.atan2(cmd.y,cmd.x));
      const adapt=person.learn*([28,12,24].includes(a.type)?2.4:[0,1,2,3,4,5,6,14,15,32].includes(a.type)?.035:.4);
      const err=angleWrap(observed-model.angle);model.angle=angleWrap(model.angle+adapt*err);model.seen++;learningUpdates++;
     }
    }
    const vel=previous&&previous.id===a.id&&o.time>previous.time?{x:(a.x-previous.x)/(o.time-previous.time),y:(a.y-previous.y)/(o.time-previous.time)}:{x:0,y:0};
    previous={...a,time:o.time};
    if(now<delay){desired={x:0,y:0}}
    else if(rand()<person.lapse*person.update*3){desired={x:(rand()-.5)*.8,y:(rand()-.5)*.8};lapses++}
    else{
     const perceived={...a,x:clamp(a.x+vel.x*reaction*.90+(rand()-.5)*person.position,a.r,W-a.r),y:clamp(a.y+vel.y*reaction*.90+(rand()-.5)*person.position,a.r,H-a.r)};
     const prev=previousScene,dt=prev?Math.max(.05,o.time-prev.time):1,forecast=(h,arr)=>{const q=arr?.find(x=>x.id===h.id);if(!q)return h;const k=person.look/5,dx=clamp((h.x-q.x)/dt,-140,140),dy=clamp((h.y-q.y)/dt,-140,140);return {...h,pred:{x:h.x+dx*(reaction+.14)*k,y:h.y+dy*(reaction+.14)*k}}};
     const scene={...o,active:perceived,hazards:o.hazards.map(h=>forecast(h,prev?.hazards))};previousScene=o;
     target=choose(scene,memory,rank,attempt);let p=route(scene,target,Math.max(1,person.margin+[0,3,-2,6,-1,1][attempt%6]),person.look);
     let dx=p.x-perceived.x,dy=p.y-perceived.y,d=Math.hypot(dx,dy),pace=Math.min(speed,Math.max(.13,d/(95+reaction*100)));
     if(a.type===6)pace=Math.max(.36,pace);
     if(a.type===3||a.type===11||a.type===14)pace*=.85;
     if(attempt>0)pace*= [1,.80,.65,1.08,.90,.72][attempt%6];
     let clearance=Infinity;
     for(const h of scene.hazards)clearance=Math.min(clearance,hyp(h,perceived)-h.r-a.r,h.pred?hyp(h.pred,perceived)-h.r-a.r:Infinity);
     for(const b of o.balls)if(b.id!==a.id&&b.id!==target.id&&!(b.state==='spent'&&(a.type===9||b.type===9))&&!(b.state==='spent'&&hyp(b,a)<b.r+a.r+4))clearance=Math.min(clearance,hyp(b,perceived)-b.r-a.r);
     if(clearance<70)pace*=Math.max(.32,.38+Math.max(0,clearance)/115);
     if(options.powers!==false&&o.power&&clearance<22&&['FREEZE','SHIELD','PHASE','SLOW MOTION','BRAKE'].includes(o.power)&&rand()<Math.min(.94,.32+person.look*.12)){const old=powerUsed;usePower();if(!old&&powerUsed)powerPresses++;}
     // Anticipate a relay contact; reduce momentum before the controls change.
     if(target.state==='idle'&&hyp(perceived,target)<a.r+target.r+45)pace=Math.min(pace,.26+Math.max(0,hyp(perceived,target)-a.r-target.r)/160);
     const brake=[3,11,14].includes(a.type)?.0015:.0011;const wx=dx/(d||1)*pace-vel.x*brake,wy=dy/(d||1)*pace-vel.y*brake;
     const ang=-model.angle+(rand()-.5)*noise,c=Math.cos(ang),s=Math.sin(ang);
     desired=norm({x:wx*c-wy*s+(rand()-.5)*noise*.18,y:wx*s+wy*c+(rand()-.5)*noise*.18});
    }
   }
   const alpha=1-Math.exp(-1/(120*(.055+reaction*.23)));
   actual=norm({x:actual.x+(desired.x-actual.x)*alpha,y:actual.y+(desired.y-actual.y)*alpha});
   joystick=actual;if(tick%6===0){history.push({t:now,...actual});if(history.length>30)history.shift()}
   step(1/120);if(sector===sec)distTravel+=hyp(active,oldPos);oldPos={x:active.x,y:active.y};
   if(tick%120===0){if(collected>lastProgress){lastProgress=collected;stall=0}else stall++;if(stall>=22&&state==='running'){ending={win:false,reason:'stallo'};break}}
  }
  const win=ending?.win===true||sector>sec,why=win?'ok':ending?.reason||'timeout';
  if(!win){failMemory[rank+'|'+lastProgress+'|'+(target?.order||0)]=(failMemory[rank+'|'+lastProgress+'|'+(target?.order||0)]||0)+1;getModel(beginType).failures++}
  transfers+=win?beginTotal:Math.min(beginTotal,collected);attemptCount++;experience+=win?1:0;
  if(win)frustration=Math.max(0,frustration*.65-.4);else frustration+=1;
  return {sector:sec,entryType:beginType,win,reason:why,seconds:+(elapsed-begin).toFixed(2),collected:win?beginTotal:Math.min(beginTotal,collected),total:beginTotal,distance:+distTravel.toFixed(1),types:[...used],learningUpdates,controlSamples,lapses,powerPresses};
 }
 updateHUD=()=>{};recordSnapshot=()=>{};burst=()=>{};save=()=>{};testMode=true;mode='career';inputMode='touch';
 finish=(win,reason)=>{ending={win,reason};state='over'};
 const short=typeof SHORT_MAX!=='undefined',max=short?SHORT_MAX:CAMPAIGN_MAX;
 const cases=options.cases||null,limitLevels=options.end||max;
 const levelList=cases?cases.map(c=>c.level):Array.from({length:Math.min(max,limitLevels)},(_,i)=>i+1);
 for(let index=0;index<levelList.length;index++){
  const l=levelList[index],c=cases?.[index];level=l;round=1;score=elapsed=0;initSectors();
  evDiagnosticTune=c&&Number.isFinite(c.tune)?c.tune:null;if(c){sector=c.sector;entry={type:c.entryType||0,rotation:null}}
  setup();state='running';let count=0,rows=[],initial=sector;
  const last=c?initial:sectorCount;
  for(let k=initial;k<=last;k++){
   const rank=field.evRank,source=field.level,entryType=active.type,attempts=[];
   if(!learn){models={};failMemory={};experience=0;frustration=0}
   const cap=options.attempts||Math.min(100,person.patience);
   for(let a=0;a<cap;a++){
    if(!learn){models={}}
    const x=play(rank,a);attempts.push(x);if(x.win){count++;break}
    if(a+1<cap){state='over';restart();transitionLeft=0}
   }
   const win=attempts.at(-1).win;
   rows.push({level:l,sourceLevel:source,sector:k,rank,entryType,win,first:attempts[0].win,attempts,seconds:+attempts.reduce((n,a)=>n+a.seconds,0).toFixed(2),frustration:+frustration.toFixed(2)});
   if(!win)break;
  }
  results.push({level:l,win:count===last-initial+1,sectors:rows});
  if(!cases&&!results.at(-1).win)break;
 }
 return {profile:options.profile,seed,learn,person,results,experience,attemptCount,transfers,frustration,models,complete:!cases&&results.length===max&&results.every(r=>r.win)};
}
function limits(html){
 const js=html.match(/<script>([\s\S]*?)<\/script>/)[1];
 return new Function(SHIM+js+'\nreturn {max:typeof SHORT_MAX!=="undefined"?SHORT_MAX:CAMPAIGN_MAX,cases:(()=>{const out=[];const short=typeof SHORT_MAX!=="undefined";for(let l=1;l<=(short?SHORT_MAX:CAMPAIGN_MAX);l++){const orig=short?shortSource(l):l,n=sectorsFor(orig);for(let s=1;s<=n;s++){const prior=s>1?fieldForSector(orig,s-1,n,0):null;out.push({level:l,sector:s,entryType:prior?prior.balls.filter(b=>b.state==="idle").at(-1)?.type||0:0});}}return out;})()};')();
}
function run(html,opts={}){
 const profile=opts.profile||'medium';if(!PROFILES[profile])throw Error('Unknown profile');
 const js=html.match(/<script>([\s\S]*?)<\/script>/)[1];
 return new Function('options',SHIM+js+'\nreturn ('+humanAgent.toString()+')(options);')({...opts,profile,person:PROFILES[profile]});
}
function summarize(report){
 const all=report.results.flatMap(r=>r.sectors),reasons={},types={};
 for(const r of all)for(const a of r.attempts){if(!a.win)reasons[a.reason]=(reasons[a.reason]||0)+1;for(const t of a.types){const x=types[t]??={exposures:0,failedAttempts:0};x.exposures++;if(!a.win)x.failedAttempts++}}
 return {profile:report.profile,seed:report.seed,learning:report.learn,levelsAttempted:report.results.length,levelsCompleted:report.results.filter(r=>r.win).length,sectorsAttempted:all.length,sectorsCompleted:all.filter(r=>r.win).length,first:all.filter(r=>r.first).length,attempts:all.reduce((n,r)=>n+r.attempts.length,0),seconds:+all.reduce((n,r)=>n+r.seconds,0).toFixed(2),blocked:!report.learn||report.complete||report.results.at(-1)?.win?null:report.results.at(-1)?.sectors.at(-1),complete:report.complete,reasons,types};
}
module.exports={PROFILES,limits,run,summarize};
if(require.main===module){
 const fs=require('node:fs'),path=require('node:path');
 const [file,profile='medium',seed='1',kind='career',out='human-player.json',start='1',end='0']=process.argv.slice(2);
 const html=fs.readFileSync(file||path.join(__dirname,'../challenge100.html'),'utf8'),info=limits(html);
 const opts={profile,seed:+seed,learn:kind==='career'};
 if(kind==='survey'){opts.cases=info.cases.slice(+start-1,+end||info.cases.length);opts.attempts=3}
 else if(+end)opts.end=+end;
 const report=run(html,opts);fs.writeFileSync(out,JSON.stringify({summary:summarize(report),report}));console.log(JSON.stringify(summarize(report),null,2));
}
