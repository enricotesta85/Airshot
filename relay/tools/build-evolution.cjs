function buildEvolution(html,engine){
 const replace=(a,b)=>{if(!html.includes(a))throw Error('Missing '+a.slice(0,100));html=html.replace(a,b)};
 replace('RELAY — Challenge + Training','RELAY — Evolution 100');
 replace('30 BIGLIE · ALLENAMENTO LIBERO','100 BIGLIE · 3 MODALITÀ');
 replace('BIGLIE · 30','BIGLIE · 100');
 replace('versione 5.0.1-beta · Challenge + Training','versione 6.0.0-beta · Evolution 100');
 replace('const totalFields=Array.from({length:CAMPAIGN_MAX},(_,i)=>sectorsFor(i+1)).reduce((a,b)=>a+b,0);','const totalFields=Array.from({length:CAMPAIGN_MAX},(_,i)=>sectorsFor(i+1)).reduce((a,b)=>a+b,0);\n'+engine);
 replace('MARBLE_INTRO.findIndex((v,i)=>i!==0','MARBLE_INTRO.slice(0,30).findIndex((v,i)=>i!==0');
 replace('eligible=MARBLE_INTRO.map','eligible=MARBLE_INTRO.slice(0,30).map');
 replace('p=MARBLE_INTRO.map((v,t)=>','p=MARBLE_INTRO.slice(0,30).map((v,t)=>');
 replace('return challengeField(marbleRelieve(f,relief),l,s);','return evolutionField(marbleRelieve(f,relief),l,s,count);');
 replace("const v50=localStorage.getItem('relay.save.v5.challenge')","const v60=localStorage.getItem('relay.save.v6.evolution'),v50=localStorage.getItem('relay.save.v5.challenge')");
 replace('if(v50)saved={...initial,...JSON.parse(v50)};','if(v60)saved={...initial,...JSON.parse(v60)};else if(v50){const old=JSON.parse(v50);saved={...initial,skin:old.skin||0,legacyMedals:{...old.legacyMedals,...old.medals}};}');
 replace("localStorage.setItem('relay.save.v5.challenge'","localStorage.setItem('relay.save.v6.evolution'");
 replace('version:50,level','version:60,level');replace('c.version!==50','c.version!==60');
 replace("let trainingType=0,trainingNotice=","let trainingVariant='free',trainingCombo=[0,1,2],trainingType=0,trainingNotice=");
 const a=html.indexOf('function trainingField(type){'),b=html.indexOf('function trainingReset(reason){',a);if(a<0||b<0)throw Error('Training missing');
 html=html.slice(0,a)+'function trainingField(type){return evTrainingField(type,trainingVariant,trainingCombo)}\n'+html.slice(b);
 replace(" trainingErrors++;\n active.x=W/2;active.y=H/2;vx=vy=0;activeAge=still=charge=charges=0;heading=oneshot=null;trail=[];particles=[];trainingNotice=reason+' · ripartenza automatica';trainingNoticeUntil=elapsed+3;", " const n=trainingErrors+1;setup();trainingErrors=n;trainingNotice=reason+' · ripartenza automatica';trainingNoticeUntil=elapsed+3;state='running';");
 replace('total=initialBallCount=field.balls.length-1;','total=field.balls.filter(b=>b.state===\'idle\').length;initialBallCount=total;');
 replace('heading=oneshot=null;clearPointer();updateHUD();','heading=oneshot=null;evReset(active);clearPointer();updateHUD();');
 replace("function fail(reason){if(shield)","function fail(reason){if(evCollision(reason))return false;if(shield)");
 replace(" old.state='spent';old.spentAt=roundElapsed;"," evBeforeTransfer(old,b);old.state='spent';old.spentAt=roundElapsed;");
 replace('burst(b.x,b.y,TYPES[b.type].c);navigator.vibrate?.(25);trail=[];updateHUD()','evAfterTransfer(old,b);burst(b.x,b.y,TYPES[b.type].c);navigator.vibrate?.(25);trail=[];updateHUD()');
 replace('function evolutionForce(b){let x=0,y=0;','function evolutionForce(b){let extra=evExtraForce(b),x=extra.x,y=extra.y;');
 replace('return q;\n}\nfunction step(dt){','return evParams(t,a,b,q);\n}\nfunction step(dt){');
 replace(' const r=active.r,rule=field.rule,typ=active.type;',' const previousEV=ev;evTick(dt);if(ev!==previousEV||state!==\'running\')return;\n const r=active.r,rule=field.rule,typ=active.type;\n if(Number.isFinite(field.evDeadline)&&roundElapsed+charges>field.evDeadline){finish(false,\'Tempo settore scaduto\');return}');
 replace("let t=typ===12?[0,1,2,4,11][Math.floor(activeAge/5)%5]:typ;","let t=evMoveType(typ,activeAge,active);if(t===12)t=[0,1,2,4,11][Math.floor(activeAge/5)%5];");
 replace('if(typ>=22){const q=challengeParams(typ,activeAge,active)','if(t>=22){const q=challengeParams(t,activeAge,active)');
 replace(" if(rule==='gravity'){let a=Math.floor(roundElapsed/9)%4*Math.PI/2;"," ({x,y}=evInput(x,y,dt));if(field.evGlobal==='mud')cap*=.75;if(field.evGlobal==='ice'){response*=.7;brake*=.35;}\n if(rule==='gravity'){let a=Math.floor(roundElapsed/9)%4*Math.PI/2;");
 replace("for(const z of field.zones){if(dist(z,active)>z.r)continue;let k=z.kind||'gravity';","for(const z of field.zones){if(!evZoneActive(z)||dist(z,active)>z.r)continue;let k=z.kind||'gravity';if(['lava','seed','echo'].includes(k)&&z.owner!==typ&&phasePower<=0){if(fail('Scia pericolosa'))return;}if(typ===82){ev.zone=k;ev.zoneUntil=roundElapsed+3;}");
 replace(' const force=evolutionForce(active);',' if(typ===94&&field.zones.some(z=>evZoneActive(z)&&dist(z,active)<z.r)){let k=Math.min(.40,activeAge*.04);response*=1-k;cap*=1+k*.5;brake*=1-k*.7;}\n if(typ===82&&ev.zoneUntil>roundElapsed){if(ev.zone===\'ice\')brake*=.5;if(ev.zone===\'mud\')cap*=.8;if(ev.zone===\'boost\')cap*=1.15;if(ev.zone===\'gravity\')[x,y]=[y,-x]}\n const force=evolutionForce(active);');
 replace(' let inset=rule===',' evBoundary(px,py);\n let inset=rule===');
 replace("for(const w of field.walls){if(w.removed||w.kind==='gate'","for(const w of field.walls){if(w.removed||w.evDimensionOff||w.evOffUntil>roundElapsed||w.kind==='laser'&&field.evLaserUntil>roundElapsed||w.kind==='gate'");
 replace("if(!wallCollision(active,w))continue;if(w.kind==='break'","if(!wallCollision(active,w))continue;if(evWallContact(w,speed))continue;if(w.kind==='break'");
 replace('rollMarble(active,dx,dy);',`rollMarble(active,dx,dy);evAfterMove(px,py,dt);if(evClones(active).some(q=>field.walls.some(w=>!w.removed&&!w.evDimensionOff&&!(w.evOffUntil>roundElapsed)&&!(w.kind==='gate'&&switched)&&!(w.kind==='laser'&&(field.evLaserUntil>roundElapsed||Math.sin(roundElapsed*2)<0))&&wallCollision(q,w)))&&phasePower<=0){if(fail('Triade: barriera colpita'))return;}`);
 replace("if(mode!=='training'&&typ===19","if((mode!=='training'||trainingVariant!=='free')&&typ===19");
 replace("for(const h of field.hazards){if(!freeze){","field.hazards=field.hazards.filter(h=>!h.evDestroyed);for(const h of field.hazards){if(h.evDimensionOff){h.visible=false;continue}if(!freeze&&!(h.evFrozenUntil>roundElapsed)){");
 replace('if(h.kind===\'moving\')h.x=',`h.evMotionTime=(h.evMotionTime||0)+dt*(field.motionScale||1)*(typ===94?1+Math.min(.7,activeAge*.08):1);if(h.kind==='moving')h.x=`);
 replace('roundElapsed*1.6*(field.motionScale||1)','h.evMotionTime*1.6');
 html=html.replaceAll('roundElapsed*1.4*(field.motionScale||1)','h.evMotionTime*1.4');
 replace("h.visible=h.kind!=='blink'||Math.sin(roundElapsed*2+h.phase)>-.2","h.visible=typ===87||h.kind!=='blink'||Math.sin(roundElapsed*2+h.phase)>-.2");
 replace("typ===16&&dist(h,twinPoint())<r+h.r)){if(fail('Ostacolo colpito'))return}","typ===16&&dist(h,twinPoint())<r+h.r||evClones(active).some(q=>dist(h,q)<q.r+h.r))){if(evHazardContact(h,speed))continue;if(fail('Ostacolo colpito'))return}");
 replace("let h=field.hunter,d=dist(h,active);","let h=field.hunter,d=dist(h,active),decoy=field.evDecoy&&field.evDecoy.until>roundElapsed?field.evDecoy:active,hd=dist(h,decoy)||1;");
 replace("h.x+=(active.x-h.x)/d*dt*speed;h.y+=(active.y-h.y)/d*dt*speed","const repel=field.zones.some(z=>z.kind==='sentinel'&&evZoneActive(z)&&dist(z,h)<z.r)?-1:1;h.x=clamp(h.x+(decoy.x-h.x)/hd*dt*speed*repel,h.r,W-h.r);h.y=clamp(h.y+(decoy.y-h.y)/hd*dt*speed*repel,h.r,H-h.r)");
 replace("if(['sequence','color','combo'].includes(rule)&&b.order!==Math.min(...field.balls.filter(q=>q.state==='idle').map(q=>q.order)))","if(!(typ===73&&!ev.used)&&['sequence','color','combo'].includes(rule)&&b.order!==Math.min(...field.balls.filter(q=>q.state==='idle').map(q=>q.order)))");
 replace('  transfer(b);break\n }\n if(portalCooldown','  if(!evAllowTransfer(b,speed)){active.x=px;active.y=py;vx=vy=0;continue}if(typ===73)ev.used=true;transfer(b);break\n }\n if(portalCooldown');
 replace('portalCooldown=1.2;burst(active.x,active.y,','portalCooldown=1.2;if(typ===62)[vx,vy]=[-vy,vx];burst(active.x,active.y,');
 replace("if(mode!=='training'&&collected===total&&","if(mode!=='training'&&ev.point>=ev.points.length&&collected===total&&");
 replace(" const training=mode==='training';"," const training=mode==='training';");
 replace("if(training){\n $('levelLabel').textContent='BIGLIA';","if(field.evRank){$('challenge').textContent='S '+field.evRank+'/'+EV_TOTAL+' · D '+field.evDifficulty.toFixed(3)+' · '+(Number.isFinite(field.evDeadline)?Math.max(0,field.evDeadline-roundElapsed-charges).toFixed(1)+'s · ':'')+$('challenge').textContent;}\n if(training){\n $('levelLabel').textContent='BIGLIA';");
 replace("const context=active.type===19?' · Barriere disattivate nel campo vuoto.':[7,8,9,10,13,21].includes(active.type)?' · Gli effetti su altre biglie o ostacoli richiedono la carriera.':'';","const context=trainingVariant==='free'?' · Campo libero':trainingVariant==='ability'?' · Prova abilità':' · Combo';");
 replace("TYPES[trainingType].desc+context;","TYPES[active.type].desc+context+(ev?.points.length?' · Punti '+ev.point+'/'+ev.points.length:'')+(active.type===31||active.type===58?' · '+(ev.cd>0?'Ricarica '+ev.cd.toFixed(1)+'s':'Pronta'):'');");
 replace("$('levelVal').textContent=String(trainingType+1)+'/'+TYPES.length;","$('levelVal').textContent=String(active.type+1)+'/'+TYPES.length;");
 replace("if(spent){ctx.fillStyle='#e2e8f4';","if(!spent){ctx.fillStyle='#ffffff';ctx.font='bold '+Math.max(7,Math.min(10,r*.78))+'px system-ui';ctx.textAlign='center';ctx.fillText(TYPES[b.type].symbol,b.x,b.y+3)}\n if(spent){ctx.fillStyle='#e2e8f4';");
 replace("for(const z of field.zones){let c=({ice:","for(const z of field.zones){if(z.ev&&roundElapsed<z.from){circle(z.x,z.y,z.r,'#ffb04020','#ffb040',1);continue}let c=({lava:'#ff4f30',seed:'#aaff22',echo:'#da99ff',sentinel:'#4499dd',ice:");
 replace("for(const w of field.walls){if(w.removed||w.kind==='gate'","for(const w of field.walls){if(w.removed||w.evDimensionOff||w.evOffUntil>roundElapsed||w.kind==='laser'&&field.evLaserUntil>roundElapsed||w.kind==='gate'");
 replace('for(let h of field.hazards){ctx.globalAlpha=h.visible?1:.18;','for(let h of field.hazards){if(h.evDestroyed)continue;ctx.globalAlpha=h.visible?1:.18;');
 replace("ctx.globalAlpha=1}\ntrail.forEach","ctx.globalAlpha=1;if(active.type===87&&h.kind!=='fixed')circle(h.ox,h.oy,22,null,'#7eff8870',1)}\nfor(const p of ev?.points.slice(ev.point)||[]){circle(p.x,p.y,p.r,'#9b69e522','#ad7aff',2)}if(ev?.guide&&ev.guide.state==='idle')circle(ev.guide.x,ev.guide.y,ev.guide.r+8,null,'#ffd700',2);for(const p of evClones(active))circle(p.x,p.y,p.r,'#e79dff33','#e79dff',2);if(field.evDecoy&&field.evDecoy.until>roundElapsed)circle(field.evDecoy.x,field.evDecoy.y,14,'#b2f5ff33','#b2f5ff');\ntrail.forEach");
 replace("if(field.rule==='dark'){let g=ctx.createRadialGradient(active.x,active.y,45,active.x,active.y,field.stage<4?180:145);","if(field.rule==='dark'||active.type===96){let rr=active.type===88?275:active.type===96?Math.max(75,175-activeAge*9):field.stage<4?180:145;let g=ctx.createRadialGradient(active.x,active.y,35,active.x,active.y,rr);");
 const start=html.indexOf('function trainingMenu(){'),end=html.indexOf('function details(title,body){',start);if(start<0||end<0)throw Error('Menu');
 html=html.slice(0,start)+`function trainingMenu(){
 if(mode==='career'&&field)persistCheckpoint();++waitToken;permissionPending=false;state='menu';field=null;clearPointer();keys={};closeDialog();
 details('TRAINING','<div class="foot"><button id="evFree">FREE</button><button id="evAbility">ABILITY</button><button id="evCombo">COMBO</button></div><p>'+({free:'Campo vuoto: prova il movimento.',ability:'Campo attrezzato per sperimentare la funzione speciale.',combo:'Scegli una biglia iniziale e tre biglie da combinare.'})[trainingVariant]+'</p><input id="evSearch" placeholder="Cerca biglia…" style="width:100%;padding:10px;background:#101a2d;color:white;border:1px solid #26435b;border-radius:8px">'+(trainingVariant==='combo'?'<div id="evComboInputs">'+trainingCombo.map((t,i)=>'<label>Biglia '+(i+2)+'<select data-combo="'+i+'">'+TYPES.map((q,j)=>'<option value="'+j+'" '+(t===j?'selected':'')+'>'+q.name+'</option>').join('')+'</select></label>').join('')+'</div>':'')+'<div class="training-list" id="evList"></div>');
 const render=()=>{let q=($('evSearch').value||'').toUpperCase();$('evList').innerHTML=TYPES.map((t,i)=>({t,i})).filter(({t,i})=>t.name.includes(q)||String(i+1)===q).map(({t,i})=>'<button data-training="'+i+'" class="'+(trainingType===i?'selected':'')+'"><i class="chip" style="--c:'+t.c+'"></i><span><b>'+t.symbol+' · '+t.name+'</b><small>'+t.desc+'</small></span></button>').join('');$('evList').querySelectorAll('[data-training]').forEach(b=>b.onclick=()=>{trainingType=Number(b.dataset.training);start('training',1,true)})};
 for(const [id,v] of [['evFree','free'],['evAbility','ability'],['evCombo','combo']])$(id).onclick=()=>{trainingVariant=v;trainingMenu()};
 $('detailBody').querySelectorAll('[data-combo]').forEach(e=>e.onchange=()=>trainingCombo[+e.dataset.combo]=+e.value);$('evSearch').oninput=render;render();
}
`+html.slice(end);
 replace("if(active.type===20)$('scoreVal').textContent=Math.max(0,19-activeAge).toFixed(1);","if(active.type===20)$('scoreVal').textContent=Math.max(0,19-activeAge).toFixed(1);else if(Number.isFinite(field.evDeadline)||field.rule==='clock'){ $('scoreLabel').textContent='RESTANO';$('scoreVal').textContent=Math.max(0,Math.min(field.evDeadline??Infinity,field.timeLimit??Infinity)-roundElapsed-charges).toFixed(1);}");
 replace("TYPES[active.type].desc+context+(ev?.points.length?","TYPES[active.type].desc+context+(active.type===45&&ev.previous>=0?' · Copia '+TYPES[ev.previous].name:'')+(active.type===84?' · '+(activeAge<4?'Ruotata tra '+(4-activeAge).toFixed(1)+'s':'Ruotata attiva'):'')+(active.type===35?' · prossimo scatto '+(3-activeAge%3).toFixed(1)+'s':'')+(active.type===97?' · fase '+(1+Math.floor(activeAge/3)%2):'')+(active.type===98?' · prossimo: '+(['wind','mud','ice','none'][(['wind','mud','ice','none'].indexOf(field.evGlobal)+1)%4]):'')+(ev?.points.length?");
 // Powers can restore older field state; reset the per-active ability runtime after rewind/recall.
 replace('grace=null;trail=[];snapshots=[]}else if(p===','grace=null;trail=[];snapshots=[];evReset(active)}else if(p===');
 replace('activeAge=0;vx=vy=0;grace=old;trail=[]}}updateHUD()','activeAge=0;vx=vy=0;grace=old;trail=[];evReset(active,old.type)}}updateHUD()');
 return html;
}

module.exports={buildEvolution};
if(require.main===module){const fs=require('node:fs'),path=require('node:path'),root=path.join(__dirname,'..');fs.writeFileSync(path.join(root,'evolution.html'),buildEvolution(fs.readFileSync(path.join(root,'challenge.html'),'utf8'),fs.readFileSync(path.join(__dirname,'evolution-engine.js'),'utf8')));}
