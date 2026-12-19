/* RELAY simulator — runs the real embedded engine with a headless browser shim.
   Usage: node relay/tools/simulator.cjs [profile|all] [attempts=3] [start=1] [end=200]
   No dependencies. Uses real sector transitions and retries; no saves, collision bypasses or powers. */
const PROFILES={
 novice:{speed:105,margin:12,interval:36,noise:.52,hesitation:.40},
 casual:{speed:140,margin:9,interval:28,noise:.34,hesitation:.25},
 medium:{speed:175,margin:7,interval:22,noise:.21,hesitation:.14},
 expert:{speed:220,margin:8,interval:15,noise:.12,hesitation:.06},
 elite:{speed:270,margin:9,interval:10,noise:.06,hesitation:0},superelite:{speed:245,margin:6,interval:6,noise:.015,hesitation:0}
};
const SHIM=`
const performance={now:()=>1000};const elements=new Map();const context=new Proxy({}, {get(t,k){return k in t?t[k]:(...a)=>k==='createRadialGradient'?{addColorStop(){}}:undefined}});const board={getBoundingClientRect(){return {width:360,height:560,left:0,top:0}}};function el(id){if(!elements.has(id))elements.set(id,{style:{},parentElement:board,classList:{add(){},remove(){},toggle(){}},dataset:{},getBoundingClientRect(){return board.getBoundingClientRect()},getContext(){return context},replaceChildren(){},append(){},addEventListener(){},querySelectorAll(){return []}});return elements.get(id)}const document={getElementById:el,querySelectorAll(){return []},createElement:()=>el(Math.random()),addEventListener(){}},window={addEventListener(){},screen:{orientation:{angle:0}},devicePixelRatio:1},navigator={},localStorage={getItem(){return null},setItem(){}},ResizeObserver=class{observe(){}},requestAnimationFrame=()=>{};
`;
function agent(options){
updateHUD=()=>{};recordSnapshot=()=>{};burst=()=>{};save=()=>{};testMode=true;mode='career';inputMode='touch';
let result,why;finish=(won,reason)=>{state='over';result=won;why=reason};
const full=true;
let learning=null,careerExperience=0,currentStrategy=null;
const clamp01=x=>Math.max(0,Math.min(1,x));
function strategy(base,a){
 // Bounded skill development across the campaign; retry policy is not a physics change.
 const growth=0;
 const pace=[1,.82,.65,.95,.56,.74,1,.48][a%8];
 const slow=learning?.lastReason==='Inseguitore'||learning?.lastReason==='Tempo scaduto'?Math.max(.78,pace):pace;
 return {...base,speed:Math.max(70,base.speed*(1+.14*growth)*slow),
 interval:Math.max(7,Math.round(base.interval*(1-.18*growth))),
 noise:base.noise,
 hesitation:base.hesitation*(1-.25*growth),
 margin:Math.max(2,Math.min(15,base.margin+[0,2,-2,4,-4,1,-1,3][a%8])),
 strategy:a,skill:growth};
}
function targetKey(t){return t?.order!=null?'b'+t.order:t===field.switcher?'switch':field.checkpoints?.includes(t)?'key'+field.checkpoints.indexOf(t):'exit'}
function learnedRisk(t){if(!learning)return 0;const k=collected+'|'+targetKey(t);return (learning.bad[k]||0)*35}

function plan(target,margin){
 const r=active.r,obs=[];
 for(const b of field.balls)if(b!==active&&b!==target&&b!==grace&&!(b.state==='spent'&&(active.type===9||b.type===9||phasePower>0)))obs.push({x:b.x,y:b.y,r:b.r+r+margin});
 for(const h of field.hazards)if(h.visible&&!h.evDestroyed&&!h.evDimensionOff&&phasePower<=0){obs.push({x:h.x,y:h.y,r:h.r+r+margin+(h.kind==='fixed'?0:7)});if(active.type===16)obs.push({x:W-h.x,y:H-h.y,r:h.r+r+margin+7});if(active.type===93)for(const a of [-2*Math.PI/3,2*Math.PI/3]){let x=h.x-W/2,y=h.y-H/2;obs.push({x:W/2+x*Math.cos(a)-y*Math.sin(a),y:H/2+x*Math.sin(a)+y*Math.cos(a),r:h.r+r+margin+7})}}
 if(field.hunter&&roundElapsed>2.5&&phasePower<=0)obs.push({...field.hunter,r:field.hunter.r+r+margin+10});
 if(portalCooldown===0)for(const p of field.portals)obs.push({...p,r:p.r+4});for(const z of field.zones)if(evZoneActive(z)&&['lava','seed','echo'].includes(z.kind)&&z.owner!==active.type)obs.push({...z,r:z.r+margin});
 const walls=field.walls.filter(w=>!w.removed&&!w.evDimensionOff&&!(w.evOffUntil>roundElapsed)&&!(w.kind==='laser'&&field.evLaserUntil>roundElapsed)&&!(w.kind==='gate'&&switched)&&!(w.kind==='laser'&&Math.sin(roundElapsed*2)<0)&&!(w.kind==='oneway'&&target.y<active.y));
 const inset=field.rule==='collapse'?Math.min(24,Math.max(0,roundElapsed-12)*.45):0;
 const valid=(x,y)=>x>=r+inset&&x<=W-r-inset&&y>=r+inset&&y<=H-r-inset&&obs.every(o=>(x-o.x)**2+(y-o.y)**2>=o.r**2)&&walls.every(w=>(x-clamp(x,w.x,w.x+w.w))**2+(y-clamp(y,w.y,w.y+w.h))**2>(r+margin)**2);
 const from={x:active.x,y:active.y},to={x:clamp(target.x,r+inset,W-r-inset),y:clamp(target.y,r+inset,H-r-inset)};
 function clear(a,b){let d=dist(a,b),n=Math.ceil(d/8);for(let i=1;i<=n;i++){let x=a.x+(b.x-a.x)*i/n,y=a.y+(b.y-a.y)*i/n;if(!valid(x,y))return false}return true}
 if(full&&currentStrategy?.strategy>=0&&(target.state==='idle'||(currentStrategy.strategy>=20&&field.checkpoints?.includes(target)))&&!clear(from,to)){
 // The contact circle, not the marble centre, is the actual goal. Try a reachable approach.
 const reach=r+target.r-1.5,ang=Math.atan2(from.y-target.y,from.x-target.x);
 let approaches=[];for(let j=0;j<12;j++){let a=ang+j*Math.PI/6;let p={x:target.x+Math.cos(a)*reach,y:target.y+Math.sin(a)*reach};if(valid(p.x,p.y)&&clear(from,p))approaches.push(p)}
 if(approaches.length)return approaches.sort((a,b)=>dist(from,a)-dist(from,b))[0];
 }
 if(clear(from,to))return to;
 let nodes=[from,to];for(const o of obs)for(let k=0;k<8;k++){let a=k*Math.PI/4,x=o.x+Math.cos(a)*(o.r+9),y=o.y+Math.sin(a)*(o.r+9);if(valid(x,y))nodes.push({x,y})}
 for(const w of walls)for(const dx of [-1,1])for(const dy of [-1,1]){let x=dx<0?w.x-r-margin-5:w.x+w.w+r+margin+5,y=dy<0?w.y-r-margin-5:w.y+w.h+r+margin+5;if(valid(x,y))nodes.push({x,y})}
 // Bounded visibility graph search: direct route first, then obstacle corners.
 let g=nodes.map(()=>Infinity),prev=nodes.map(()=>-1),closed=new Set();g[0]=0;let best=0,bestD=dist(from,to);
 for(let k=0;k<24;k++){let u=-1,c=Infinity;for(let i=0;i<nodes.length;i++){let v=g[i]+dist(nodes[i],to);if(!closed.has(i)&&v<c){c=v;u=i}}if(u<0)break;if(u===1){best=1;break}closed.add(u);let d=dist(nodes[u],to);if(d<bestD){bestD=d;best=u}for(let j=1;j<nodes.length;j++){if(closed.has(j)||j===u)continue;let a=dist(nodes[u],nodes[j]);if(g[u]+a>=g[j])continue;if(clear(nodes[u],nodes[j])){g[j]=g[u]+a;prev[j]=u}}}
 if(best===0){let a=Math.atan2(to.y-from.y,to.x-from.x),bestP=to,bestS=-Infinity;for(let i=0;i<16;i++){let ang=a+(i%2?1:-1)*Math.ceil(i/2)*Math.PI/8;let p={x:from.x+Math.cos(ang)*23,y:from.y+Math.sin(ang)*23};let sc=-dist(p,to)+(valid(p.x,p.y)?1000:0);if(sc>bestS){bestS=sc;bestP=p}}return bestP}
 while(prev[best]>0)best=prev[best];return nodes[best]
}
function choose(rand,attempt){let idle=field.balls.filter(b=>b.state==='idle');if(ev?.points[ev.point])return ev.points[ev.point];if(ev?.guide?.state==='idle')return ev.guide;
 if(field.checkpoints&&field.checkpoints.some(c=>!c.done)){let c=field.checkpoints.find(c=>!c.done);if(c&&c.after<=collected&&(!full||!idle.length||currentStrategy.strategy<20||currentStrategy.strategy%4===0||!(learning?.bad[collected+'|'+targetKey(c)]>=1)))return c}
 if(field.switcher&&!switched&&(idle.length===0||dist(active,field.switcher)<85))return field.switcher;
 if(idle.length){if(['sequence','color','combo'].includes(field.rule))return idle.sort((a,b)=>a.order-b.order)[0];if(['last','twin'].includes(field.rule)&&idle.length>1)idle=idle.filter(b=>b.order!==initialBallCount);let ranked=idle.map(b=>({b,d:dist(active,b)+(attempt?((b.order*31+attempt*7)%29):0)}));
 if(full&&attempt){for(const x of ranked){let b=x.b,variant=attempt%7;x.d+=learnedRisk(b);if(variant===2)x.d+=b.order*12;if(variant===3)x.d-=b.order*8;if(variant===4)x.d+=Math.abs(b.x-active.x)*.45;if(variant===5)x.d+=(b.type===11||b.type===16?90:0);if(variant===6)x.d+=((b.order*71+attempt*43)%109)}}
 return ranked.sort((a,b)=>a.d-b.d)[0].b}
 if(field.rule==='recycle'&&!recycled)return field.balls.find(b=>b.order===1)||currentExit();return currentExit()
}
function command(p,target,profile,rand){let dx=p.x-active.x,dy=p.y-active.y,d=Math.hypot(dx,dy),typ=active.type,t=evMoveType(typ,activeAge,active);if(t===12)t=[0,1,2,4,11][Math.floor(activeAge/5)%5];let cap=t===2?460:t===14?260:t===15?370:t===11?375:340;
 if(t>=22)cap=challengeParams(t,activeAge,active).cap;
 let desired=Math.min(profile.speed, Math.max(42,d*(typ===11?2.3:typ===3?3:5)));
 if(field.rule==='impact'&&target.order===2){let strong=field.stage%2;desired=strong?Math.max((field.impactMin||145)+65,desired):Math.min(78,desired)}
 // Skilled players brake proactively near non-target marbles and obstacles.
 if(profile.interval<=22&&!(field.rule==='impact'&&target.order===2&&field.stage%2)){let clearance=Infinity;for(const b of field.balls){if(b===active||b===target||b===grace||b.state==='spent'&&(typ===9||b.type===9))continue;clearance=Math.min(clearance,dist(active,b)-active.r-b.r)}for(const b of field.hazards){if(!b.visible)continue;clearance=Math.min(clearance,dist(active,b)-active.r-b.r);if(typ===16)clearance=Math.min(clearance,dist(twinPoint(),b)-active.r-b.r)}for(const w of field.walls){if(w.removed||w.kind==='gate'&&switched)continue;clearance=Math.min(clearance,Math.hypot(active.x-clamp(active.x,w.x,w.x+w.w),active.y-clamp(active.y,w.y,w.y+w.h))-active.r)}if(clearance<55)desired=Math.min(desired,Math.max(72,90+clearance*2.7))}
 if(full&&!(field.rule==='impact'&&target.order===2&&field.stage%2)){
 // Reduce speed near obstacles in the direction of travel, especially after failures.
 const dirX=dx/(d||1),dirY=dy/(d||1);let clearance=Infinity;
 const look=(o,rr)=>{let ox=o.x-active.x,oy=o.y-active.y,forward=ox*dirX+oy*dirY,lateral=Math.abs(ox*dirY-oy*dirX);if(forward>0&&lateral<rr+8)clearance=Math.min(clearance,forward-Math.sqrt(Math.max(0,rr*rr-lateral*lateral)))};
 for(const o of field.hazards)if(o.visible){look(o,o.r+active.r);if(typ===16)look({x:W-o.x,y:H-o.y},o.r+active.r)}
 for(const b of field.balls)if(b!==active&&b!==target&&b!==grace&&!(b.state==='spent'&&(typ===9||b.type===9)))look(b,b.r+active.r);
 if(clearance<65)desired=Math.min(desired,Math.max(48,55+Math.max(0,clearance)*2.1));
 }
 if(t===6)desired=Math.max(desired,cap*.35);if(typ===75)desired=Math.min(135,Math.max(58,desired));
 let x=dx/(d||1)*desired/cap,y=dy/(d||1)*desired/cap;let k=typ===11?.36:typ===3?.18:.10;x-=vx/cap*k;y-=vy/cap*k;
 const f=evolutionForce(active);x-=f.x;y-=f.y;
 for(let i=field.zones.length-1;i>=0;i--){let z=field.zones[i];if(dist(z,active)>z.r)continue;let kind=z.kind||'gravity';if(kind==='chaos')kind=['ice','mud','boost','gravity'][Math.floor(roundElapsed/4)%4];if(kind==='gravity')[x,y]=[-y,x];else if(kind==='wind')x-=.32;else if(kind==='belt')y+=.36;else if(kind==='orbit'){x-=(z.y-active.y)/z.r*.5;y+=(z.x-active.x)/z.r*.5}}
 if(field.rule==='gravity'){let a=-Math.floor(roundElapsed/9)%4*Math.PI/2;[x,y]=[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)]}
 if(t===1){x=-x;y=-y}if(t===4)[x,y]=[y,-x];if(t>=22){const q=challengeParams(t,activeAge,active),u=x-q.dx,v=y-q.dy,c=Math.cos(q.angle),sn=Math.sin(q.angle);x=(u*c+v*sn)/q.sx;y=(-u*sn+v*c)/q.sy;}if(ev?.inheritedUntil>roundElapsed)x=-x;let a=(rand()-.5)*profile.noise;[x,y]=[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)];let m=Math.hypot(x,y);if(m>1){x/=m;y/=m}return{x,y}
}
function playSector(l,attempt,profile){
 const initialSector=sector,beginTime=elapsed,beginType=active.type,beginTotal=total;transitionLeft=0;state='running';result=null;why='timeout';
 let rand=rng(l*8191+(initialSector-1)*104729+attempt*9929+11+(options.seedOffset||0)*65537),target=null,p=null,lastActive=null,lastPlan=-999,delay=0,lastProgress=0,stuck=0;let interval=profile.interval;
 const budget=options.limit||90;
 for(let tick=0;tick<120*budget&&state==='running'&&sector===initialSector;tick++){
  if(active!==lastActive){lastActive=active;target=null;delay=Math.round(profile.hesitation*120);lastPlan=-999}
  if(delay>0){delay--;joystick={x:0,y:0}}else if(tick%interval===0||!target||target.state==='active'||target.done){
   let next=choose(rand,attempt);let changed=next!==target;target=next;if(changed||tick-lastPlan>=Math.max(interval,options.solver?8:full?16:28)||!p){p=plan(target,full?profile.margin:Math.max(2,profile.margin-attempt*2));lastPlan=tick}
   joystick=command(p,target,profile,rand);if(options.solver&&!powerUsed&&attempt>0){const near=field.hazards.some(h=>h.visible&&dist(h,active)<h.r+active.r+35)||field.hunter&&dist(field.hunter,active)<field.hunter.r+active.r+45;if(near&&['FREEZE','SHIELD','PHASE','SLOW MOTION'].includes(POWERS[powerIndex]))usePower();}
  }
  if(tick%120===0){let metric=collected+(field.checkpoints?.filter(c=>c.done).length||0);if(metric>lastProgress){lastProgress=metric;stuck=0}else stuck++;if(stuck>25){why='stalled';break}}
  step(1/120)
 }
 const win=result===true||sector>initialSector;
 const row={sector:initialSector,entryType:beginType,win,time:Math.round((elapsed-beginTime)*100)/100,why:win?'ok':why,collected:win?beginTotal:collected,total:beginTotal};
 if(full){row.strategy=profile.strategy;row.speed=Math.round(profile.speed);row.skill=+profile.skill.toFixed(3);
 if(!win){row.failedTarget=targetKey(target);row.failedAt=[Math.round(active.x),Math.round(active.y)];const key=collected+'|'+row.failedTarget;learning.bad[key]=(learning.bad[key]||0)+1;learning.lastReason=why}
 }
 return row
}
if(options.sectorCases){
 if(options.fullCareer)throw Error('Sector diagnostics are not Full Career');
 const out=[];
 for(const c of options.sectorCases){
  level=c.level;round=1;score=elapsed=0;initSectors();sector=c.sector;entry={type:c.entryType||0,rotation:null};evDiagnosticTune=Number.isFinite(c.tune)?c.tune:null;setup();state='running';const rank=field.evRank,target=field.evTargetEffort,difficulty=field.evDifficulty;
  let attempts=[];learning={bad:{},lastReason:null};for(let a=0;a<options.attempts;a++){currentStrategy=options.solver?strategy(options.profile,a):null;let x=playSector(level,a,currentStrategy||options.profile);attempts.push(x);if(x.win)break;if(a+1<options.attempts){state='over';restart();transitionLeft=0}}
  out.push({...c,rank,target,difficulty,win:attempts.at(-1).win,first:attempts[0].win,attempts,time:Math.round(elapsed*100)/100});evDiagnosticTune=null;
 }
 return out;
}
// Sequential, uncapped retry count; the execution watchdog never unlocks a sector.
const max=typeof SHORT_MAX!=='undefined'?SHORT_MAX:CAMPAIGN_MAX;
const deadline=Date.now()+(options.wallBudgetMs||900000);
const prefix=options.resume?.levels||[],partial=options.resume?.partial||null,rows=prefix.slice();
if(rows.some((r,i)=>r.l!==i+1||!r.win))throw Error('Resume must contain a consecutive completed prefix');
if(partial&&partial.l!==rows.length+1)throw Error('Resume mismatch');
let stop=null;
for(let l=rows.length+1;l<=Math.min(max,options.end||max);l++){
 level=l;round=1;score=elapsed=0;initSectors();
 let attempts=[],completed=0;
 if(partial&&partial.l===l){
  const c=partial.checkpoint;
  sector=c.sector;entry=c.entry;entryScore=c.score;score=c.score;elapsed=c.elapsed;levelTarget=c.levelTarget;levelRetries=c.levelRetries;levelWallHits=c.levelWallHits;levelBonus=c.levelBonus;levelPowerUsed=c.levelPowerUsed;completedPaths=c.completedPaths;
  attempts=partial.attempts.slice();completed=sector-1;
 }
 setup();state='running';
 while(sector<=sectorCount){
  const k=sector,rank=field.evRank,entryType=entry.type;
  learning={bad:{},lastReason:null};
  const prior=attempts.filter(x=>x.sector===k);
  for(const x of prior){if(!x.win){const key=x.collected+'|'+x.failedTarget;learning.bad[key]=(learning.bad[key]||0)+1;learning.lastReason=x.why;}}
  for(let a=prior.length;;a++){
   if(Date.now()>=deadline){
    stop={l,sector:k,rank,entryType,reason:'execution_watchdog',attemptsInSector:a};
    return {levels:rows,partial:{l,sectorCount,attempts,checkpoint:packCheckpoint()},stop,complete:false};
   }
   currentStrategy=strategy(options.profile,a);
   const x=playSector(l,a,currentStrategy);x.rank=rank;x.attempt=a+1;attempts.push(x);
   if(x.win){completed++;break}
   state='over';levelRetries++;restart();transitionLeft=0;
  }
  if(completed===sectorCount)break;
  if(sector!==k+1)throw Error('Sector was not advanced normally');
 }
 rows.push({l,sectorCount,sectorsCompleted:completed,win:true,perfect:attempts.every(x=>x.win),attempts,time:Math.round(elapsed*100)/100});
}
return {levels:rows,partial:null,stop:null,complete:rows.length===max};
}

function campaignLimits(html){
 const short=Number(html.match(/const SHORT_MAX=(\d+)/)?.[1]||0),max=Number(html.match(/const CAMPAIGN_MAX=(\d+);/)?.[1]||200),fn=html.match(/function sectorsFor\(l\)\{[^\n]+?\}/)?.[0];
 if(!fn)return{max,fields:max};
 const fields=new Function('const CAMPAIGN_MAX='+max+';'+fn+';return Array.from({length:CAMPAIGN_MAX},(_,i)=>sectorsFor(i+1)).reduce((a,b)=>a+b,0)')();
 return short?{max:short,fields:new Function('const CAMPAIGN_MAX='+max+';'+fn+';return Array.from({length:'+short+'},(_,i)=>sectorsFor((i+1)*10)).reduce((a,b)=>a+b,0)')() }:{max,fields};
}
function simulate(html,opts={}){
 const js=html.match(/<script>([\s\S]*?)<\/script>/)[1];
 const name=opts.profile||'medium';if(!PROFILES[name])throw Error('unknown profile '+name);
 const limits=campaignLimits(html);const options={end:limits.max,...opts,profile:PROFILES.medium,solver:true,fullCareer:true,growth:false};if(name!=='medium')throw Error('Fixed medium profile only');
 const rows=new Function('options',SHIM+js+'\nreturn ('+agent.toString()+')(options);')(options);
 return {...rows,limits};
}
function summarize(rows){
 let wins=0,first=0,attempts=0,seconds=0,wonSeconds=0,failures=[],worlds=[],fields=0,clearedFields=0,firstFields=0,attemptedFields=0;
 for(const r of rows){let a=r.attempts,last=a[a.length-1];attempts+=a.length;seconds+=r.time;fields+=r.sectorCount;clearedFields+=r.sectorsCompleted;attemptedFields+=new Set(a.map(x=>x.sector)).size;firstFields+=a.filter((x,i)=>x.win&&(i===0||a[i-1].sector!==x.sector)).length;if(r.win){wins++;wonSeconds+=r.time;if(r.perfect)first++}else failures.push({level:r.l,sector:last.sector,entryType:last.entryType,reason:last.why})}
 for(let i=0;i<Math.ceil(Math.max(0,...rows.map(r=>r.l))/10);i++){let rs=rows.filter(r=>Math.floor((r.l-1)/10)===i);if(!rs.length)continue;let w=rs.filter(r=>r.win);worlds.push({world:i+1,wins:w.length,first:rs.filter(r=>r.perfect).length,fields:rs.reduce((s,r)=>s+r.sectorCount,0),clearedFields:rs.reduce((s,r)=>s+r.sectorsCompleted,0),seconds:Math.round(rs.reduce((s,r)=>s+r.time,0)),mean:w.length?+(w.reduce((s,r)=>s+r.time,0)/w.length).toFixed(1):null})}
 return{levels:rows.length,wins,first,fields,clearedFields,attemptedFields,firstFields,attempts,seconds:+seconds.toFixed(1),wonSeconds:+wonSeconds.toFixed(1),failures,worlds}
}

function summarizeCareer(rows,limits=rows.campaignLimits||{max:1000,fields:4266}){
 const s=summarize(rows),last=rows.at(-1),complete=rows.length===limits.max&&rows.every(r=>r.win);
 const failures=rows.flatMap(r=>r.attempts.filter(a=>!a.win)),reasons={};for(const a of failures)reasons[a.why]=(reasons[a.why]||0)+1;
 const hardest=rows.map(r=>({level:r.l,win:r.win,attempts:r.attempts.length,failed:r.attempts.filter(a=>!a.win).length,seconds:r.time})).sort((a,b)=>b.failed-a.failed||b.seconds-a.seconds).slice(0,10);
 const totalSeconds=s.seconds;return {...s,complete,highestUnlocked:complete?limits.max:!last?1:last.win?Math.min(limits.max,last.l+1):last.l,blocked:complete||!last||last.win?null:{level:last.l,sector:last.attempts.at(-1).sector,reason:last.attempts.at(-1).why},failedAttempts:failures.length,reasons,hardest,activeSeconds:totalSeconds,estimatedSessionSeconds:Math.round(totalSeconds+failures.length*3+Math.max(0,s.clearedFields-s.wins)*.45+s.wins*2),allFields:limits.fields};
}
function progression(report){
 const all=report.levels.flatMap(r=>r.attempts).concat(report.partial?.attempts||[]),map=new Map();
 for(const a of all){if(!map.has(a.rank))map.set(a.rank,[]);map.get(a.rank).push(a)}
 const sectors=[...map.entries()].map(([rank,attempts])=>({rank,attempts:attempts.length,win:attempts.at(-1).win,first:attempts[0].win,seconds:+attempts.reduce((n,a)=>n+a.time,0).toFixed(2),winSeconds:attempts.at(-1).win?attempts.at(-1).time:null,effort:+(attempts.reduce((n,a)=>n+a.time,0)+8*attempts.filter(a=>!a.win).length).toFixed(2)}));
 const passed=sectors.filter(x=>x.win),pairs=passed.slice(1).map((b,i)=>({from:passed[i].rank,to:b.rank,delta:b.effort-passed[i].effort})),reasons={};for(const a of all)if(!a.win)reasons[a.why]=(reasons[a.why]||0)+1;
 const bands=[];for(let i=0;i<10;i++){const subset=passed.filter(x=>x.rank>i*report.limits.fields/10&&x.rank<=(i+1)*report.limits.fields/10);if(subset.length)bands.push({band:i+1,n:subset.length,meanEffort:+(subset.reduce((n,x)=>n+x.effort,0)/subset.length).toFixed(2),meanAttempts:+(subset.reduce((n,x)=>n+x.attempts,0)/subset.length).toFixed(2)})}
 return {complete:report.complete,levels:report.levels.length,sectors:passed.length,total:report.limits.fields,attempts:all.length,first:passed.filter(x=>x.first).length,seconds:+all.reduce((n,a)=>n+a.time,0).toFixed(2),inversions:pairs.filter(x=>x.delta<=0).length,pairs:pairs.length,meanDrop:pairs.length?+(pairs.reduce((n,x)=>n+Math.max(0,-x.delta),0)/pairs.length).toFixed(2):null,stop:report.stop,reasons,bands,hardest:passed.slice().sort((a,b)=>b.effort-a.effort).slice(0,10),sectorsDetail:sectors};
}
module.exports={simulate,progression,SHIM,PROFILES};
if(require.main===module){
 const fs=require('node:fs'),crypto=require('node:crypto'),[file,out='rebuilt-medium-report.json',budget='900000',resumeFile]=process.argv.slice(2),html=fs.readFileSync(file,'utf8'),source=crypto.createHash('sha256').update(html).digest('hex');
 const old=resumeFile?JSON.parse(fs.readFileSync(resumeFile,'utf8')):null;
 if(old&&old.source!==source)throw Error('Resume source mismatch');
 const report=simulate(html,{profile:'medium',seedOffset:47,wallBudgetMs:+budget,resume:old?.report,limit:70});
 const summary=progression(report);fs.writeFileSync(out,JSON.stringify({source,report,summary},null,2));console.log(JSON.stringify({...summary,sectorsDetail:undefined},null,2));
}
