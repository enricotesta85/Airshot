/* RELAY Rebuilt: chronological curriculum; independent campaign from sector 1. */
const RB_CURRICULUM=[[0,1],[2,3],[3,5],[32,8],[5,11],[6,15],[1,19],[4,24],[15,29],[18,34],[11,40],[14,46],[7,53],[8,60],[10,68],[9,76],[23,84],[24,92],[17,100],[31,108],[33,116],[67,124],[19,132],[51,140],[53,148],[38,156],[37,164],[43,172],[13,180],[66,188],[20,196],[21,204],[49,212],[47,220],[48,228],[57,236],[85,244],[87,252],[58,260],[61,268],[88,276],[89,284],[41,292],[42,300],[86,310],[12,320],[28,334],[70,350],[16,370],[97,395]];
const RB_UNLOCK=Object.fromEntries(RB_CURRICULUM),RB_OFFSETS=[0];
for(let i=1;i<=SHORT_MAX;i++)RB_OFFSETS[i]=RB_OFFSETS[i-1]+shortSectors(i);
const RB_TOTAL=RB_OFFSETS.at(-1),RB_PLAN=/*RB_TUNING*/{};
const RB_ENV={fixed:6,moving:25,rotating:49,blink:80,solid:38,break:64,rotwall:220,gate:104,laser:142,oneway:165,portal:253,movingexit:290,ice:36,mud:120,boost:31,belt:134,wind:151,orbit:176,fragile:190,hunter:96};
const RB_RULES=[['none',1],['sequence',12],['clock',72],['hunter',96],['chase',56],['labyrinth',220],['dark',270],['collapse',200],['precision',99],['twin',370],['energy',150],['gravity',185],['reactive',220],['escape',290],['puzzle',310]];
const RB_SECRET_LEVELS=[20,30,40,50,60,70,80,90,100].map(l=>l*10);
function rbRank(l,s){const i=clamp(Math.round(l/10),1,100);return RB_OFFSETS[i-1]+s}
function rbLevel(r){let l=1;while(RB_OFFSETS[l]<r&&l<100)l++;return l*10}
function rbTune(r){return RB_PLAN[r]||{}}
function rbAddElement(f,kind,a,b,rnd,p){
 let h,w;const pos=[65,295,110,250],ys=[140,220,300,380,450];const y=ys[Math.floor(rnd()*ys.length)];
 if(['fixed','moving','rotating','blink'].includes(kind))return !!dynFindHazard(f,a,b,kind,9+Math.floor(p*4),false);
 if(['solid','break','rotwall','gate','laser','oneway'].includes(kind)){
  for(const x of pos){w=dynAddWall(f,x,y,40+Math.floor(16*p),7,kind==='rotwall'?'solid':kind,kind==='rotwall');if(w)break}
  if(!w)return false;
  if(kind==='rotwall'){w.dynReactive=true;f.dynReactive=true}
  if(kind==='gate'){const q=evSpot(f,65,420,12);if(q)f.switcher={...q,r:12};else{f.walls.pop();return false}}
  return true;
 }
 if(kind==='portal'){if(f.portals.length||f.balls.some(b=>b.type===61))return false;return !!evPortalPair(f,{x:65,y:190},{x:295,y:385})}
 if(kind==='hunter'){if(f.hunter)return true;const q=evSpot(f,300,100,14);if(q){f.hunter={...q,r:13};return true}return false}
 if(kind==='movingexit'){f.dynExit=true;f.dynExitOrigin=180;f.dynExitAmp=10+25*p;return true}
 if(['ice','mud','boost','belt','wind','orbit','fragile'].includes(kind))return !!dynZone(f,clamp((a.x+b.x)/2+(rnd()<.5?-38:38),40,320),clamp((a.y+b.y)/2,45,515),kind,24+6*p);
 return false;
}
function rbConstruct(l,s,count,type,variant,attempt){
 const rank=rbRank(l,s),p=(rank-1)/(RB_TOTAL-1),tune=rbTune(rank),display=Math.round(l/10);
 const seed=(0x745a31+rank*104729+attempt*15485863+variant*50000017)>>>0,rnd=rng(seed);
 const intro=RB_CURRICULUM.find(([t,u])=>u===rank&&t!==0),lesson=!!intro;
 const available=RB_CURRICULUM.filter(([t,u])=>u<=rank).map(x=>x[0]);
 const envIntro=Object.keys(RB_ENV).find(k=>RB_ENV[k]===rank);
 const ruleIntro=RB_RULES.find(([k,u])=>k!=='none'&&u===rank)?.[0];
 const boss=display%10===0&&s===count&&!variant,bi=Math.floor(display/10)-1;
 const f={level:l,wi:Math.min(19,Math.floor(p*20)),stage:Math.min(9,Math.floor(p*10)),world:'Rebuilt',topic:'Staffetta progressiva',lesson:intro?{type:intro[0],age:0}:null,boss,bossName:boss?DYN_BOSSES[bi]:'',rule:'none',balls:[],hazards:[],walls:[],portals:[],zones:[],checkpoints:[],exit:{x:180,y:35,r:20},exit2:null,switcher:null,hunter:null,target:12,energy:Infinity,timeLimit:Infinity,route:0,seed,evGlobal:'none',evDeadline:Infinity,evLaserUntil:0,evRank:rank,evDifficulty:1+99*p,dyn:true,p,dynMode:'none',dynCrystals:[],dynReactive:false,dynSecret:false,dynBossTier:boss?bi+1:0,rbLesson:envIntro||ruleIntro||null};
 // One new skill at a time. Later levels combine earlier skills; new marbles
 // have supporting scenery and at least one following relay.
 const eligible=available.filter(t=>t!==0&&t!==14&&t!==16&&t!==97);
 const combos=DYN_COMBOS.filter(([a,b])=>RB_UNLOCK[a]<=rank&&RB_UNLOCK[b]<=rank);
 const combo=!lesson&&!envIntro&&!ruleIntro&&rank>=160&&rank%17===0&&combos.length?combos[Math.floor(rank/17)%combos.length]:null;
 const feature=intro?intro[0]:combo?combo[0]:rank<12||rank%5===0?0:eligible.length?eligible[(rank*7+Math.floor(rank/11))%eligible.length]:0;
 let n=clamp(1+[12,55,115,180,260,360,475].filter(u=>rank>=u).length+(tune.balls||0)-Math.floor(attempt/18),1,8);
 if(lesson||DYN_CONTEXT.has(feature)||combo)n=Math.max(n,feature===16?3:2);
 if([7,8,47,48].includes(feature)||[7,8,47,48].includes(type)||combo)n=Math.max(n,3);
 const amp=clamp(9+115*Math.pow(p,.75)+Math.min(26,rank*.55)+(tune.path||0)-Math.floor(attempt/16)*14,8,140);
 const shape=(Math.floor(rank/9)+Math.floor(attempt/4))%5;
 f.balls.push({x:180,y:525,type:DYN_SET.has(type)&&RB_UNLOCK[type]<=rank?type:0,r:marbleRadius(DYN_SET.has(type)&&RB_UNLOCK[type]<=rank?type:0),state:'active'});
 const safe=available.filter(t=>!DYN_CONTEXT.has(t)&&t!==14&&t!==feature&&t!==20&&t!==17&&t!==12&&t!==28);
 const harder=safe.filter(t=>TYPES[t].rank>=Math.floor(p*2.7)),pool=harder.length?harder:safe;
 let fi=feature===16?n:combo?1:Math.max(1,Math.min(n-1,Math.floor(n/2)));
 for(let i=1;i<=n;i++){
  const y=485-(i-.5)*410/n;
  let x=180+(shape===0?Math.sin(i*.95)*amp:shape===1?(i%2?1:-1)*amp:shape===2?Math.sin(i*1.7)*amp:shape===3?Math.cos(i*.8)*amp:((i%3)-1)*amp);
  x=clamp(x+(rnd()-.5)*(3+10*p),42,318);
  const t=i===fi?feature:combo&&i===fi+1?combo[1]:i===n||lesson||envIntro||ruleIntro?0:pool.length&&rnd()<.12+.64*p?pool[Math.floor(rnd()*pool.length)]:0;
  f.balls.push({x,y,type:t,r:marbleRadius(t),state:'idle',order:i,id:i});
 }
 if(feature===85&&f.balls[fi+1])f.balls[fi+1].x=f.balls[fi].x=clamp(f.balls[fi].x,100,260);
 f.dynFeature=feature;f.dynFocus=fi;f.dynCombo=combo?.[2]||null;
 const a=f.balls[fi],b=f.balls[fi+1]||f.exit;
 if(!dynContext(f,feature,a,b))return null;
 if(combo&&DYN_CONTEXT.has(combo[1])&&!dynCompatible(f,combo[1])&&!dynContext(f,combo[1],b,f.balls[fi+2]||f.exit))return null;
 if(DYN_CONTEXT.has(type)&&!dynCompatible(f,type)&&!dynContext(f,type,f.balls[0],f.balls[1]))return null;
 // On an introduction sector, explicitly place the new item. Do not select
 // unrelated extra elements. For normal sectors, spend a gradual budget.
 const special=lesson||envIntro||ruleIntro;
 if(envIntro&&!rbAddElement(f,envIntro,a,b,rnd,p))return null;
 const choices=RB_RULES.filter(([k,u])=>u<=rank&&k!=='twin'&&k!=='hunter'&&k!=='dark'&&k!=='collapse');
 const choice=feature===16?'twin':ruleIntro||(!special&&rank>=12&&rank%4===0?choices[(rank+Math.floor(rank/9))%choices.length][0]:'none');
 if(f.rule==='none'&&['sequence','clock','dark','collapse','energy','gravity'].includes(choice))f.rule=choice;
 if(choice==='twin'&&feature===16&&f.rule==='none')f.rule='twin';
 if(choice==='hunter'&&!rbAddElement(f,'hunter',a,b,rnd,p))return null;
 if(choice==='hunter'&&f.rule==='none')f.rule='hunter';
 if(choice==='chase'||!special&&rank>=56&&rank%5===0){
  const kinds=DYN_MOVES.slice(0,rank<100?2:rank<190?4:7),q=f.balls.find(q=>q.state==='idle'&&q!==a&&q!==f.balls[n])||f.balls[1];
  if(q)dynSetMotion(f,q,kinds[rank%kinds.length],8+25*p);
 }
 if(['reactive','labyrinth'].includes(choice)&&!rbAddElement(f,'rotwall',a,b,rnd,p))return null;
 if(choice==='precision'&&!f.dynNarrow&&!dynNarrow(f,f.balls[1],f.balls[2]||f.exit,false)&&!dynNarrow(f,f.balls[0],f.balls[1],false)){if(ruleIntro)return null;f.topic='Precisione tra le biglie';}
 if(choice==='escape'&&!rbAddElement(f,'movingexit',a,b,rnd,p))return null;
 if(choice==='puzzle')f.topic='Scelta del percorso';
 const env=Object.keys(RB_ENV).filter(k=>RB_ENV[k]<=rank&&k!=='hunter'&&k!=='portal'&&k!=='movingexit');
 const extras=special?0:Math.min(4,Math.floor(3.7*p+Math.min(.9,rank/60))+(tune.scenery||0));
 for(let k=0;k<extras;k++)if(env.length)rbAddElement(f,env[(rank*11+k*7)%env.length],a,b,rnd,p);
 // Fixed obstacle density is independent from moving speed and time budget.
 const desired=rank<6?0:clamp(Math.floor(1+5.8*p+Math.min(.7,rank/100))+(tune.hazards||0),0,8);
 const budget=special?Math.min(desired,Math.floor(3*p)):desired;
 for(let j=0;j<90&&f.hazards.length<budget;j++){
  const kind=rank>=49&&j%4===0?'rotating':rank>=25&&j%3===0?'moving':'fixed';
  dynHazard(f,36+rnd()*288,85+rnd()*390,kind,9+Math.floor(4*p),10+10*p);
 }
 if(boss){
  f.dynBoss=bi;f.topic=f.bossName;
  // Early bosses test learned obstacles, not future mechanics.
  if(bi===0){const h=dynFindHazard(f,a,b,'fixed',13,true);if(h)h.boss=true;}
  else if(bi===1){const h=dynFindHazard(f,a,b,'moving',12,true);if(h)h.boss=true}
  else if(bi===2||bi===9){rbAddElement(f,rank>=RB_ENV.rotwall?'rotwall':'solid',a,b,rnd,p);}
  else if(bi===3||bi===4||bi===5||bi===6||bi===8){let kind=bi===4?'mirror':bi===5?'blink':bi===6?'fixed':'moving';let h=dynFindHazard(f,a,b,kind,bi===6?15:12,true);if(h){h.boss=true;if(bi===6)h.dynTitan=true;}if(bi===3){let q=dynFindHazard(f,b,a,'moving',10,true);if(q)q.boss=true;}}
  if(bi===7){const q=f.balls.find(q=>q.state==='idle'&&q!==f.balls[n]);if(q)dynSetMotion(f,q,'fuga',12+18*p)}
  if(bi===8)f.dynChronos=true;
  if(bi===9){rbAddElement(f,'hunter',a,b,rnd,p);let h=dynFindHazard(f,a,b,'moving',11,true);if(h)h.boss=true;f.dynOmega=true;f.dynPhase=-1;}
 }
 if(rank>=45&&!special&&rank%6===0){const q=evSpot(f,55,260,9);if(q)f.dynCrystals.push({...q,r:8,kind:rank%19===0?'gold':'crystal',done:false})}
 if(s===1&&RB_SECRET_LEVELS.includes(l)){const q={x:305,y:35,r:17};if(dynPointClear(f,q,17)){f.dynAlt=q;f.dynSecret=true;f.dynSecretId=RB_SECRET_LEVELS.indexOf(l)}}
 else if(rank>=110&&!special&&rank%29===0){const q={x:55,y:35,r:17};if(dynPointClear(f,q,17))f.dynAlt=q}
 if(rank>=160&&!special&&rank%31===0){const q=f.balls.find(q=>q.state==='idle'&&q!==a&&q!==f.balls[n]);if(q)q.dynMystery=true}
 if(rank>=310&&!special&&rank%37===0)f.dynFlipAt=12;
 if(rank>=200&&feature===10&&rank%11===0){f.dynDomino=true;f.dynReactive=true;}
 f.dynMode=f.rule!=='none'?f.rule:choice;
 if(!f.balls.every(q=>q.state==='spent'||dynCompatible(f,q.type)))return null;
 if(f.balls.some(q=>q.x<q.r||q.x>W-q.r||q.y<q.r||q.y>H-q.r||f.hazards.some(h=>dist(h,q)<h.r+q.r)||f.walls.some(w=>wallCollision(q,w))||f.balls.some(b=>b!==q&&dist(b,q)<q.r+b.r)))return null;
 const route=dynRoute(f),base=3+route/150+n*.7;
 f.motionScale=(.65+1.25*p)*Math.exp((tune.motion||0)*.06);f.dynBaseMotion=f.motionScale;
 f.chaseScale=(.60+1.05*p)*Math.exp((tune.chase||0)*.06);
 f.dynSlack=(3.25-1.55*p)*Math.exp((tune.time||0)*.10);
 f.target=Math.max(5,Math.round(base*(1.9-.45*p)));f.evTargetEffort=4+70*p;
 if(rank>=72||f.rule==='clock'||f.dynClock)f.evDeadline=Math.max(14,base*f.dynSlack*(special?1.18:1));
 if(f.rule==='clock'||f.dynClock)f.timeLimit=f.evDeadline;
 f.energy=route*(2.85-.8*p)+140;f.impactMin=f.impactMax=135;
 return f;
}
function rbField(l,s,count,type=0,variant=0){
 for(let attempt=0;attempt<90;attempt++){const f=rbConstruct(l,s,count,type,variant,attempt);if(f)return f}
 throw Error('Rebuilt geometry/context: '+l+'/'+s+' entry '+type);
}
