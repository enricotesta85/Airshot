/* RELAY 3.2 — deterministic campaign marble curriculum. */
const MARBLE_INTRO=[1,120,35,30,140,25,45,50,70,15,20,100,160,60,40,10,150,80,90,130,110,55];
const MARBLE_CLASS=[0,3,2,2,4,1,2,2,3,1,1,3,4,2,2,1,4,3,3,3,3,2];
const MARBLE_WEIGHT=[3,7,3,2,12,1,2,2,5,2,2,6,12,2,2,2,11,4,5,7,6,2];
const MARBLE_DIFFICULTY=[1,8,4,4,9,3,5,5,6,2,3,7,10,5,5,2,9,6,6,8,7,5];
const MARBLE_MIX=[[1,100,0,0,0,0],[10,90,10,0,0,0],[20,70,30,0,0,0],[30,55,35,10,0,0],[40,45,30,25,0,0],[50,35,30,35,0,0],[60,30,30,40,0,0],[70,25,25,40,10,0],[80,22,23,40,15,0],[90,18,22,35,25,0],[100,15,20,35,30,0],[110,13,19,33,35,0],[120,12,18,30,40,0],[130,10,17,28,45,0],[140,8,15,25,42,10],[150,7,13,25,40,15],[160,6,12,22,40,20],[170,5,10,20,40,25],[180,4,9,17,42,28],[190,3,8,16,41,32],[200,3,7,15,40,35]];
function marbleMix(l){
 let hi=MARBLE_MIX.findIndex(a=>a[0]>=l);if(hi<0)hi=MARBLE_MIX.length-1;let a=MARBLE_MIX[Math.max(0,hi-1)],b=MARBLE_MIX[hi],t=a[0]===b[0]?0:(l-a[0])/(b[0]-a[0]);
 const p=a.slice(1).map((v,i)=>v+(b[i+1]-v)*t);
 // Before a class unlocks, redistribute its interpolated share to the previous unlocked class.
 for(let c=4;c>=1;c--)if(!MARBLE_CLASS.some((x,i)=>x===c&&MARBLE_INTRO[i]<=l)){p[c-1]+=p[c];p[c]=0}
 return p;
}
function marbleLesson(l,s){if(s!==1)return null;let t=MARBLE_INTRO.findIndex((v,i)=>i!==0&&l>=v&&l-v<=4);return t<0?null:{type:t,age:l-MARBLE_INTRO[t]}}
function marbleSlotCount(l,s,count,tune){
 const extra=s<count,d=l===200&&extra?[38,58,108,148][s-1]:l,wi=Math.floor((d-1)/10),stage=(d-1)%10,boss=stage===9&&!extra;
 const base=extra?Math.min(7,3+Math.floor(wi/5)+(s%2)):Math.min(12,2+Math.floor(wi/2)+(stage>=4?1:0)+(boss?1:0));
 const n=!extra&&(d===170||d===200)?base:Math.max(2,Math.min(extra?9:12,base+(tune===2?2:tune===1?1:tune<=-3?-2:tune===-2?-1:0)));
 return marbleLesson(l,s)?.age===0?Math.min(n,4):n;
}
function marbleHash(l,s,i,t){let x=(Math.imul(l,73856093)^Math.imul(s,19349663)^Math.imul(i+1,83492791)^Math.imul(t+1,2654435761))>>>0;x^=x>>>16;x=Math.imul(x,0x7feb352d);x^=x>>>15;return (x>>>0)/4294967296}
function buildMarbleRoster(){
 const roster={},balance=Array(22).fill(0),classBalance=Array(5).fill(0);
 for(let l=1;l<=200;l++){
  const count=sectorsFor(l),mix=marbleMix(l),eligible=MARBLE_INTRO.map((v,i)=>v<=l?i:-1).filter(i=>i>=0);
  for(let s=1;s<=count;s++){
   const n=marbleSlotCount(l,s,count,BALANCE_PLAN[l]||0),lesson=marbleLesson(l,s),types=[];
   for(let i=0;i<n;i++){
    for(let c=0;c<5;c++)classBalance[c]+=mix[c]/100;
    for(let c=0;c<5;c++){const pool=eligible.filter(t=>MARBLE_CLASS[t]===c),weights=pool.map(t=>MARBLE_WEIGHT[t]*Math.min(1,(l-MARBLE_INTRO[t]+1)/5)),den=weights.reduce((a,b)=>a+b,0);for(let j=0;j<pool.length;j++)balance[pool[j]]+=mix[c]/100*weights[j]/den}
    let t;
    if(lesson&&i===0)t=lesson.type;
    else{
     let pool=eligible.slice();
     if(lesson?.age===0)pool=pool.filter(t=>MARBLE_CLASS[t]<=Math.min(2,MARBLE_CLASS[lesson.type])&&t!==lesson.type);
     // No consecutive extremes before 161; no repeated extreme type in a row later.
     if(l<161&&MARBLE_CLASS[types.at(-1)]===4)pool=pool.filter(t=>MARBLE_CLASS[t]!==4);
     else if(MARBLE_CLASS[types.at(-1)]===4)pool=pool.filter(t=>t!==types.at(-1));
     if(!pool.length)pool=[0];
     let classes=[...new Set(pool.map(t=>MARBLE_CLASS[t]))];
     let c=classes.sort((a,b)=>classBalance[b]-classBalance[a]+.04*(marbleHash(l,s,i,b)-marbleHash(l,s,i,a)))[0];
     pool=pool.filter(t=>MARBLE_CLASS[t]===c);
     t=pool.sort((a,b)=>balance[b]-balance[a]+.03*(marbleHash(l,s,i,b)-marbleHash(l,s,i,a)))[0];
    }
    classBalance[MARBLE_CLASS[t]]--;balance[t]--;types.push(t);
   }
   roster[l+':'+s]=types;
  }
 }
 return roster
}
let marbleRoster=null;
function campaignMarbles(l,s){if(!marbleRoster)marbleRoster=buildMarbleRoster();return marbleRoster[l+':'+s].slice()}
function marbleRuleRoster(types,rule,l,lesson){
 if(rule==='twin'&&l>=150){let i=types.indexOf(16);if(i>=0)[types[i],types[types.length-1]]=[types[types.length-1],types[i]];else types[types.length-1]=16}
 if(rule==='recycle'&&l>=55){let i=types.indexOf(21);if(i>=0&&!lesson)[types[i],types[0]]=[types[0],types[i]]}
 if(rule==='color')for(let i=1;i<types.length;i++)if(types[i]===types[i-1]){let j=types.findIndex((t,k)=>k>i&&t!==types[i]);if(j>=0)[types[i],types[j]]=[types[j],types[i]];else {const c=MARBLE_CLASS[types[i]],p=MARBLE_INTRO.map((v,t)=>v<=l&&MARBLE_CLASS[t]===c&&t!==types[i-1]?t:-1).filter(t=>t>=0);types[i]=p[0]??(types[i]===0?15:0)}}
 return types;
}
