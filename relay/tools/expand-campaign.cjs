/* RELAY 4.0: extend the existing campaign, preserving levels 1–200. */
function patch(html,reliefPlan={"600:5":1,"800:4":1,"800:5":1,"950:2":2,"950:3":2,"950:5":2,"950:6":3,"990:6":2}){
 function rep(a,b){if(!html.includes(a))throw Error('Missing '+a.slice(0,100));html=html.replace(a,b)}
 rep("versione 3.2.0 · Marble Progression","versione 4.0.0 · 1000 Levels");
 rep("const MARBLE_INTRO=", "const CAMPAIGN_MAX=1000;\nconst MARBLE_INTRO=");
 rep("[200,3,7,15,40,35]];","[200,3,7,15,40,35],[300,2,6,12,39,41],[400,2,5,10,37,46],[500,1,4,9,36,50],[600,1,3,8,35,53],[700,1,2,7,34,56],[800,0,2,6,34,58],[900,0,1,5,33,61],[1000,0,0,5,30,65]];");
 rep("const extra=s<count,d=l===200&&extra?[38,58,108,148][s-1]:l,wi=", "const extra=s<count,d=campaignTemplate(l,s,count),wi=");
 rep("const n=!extra&&(d===170||d===200)?base:Math.max(2,Math.min(extra?9:12,base+(tune===2?2:tune===1?1:tune<=-3?-2:tune===-2?-1:0)));","const n=!extra&&(d===170||d===200)?base:Math.max(2,Math.min(extra?9:12,base+(tune===2?2:tune===1?1:tune<=-3?-2:tune===-2?-1:0)));");
 rep("for(let l=1;l<=200;l++){","for(let l=1;l<=CAMPAIGN_MAX;l++){");
 rep("marbleSlotCount(l,s,count,BALANCE_PLAN[l]||0)","marbleSlotCount(l,s,count,campaignTune(l))");
 rep("function sectorsFor(l){if(l<=30)return 1;if(l<=60)return l%2===0?2:1;if(l<=100)return 2;if(l<=140)return l%2===0?3:2;if(l<=180)return 3;if(l<200)return l%2===0?4:3;return 5}","function sectorsFor(l){if(l<=30)return 1;if(l<=60)return l%2===0?2:1;if(l<=100)return 2;if(l<=140)return l%2===0?3:2;if(l<=180)return 3;if(l<200)return l%2===0?4:3;if(l===200)return 5;if(l<=400)return l%10===0?5:4;if(l<=600)return l%2===0?5:4;if(l<=800)return 5;if(l<CAMPAIGN_MAX)return l%2===0?6:5;return 6}");
 rep("const totalFields=Array.from({length:200}","const totalFields=Array.from({length:CAMPAIGN_MAX}");
 // Reuse existing mechanics and deterministic templates; the real level ID is never clamped.
 rep("function fieldForSector(l,s,count,type=0){const extra=s<count;const difficulty=l===200&&extra?[38,58,108,148][s-1]:l;",`const EXTENSION_RELIEF={};
function campaignTemplate(l,s,count){
 if(l<=200)return l===200&&s<count?[38,58,108,148][s-1]:l;
 if(l===CAMPAIGN_MAX&&s===count)return 200;
 const band=Math.floor((l-201)/100),world=Math.floor((l-201)/10)%10,stage=(l-1)%10;
 // Cycle existing advanced mechanics, not duplicate layouts; the level seed stays unique.
 const theme=(world+band*3+(s<count?s-1:0))%10;
 let t=(10+theme)*10+stage+1;
 if(s===count&&t===170)t=160;
 if(s===count&&t===200)t=190;
 return t;
}
function campaignTune(l){if(l<=200)return BALANCE_PLAN[l]||0;return Object.prototype.hasOwnProperty.call(BALANCE_PLAN,l)?BALANCE_PLAN[l]:l<=400?-1:l<=700?0:1}
function extendedField(f,l,s,count){
 if(l<=200)return f;
 const p=(l-201)/799,boss=s===count&&l%10===0;
 f.level=l;f.boss=boss;f.world=boss&&l===CAMPAIGN_MAX?'Singularity':f.world;
 f.bossName=l===CAMPAIGN_MAX&&boss?'The Ultimate Relay':f.bossName;
 // The challenge comes mainly from difficult marbles. Keep safe travel corridors,
 // especially on the mirrored trajectory; do not stack every mechanic at once.
 const path=[...f.balls,f.exit],distance=(q,a,b)=>{let x=b.x-a.x,y=b.y-a.y,t=Math.max(0,Math.min(1,((q.x-a.x)*x+(q.y-a.y)*y)/(x*x+y*y||1)));return Math.hypot(q.x-a.x-t*x,q.y-a.y-t*y)};
 const clearance=h=>{let best=Infinity;for(let i=1;i<path.length;i++){const a=path[i-1],b=path[i],move=h.kind==='fixed'||h.kind==='blink'?0:22;best=Math.min(best,distance(h,a,b)-a.r-h.r-move);if(a.type===16)best=Math.min(best,distance(h,{x:W-a.x,y:H-a.y},{x:W-b.x,y:H-b.y})-a.r-h.r-move)}return best};
 const keep=Math.min(f.hazards.length,Math.floor(2+p*3)+(boss?1:0));
 f.hazards=f.hazards.slice().sort((a,b)=>clearance(b)-clearance(a)).slice(0,keep);
 f.motionScale*=.65+p*.25;f.chaseScale*=.60+p*.25;
 if(f.hunter&&f.rule!=='hunter'&&!boss)f.hunter=null;
 // Limit simultaneous navigation obligations. Preserve existing rules, including clocks,
 // order, portals and mirrored marbles; avoid an energy budget that cannot accommodate detours.
 f.checkpoints=f.checkpoints.slice(0,s<count?0:Math.min(2,1+Math.floor(p*2)));
 if(f.checkpoints.length)modifyField(f,'checkpoint');
 if(p<.65)for(const w of f.walls)if(w.kind==='laser')w.kind='solid';
 f.energy=Math.max(f.energy,f.route*(2.5-p*.35));f.timeLimit=Math.max(f.timeLimit,f.target*(3.3-p*.45));
 if(l===CAMPAIGN_MAX&&s===count){f.rule='combo';f.hunter=null;f.energy=Math.max(f.energy,f.route*2.7)}
 return marbleRelieve(f,EXTENSION_RELIEF[l+':'+s]||0)
}
function fieldForSector(l,s,count,type=0){const extra=s<count;const difficulty=campaignTemplate(l,s,count);`);
 rep("const tune=BALANCE_PLAN[l]||0;const f=generate(difficulty", "const tune=campaignTune(l);const f=generate(difficulty");
 rep("return marbleRelieve(f,MARBLE_RELIEF[l+':'+s]||0)}","return extendedField(marbleRelieve(f,MARBLE_RELIEF[l+':'+s]||0),l,s,count)}");
 html=html.replace("const EXTENSION_RELIEF={};","const EXTENSION_RELIEF="+JSON.stringify(reliefPlan)+";");
 rep("field=sectorMode()?fieldForSector(level,sector,sectorCount,entry.type):generate(difficulty,seed,mode==='puzzle')","field=sectorMode()?fieldForSector(level,sector,sectorCount,entry.type):mode==='zen'&&level>200?fieldForSector(level,1,sectorsFor(level),0):generate(difficulty,seed,mode==='puzzle')");
 // Keep the prior 3.2 save key and checkpoint schema: old levels are unchanged.
 rep("m==='puzzle'?20:200);round=1;","m==='puzzle'?20:CAMPAIGN_MAX);round=1;");
 rep("start('career',clamp(n,1,200),true)","start('career',clamp(n,1,CAMPAIGN_MAX),true)");
 rep("saved.unlocked=Math.min(200,Math.max(saved.unlocked,level+1))","saved.unlocked=Math.min(CAMPAIGN_MAX,Math.max(saved.unlocked,level+1))");
 rep("&&level<200)btn.push","&&level<CAMPAIGN_MAX)btn.push");
 rep("$('skipTest').disabled=level>=200","$('skipTest').disabled=level>=CAMPAIGN_MAX");
 rep("saved.unlocked+' / 200 · '","saved.unlocked+' / '+CAMPAIGN_MAX+' · '");
 rep("+' / 600 stelle · '","+' / '+(CAMPAIGN_MAX*3)+' stelle · '");
 rep("dialog(won?'RELAY COMPLETATO':","dialog(won&&mode==='career'&&level===CAMPAIGN_MAX?'CARRIERA COMPLETATA':won?'RELAY COMPLETATO':");
 const old=html.match(/function levelsMenu\(m='career'\)\{[^\n]*\}/)?.[0];if(!old)throw Error('missing menu');
 html=html.replace(old,`function levelsMenu(m='career',page=Math.floor(((state==='paused'&&testMode?level:saved.unlocked)-1)/100)){
 page=clamp(page,0,9);
 let start=page*100+1,end=Math.min(CAMPAIGN_MAX,start+99);
 const nav='<div class="foot" style="margin-bottom:10px"><button data-page="'+(page-1)+'" '+(page===0?'disabled':'')+'>‹ 100</button><button disabled>'+start+'–'+end+'</button><button data-page="'+(page+1)+'" '+(page===9?'disabled':'')+'>100 ›</button></div><div style="display:flex;gap:8px;margin-bottom:12px"><select id="levelPage" style="flex:1">'+Array.from({length:10},(_,i)=>'<option value="'+i+'" '+(i===page?'selected':'')+'>'+(i*100+1)+'–'+((i+1)*100)+'</option>').join('')+'</select>'+(testMode?'<input id="directLevel" type="number" min="1" max="1000" value="'+level+'" style="width:76px"><button id="directGo">VAI</button>':'')+'</div>';
 const body=Array.from({length:10},(_,i)=>{let wi=page*10+i,first=wi*10+1,theme=wi<20?WORLDS[wi][0]:WORLDS[Math.floor((campaignTemplate(first,1,1)-1)/10)][0],intro=MARBLE_INTRO.map((v,t)=>Math.floor((v-1)/10)===wi?TYPES[t].name:null).filter(Boolean).join(' · ');
 return '<div class="worldhead">'+(wi+1)+' · '+theme+' — '+(intro||(wi>=20?'Maestria '+(wi+1):'Padronanza e combinazioni'))+'</div><div class="levels">'+Array.from({length:10},(_,j)=>{let l=first+j,med=saved.medals[l];return '<button data-level="'+l+'" '+(!testMode&&l>saved.unlocked?'disabled':'')+' class="'+(med?'done':'')+'">'+l+(j===9?' ◆':'')+'<small>'+(med?'★'.repeat(med.stars)+(med.plat?' P':''):sectorsFor(l)+' C')+'</small></button>'}).join('')+'</div>'}).join('');
 details('LIVELLI · '+(testMode?'TEST':'CARRIERA'),nav+body);const el=$('detailBody');el.querySelectorAll('[data-level]').forEach(b=>b.onclick=()=>start(m,Number(b.dataset.level)));el.querySelectorAll('[data-page]').forEach(b=>b.onclick=()=>levelsMenu(m,+b.dataset.page));$('levelPage').onchange=e=>levelsMenu(m,+e.target.value);if(testMode)$('directGo').onclick=()=>jumpLevel(+($('directLevel').value)||1)
}`);
 return html
}
if(typeof module!=='undefined')module.exports={patch};
