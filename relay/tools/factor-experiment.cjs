/* Controlled experiments: one parameter at a time, identical layouts and random seeds. */
function modifyField(f,kind){
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 if(kind==='laser'){for(const w of f.walls)if(w.kind==='laser')w.kind='solid'}
 if(kind==='checkpoint'){for(const c of f.checkpoints){const a=f.balls[Math.min(c.after,f.balls.length-1)],b=f.balls[Math.min(c.after+1,f.balls.length-1)];let best=null;
 for(let y=55;y<=505;y+=10)for(let x=30;x<=330;x+=10){const p={x,y};const clearance=Math.min(...f.balls.map(q=>distance(p,q)-q.r),...f.hazards.map(q=>distance(p,q)-q.r-(q.kind==='fixed'||q.kind==='blink'?0:22)),...f.walls.map(w=>Math.hypot(x-Math.max(w.x,Math.min(x,w.x+w.w)),y-Math.max(w.y,Math.min(y,w.y+w.h)))),...f.portals.map(q=>distance(p,q)-q.r),...f.checkpoints.filter(q=>q!==c).map(q=>distance(p,q)-q.r));if(clearance<24)continue;const cost=distance(p,a)+distance(p,b)-.6*Math.min(55,clearance);if(!best||cost<best.cost)best={x,y,cost}}if(best){c.x=best.x;c.y=best.y}}}
 if(kind==='moving'){f.motionScale=(f.motionScale||1)*.65}
 if(kind==='clearance'){const fixed=f.hazards.filter(h=>h.kind==='fixed');if(fixed.length){let worst=null;for(const h of fixed){let clearance=Math.min(...f.balls.map(b=>distance(h,b)-h.r-b.r));if(!worst||clearance<worst.clearance)worst={h,clearance}}f.hazards=f.hazards.filter(h=>h!==worst.h)}}
 if(kind==='portals')f.portals=[];
 if(kind==='builder'){for(const b of f.balls)if(b.type===19){b.type=0;b.r=11.25}}
 if(kind==='hunter')f.chaseScale=(f.chaseScale||1)*.65;
 if(kind==='addFixed'){
 const path=[...f.balls,f.exit];let best=null;
 for(let y=85;y<=475;y+=10)for(let x=45;x<=315;x+=10){const p={x,y,r:12};
 const clearance=Math.min(...f.balls.map(b=>distance(p,b)-b.r-p.r),...f.hazards.map(h=>distance(p,h)-h.r-p.r-(h.kind==='fixed'||h.kind==='blink'?0:22)),...f.walls.map(w=>Math.hypot(x-Math.max(w.x,Math.min(x,w.x+w.w)),y-Math.max(w.y,Math.min(y,w.y+w.h)))-p.r),...f.checkpoints.map(c=>distance(p,c)-c.r-p.r),...f.portals.map(c=>distance(p,c)-c.r-p.r),...(f.switcher?[distance(p,f.switcher)-f.switcher.r-p.r]:[]),...(f.hunter?[distance(p,f.hunter)-f.hunter.r-p.r]:[]),...f.balls.filter(b=>b.type===16).map(b=>Math.hypot(x-(360-b.x),y-(560-b.y))-b.r-p.r));
 if(clearance<24)continue;let near=Infinity;for(let i=1;i<path.length;i++){let a=path[i-1],b=path[i],dx=b.x-a.x,dy=b.y-a.y,t=Math.max(0,Math.min(1,((x-a.x)*dx+(y-a.y)*dy)/(dx*dx+dy*dy||1)));near=Math.min(near,Math.hypot(x-a.x-t*dx,y-a.y-t*dy))}const cost=near+.2*Math.abs(clearance-35);if(!best||cost<best.cost)best={...p,cost}}
 if(best){const{x,y,r}=best;f.hazards.push({x,y,r,ox:x,oy:y,kind:'fixed',phase:0,visible:true})}
 }
 return f;
}
function patch(html,plan){
 const marker="function fieldForSector(l,s,count,type=0){";
 if(!html.includes(marker))throw Error('missing generator');
 if(!html.includes('const FACTOR_PLAN=')){html=html.replace(marker,'const FACTOR_PLAN={};\n'+modifyField.toString()+'\n'+marker);const end="if(extra)for(const w of f.walls)if(w.kind==='gate')w.kind='solid';return f}";if(!html.includes(end))throw Error('missing return');html=html.replace(end,"if(extra)for(const w of f.walls)if(w.kind==='gate')w.kind='solid';for(const kind of (FACTOR_PLAN[l+':'+s]||[]))modifyField(f,kind);return f}")}
 return html.replace(/const FACTOR_PLAN=\{[^\n]*\};/,'const FACTOR_PLAN='+JSON.stringify(plan)+';')
}
function stats(rows){let n=rows.length;return{n,firstFail:rows.filter(r=>!r.first).length/n,failed:rows.filter(r=>!r.win).length/n,attempts:rows.reduce((s,r)=>s+r.attempts.length,0),time:rows.reduce((s,r)=>s+r.time,0)/n}}
if(typeof module!=='undefined')module.exports={modifyField,patch,stats};
