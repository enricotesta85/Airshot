/* RELAY Dynamic Evolution — contextual curriculum and deterministic fields.
   Internal identifiers are preserved for engine compatibility; public catalog has 50 types. */
const DYN_CURRICULUM=[
[0,1],[2,4],[3,7],[5,9],[32,10],[1,12],[6,14],[15,18],[4,20],[18,21],[11,24],[7,25],
[8,30],[10,34],[23,38],[17,42],[31,46],[9,50],[24,56],[14,62],[38,68],[21,75],
[37,92],[51,96],[53,100],[19,110],[20,120],[13,130],[33,140],[86,150],
[43,162],[67,175],[49,188],[66,200],[57,225],[85,250],[58,275],[88,300],
[47,335],[48,370],[42,400],[41,430],[61,465],[87,500],[89,550],[12,320],[70,650],[16,600],[28,480],[97,800]
];
const DYN_IDS=DYN_CURRICULUM.map(v=>v[0]),DYN_SET=new Set(DYN_IDS),DYN_UNLOCK=Object.fromEntries(DYN_CURRICULUM),DYN_PUBLIC=[...Array.from({length:22},(_,i)=>i),23,24,28,31,32,33,85,67,37,38,41,42,43,53,51,57,47,48,49,58,61,89,86,66,88,87,70,97];
const DYN_TYPES=DYN_PUBLIC.map(i=>({...TYPES[i],id:i}));
const DYN_CONTEXT=new Set([7,8,9,10,13,16,19,21,37,38,41,42,43,47,48,49,51,53,57,61,66,85,86,87,88,89,70,97]);
const DYN_BOSSES=['Predator','Sentinel','Architect','Hydra','Mirror','Phantom','Titan','Thief','Chronos','Omega'];
const DYN_MOVES=['pattuglia','pendolare','orbita','fuga','timida','attratta','intermittente'];
const DYN_RULES=[['none',1],['sequence',18],['clock',30],['hunter',55],['chase',32],['labyrinth',85],['dark',140],['collapse',180],['precision',100],['twin',600],['energy',150],['gravity',120],['reactive',65],['escape',210],['puzzle',250]];
const DYN_ELEMENTS={fixed:8,moving:20,rotating:45,blink:55,solid:25,break:34,rotwall:85,gate:90,laser:115,oneway:130,portal:145,movingexit:210,ice:24,mud:68,boost:21,belt:95,wind:105,orbit:120,fragile:190,hunter:70};
const DYN_PLAN=/*DYN_TUNING*/{"59":2,"60":-2,"62":2,"201":-4,"203":2,"204":-2,"205":2,"206":-4,"207":-4,"600":2,"601":-2,"604":-4,"606":4,"1550":-2,"1551":2,"1552":-2,"1554":-4,"1555":-4,"1556":-2,"1557":4,"2200":2,"2201":-4,"2203":-2,"2204":-4,"2205":-2,"2206":-2,"2207":-4,"3449":-2,"3451":2,"3453":2,"3454":-4,"3455":-4,"3456":4,"4898":2,"4900":2,"4901":-2,"4902":2,"4903":-4,"4904":4,"4905":4,"5699":2,"5700":4,"5702":4,"5703":2,"5705":-2};
const DYN_COMBOS=[[37,43,'Lava + Bonificatrice'],[19,51,'Costruttrice + Demolitrice'],[61,31,'Portatrice + Jet'],[11,32,'Ghiaccio + Freno'],[53,31,'Glaciale + Jet']];
function dynAdjustment(rank){return clamp(evDiagnosticTune??(DYN_PLAN[rank]||0),-6,6)}
function dynHardness(rank){const p=(rank-1)/(EV_TOTAL-1);return .62*p+.38*Math.sqrt(p)}
const DYN_SECRET_LEVELS=Array.from({length:100},(_,i)=>25+Math.round(i*974/99));
function dynRank(l,s){return EV_OFFSETS[l-1]+s}
function dynPressure(l,s){return (dynRank(l,s)-1)/(EV_TOTAL-1)}
function dynTarget(l,s){return 1+99*dynPressure(l,s)}
function dynLevelForRank(rank){let l=1;while(l<CAMPAIGN_MAX&&EV_OFFSETS[l]<rank)l++;return [l,rank-EV_OFFSETS[l-1]]}
function dynPublicIndex(t){return DYN_PUBLIC.indexOf(t)+1}
function dynBase(l,s,count,type,seed,feature,p,variant,combo=null){
 const rnd=rng(seed),boss=l%10===0&&s===count&&!variant,rank=dynRank(l,s),adjust=dynAdjustment(rank);
 const q=dynHardness(rank),ramp=Math.min(1,Math.max(0,(rank-5)/180));
 const n=clamp(2+Math.floor(5*ramp+4*q)+Math.round(adjust*.55),combo?3:2,10);
 const f={level:l,wi:Math.min(19,Math.floor(p*20)),stage:Math.min(9,Math.floor(p*10)),world:'Dynamic',topic:'Staffetta',lesson:null,boss,bossName:boss?DYN_BOSSES[(Math.floor(l/10)-1)%10]:'',rule:'none',balls:[],hazards:[],walls:[],portals:[],zones:[],checkpoints:[],exit:{x:180,y:35,r:20},exit2:null,switcher:null,hunter:null,target:12,energy:Infinity,timeLimit:Infinity,route:0,seed,evGlobal:'none',evDeadline:Infinity,evLaserUntil:0,evRank:rank,evDifficulty:dynTarget(l,s),dyn:true,p,dynMode:'none',dynCrystals:[],dynReactive:false,dynSecret:false,dynBossTier:boss?1+Math.floor((l-1)/100):0};
 // Each map is built around a top-to-bottom route, then context is placed between successive relay targets.
 const lesson=s===1&&DYN_CURRICULUM.some(([t,u])=>t!==0&&u===l);
 if(lesson)f.lesson={type:feature,age:0};
 const amp=clamp(18+62*q+88*ramp+adjust*6,12,140);
 const startType=DYN_SET.has(type)?type:0;
 f.balls.push({x:180,y:525,type:startType,r:marbleRadius(startType),state:'active'});
 const safePool=DYN_CURRICULUM.filter(([t,u])=>u<=l&&!DYN_CONTEXT.has(t)&&t!==14&&t!==feature).map(v=>v[0]);
 const needsLater=DYN_CONTEXT.has(feature);
 let fi=combo?1:feature===16?n:needsLater?Math.min(n-1,feature===49?2:1):Math.max(1,Math.floor(n/2));
 const shape=(rank+variant*3)%5;
 for(let i=1;i<=n;i++){
  const y=485-(i-.5)*410/n;
  let x=180+(shape===0?Math.sin(i*1.1)*amp:shape===1?(i%2?1:-1)*amp:shape===2?Math.sin(i*2.15)*amp:shape===3?Math.cos(i*.8)*amp:((i%3)-1)*amp);
  x=clamp(x+(rnd()-.5)*(10+18*p),40,320);
  const pick=safePool.filter(t=>TYPES[t].rank>=Math.min(4,Math.floor(q*3.5+ramp*1.65)));const pool=pick.length?pick:safePool;
  let t=i===fi?feature:combo&&i===fi+1?combo[1]:i===n?0:pool.length&&rnd()<.12+.67*ramp+.20*q?pool[Math.floor(rnd()*pool.length)]:0;
  if(lesson&&i!==fi)t=0;
  f.balls.push({x,y,type:t,r:marbleRadius(t),state:'idle',order:i,id:i});
 }
 // The compression lesson explicitly aligns two targets around a narrow shortcut.
 if(feature===85){const a=f.balls[fi],b=f.balls[fi+1];if(b){const x=clamp(a.x,100,260);a.x=b.x=x;}}
 f.dynFeature=feature;f.dynFocus=fi;f.dynCombo=combo?.[2]||null;
 return f;
}
function dynPointClear(f,p,r,ignore=null){
 return evFree(f,p,r,ignore)&&f.balls.every(b=>b===ignore||b.type!==16||Math.hypot(p.x-(W-b.x),p.y-(H-b.y))>r+b.r+8)&&(!f.hunter||dist(p,f.hunter)>r+f.hunter.r+5);
}
function dynWallClear(f,w){
 if(w.x<3||w.y<55||w.x+w.w>W-3||w.y+w.h>H-25)return false;
 return f.balls.every(b=>!wallCollision({...b,r:b.r+5},w)&&!(b.type===16&&wallCollision({x:W-b.x,y:H-b.y,r:b.r+5},w)))&&f.hazards.every(h=>!wallCollision({...h,r:h.r+(h.kind==='fixed'||h.kind==='blink'?4:25)},w))&&(!f.exit||!wallCollision({...f.exit,r:f.exit.r+4},w))&&f.walls.every(q=>q.removed||w.x+w.w+3<q.x||q.x+q.w+3<w.x||w.y+w.h+3<q.y||q.y+q.h+3<w.y)&&f.portals.every(p=>!wallCollision(p,w))&&f.checkpoints.every(p=>!wallCollision(p,w))&&(!f.switcher||!wallCollision(f.switcher,w));
}
function dynAddWall(f,x,y,w=54,h=8,kind='solid',rot=false){const q={x:x-w/2,y:y-h/2,w,h,kind,evRotatable:rot,dynRot:rot};if(!dynWallClear(f,q))return null;f.walls.push(q);return q}
function dynHazard(f,x,y,kind='fixed',r=12,amp=22){
 const moving=!['fixed','blink'].includes(kind),p={x,y};if(!dynPointClear(f,p,r+(moving?amp+3:0)))return null;
 const h={x,y,ox:x,oy:y,r,kind,phase:0,visible:true,dynAmp:amp};f.hazards.push(h);return h;
}
function dynFindHazard(f,a,b,kind,r=12,near=false){
 const cx=(a.x+b.x)/2,cy=(a.y+b.y)/2;
 for(let ring=0;ring<5;ring++)for(let j=0;j<12;j++){let ang=j*Math.PI/6,rr=near?36+ring*11:ring*25;let h=dynHazard(f,cx+Math.cos(ang)*rr,cy+Math.sin(ang)*rr,kind,r,kind==='moving'||kind==='rotating'?18:22);if(h)return h;}return null
}
function dynZone(f,x,y,kind,r=28,extra={}){if(x<r||x>W-r||y<r||y>H-r)return null;const z={x,y,r,kind,...extra};f.zones.push(z);return z}
function dynNarrow(f,a,b,compressed=false){
 const gap=compressed?20.5:Math.max(29,2*Math.max(a.r,b.r)+8),x=clamp((a.x+b.x)/2,80,280),y=(a.y+b.y)/2;
 const left=dynAddWall(f,x-gap/2-36,y,72,8,'solid'),right=dynAddWall(f,x+gap/2+36,y,72,8,'solid');
 if(left&&right){left.dynNarrow=right.dynNarrow=true;f.dynNarrow={x,y,gap,compressed};return true}
 if(left)f.walls.splice(f.walls.indexOf(left),1);if(right)f.walls.splice(f.walls.indexOf(right),1);return false;
}
function dynSpent(f,a,t=0){for(let j=0;j<16;j++){let ang=j*Math.PI/8,p={x:a.x+Math.cos(ang)*44,y:a.y+Math.sin(ang)*44};if(dynPointClear(f,p,marbleRadius(t))){f.balls.push({...p,r:marbleRadius(t),type:t,state:'spent',order:0,dynFixture:true});return true}}return false}
function dynContext(f,t,a,b){
 if(!DYN_CONTEXT.has(t))return true;
 a=a||f.balls[0];b=b||f.balls.find(q=>q.state==='idle')||{x:a.x,y:a.y-100,r:R};let mx=(a.x+b.x)/2,my=(a.y+b.y)/2;
 if(t===85)return dynNarrow(f,a,b,true);
 if(t===10){ // An explosive transfer must actually have destructible material in its blast range.
  for(let j=0;j<16;j++){let ang=j*Math.PI/8,p={x:b.x+Math.cos(ang)*53,y:b.y+Math.sin(ang)*53};let h=dynHazard(f,p.x,p.y,'fixed',12);if(h){h.dynBlast=true;return true}}return false;
 }
 if(t===51){const h=dynFindHazard(f,a,b,'fixed',12,true);if(h)h.dynDemolish=true;return !!h;}
 if(t===53)return !!dynFindHazard(f,a,b,'moving',11,true);
 if(t===87)return !!dynFindHazard(f,a,b,'blink',11,true);
 if(t===57){for(const x of [mx-48,mx+48,70,290]){const w=dynAddWall(f,clamp(x,40,320),my,54,8,'solid',true);if(w)return true}return false}
 if(t===89){for(const p of [{x:300,y:85},{x:60,y:85},{x:300,y:210},{x:60,y:210}])if(dynPointClear(f,p,14)){f.hunter={...p,r:13};return true}return !!f.hunter}
 if(t===88){f.dynDark=true;if(f.rule==='none')f.rule='dark';return true}
 if(t===13||t===66){f.dynClock=true;if(f.rule==='dark')f.dynDark=true;f.rule='clock';return true}
 if(t===43){return !!dynZone(f,clamp(mx,30,330),clamp(my,50,510),'mud',26,{ev:true,from:0,until:1e6,owner:38})}
 if(t===9||t===21||t===49)return dynSpent(f,a);
 if(t===16){return !!dynFindHazard(f,a,b,'fixed',10,true)}
 if(t===86){return !!dynFindHazard(f,a,b,'fixed',11,true)}
 if(t===97){const h=dynFindHazard(f,a,b,'fixed',10,true),h2=dynFindHazard(f,b,a,'fixed',10,true);return !!(h&&h2)}
 if(t===7||t===8||t===47||t===48)return f.balls.filter(q=>q.state==='idle').length>=3;
 if(t===61){ // Empty portal network is needed for the ability to create its own pair.
  return f.portals.length===0&&dist(a,b)>45;
 }
 return f.balls.some(q=>q.state==='idle'&&q!==a);
}
function dynCompatible(f,t){
 if(t===85)return !!f.dynNarrow?.compressed;
 if(t===10)return f.hazards.some(h=>h.dynBlast);
 if(t===51)return f.hazards.some(h=>h.dynDemolish);
 if(t===53)return f.hazards.some(h=>h.kind==='moving');
 if(t===87)return f.hazards.some(h=>h.kind==='blink');
 if(t===57)return f.walls.some(w=>w.evRotatable);
 if(t===89)return !!f.hunter;if(t===88)return f.rule==='dark'||!!f.dynDark;if(t===13||t===66)return f.rule==='clock'||!!f.dynClock;
 if(t===43)return f.zones.some(z=>z.ev&&z.kind==='mud');
 if([9,21,49].includes(t))return f.balls.some(b=>b.state==='spent');
 if(t===16||t===86)return f.hazards.length>0;
 if(t===97)return f.hazards.length+f.walls.length>=2;
 if([7,8,47,48].includes(t))return f.balls.filter(b=>b.state==='idle').length>=3;
 if(t===61)return !f.portals.length;
 return true;
}
function dynRoute(f){
 const bs=f.balls.filter(b=>b.state!=='spent');
 f.route=bs.reduce((n,b,i)=>n+(i?dist(b,bs[i-1]):0),0)+dist(bs.at(-1),f.exit||{x:180,y:35})+f.checkpoints.length*110;
 return f.route;
}
function dynSetMotion(f,b,kind,amp){
 b.dynMotion=kind;b.dynX=b.x;b.dynY=b.y;b.dynAmp=amp;b.dynPhase=(b.order*1.27+f.seed%7);b.dynClock=0;
}
function dynRule(f,l,s,feature,p,variant){
 const rank=f.evRank,rnd=rng(f.seed^0x148b2b),lesson=f.lesson;
 const options=DYN_RULES.filter(([r,u])=>u<=l&&r!=='twin'&&!(r==='hunter'&&feature===17)&&!(r==='clock'&&l<30));
 const choice=feature===16&&l>=600?'twin':lesson||rank<15?'none':options[(rank*7+Math.floor(rank/13)+variant)%options.length][0];
 f.dynMode=choice;
 if(f.rule==='none'){
  if(['sequence','clock','dark','collapse','energy','gravity'].includes(choice))f.rule=choice;
  if(choice==='puzzle')f.rule='none';
  if(choice==='twin'&&l>=600&&feature===16)f.rule='twin';
 }
 const targets=f.balls.filter(b=>b.state==='idle'),a=targets[0],b=targets[1];
 if(choice==='chase'||l>=32&&!lesson&&(rank%3===0||feature===7||feature===8)){
  const kinds=DYN_MOVES.slice(0,l<80?2:l<150?4:7);let t=targets.find(q=>q.type!==feature)||a;if(t&&t!==targets.at(-1))dynSetMotion(f,t,kinds[(rank+variant)%kinds.length],13+40*dynHardness(rank));if(l>=150&&p>.07){const q=targets.find(q=>q!==t&&q!==targets.at(-1)&&q.type!==feature);if(q)dynSetMotion(f,q,kinds[(rank+3)%kinds.length],12+30*dynHardness(rank))}
 }
 if(choice==='labyrinth'||choice==='reactive'){const w=dynAddWall(f,70,280,54,8,'solid',true)||dynAddWall(f,290,280,54,8,'solid',true);if(w){f.dynReactive=true;w.dynReactive=true}}
 if(choice==='precision'&&!f.dynNarrow&&a&&b)dynNarrow(f,a,b,false);
 if(choice==='hunter'&&!f.hunter){for(const q of [{x:290,y:90},{x:70,y:90},{x:290,y:190}])if(dynPointClear(f,q,14)){f.hunter={...q,r:13};f.rule=f.rule==='none'?'hunter':f.rule;break}}
 if(choice==='escape'){f.dynExit=true;f.dynExitOrigin=f.exit.x;f.dynExitAmp=16+26*p;}
 // Environmental variety is gated by a curriculum, not independent random noise.
 const available=Object.keys(DYN_ELEMENTS).filter(k=>DYN_ELEMENTS[k]<=l);
 const limit=lesson?0:Math.min(4,1+Math.floor(dynHardness(rank)*3+Math.min(1,rank/300)));
 for(let k=0;k<limit;k++){
  const e=available[(rank*11+k*7+variant)%Math.max(1,available.length)];
  if(!e)continue;
  if(['fixed','moving','rotating','blink'].includes(e)){dynFindHazard(f,a,b,e,10+Math.floor(4*p));}
  else if(['solid','break','rotwall','gate','laser','oneway'].includes(e)){
   const kind=e==='rotwall'?'solid':e;
   for(const x of [65,295,110,250]){const w=dynAddWall(f,x,180+k*85,50,8,kind,e==='rotwall');if(w){if(e==='rotwall'){w.dynReactive=true;f.dynReactive=true}if(e==='gate'){const q=evSpot(f,65,420,12);if(q)f.switcher={...q,r:12};else w.kind='solid'}break}}
  }else if(e==='portal'&&feature!==61&&f.balls[0].type!==61&&!f.portals.length)evPortalPair(f,{x:65,y:190},{x:295,y:385});
  else if(e==='movingexit'){f.dynExit=true;f.dynExitOrigin=180;f.dynExitAmp=14+24*p;}
  else if(e==='hunter'&&!f.hunter){const q=evSpot(f,290,95,14);if(q)f.hunter={...q,r:13}}
  else if(['ice','mud','boost','belt','wind','orbit','fragile'].includes(e)){dynZone(f,k%2?90:270,240+k*45,e,26+7*p);}
 }
 // Boss behavior is recognizable without a separate combat system; no arbitrary time penalty.
 if(f.boss){
  const k=(Math.floor(l/10)-1)%10;f.dynBoss=k;f.topic=f.bossName;
  if(k===0||k===9){if(!f.hunter){const q=evSpot(f,285,95,14);if(q)f.hunter={...q,r:13}}}
  if(k===1||k===3||k===4||k===5||k===6||k===8||k===9){let kind=k===4?'mirror':k===5?'blink':k===6?'fixed':k===1?'rotating':'moving';let h=dynFindHazard(f,a,b,kind,k===6?16:12,true);if(h){h.boss=true;if(k===6)h.dynTitan=true;}if(k===3||k===9){let q=dynFindHazard(f,b,a,'moving',10,true);if(q)q.boss=true;}}
  if(k===2||k===9){let w=dynAddWall(f,75,290,58,8,'solid',true)||dynAddWall(f,285,290,58,8,'solid',true);if(w){w.dynReactive=true;f.dynReactive=true;}}
  if(k===7){let q=targets.find(q=>q!==targets.at(-1));if(q)dynSetMotion(f,q,'fuga',12+22*p)}
  if(k===8)f.dynChronos=true;if(k===9){f.dynOmega=true;f.dynPhase=-1;}
 }
 // Guaranteed, optional risk/reward. Bonus gate never blocks progression.
 if(!lesson&&l>=35&&rank%4===0){
  for(const x of [55,305,100,260]){let q={x,y:260};if(dynPointClear(f,q,9)){f.dynCrystals.push({...q,r:8,kind:rank%19===0?'gold':'crystal',done:false});break}}
 }
 if(!variant&&s===1&&DYN_SECRET_LEVELS.includes(l)){const q={x:305,y:35,r:17};if(dynPointClear(f,q,17)){f.dynAlt=q;f.dynSecret=true;f.dynSecretId=DYN_SECRET_LEVELS.indexOf(l);}}
 else if(!lesson&&l>=100&&rank%17===0){const q={x:55,y:35,r:17};if(dynPointClear(f,q,17))f.dynAlt=q;}
 if(!lesson&&l>=160&&rank%23===0){const q=targets.find(b=>b.type!==feature&&b!==targets.at(-1));if(q)q.dynMystery=true}
 if(!lesson&&l>=350&&rank%29===0)f.dynFlipAt=9;
 if(!lesson&&l>=180&&rank%13===0&&feature===10){f.dynDomino=true;f.dynReactive=true;let w=f.walls.find(w=>w.evRotatable)||dynAddWall(f,70,330,50,8,'solid',true);if(w)w.dynReactive=true;if(!f.switcher){const q=evSpot(f,285,240,12);if(q)f.switcher={...q,r:12}}}
 f.dynMode=f.rule!=='none'?f.rule:choice;
}
function dynField(l,s,count,type=0,variant=0){
 l=clamp(l,1,CAMPAIGN_MAX);const rank=dynRank(l,s),p=dynPressure(l,s),intro=s===1?DYN_CURRICULUM.find(([t,u])=>u===l&&t!==0):null;
 const available=DYN_CURRICULUM.filter(([t,u])=>u<=l&&t!==0);
 const eligibleCombos=DYN_COMBOS.filter(([a,b])=>DYN_UNLOCK[a]<=l&&DYN_UNLOCK[b]<=l);const combo=!intro&&rank%11===0&&rank%13!==0&&eligibleCombos.length?eligibleCombos[rank%eligibleCombos.length]:null;
 const feature=intro?intro[0]:combo?combo[0]:l>=180&&rank%13===0?10:available.length?available[(rank*13+Math.floor(rank/11)+variant*17)%available.length][0]:0;
 let f,ok=false;
 for(let attempt=0;attempt<14;attempt++){
  const seed=(l*9137+s*104729+variant*50000017+attempt*15485863)>>>0;
  f=dynBase(l,s,count,type,seed,feature,p,attempt+variant,combo);
  // Boss marker depends on chronological position, not generator retries.
  f.boss=!variant&&l%10===0&&s===count;f.bossName=f.boss?DYN_BOSSES[(Math.floor(l/10)-1)%10]:'';f.dynBossTier=f.boss?1+Math.floor((l-1)/100):0;
  if(([7,8,47,48].includes(feature)||[7,8,47,48].includes(type))&&f.balls.length<4){const q=evSpot(f,300,120,R);if(q)f.balls.push({...q,type:0,r:R,state:'idle',order:f.balls.length,id:f.balls.length})}
  const a=f.balls[f.dynFocus],b=f.balls[f.dynFocus+1]||f.exit;
  if(!dynContext(f,feature,a,b))continue;
  if(combo&&DYN_CONTEXT.has(combo[1])&&!dynCompatible(f,combo[1])&&!dynContext(f,combo[1],b,f.balls[f.dynFocus+2]||f.exit))continue;
  if(type!==feature&&DYN_CONTEXT.has(type)&&!dynCompatible(f,type)&&!dynContext(f,type,f.balls[0],f.balls[1]))continue;
  dynRule(f,l,s,feature,p,variant);
  if(!f.balls.every(b=>b.state==='spent'||dynCompatible(f,b.type)))continue;
  ok=true;break;
 }
 if(!ok){ // No invalid or meaningless feature: use a simple, deterministic compatible fallback.
  const safe=DYN_CURRICULUM.filter(([t,u])=>u<=l&&!DYN_CONTEXT.has(t)).map(v=>v[0]);f=dynBase(l,s,count,type,l*9137+s*104729+variant*50000017,safe[rank%safe.length],p,variant);f.dynFallback=true;f.lesson=null;
  f.boss=!variant&&l%10===0&&s===count;f.bossName=f.boss?DYN_BOSSES[(Math.floor(l/10)-1)%10]:'';
  if(DYN_CONTEXT.has(type))dynContext(f,type,f.balls[0],f.balls[1]);dynRule(f,l,s,f.dynFeature,p,variant);
 }
 // Continuous difficulty budget: relative deadline slack, dynamic speed, chase speed, obstacle density.
 const rnd=rng(f.seed^0x9f4b),adjust=dynAdjustment(rank),q=dynHardness(rank),ramp=Math.min(1,Math.max(0,(rank-5)/180));const desired=f.lesson?f.hazards.length:l<8?0:clamp(Math.floor(4.5*ramp+4.5*q+adjust*.65),0,11);
 for(let j=0;j<180&&f.hazards.length<desired;j++){const kind=l>=45&&j%3===0?'rotating':l>=20&&j%2===0?'moving':'fixed';dynHazard(f,38+rnd()*284,90+rnd()*365,kind,11+Math.floor(4*q),20);}
 f.motionScale=(.72+.65*ramp+1.5*q)*Math.exp(adjust*.065);f.chaseScale=(.55+.48*ramp+1.18*q)*Math.exp(adjust*.065);f.dynBaseMotion=f.motionScale;
 const route=dynRoute(f),n=f.balls.filter(b=>b.state==='idle').length,base=3.0+route/(145+10*p)+n*.65;
 f.target=Math.max(5,Math.round(base*(1.85-.40*p)));
 f.dynSlack=(2.65-1.10*ramp-.35*q)*Math.exp(-adjust*.095);f.evTargetEffort=4.5+85*p;
 if(rank>=15)f.evDeadline=Math.max(f.lesson?14:9,base*f.dynSlack*(f.lesson?1.12:1));if(f.rule==='clock'||f.dynClock)f.timeLimit=Number.isFinite(f.evDeadline)?f.evDeadline:35;
 f.energy=route*(2.25-.60*ramp-.32*q)+100;f.impactMin=135;f.impactMax=135;
 return f;
}
let dynRun=null,dynBonusId=0;
function dynReset(){
 dynRun={flow:0,maxFlow:0,lastTransfer:0,stopped:0,near:0,nearSeen:new Set(),points:0,crystals:0,types:{},combos:new Set(),effects:0,bonus:false,committed:false,burstUntil:0,wallHits:0,nearUntil:0,previousType:0};
 if(!field)return;
 // Timed effects in practice never limit free training.
 if(mode==='training'&&trainingVariant==='free')return;
}
function dynMotionSafe(b,p){
 return p.x>=b.r&&p.x<=W-b.r&&p.y>=b.r&&p.y<=H-b.r&&field.balls.every(q=>q===b||q===active||dist(p,q)>b.r+q.r+3)&&field.walls.every(w=>w.removed||!wallCollision({...p,r:b.r+2},w))&&field.hazards.every(h=>h.evDestroyed||dist(p,h)>b.r+h.r+5)&&(!field.exit||dist(p,field.exit)>b.r+field.exit.r+4);
}
function dynRotate(w){
 const q={...w,x:w.x+(w.w-w.h)/2,y:w.y+(w.h-w.w)/2,w:w.h,h:w.w};
 if(dynWallClear({...field,walls:field.walls.filter(x=>x!==w)},q)){Object.assign(w,q);return true}return false;
}
function dynFlip(){
 for(const b of field.balls){b.x=W-b.x;if(Number.isFinite(b.dynX))b.dynX=W-b.dynX}
 for(const h of field.hazards){h.x=W-h.x;h.ox=W-h.ox;h.phase=Math.PI-h.phase}
 for(const w of field.walls)w.x=W-w.x-w.w;
 for(const p of [...field.zones,...field.portals,...field.checkpoints,...field.dynCrystals||[],field.exit,field.dynAlt,field.switcher,field.hunter,field.evDecoy].filter(Boolean))p.x=W-p.x;
 if(field.dynNarrow)field.dynNarrow.x=W-field.dynNarrow.x;if(field.dynExitOrigin)field.dynExitOrigin=W-field.dynExitOrigin;
 if(ev?.origin)ev.origin.x=W-ev.origin.x;if(ev?.history)for(const p of ev.history)p.x=W-p.x;
 if(ev?.points)for(const p of ev.points)p.x=W-p.x;
 vx=-vx;trail=[];field.dynFlipped=true;
}
function dynTick(dt){
 if(!dynRun||!field.dyn)return;
 if(field.dynExit&&field.exit){field.exit.x=field.dynExitOrigin+Math.sin(roundElapsed*(.75+field.p*.6))*field.dynExitAmp;}
 if(field.dynFlipAt&&!field.dynFlipped&&roundElapsed>=field.dynFlipAt)dynFlip();
 if(!freeze)for(const b of field.balls){
  if(b.state!=='idle')continue;if(b.dynMystery&&dist(b,active)<75)b.dynMystery=false;if(!b.dynMotion)continue;
  b.dynClock+=dt*(field.motionScale||1);const a=b.dynClock+b.dynPhase,amp=b.dynAmp;let p={x:b.x,y:b.y};
  if(b.dynMotion==='pattuglia'||b.dynMotion==='pendolare'){p.x=b.dynX+amp*Math.sin(a*(b.dynMotion==='pendolare'?1.5:.85));p.y=b.dynY}
  else if(b.dynMotion==='orbita'){p.x=b.dynX+amp*Math.cos(a);p.y=b.dynY+amp*Math.sin(a)}
  else if(['fuga','timida','attratta'].includes(b.dynMotion)){const d=dist(b,active)||1;if(d<125&&(b.dynMotion!=='timida'||Math.hypot(vx,vy)>30)){const sign=b.dynMotion==='attratta'?1:-1;const speed=(12+field.p*37)*sign;p.x+=dt*speed*(active.x-b.x)/d;p.y+=dt*speed*(active.y-b.y)/d;if(Math.hypot(p.x-b.dynX,p.y-b.dynY)>amp*1.9)p={x:b.x,y:b.y}}}
  if(b.dynDominoTarget&&field.switcher&&!switched){const d=dist(b,field.switcher)||1;p={x:b.x+(field.switcher.x-b.x)/d*dt*55,y:b.y+(field.switcher.y-b.y)/d*dt*55};}
  if(dynMotionSafe(b,p)){b.x=p.x;b.y=p.y}
  if(b.dynMystery&&dist(b,active)<75)b.dynMystery=false;
  if(field.dynDomino&&!switched&&field.switcher&&dist(b,field.switcher)<b.r+field.switcher.r){switched=true;dynRun.effects++;}
 }
 for(const w of field.walls)if(w.dynPending&&roundElapsed>=w.dynPending){if(dynRotate(w)){dynRun.effects++;w.dynPending=0;burst(w.x+w.w/2,w.y+w.h/2,'#83ecff')}else if(roundElapsed>w.dynPending+1.2)w.dynPending=0;}
 for(const h of field.hazards)if(h.dynTitan){let rr=Math.min(23,16+roundElapsed*.15);if(field.balls.every(b=>dist(b,h)>b.r+rr+4))h.r=rr;}
 if(field.dynChronos)field.motionScale=(field.dynBaseMotion||1)*(.72+.5*(.5+.5*Math.sin(roundElapsed*.8)));if(field.dynOmega){const phase=Math.floor(roundElapsed/4)%3;if(field.dynPhase!==phase){field.dynPhase=phase;evNotice(['OMEGA · Inseguimento','OMEGA · Ostacoli mobili','OMEGA · Barriere'][phase]);for(const w of field.walls)if(phase===2&&w.dynReactive)w.dynPending=roundElapsed+.65;}if(field.hunter)field.hunter.dynPaused=phase!==0;for(const h of field.hazards)if(h.boss)h.evFrozenUntil=phase===1?0:roundElapsed+.1;}
 for(const z of field.zones)if(z.kind==='fragile'&&dist(z,active)<z.r&&!z.dynTriggered){z.dynTriggered=roundElapsed+.85;z.dynOwner=active;}
 if(Math.hypot(vx,vy)<16)dynRun.stopped+=dt;else dynRun.stopped=0;
 if(dynRun.stopped>.8||wallHits>dynRun.wallHits){dynRun.flow=0;dynRun.wallHits=wallHits}
 for(const c of field.dynCrystals||[])if(!c.done&&dist(c,active)<c.r+active.r){c.done=true;dynRun.crystals++;dynRun.points+=c.kind==='gold'?250:100;burst(c.x,c.y,'#ffe26c');navigator.vibrate?.(16);}
 for(const h of field.hazards){if(!h.visible||h.evDestroyed||dynRun.nearSeen.has(h)||Math.hypot(vx,vy)<80)continue;let d=dist(h,active)-h.r-active.r;if(d>1&&d<7){dynRun.nearSeen.add(h);dynRun.near++;dynRun.points+=25;dynRun.nearUntil=elapsed+.9;}}
}
function dynBeforeTransfer(old,b){
 if(!dynRun)return;
 if(!field.dyn&&mode!=='training')return;
 const gap=roundElapsed-dynRun.lastTransfer;dynRun.flow=gap<4.2&&dynRun.stopped<.8?dynRun.flow+1:1;dynRun.lastTransfer=roundElapsed;dynRun.maxFlow=Math.max(dynRun.flow,dynRun.maxFlow);
 dynRun.types[old.type]=(dynRun.types[old.type]||0)+1;for(const [a,c,name] of DYN_COMBOS)if(old.type===a&&b.type===c)dynRun.combos.add(name);dynRun.points+=Math.round(100*[1,1,1.5,2,3,4,5,6][Math.min(7,dynRun.flow)]);
 if(dynRun.flow>=4)dynRun.burstUntil=elapsed+.8;
 if(field.dynReactive)for(const w of field.walls.filter(w=>w.dynReactive&&!w.removed).slice(0,1))w.dynPending=roundElapsed+.65;
 if(field.dynDomino&&old.type===10){const targets=field.balls.filter(q=>q.state==='idle'&&q!==b);if(field.switcher)targets.sort((a,b)=>dist(a,field.switcher)-dist(b,field.switcher));for(const q of targets.slice(0,2)){if(!q.dynMotion)dynSetMotion(field,q,'pendolare',12+field.p*20);if(q===targets[0])q.dynDominoTarget=true;}dynRun.effects++;}
 if(dynRun.flow>1){navigator.vibrate?.(Math.min(35,8+dynRun.flow*4));dynSound(dynRun.flow)}
}
let dynAudio=null;function dynSound(flow){try{if(!saved.dynSound||typeof AudioContext==='undefined')return;dynAudio??=new AudioContext();if(dynAudio.state!=='running')dynAudio.resume().catch(()=>{});const o=dynAudio.createOscillator(),g=dynAudio.createGain();o.type='sine';o.frequency.value=350+Math.min(7,flow)*75;g.gain.setValueAtTime(.055,dynAudio.currentTime);g.gain.exponentialRampToValueAtTime(.001,dynAudio.currentTime+.12);o.connect(g);g.connect(dynAudio.destination);o.start();o.stop(dynAudio.currentTime+.13)}catch(e){}}
function dynAllow(b){return !b.dynMotion||b.dynMotion!=='intermittente'||Math.sin(b.dynClock*2+b.dynPhase)>-.3}
function dynExitHit(){if(!field.exit)return false;if(field.dynAlt&&dist(active,field.dynAlt)<field.dynAlt.r){dynRun.bonus=true;return true}return dist(active,currentExit())<currentExit().r}
function dynCommit(){
 if(!field.dyn||!dynRun||dynRun.committed||testing()||mode==='ghost')return;dynRun.committed=true;
 const d=saved.dynamic??={points:0,near:0,flow:0,perfect:0,crystals:0,effects:0,sectors:0,mastery:{},secrets:{},bonusWins:{},best:{},bosses:{},replay:null};
 d.points+=dynRun.points+(dynRun.bonus?200:0);d.near+=dynRun.near;d.flow=Math.max(d.flow,dynRun.maxFlow);d.perfect+=wallHits===0&&!powerUsed?1:0;d.crystals+=dynRun.crystals;d.effects+=dynRun.effects;d.sectors++;
 for(const [t,n] of Object.entries(dynRun.types))d.mastery[t]=(d.mastery[t]||0)+n;d.mastery[active.type]=(d.mastery[active.type]||0)+1;
 d.combos??={};for(const name of dynRun.combos)d.combos[name]=(d.combos[name]||0)+1;
 if(field.dynSecret&&dynRun.bonus)d.secrets[field.dynSecretId]=true;
 if(mode==='secret')d.bonusWins[dynBonusId]=true;
 if(field.boss&&mode==='career')d.bosses[field.bossName]=(d.bosses[field.bossName]||0)+1;
 if(mode==='career'){const k=field.evRank;const before=d.best[k];if(!before||roundElapsed<before)d.best[k]=+roundElapsed.toFixed(2);if(path.length>2)d.replay={level,sector,entry:entry.type,path:ghostPath(),duration:roundElapsed}}
 save();
}
function dynDraw(){
 if(!field.dyn||!dynRun)return;
 for(const c of field.dynCrystals||[])if(!c.done){ctx.save();ctx.translate(c.x,c.y);ctx.rotate(Math.PI/4);ctx.fillStyle=c.kind==='gold'?'#ffcd48':'#80ffff';ctx.fillRect(-5,-5,10,10);ctx.restore();}
 if(field.dynAlt){circle(field.dynAlt.x,field.dynAlt.y,field.dynAlt.r,'#372a12','#ffd76e',2);circle(field.dynAlt.x,field.dynAlt.y,10,null,'#ffd76e');ctx.fillStyle='#ffe9a4';ctx.font='9px system-ui';ctx.textAlign='center';ctx.fillText('BONUS',field.dynAlt.x,field.dynAlt.y+3)}
 if(field.dynNarrow){const p=field.dynNarrow;ctx.fillStyle='#80e5dd';ctx.font='8px system-ui';ctx.textAlign='center';ctx.fillText(p.compressed?'↕':'·',p.x,p.y-8)}
 if(field.dynFlipAt&&!field.dynFlipped&&field.dynFlipAt-roundElapsed<2){ctx.strokeStyle='#ffcf70';ctx.lineWidth=2;ctx.strokeRect(2,2,W-4,H-4);ctx.fillStyle='#ffcf70';ctx.font='10px system-ui';ctx.textAlign='center';ctx.fillText('SPECCHIO TRA '+Math.ceil(field.dynFlipAt-roundElapsed),W/2,65);}
 for(const w of field.walls)if(w.dynPending){ctx.strokeStyle='#ffcf70';ctx.lineWidth=2;ctx.strokeRect(w.x-2,w.y-2,w.w+4,w.h+4)}
 for(const b of field.balls)if(b.state==='idle'&&b.dynMotion){const on=dynAllow(b);circle(b.x,b.y,b.r+3,null,on?'#c2ffdb77':'#f3a55b',1.2)}
 if(elapsed<dynRun.nearUntil){ctx.fillStyle='#9affea';ctx.font='bold 11px system-ui';ctx.textAlign='center';ctx.fillText('NEAR MISS +25',W/2,H-14)}
 if(dynRun.flow>=2){ctx.fillStyle='#f9df7c';ctx.font='bold 12px system-ui';ctx.textAlign='center';ctx.fillText('FLOW ×'+[1,1,1.5,2,3,4,5,6][Math.min(7,dynRun.flow)],W/2,16)}
}
function dynTraining(type,variant,combo){
 const f=evTrainingField(type,variant,combo.filter(t=>DYN_SET.has(t)));if(variant==='free')return f;
 f.dyn=true;f.p=.25;f.evRank=0;f.dynCrystals=[];f.dynMode='training';
 // Replace generic ability fixtures with the same contextual design used by career.
 f.hazards=[];f.walls=[];f.portals=[];f.zones=[];f.hunter=null;f.balls=f.balls.filter(b=>b.state!=='spent');f.rule='none';f.evDeadline=Infinity;f.timeLimit=Infinity;
 if(type===85){f.balls[1].x=f.balls[0].x;f.balls[1].y=335;}
 dynContext(f,type,f.balls[0],f.balls[1]);
 if(variant==='combo')for(let i=1;i<f.balls.length;i++){const b=f.balls[i];if(b.state==='idle'&&DYN_CONTEXT.has(b.type)&&!dynCompatible(f,b.type))dynContext(f,b.type,b,f.balls[i+1]||{x:b.x,y:65,r:R})}
 if(f.rule==='clock'||f.dynClock){f.timeLimit=35;f.evDeadline=35}
 return f;
}
function dynCollection(){
 const d=saved.dynamic||{mastery:{},bosses:{},secrets:{},bonusWins:{},points:0,flow:0,near:0,perfect:0,crystals:0,effects:0,sectors:0};
 const thresholds=[1,3,7,15,30,60,120,240,480,1000],grade=n=>thresholds.filter(v=>n>=v).length;
 const achievements=[['Settori',d.sectors],['Near Miss',d.near],['Cristalli',d.crystals],['Perfect Relay',d.perfect],['Reazioni',d.effects],['Punti',d.points],['Tipi padroneggiati',DYN_IDS.filter(t=>grade(d.mastery[t]||0)>=1).length],['Boss',Object.values(d.bosses).reduce((a,b)=>a+b,0)],['Segreti',Object.keys(d.secrets).length],['Bonus vinti',Object.keys(d.bonusWins).length]];
 const trophyThresholds=[1,2,3,5,10,20,40,80,160,320];let trophies=0;const badges=achievements.map(([name,value],i)=>{let limits=i===5?trophyThresholds.map(v=>v*500):i===6?[1,3,5,10,15,20,30,40,45,50]:[8,9].includes(i)?[1,2,3,5,10,15,20,30,50,90]:trophyThresholds;const count=limits.filter(v=>value>=v).length;trophies+=count;return '<p>'+name+' · '+count+'/10 · '+value+'</p>'}).join('');
 details('MAESTRIA','<p>FLOW record '+d.flow+' · '+d.points+' punti · '+trophies+'/100 trofei</p><h3>BIGLIE</h3><div class="types">'+DYN_TYPES.map(t=>'<div><i class="chip" style="--c:'+t.c+'"></i><b>'+t.name+'</b> · '+grade(d.mastery[t.id]||0)+'/10 · '+(d.mastery[t.id]||0)+' utilizzi</div>').join('')+'</div><h3>COMBO</h3>'+DYN_COMBOS.map(([a,b,name])=>'<p>'+name+' · '+(d.combos?.[name]||0)+'</p>').join('')+'<h3>TROFEI</h3>'+badges+'<h3>BOSS</h3>'+DYN_BOSSES.map(b=>'<p>'+b+' · '+(d.bosses[b]||0)+'/10</p>').join('')+'<button id="dynSoundBtn">SUONO FLOW '+(saved.dynSound?'ON':'OFF')+'</button><button id="dynSkinBtn">SKIN</button><button id="dynReplayBtn" '+(!d.replay?'disabled':'')+'>ULTIMO REPLAY</button>');
 $('dynSoundBtn').onclick=()=>{saved.dynSound=!saved.dynSound;save();dynCollection()};$('dynSkinBtn').onclick=collection;$('dynReplayBtn').onclick=dynReplayMenu;
}
function dynSecretMenu(){const d=saved.dynamic||{secrets:{},bonusWins:{}};details('SETTORI SEGRETI','<p>Attraversa i portali dorati nei livelli di carriera per sbloccare i campi bonus.</p><div class="levels">'+Array.from({length:100},(_,i)=>'<button data-secret="'+i+'" '+(!testMode&&!d.secrets[i]?'disabled':'')+'>'+(d.bonusWins[i]?'✓ ': '')+(i+1)+'</button>').join('')+'</div>');$('detailBody').querySelectorAll('[data-secret]').forEach(b=>b.onclick=()=>{dynBonusId=+b.dataset.secret;start('secret',DYN_SECRET_LEVELS[dynBonusId],true)})}
function dynReplayMenu(){const r=saved.dynamic?.replay;if(!r)return;details('REPLAY','<p>Livello '+r.level+' · Settore '+r.sector+' · '+r.duration.toFixed(1)+'s</p><canvas id="dynReplayCanvas" width="360" height="560" style="width:100%;max-height:55vh;object-fit:contain;background:#080e1a;border:1px solid #26435b"></canvas><button id="dynReplayPlay">RIPRODUCI</button>');let token=0;$('dynReplayPlay').onclick=()=>{const t=++token,canvas=$('dynReplayCanvas'),g=canvas.getContext('2d'),f=dynField(r.level,r.sector,sectorsFor(r.level),r.entry),begin=performance.now();function render(now){if(t!==token||state!=='menu')return;const i=Math.min(r.path.length-1,Math.floor((now-begin)/200));g.clearRect(0,0,360,560);g.fillStyle='#080e1a';g.fillRect(0,0,360,560);for(const w of f.walls){g.fillStyle='#527c9e';g.fillRect(w.x,w.y,w.w,w.h)}for(const b of f.balls){g.fillStyle=TYPES[b.type].c;g.beginPath();g.arc(b.x,b.y,b.r,0,Math.PI*2);g.fill()}const p=r.path[i];g.fillStyle='#ffffff';g.beginPath();g.arc(p[0],p[1],R,0,Math.PI*2);g.fill();if(i<r.path.length-1)requestAnimationFrame(render)}requestAnimationFrame(render)}}
