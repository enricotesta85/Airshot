/* RELAY causal diagnostics: descriptive association and paired, single-factor tests. */
const mean=a=>a.length?a.reduce((s,v)=>s+v,0)/a.length:0;
const sum=a=>a.reduce((s,v)=>s+v,0);
const round=x=>Math.round(x*1000)/1000;
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const corr=(a,b)=>{const x=mean(a),y=mean(b),dx=a.map(v=>v-x),dy=b.map(v=>v-y),den=Math.sqrt(sum(dx.map(v=>v*v))*sum(dy.map(v=>v*v)));return den?sum(dx.map((v,i)=>v*dy[i]))/den:0};
function rank(a){const s=a.map((v,i)=>({v,i})).sort((a,b)=>a.v-b.v),out=[];for(let i=0;i<s.length;){let j=i+1;while(j<s.length&&s[j].v===s[i].v)j++;for(let k=i;k<j;k++)out[s[k].i]=(i+j+1)/2;i=j}return out}
const spearman=(a,b)=>corr(rank(a),rank(b));
function features(f){
 const b=f.balls, hazards=f.hazards, walls=f.walls, r=11.25;
 const obs=[...hazards.map(h=>({...h,r:h.r+(h.kind==='moving'||h.kind==='rotating'||h.kind==='mirror'?22:0)})),...walls.map(w=>({x:w.x+w.w/2,y:w.y+w.h/2,r:Math.hypot(w.w,w.h)/2})),...b];
 let narrow=0,free=0,n=0,minGap=Infinity;
 for(let y=20;y<560;y+=20)for(let x=20;x<360;x+=20){const ds=obs.map(o=>distance({x,y},o)-o.r-r);const d=Math.min(x-r,360-x-r,y-r,560-y-r,...ds);free+=d>=0?1:0;narrow+=d>=0&&d<14?1:0;n++}
 for(const a of b)for(const o of obs)if(a!==o)minGap=Math.min(minGap,distance(a,o)-a.r-o.r);
 const path=[...b,f.exit];let turns=0,risk=0;
 for(let i=1;i<path.length;i++){let a=path[i-1],z=path[i],dx=z.x-a.x,dy=z.y-a.y,den=dx*dx+dy*dy||1;for(const o of obs){if(o===a||o===z)continue;let t=Math.max(0,Math.min(1,((o.x-a.x)*dx+(o.y-a.y)*dy)/den));if(Math.hypot(o.x-a.x-t*dx,o.y-a.y-t*dy)<o.r+a.r+10)risk++}if(i>1){let p=path[i-2];turns+=1-((a.x-p.x)*dx+(a.y-p.y)*dy)/(distance(p,a)*distance(a,z)||1)}}
 const x={balls:b.length-1,route:f.route,turns:turns/Math.max(1,b.length-1),fixed:hazards.filter(h=>h.kind==='fixed').length,moving:hazards.filter(h=>h.kind!=='fixed').length,walls:walls.length,lasers:walls.filter(w=>w.kind==='laser').length,portals:f.portals.length/2,checkpoints:f.checkpoints.length,zones:f.zones.length,hunter:+!!f.hunter,switcher:+!!f.switcher,free:free/n,narrow:narrow/n,minGap,routeRisk:risk/Math.max(1,b.length),boss:+f.boss,special:b.filter(b=>b.type!==0).length,entrySpecial:+(b[0].type!==0),giantMoving:+(b.some(b=>b.type===14)&&hazards.some(h=>h.kind!=='fixed')),twinMoving:+(b.some(b=>b.type===16)&&hazards.some(h=>h.kind!=='fixed'))};
 for(let i=0;i<22;i++)x['type'+i]=b.filter(b=>b.type===i).length;
 for(const k of ['none','impact','last','clock','dark','twin','gravity','collapse','hunter','switch','sequence','color','chaos','energy','combo','contagion','recycle','perfect'])x['rule_'+k]=+(f.rule===k);
 return x
}
function extract(html,api,records){
 const js=html.match(/<script>([\s\S]*?)<\/script>/)[1];const get=new Function(api.SHIM+js+'\nreturn (l,s,t)=>fieldForSector(l,s,sectorsFor(l),t)')();
 const rows=[];
 for(const d of records)for(const r of d.rows){for(let s=1;s<=r.sectorCount;s++){let a=r.attempts.filter(x=>x.sector===s);if(!a.length)continue;let f=get(r.l,s,a[0].entryType);rows.push({profile:d.profile,level:r.l,sector:s,world:Math.floor((r.l-1)/10)+1,features:features(f),attempts:a.length,failures:a.filter(x=>!x.win).length,firstFail:+!a[0].win,seconds:sum(a.map(x=>x.time)),win:+a.some(x=>x.win),reasons:a.filter(x=>!x.win).map(x=>x.why)})}}
 return rows
}
function associations(rows){
 // within-world and within-profile centering reduces confounding by progression and skill.
 const groups={};for(const r of rows)(groups[r.world+'|'+r.profile]??=[]).push(r);
 const keys=Object.keys(rows[0].features),out=[];
 for(const k of keys){let x=rows.map(r=>r.features[k]);if(new Set(x).size<2)continue;let xx=[],yy=[],tt=[];for(const g of Object.values(groups)){let m=mean(g.map(r=>r.features[k])),f=mean(g.map(r=>r.firstFail)),t=mean(g.map(r=>Math.log1p(r.failures)));for(const r of g){xx.push(r.features[k]-m);yy.push(r.firstFail-f);tt.push(Math.log1p(r.failures)-t)}}
 const pos=rows.filter(r=>r.features[k]>0),neg=rows.filter(r=>r.features[k]===0);
 out.push({factor:k,spearmanFailures:round(spearman(x,rows.map(r=>r.failures))),spearmanTime:round(spearman(x,rows.map(r=>r.seconds))),adjustedFirstFail:round(corr(xx,yy)),adjustedRetries:round(corr(xx,tt)),present:pos.length,absent:neg.length,firstFailPresent:round(mean(pos.map(r=>r.firstFail))),firstFailAbsent:round(mean(neg.map(r=>r.firstFail)))})}
 return out.sort((a,b)=>Math.abs(b.adjustedRetries)-Math.abs(a.adjustedRetries))
}
function aggregate(rows,max=Math.max(0,...rows.map(r=>r.level))){const levels=Array.from({length:max},(_,i)=>{const g=rows.filter(r=>r.level===i+1);return{level:i+1,failures:sum(g.map(r=>r.failures)),attempts:sum(g.map(r=>r.attempts)),seconds:round(sum(g.map(r=>r.seconds))/5),firstFail:round(mean(g.map(r=>r.firstFail)))}});return{levels,associations:associations(rows),rows:rows.length}}
if(typeof module!=='undefined')module.exports={features,extract,associations,aggregate,mean,round};
