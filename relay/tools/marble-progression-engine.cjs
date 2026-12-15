/* Integrate the curriculum into the 3.1.1 game without touching non-career modes. */
function patch(html,curriculum){
 function rep(a,b){if(!html.includes(a))throw Error('Missing '+a.slice(0,100));html=html.replace(a,b)}
 rep("versione 3.1.1 · Balance Beta","versione 3.2.0 · Marble Progression");
 rep("function generate(l,seed,puzzle=false,config={}){",curriculum+"\nfunction generate(l,seed,puzzle=false,config={}){");
 rep("const tune=config.tune||0,hand=!extra&&(l===170||l===200);const n=hand?baseN:Math.max(2,Math.min(extra?9:12,baseN+(tune===2?2:tune===1?1:tune<=-3?-2:tune===-2?-1:0)));","const tune=config.tune||0,hand=!extra&&(l===170||l===200),curr=config.curriculum||null,lesson=curr?marbleLesson(curr.level,config.index):null;const n=curr?curr.types.length:hand?baseN:Math.max(2,Math.min(extra?9:12,baseN+(tune===2?2:tune===1?1:tune<=-3?-2:tune===-2?-1:0)));");
 rep("if(extra)rule=['clock','dark','gravity','hunter'].includes(world[3])&&config.index%2===0?world[3]:'none';","if(extra)rule=['clock','dark','gravity','hunter'].includes(world[3])&&config.index%2===0?world[3]:'none';\n if(curr){if(rule==='twin'&&curr.level<150)rule='last';if(curr.level>=150&&!extra&&rule==='none'&&curr.types.includes(16)&&!lesson)rule='twin';if(lesson&&lesson.age<=2)rule='none';else if(lesson&&['twin','recycle','color'].includes(rule))rule='none';curr.types=marbleRuleRoster(curr.types,rule,curr.level,lesson)}");
 rep("r:marbleRadius(config.entryType||0)/MARBLE_SCALE","r:marbleRadius(config.entryType||0)/(config.curriculum?1:MARBLE_SCALE)");
 rep("  let r=marbleRadius(type)/MARBLE_SCALE;","  if(curr)type=curr.types[i];\n  let r=marbleRadius(type)/(curr?1:MARBLE_SCALE);");
 rep("let p=place(clamp(base+(random()-.5)*(stage<2?32:80),35,325),y,r,12)||randomPlace(r,12);","let p=place(clamp((lesson?.age===0?180+((i%2)?28:-28):base)+(random()-.5)*(lesson?.age===0?16:stage<2?32:80),35,325),y,r,12)||randomPlace(r,12);");
 rep("if(!p)throw Error('Impossibile collocare biglia '+l);","if(!p)throw Error('Impossibile collocare biglia '+l);");
 rep("for(let i=0;i<hc;i++){","if(lesson&&lesson.age<=2)hc=Math.min(hc,lesson.age===0?0:lesson.age===1?2:3);\n for(let i=0;i<hc;i++){");
 rep("let p=randomPlace(kind==='fixed'||kind==='blink'?13:30,13);if(!p)continue;\n  hazards.push({x:p.x,y:p.y,ox:p.x,oy:p.y,r:Math.min(17,11+Math.floor(wi/3)),kind,phase:random()*6.28,visible:true});","const k=lesson?.age===1?'fixed':lesson?.age===2&&i===0?'moving':kind;let p=randomPlace(k==='fixed'||k==='blink'?(curr?17:13):(curr?39:30),13);if(!p)continue;\n  hazards.push({x:p.x,y:p.y,ox:p.x,oy:p.y,r:Math.min(17,11+Math.floor(wi/3)),kind:k,phase:random()*6.28,visible:true});");
 rep("if(boss&&wi<14){const p=randomPlace(33,8);","if(boss&&wi<14&&!(lesson&&lesson.age<=2)){const p=randomPlace(curr?39:33,8);");
 rep("balls[i].type=i%3===0?(l===200?5:1):0;balls[i].r=R/MARBLE_SCALE","if(!curr){balls[i].type=i%3===0?(l===200?5:1):0;balls[i].r=R/MARBLE_SCALE}");
 rep("for(const b of balls)b.r=marbleRadius(b.type);","for(const b of balls)b.r=marbleRadius(b.type);\n if(curr&&hand){for(let i=hazards.length-1;i>=0;i--){const h=hazards[i];if(balls.some(b=>dist(b,h)<b.r+h.r+5||b.type===16&&Math.hypot(W-b.x-h.x,H-b.y-h.y)<b.r+h.r+5))hazards.splice(i,1)}}");
 rep("if(tune>0&&wi>=3){const rng2=","if(tune>0&&wi>=3&&!(lesson&&lesson.age<=2)){const rng2=");
 rep("const route=balls.reduce","if(lesson&&lesson.age<=2){walls.length=0;portals.length=0;zones.length=0;checkpoints.length=0;hunter=null;switcher=null;if(lesson.age===0)hazards.length=0}\n const route=balls.reduce");
 rep("return{level:l,wi,stage,world:world[0],topic:world[1],boss,","return{level:l,wi,stage,world:world[0],topic:world[1],lesson,boss,");
 rep("const f=generate(difficulty,seed,false,{extra,index:s,entryType:type,tune});","const f=generate(difficulty,seed,false,{extra,index:s,entryType:type,tune,curriculum:{level:l,types:campaignMarbles(l,s)}});");
 rep("for(const kind of (FACTOR_PLAN[l+':'+s]||[]))modifyField(f,kind);return f}","if(!(f.lesson&&f.lesson.age<=2))for(const kind of (FACTOR_PLAN[l+':'+s]||[]))modifyField(f,kind);return f}");
 rep("function packCheckpoint(){return {version:3,","function packCheckpoint(){return {version:32,");
 rep("c.version!==3||c.level!==level","c.version!==32||c.level!==level");
 rep("let saved;try{const v3=localStorage.getItem('relay.save.v3');if(v3)saved={...initial,...JSON.parse(v3)};else{const old=JSON.parse(localStorage.getItem('relay.save.v1')||'{}');saved={...initial,...old,legacyMedals:old.medals||{},medals:{},ghosts:{},careerCheckpoint:null}}}catch(e){saved={...initial}}function save(){try{localStorage.setItem('relay.save.v3',JSON.stringify(saved))}catch(e){}}","let saved;try{const v32=localStorage.getItem('relay.save.v3.2');if(v32)saved={...initial,...JSON.parse(v32)};else{const v3=localStorage.getItem('relay.save.v3'),old=JSON.parse(v3||localStorage.getItem('relay.save.v1')||'{}'),legacy={...(old.legacyMedals||{})};for(const [k,m] of Object.entries(old.medals||{}))if(!legacy[k]||(m.stars||0)>(legacy[k].stars||0))legacy[k]=m;saved={...initial,...old,legacyMedals:legacy,medals:Object.fromEntries(Object.entries(old.medals||{}).map(([k,m])=>[k,{stars:m.stars||0,plat:!!m.plat}])),ghosts:{},careerCheckpoint:null}}}catch(e){saved={...initial}}function save(){try{localStorage.setItem('relay.save.v3.2',JSON.stringify(saved))}catch(e){}}");
 rep("if(mode==='career'&&!seenRules.has(field.rule)){","if(mode==='career'&&field.lesson&&field.lesson.age===0){ruleTip='NUOVA BIGLIA · '+TYPES[field.lesson.type].name+' — '+TYPES[field.lesson.type].desc;ruleTipUntil=elapsed+7}else if(mode==='career'&&!seenRules.has(field.rule)){");
 // Explicitly show curriculum theme rather than imply early unlock of old themed marbles.
 rep("field.topic+' · '+ruleText()","(field.lesson?'Apprendimento: '+TYPES[field.lesson.type].name:field.topic)+' · '+ruleText()");
 rep("w[0]+' — '+w[1]","w[0]+' — '+MARBLE_INTRO.map((v,t)=>Math.floor((v-1)/10)===wi?TYPES[t].name:null).filter(Boolean).join(' · ')");
 return html
}
if(typeof module!=='undefined')module.exports={patch};
