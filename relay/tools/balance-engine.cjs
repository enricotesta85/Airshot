/* Offline balancing candidates. Only the selected, measured plan is embedded in the game. */
function candidatePlan(rows){
 const plan={};
 for(const r of rows){
  const l=r.level;
  if(r.win===0||r.win<=.4)plan[l]=-2;
  else if(r.win<=.6||r.error>14)plan[l]=-1;
  else if(l>30&&r.error<-9&&r.win>=.8)plan[l]=l>=100&&r.error<-25?2:1;
 }
 return plan;
}
function patch(html,plan){
 const replace=(a,b)=>{if(!html.includes(a))throw Error('missing '+a.slice(0,90));html=html.replace(a,b)};
 if(!html.includes('const BALANCE_PLAN=')){
 replace("function fieldForSector(l,s,count,type=0){","const BALANCE_PLAN={};\nfunction fieldForSector(l,s,count,type=0){");
 replace("const n=extra?Math.min(7,3+Math.floor(wi/5)+(config.index%2)):Math.min(12,2+Math.floor(wi/2)+(stage>=4?1:0)+(boss?1:0)+(puzzle?1:0));","const baseN=extra?Math.min(7,3+Math.floor(wi/5)+(config.index%2)):Math.min(12,2+Math.floor(wi/2)+(stage>=4?1:0)+(boss?1:0)+(puzzle?1:0));\n const tune=config.tune||0,hand=!extra&&(l===170||l===200);const n=hand?baseN:Math.max(2,Math.min(extra?9:12,baseN+(tune===2?2:tune===1?1:tune<=-3?-2:tune===-2?-1:0)));");
 replace("if(extra)hc=Math.min(hc,1+Math.floor(wi/6)+(config.index%2));","if(extra)hc=Math.min(hc,1+Math.floor(wi/6)+(config.index%2));if(wi>0)hc=Math.max(boss?1:0,Math.min(8,hc+(tune>0?tune:tune<=-3?-3:tune===-2?-2:tune===-1?-1:0)));");
 replace("for(const b of balls)b.r=marbleRadius(b.type);","for(const b of balls)b.r=marbleRadius(b.type);\n // Add existing fixed obstacle type near an ordered route, but only in verified open space.\n if(tune>0&&wi>=3){const rng2=rng(seed^0x5a17c9);for(let k=0;k<tune;k++){let choices=[];for(let j=0;j<90;j++){const i=1+Math.floor(rng2()*(balls.length-1)),a=balls[i-1],b=balls[i],t=.3+.4*rng2(),x=a.x+(b.x-a.x)*t+(rng2()-.5)*60,y=a.y+(b.y-a.y)*t+(rng2()-.5)*60,r=11+Math.min(4,Math.floor(wi/5));const p={x,y,r};if(x<50||x>310||y<75||y>480)continue;if(balls.some(q=>dist(p,q)<r+q.r+14||q.type===16&&Math.hypot(x-(W-q.x),y-(H-q.y))<r+q.r+18))continue;if(hazards.some(q=>dist(p,q)<r+q.r+30)||walls.some(w=>wallCollision({x,y,r:r+18},w))||checkpoints.some(q=>dist(p,q)<r+q.r+14)||portals.some(q=>dist(p,q)<r+q.r+14)||switcher&&dist(p,switcher)<r+switcher.r+15||hunter&&dist(p,hunter)<r+hunter.r+15)continue;choices.push(p)}if(choices.length){let p=choices[0];hazards.push({...p,ox:p.x,oy:p.y,kind:'fixed',phase:0,visible:true})}}}\n if(tune<0&&hand){for(let i=0;i<Math.abs(tune);i++){let k=hazards.findIndex(h=>h.kind!=='fixed');if(k>=0)hazards.splice(k,1)}}");
 replace("const seed=extra?(l*9137+127+s*104729)>>>0:l*9137+127;const f=generate(difficulty,seed,false,{extra,index:s,entryType:type});","const seed=extra?(l*9137+127+s*104729)>>>0:l*9137+127;const tune=BALANCE_PLAN[l]||0;const f=generate(difficulty,seed,false,{extra,index:s,entryType:type,tune});f.tune=tune;f.motionScale=tune<=-3?.6:tune===-2?.7:tune===-1?.85:tune===1?1.08:tune===2?1.18:1;f.chaseScale=tune<=-3?.35:tune===-2?.55:tune===-1?.8:tune===1?1.05:tune===2?1.12:1;if(tune<0){f.energy*=1+Math.abs(tune)*.15;f.timeLimit*=1+Math.abs(tune)*.2}else if(tune>0){f.energy*=1-.045*tune;f.timeLimit*=1-.08*tune;}");
 replace("roundElapsed*1.6+h.phase","roundElapsed*1.6*(field.motionScale||1)+h.phase");
 html=html.replaceAll("roundElapsed*1.4+h.phase","roundElapsed*1.4*(field.motionScale||1)+h.phase");
 replace("const speed=field.boss?40+field.wi*.65:26+field.stage*1.4;","const speed=(field.boss?40+field.wi*.65:26+field.stage*1.4)*(field.chaseScale||1);");
 }
 return html.replace(/const BALANCE_PLAN=\{[^\n]*\};/,'const BALANCE_PLAN='+JSON.stringify(plan)+';');
}
function choose(base,candidate,plan){const selected={};const audit=[];for(let i=0;i<base.length;i++){const a=base[i],b=candidate[i],l=a.level;if(!plan[l])continue;
 // Solvability is a hard guardrail: never select an uncompleted candidate.
 // Penalize lost wins and protect early tutorial levels.
 const loss=r=>Math.abs(r.error)+Math.max(0,.8-r.win)*65+(r.win===0?100:0)+(l<=60?Math.max(0,.9-r.first)*30:0);
 const accepted=b.win>0&&(a.win===0||loss(b)+.5<loss(a))&&(a.win===0||b.win>=Math.min(a.win,.6));
 if(accepted)selected[l]=plan[l];audit.push({level:l,tune:plan[l],selected:accepted,base:a.index,candidate:b.index,target:a.target,baseWin:a.win,candidateWin:b.win});
 }return{selected,audit}}
if(typeof module!=='undefined')module.exports={candidatePlan,patch,choose};
