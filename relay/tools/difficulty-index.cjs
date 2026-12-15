/* Difficulty Index v1. Scores are absolute, not rescaled to force the desired curve. */
const clip=x=>Math.max(0,Math.min(1,x)),mean=a=>a.length?a.reduce((s,x)=>s+x,0)/a.length:0;
const round=x=>Math.round(x*100)/100;
const profiles=['novice','casual','medium','expert','elite'];
const weights={space:8,route:7,dynamic:7,types:7,balls:4,rules:4,sectors:3,failure:25,retries:15,time:10,spread:10};
const typeDifficulty=[0,.55,.3,.45,.65,.3,.35,.45,.5,.15,.25,.7,.85,.25,.45,.25,.8,.6,.35,.65,.65,.45];
const ruleDifficulty={none:0,impact:.55,last:.4,clock:.5,dark:.65,twin:.8,gravity:.8,collapse:.55,hunter:.85,switch:.4,sequence:.5,color:.5,chaos:.65,energy:.6,combo:.9,contagion:.5,recycle:.75,perfect:.75,dual:.4};
function target(l,max=200){return max===200?Math.min(100,Math.max(1,l/2)):Math.min(100,l<=200?Math.max(1,l/4):50+50*(l-200)/(max-200))}
function geometry(fields){
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const segment=(p,a,b)=>{let dx=b.x-a.x,dy=b.y-a.y,t=clip(((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy||1));return Math.hypot(p.x-a.x-t*dx,p.y-a.y-t*dy)};
 const per=fields.map(f=>{
 const path=[...f.balls,f.exit],obstacles=[...f.hazards.map(h=>({...h,r:h.r+(h.kind==='fixed'||h.kind==='blink'?0:22)})),...f.walls.map(w=>({x:w.x+w.w/2,y:w.y+w.h/2,r:Math.hypot(w.w,w.h)/2})),...(f.hunter?[f.hunter]:[])];
 const samples=[];for(let i=1;i<path.length;i++){let a=path[i-1],b=path[i];let clearance=Math.min(a.x,b.x,360-a.x,360-b.x,a.y,b.y,560-a.y,560-b.y)-a.r;for(const o of obstacles)clearance=Math.min(clearance,segment(o,a,b)-o.r-a.r);for(const q of f.balls)if(q!==a&&q!==b)clearance=Math.min(clearance,segment(q,a,b)-q.r-a.r);samples.push(clip(1-clearance/70))}
 const turns=[];for(let i=1;i<path.length-1;i++){let a=path[i-1],b=path[i],c=path[i+1];let cos=((b.x-a.x)*(c.x-b.x)+(b.y-a.y)*(c.y-b.y))/(dist(a,b)*dist(b,c)||1);turns.push((1-Math.max(-1,Math.min(1,cos)))/2)}
 return{space:mean(samples),route:clip(.7*(f.route-450)/2800+.3*mean(turns)),dynamic:clip((f.hazards.filter(h=>h.kind!=='fixed').length+2*!!f.hunter+f.walls.filter(w=>w.kind==='laser').length+.5*f.zones.length)/6),types:mean(f.balls.map(b=>typeDifficulty[b.type]||0)),balls:clip((f.balls.length-3)/10),rules:clip((ruleDifficulty[f.rule]||0)+.07*(f.checkpoints?.length||0))};
 });
 const g={};for(const k of Object.keys(per[0]))g[k]=.75*mean(per.map(p=>p[k]))+.25*Math.max(...per.map(p=>p[k]));g.sectors=clip((fields.length-1)/4);return g;
}
function index(l,g,rows,max=200){const trials=profiles.flatMap(p=>rows[p]||[]);if(!trials.length)throw Error('no trials');const first=mean(trials.map(r=>+r.perfect)),win=mean(trials.map(r=>+r.win));
 const retry=mean(trials.map(r=>clip((r.attempts.length-r.sectorsCompleted)/Math.max(1,r.sectorCount*2))));
 const duration=mean(trials.map(r=>clip((r.time-4)/116)));
 const success=profiles.map(p=>mean((rows[p]||[]).map(r=>+r.perfect)));
 const spread=clip(Math.max(...success)-Math.min(...success));
 const parts={...g,failure:1-first,retries:retry,time:duration,spread};
 const score=Object.keys(weights).reduce((s,k)=>s+weights[k]*parts[k],0);
 return{level:l,target:round(target(l,max)),index:round(score),error:round(score-target(l,max)),theory:round(Object.keys(g).reduce((s,k)=>s+weights[k]*g[k],0)),observed:round(score-Object.keys(g).reduce((s,k)=>s+weights[k]*g[k],0)),first:round(first),win:round(win),seconds:round(mean(trials.map(r=>r.time))),trials:trials.length,parts:Object.fromEntries(Object.entries(parts).map(([k,v])=>[k,round(v)]))};
}
function analyze(html,api,data){
 const max=Number(html.match(/const CAMPAIGN_MAX=(\d+);/)?.[1]||200),js=html.match(/<script>([\s\S]*?)<\/script>/)[1];const fields=new Function(api.SHIM+js+'\nreturn Array.from({length:'+max+'},(_,i)=>{let l=i+1,n=sectorsFor(l);return Array.from({length:n},(_,j)=>fieldForSector(l,j+1,n,0))})')();
 return fields.map((f,i)=>index(i+1,geometry(f),Object.fromEntries(profiles.map(p=>[p,(data[p]||[]).filter(r=>r.l===i+1)])),max));
}
function report(rows){return{mae:round(mean(rows.map(r=>Math.abs(r.error)))),mean:round(mean(rows.map(r=>r.index))),worlds:Array.from({length:Math.ceil(rows.length/10)},(_,i)=>{let r=rows.slice(i*10,i*10+10);return{world:i+1,target:round(mean(r.map(x=>x.target))),index:round(mean(r.map(x=>x.index))),first:round(mean(r.map(x=>x.first))),win:round(mean(r.map(x=>x.win)))}}),outliers:rows.filter(r=>Math.abs(r.error)>15).map(r=>r.level)}}
if(typeof module!=='undefined')module.exports={geometry,index,analyze,report,profiles,weights,target};
