/* RELAY Evolution 100 — catalog, deterministic sector pressure and ability engine.
   This source is embedded into evolution.html. IDs are zero-based, UI numbers one-based. */
const EV_CATALOG=[
['DIESEL','#808000','Parte lentamente e accelera finché si muove.',1],
['JET','#00bfff','Scatta con inclinazione decisa; ricarica visibile.',2],
['FRENO','#b22222','Frenata quasi istantanea senza inclinazione.',1],
['BINARIO','#708090','Si muove su un solo asse alla volta.',3],
['SERPENTINA','#4f7942','Traiettoria ondulata da compensare.',3],
['SISMICA','#a0522d','Piccoli scatti periodici preannunciati.',3],
['BISTABILE','#f5f5f5','Alterna fisica leggera e pesante.',3],
['LAVA','#cf1020','Lascia scie calde pericolose per le biglie successive.',4],
['COLLA','#eaa221','Lascia zone appiccicose rallentanti.',2],
['OLIO','#004c54','Lascia zone scivolose con poca aderenza.',3],
['ACIDA','#b0ff00','Corrode le barriere distruttibili al contatto.',1],
['SEMINATRICE','#7cfc00','Lascia semi che maturano in ostacoli temporanei.',4],
['TORNADO','#b8c6cc','Lascia vortici che deviano i passaggi successivi.',3],
['BONIFICATRICE','#98fb98','Cancella le scie artificiali vicine.',1],
['CONTAGIOSA','#7fff00','Trasmette un’inversione orizzontale temporanea alla prossima biglia.',4],
['MIMETICA','#c2b280','Riproduce il movimento della biglia precedente.',3],
['GEMMATRICE','#ff7f50','Genera fino a due nuovi obiettivi in posizioni libere.',4],
['SCAMBIATRICE','#9966cc','Scambia due biglie inattive di raggio compatibile.',3],
['IPNOTICA','#bf00ff','Fa orbitare le biglie inattive vicine.',3],
['RIDUTTRICE','#9acd32','Riduce temporaneamente le biglie esaurite vicine.',1],
['GONFIANTE','#ffc1cc','Aumenta temporaneamente le biglie esaurite, solo se c’è spazio.',3],
['DEMOLITRICE','#ff8c00','Distrugge un ostacolo statico con un impatto deciso.',1],
['SPAZZATRICE','#0047ab','Devia gli ostacoli mobili vicini.',2],
['GLACIALE','#d6f5ff','Congela gli ostacoli dinamici vicini.',1],
['CALAMITÀ','#301934','Attrae gli ostacoli mobili nelle vicinanze.',4],
['DISGREGATRICE','#c0c0c0','Divide un ostacolo fisso in due più piccoli se c’è spazio.',3],
['DISARMANTE','#89cff0','Spegne temporaneamente i laser vicini.',1],
['ARCHITETTA','#d4c16b','Ruota le barriere predisposte se la nuova posizione è libera.',3],
['QUANTUM','#8f00ff','Balzo breve su inclinazione decisa verso spazio libero.',3],
['SPECCHIO','#bcc6cc','Attraversa i bordi e ricompare sul lato opposto se libero.',3],
['TUNNEL','#654321','Scava un varco in una parete solida durante uno scatto.',2],
['PORTATRICE','#ff00ff','Crea due portali temporanei tra attivazione e trasferimento.',3],
['DISTORSIONE','#8a2be2','Esce dai portali con velocità ruotata di 90 gradi.',3],
['SINGOLARITÀ','#171020','Da esaurita esercita attrazione gravitazionale.',4],
['ANCORATA','#000080','Una forza crescente la richiama al punto di attivazione.',4],
['CRONOFAGA','#9b111e','Gli urti non letali consumano tempo nei settori a tempo.',3],
['CRONOBONUS','#ffe135','Aggiunge 4 secondi al trasferimento.',1],
['METRONOMO','#fffff0','Alterna movimento e pausa obbligatoria.',3],
['RETROCESSA','#191970','Ogni 5 secondi torna a una posizione recente, se libera.',4],
['STASI','#b0e0e6','Fermandosi congela gli ostacoli per un breve intervallo.',1],
['ECO TEMPORALE','#c8a2c8','Lascia un’eco ritardata della traiettoria che diventa pericolosa.',4],
['RITARDATA','#b57edc','Esegue i comandi con 0,28 secondi di ritardo.',4],
['COMANDANTE','#daa520','Indica il prossimo obiettivo da raggiungere.',3],
['RIBELLE','#880808','Consente una deviazione dall’ordine obbligatorio.',1],
['CHIAVE','#ffd700','Apre i cancelli nelle vicinanze.',1],
['GIUDICE','#e5e4e2','Trasferisce solo con velocità d’impatto moderata.',3],
['CUSTODE','#228b22','Richiede il passaggio da un punto guida prima del trasferimento.',3],
['MINIMALISTA','#d3d3d3','Ha un budget di distanza fino al prossimo trasferimento.',4],
['RITUALISTA','#800080','Richiede due punti guida in sequenza prima del trasferimento.',4],
['MUTANTE','#39ff14','Cambia fisica a ogni urto contro un bordo.',4],
['EVOLUTIVA','#5d8aa8','Migliora accelerazione e precisione con i checkpoint.',1],
['INSTABILE','#eed202','Varia periodicamente dimensione e collisione.',4],
['ADATTIVA','#30d5c8','Conserva per 3 secondi l’ultimo effetto di terreno.',2],
['PRISMATICA','#ff66cc','La fisica varia con la velocità raggiunta.',3],
['BOZZOLO','#fffdd0','Dopo 4 secondi assume una fisica preannunciata.',3],
['COMPRESSA','#003153','Si restringe accelerando e si espande rallentando.',3],
['SCUDATA','#0f52ba','Assorbe una collisione normalmente fatale.',1],
['RADAR','#32cd32','Rivela ostacoli invisibili e traiettorie dinamiche.',1],
['LANTERNA','#ffd580','Aumenta la visibilità nel buio.',1],
['OLOGRAFICA','#b2f5ff','Lascia un’esca che distrae l’inseguitore.',2],
['CORTOCIRCUITO','#7df9ff','Spegne tutti i laser per alcuni secondi al trasferimento.',1],
['PURIFICATRICE','#eaf6ff','Neutralizza gli effetti ambientali negativi vicini.',1],
['SENTINELLA','#4682b4','Lascia un campo che respinge l’inseguitore.',2],
['TRIADE','#f0ffff','Tre sfere a 120 gradi, tutte vulnerabili.',4],
['ENTROPIA','#590d22','Accelera progressivamente gli ostacoli durante l’uso.',4],
['SUPERNOVA','#ffae42','Onda d’urto al trasferimento e zona accelerante.',3],
['ECLISSI','#21152c','Riduce progressivamente il raggio visibile.',4],
['DIMENSIONALE','#6455ff','Alterna due gruppi di ostacoli e barriere.',4],
['DOMINIO','#b8860b','Al trasferimento alterna un effetto ambientale globale.',4],
['OMEGA','#101018','Combina fisica estrema e zone di distorsione.',4]
];
EV_CATALOG.forEach(([name,c,desc,rank],i)=>TYPES.push({name,c,desc,rank,symbol:(i+31).toString()}));
TYPES.forEach((t,i)=>{t.symbol=String(i+1);t.rank=t.rank??(MARBLE_CLASS[i]||0)});
const EV_ORDER=[32,40,43,51,53,56,66,74,86,87,88,91,30,31,38,49,52,60,69,80,82,89,90,92,33,34,36,39,42,45,47,50,55,57,58,59,61,62,65,67,72,75,76,83,84,85,35,37,41,44,46,48,54,63,64,68,70,71,77,78,79,81,93,94,95,96,97,98,99];
/* All original unlock levels are retained; introduce new effects throughout the campaign. */
const EV_UNLOCK={};const evReserved=new Set(MARBLE_INTRO);
const evOrdered=[...new Set([...EV_ORDER,...Array.from({length:70},(_,i)=>i+30)])];
evOrdered.forEach((id,i)=>{let l=i<30?11+Math.round(i*89/29):101+Math.round((i-30)*799/39);while(evReserved.has(l))l++;evReserved.add(l);EV_UNLOCK[id]=l;});
for(let i=30;i<100;i++){MARBLE_INTRO[i]=EV_UNLOCK[i];MARBLE_CLASS[i]=TYPES[i].rank;MARBLE_WEIGHT[i]=3;MARBLE_DIFFICULTY[i]=1+2*TYPES[i].rank;}
const EV_OFFSETS=[0];for(let l=1;l<=CAMPAIGN_MAX;l++)EV_OFFSETS[l]=EV_OFFSETS[l-1]+sectorsFor(l);
const EV_TOTAL=EV_OFFSETS.at(-1),EV_TUNING=/*SECTOR_TUNING*/{};
let evDiagnosticTune=null;
function evEffortTarget(rank){return 4.5+38*(rank-1)/(EV_TOTAL-1)}
function evRank(l,s){return EV_OFFSETS[l-1]+s}
function evPressure(l,s){return (evRank(l,s)-1)/(EV_TOTAL-1)}
function evDifficulty(l,s){return 1+99*evPressure(l,s)}
function evFree(f,p,r=R,ignore=null){
 return Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.x>=r+3&&p.x<=W-r-3&&p.y>=r+3&&p.y<=H-r-3&&
 f.balls.every(b=>b===ignore||dist(p,b)>r+b.r+4)&&f.hazards.every(h=>h===ignore||dist(p,h)>r+h.r+5)&&f.walls.every(w=>w===ignore||w.removed||!wallCollision({x:p.x,y:p.y,r:r+3},w))&&
 (f.exit===null||dist(p,f.exit)>r+f.exit.r+3)&&f.checkpoints.every(c=>dist(p,c)>r+c.r+3)&&f.portals.every(c=>c===ignore||dist(p,c)>r+c.r+3)&&(!f.switcher||dist(p,f.switcher)>r+f.switcher.r+3);
}
function evSpot(f,x,y,r=R,ignore=null){
 for(let ring=0;ring<=5;ring++)for(let j=0;j<(ring?12:1);j++){
  const a=j*Math.PI/6,p={x:clamp(x+ring*18*Math.cos(a),r+4,W-r-4),y:clamp(y+ring*18*Math.sin(a),r+4,H-r-4)};
  if(evFree(f,p,r,ignore))return p;
 }return null;
}
function evZone(f,b,kind,r=27,duration=8,delay=0){
 if(f.zones.filter(z=>z.ev).length>=24)return;
 f.zones.push({x:b.x,y:b.y,r,kind,ev:true,from:roundElapsed+delay,until:roundElapsed+delay+duration,owner:b.type});
}
function evHazard(f,x,y,kind='fixed',r=12){const p=evSpot(f,x,y,r+((kind==='moving'||kind==='rotating')?23:0));if(!p)return null;
 if(f.balls.some(b=>b.type===16&&Math.hypot(W-b.x-p.x,H-b.y-p.y)<b.r+r+24))return null;
 const h={...p,ox:p.x,oy:p.y,r,kind,phase:0,visible:true};f.hazards.push(h);return h;}
function evWall(f,x,y,kind='solid'){const p=evSpot(f,x,y,35);if(!p)return null;const w={x:p.x-30,y:p.y-5,w:60,h:10,kind,evRotatable:true};f.walls.push(w);return w;}
function evPortalPair(f,a,b){if(f.portals.length)return false;const p=evSpot(f,a.x,a.y,12),q=p&&evSpot(f,b.x,b.y,12);if(!p||!q||dist(p,q)<70)return false;f.portals=[{...p,r:12},{...q,r:12}];return true}
function evFixtures(f,t){
 if([40,51,55,56,57,60,74,90,97].includes(t)&&!f.walls.length)evWall(f,100,270,t===40?'break':[56,90].includes(t)?'laser':t===74?'gate':'solid');
 if([51,52,53,54,55,69,87,94,95,97].includes(t)&&!f.hazards.length)evHazard(f,260,280,[51,55,97].includes(t)?'fixed':'moving');
 if([51,55,86,97].includes(t)&&!f.hazards.some(h=>h.kind==='fixed'))evHazard(f,75,300,'fixed');
 if([52,53,54,69,87,94].includes(t)&&!f.hazards.some(h=>h.kind==='moving'||h.kind==='rotating'))evHazard(f,260,340,'moving');
 if(t===40&&!f.walls.some(w=>w.kind==='break'))evWall(f,90,210,'break');
 if([56,90].includes(t)&&!f.walls.some(w=>w.kind==='laser'))evWall(f,270,240,'laser');
 if(t===74&&!f.walls.some(w=>w.kind==='gate'))evWall(f,70,260,'gate');
 if(t===57)for(const w of f.walls)w.evRotatable=true;
 if(t===62&&!f.portals.length)evPortalPair(f,{x:60,y:200},{x:300,y:400});
 if([43,82,91,94].includes(t)&&!f.zones.length){const p=evSpot(f,90,300,30);if(p)f.zones.push({...p,r:30,kind:t===43?'mud':'ice',...(t===43?{ev:true,from:0,until:Infinity,owner:38}:{})})}
 if(t===87&&!f.hazards.some(h=>h.kind==='blink'))evHazard(f,90,175,'blink');
 if([89,92].includes(t)&&!f.hunter){const p=evSpot(f,290,90,14);if(p)f.hunter={...p,r:13}}
 if(t===80&&!f.checkpoints.length){const p=evSpot(f,220,280,12);if(p)f.checkpoints.push({...p,r:12,after:0,done:false})}
 if(t===88)f.rule='dark';
 if(t===65||t===66){f.rule='clock';f.timeLimit=Number.isFinite(f.timeLimit)?Math.max(35,f.timeLimit):35}
 if(t===73&&f.rule==='none')f.rule='sequence';
 if(t===46&&['twin','last','recycle'].includes(f.rule))f.rule='sequence';
}
function evCompatible(f,t){
 if(t===40)return f.walls.some(w=>w.kind==='break');if([56,90].includes(t))return f.walls.some(w=>w.kind==='laser');if(t===74)return f.walls.some(w=>w.kind==='gate');if([57,60].includes(t))return f.walls.length>0;
 if(t===46)return !['twin','last','recycle'].includes(f.rule);
 if([51,55].includes(t))return f.hazards.some(h=>h.kind==='fixed');
 if([52,53,54,69,87,94].includes(t))return f.hazards.some(h=>h.kind!=='fixed');
 if(t===62)return f.portals.length===2;
 if([65,66].includes(t))return f.rule==='clock'||Number.isFinite(f.evDeadline);
 if(t===73)return ['sequence','color','combo'].includes(f.rule);
 if(t===80)return f.checkpoints.length>0;
 if([82,91].includes(t))return f.zones.length>0;
 if(t===88)return f.rule==='dark';
 if([89,92].includes(t))return !!f.hunter;
 if(t===97)return f.hazards.length+f.walls.length>=2;
 return true;
}
function evTuneRoute(f,l,adjust){
 const protectedType=b=>b.type===16||MARBLE_INTRO[b.type]===l||f.lesson&&b.type===f.lesson.type||f.rule==='recycle'&&b.order===1;
 if(adjust<=-3){
  for(let k=0;k<Math.min(3,Math.floor(-adjust/3))&&f.balls.length>3;k++){
   let candidates=f.balls.slice(1).map((b,j)=>({b,i:j+1})).filter(({b,i})=>!protectedType(b)&&i<f.balls.length-1);
   candidates.sort((a,b)=>{const detour=i=>dist(f.balls[i-1],f.balls[i])+dist(f.balls[i],f.balls[i+1])-dist(f.balls[i-1],f.balls[i+1]);return detour(b.i)-detour(a.i)});
   if(!candidates.length)break;f.balls.splice(candidates[0].i,1);
  }
 }else if(adjust>=3){
  const n=Math.min(3,Math.floor(adjust/3));for(let k=0;k<n&&f.balls.length<13;k++){
   let p=evSpot(f,k%2?70:290,420-k*125,R);
   if(!p)break;f.balls.splice(f.balls.length-1,0,{...p,type:0,r:R,state:'idle',order:0,id:0});
  }
 }
 for(let i=1;i<f.balls.length;i++){f.balls[i].order=i;f.balls[i].id=i}
 for(const c of f.checkpoints)c.after=clamp(c.after,0,Math.max(1,f.balls.length-2));
 f.route=f.balls.reduce((n,b,i)=>n+(i?dist(b,f.balls[i-1]):0),0)+dist(f.balls.at(-1),f.exit)+130*f.checkpoints.length;
}
function evolutionField(f,l,s,count){
 const rank=evRank(l,s),p=evPressure(l,s),adjust=evDiagnosticTune??(EV_TUNING[rank]||0);
 f.evRank=rank;f.evDifficulty=evDifficulty(l,s);f.evTargetEffort=evEffortTarget(rank);
 f.evDeadline=Infinity;f.evGlobal='none';f.evLaserUntil=0;f.evAdjustment=adjust;
 // The only continuous progression variable is global sector ordinal, not level or boss.
 f.motionScale=(.85+1.15*p)*Math.exp(adjust*.07);
 f.chaseScale=(.70+.85*p)*Math.exp(adjust*.07);
 if(rank>15&&!(f.lesson&&f.lesson.age===0)){
  const desired=clamp(Math.floor(1+6*p+Math.min(1,rank/120)+Math.max(0,adjust)*.65),0,9);
  while(f.hazards.length<desired){const n=f.hazards.length;modifyField(f,'addFixed');if(f.hazards.length===n)break}
 }
 const newIntro=s===1?evOrdered.find(t=>EV_UNLOCK[t]===l):undefined;
 if(adjust<0&&newIntro===undefined){const keep=Math.max(0,f.hazards.length+Math.ceil(adjust*.65));f.hazards=f.hazards.slice(0,keep);if(adjust<=-5&&f.rule!=='twin')f.checkpoints=f.checkpoints.slice(0,1);}
 const available=evOrdered.filter(t=>EV_UNLOCK[t]<=l&&evCompatible(f,t));
 const ratio=Math.min(.83,.12+1.15*p+Math.min(.22,l/450));
 const rnd=rng(f.seed^0x6e370f91);
 // Keep original protected slots and original tutorial; new types are same nominal radius.
 const candidates=f.balls.slice(1).filter(b=>b.type!==16&&!(f.rule==='recycle'&&b.order===1)&&!(f.lesson&&b.order===1));
 for(const b of candidates){
  if(!available.length||rnd()>ratio)continue;
  const maxRank=Math.min(4,1+Math.floor(p*4+l/220));
  const pool=available.filter(t=>TYPES[t].rank<=maxRank);if(!pool.length)continue;
  const t=pool[Math.floor(rnd()*pool.length)];
  // Prefer one copy per sector, to avoid stacking the same disruptive effect.
  if(!f.balls.some(q=>q.type===t)){b.type=t;b.r=marbleRadius(t);}
 }
 if(newIntro!==undefined){const b=f.balls.slice(1).find(b=>b.type!==16&&!(f.rule==='recycle'&&b.order===1))||f.balls[1];if(b){b.type=newIntro;b.r=R;f.lesson={type:newIntro,age:0};evFixtures(f,newIntro)}}
 evTuneRoute(f,l,adjust);
 // Route-relative deadline applies to every later sector, not to Training.
 // Relative slack decreases continuously; raw seconds differ with route length.
 const n=f.balls.length-1,baseSeconds=3+f.route/145+n*.40+f.checkpoints.length*1.1;
 f.evSlack=(2.72-1.22*p)*Math.exp(-adjust*.095);
 if(rank>=15)f.evDeadline=Math.max(7,baseSeconds*f.evSlack);
 if(f.rule==='clock')f.timeLimit=Math.max(f.timeLimit*.75,f.evDeadline===Infinity?45:f.evDeadline);
 f.target=Math.max(5,Math.round(baseSeconds*(1.85-.40*p)));
 if(f.rule==='color')f.rule='sequence';
 if(f.rule==='twin'&&f.balls.at(-1).type!==16){f.rule='last';}
 return f;
}
let ev=null;
function evReset(b,previous=-1){
 ev={origin:{x:b.x,y:b.y},previous,age:0,distance:0,trailDistance:0,lastWall:wallHits,cd:0,pulse:0,history:[],historyClock:0,delay:[],points:[],point:0,mut:0,used:false,inheritedUntil:0,zone:null,zoneUntil:0,baseRadius:marbleRadius(b.type),lastSpeed:0,guide:null,lastEvent:0,shield:b.type===86,previousInput:{x:0,y:0}};
 if([76,78].includes(b.type)&&!(mode==='training'&&trainingVariant==='free')){
  const sign=b.x<W/2?1:-1;for(let i=0;i<(b.type===78?2:1);i++){const p=evSpot(field,b.x+sign*(55+i*40),clamp(b.y-45-i*35,70,490),10,b);if(p)ev.points.push({...p,r:15})}
 }
 if(b.type===45&&mode==='training'&&trainingVariant==='ability'&&previous<0)ev.previous=1;
 if(b.type===72)ev.guide=evNext();
}
function evNext(){const list=field.balls.filter(b=>b.state==='idle');if(['sequence','color','combo'].includes(field.rule))return list.sort((a,b)=>a.order-b.order)[0]||null;const safe=['last','twin'].includes(field.rule)&&list.length>1?list.filter(b=>b.order!==initialBallCount):list;return safe.sort((a,b)=>dist(active,a)-dist(active,b))[0]||null}
function evMoveType(t,a,b){
 if(!ev)return t;
 if(t===45)return ev.previous>=0&&ev.previous!==45&&([64,80,83,99].includes(ev.previous)||ev.previous<37)?ev.previous:0;
 if(t===79)return [0,1,2,4,11,22,25][ev.mut%7];
 if(t===84)return a<4?0:4;
 return t;
}
function evParams(t,a,b,q){
 if(t===30){q.cap=100+Math.min(340,(ev?.pulse||0)*105);q.response=4}
 if(t===31&&ev?.cd>1.72){q.cap=530;q.response=12}
 if(t===32){q.brake=24;q.response=8}
 if(t===34){q.angle=.55*Math.sin(a*4.2)}
 if(t===36){q.response=Math.floor(a/2.5)%2?2.5:9;q.brake=Math.floor(a/2.5)%2?1.6:10;q.cap=Math.floor(a/2.5)%2?280:420}
 if(t===64&&ev){let d=dist(b,ev.origin);if(d>50){q.dx=(ev.origin.x-b.x)/d*Math.min(.68,(d-50)/170);q.dy=(ev.origin.y-b.y)/d*Math.min(.68,(d-50)/170)}}
 if(t===80){let n=field.checkpoints.filter(c=>c.done).length;q.response=6.2+n*1.5;q.brake=7.5+n*2;}
 if(t===83){q.angle=(ev?.lastSpeed||0)>200?Math.PI/2:(ev?.lastSpeed||0)>90?-.40:0;}
 if(t===99){q.angle=Math.PI*.70*Math.sin(a*1.7);q.cap=350+150*Math.sin(a*2.7);q.dx=.32*Math.sin(a*1.1);q.dy=.24*Math.cos(a*1.2);q.brake=3.0;}
 return q;
}
function evNotice(msg){if(mode==='training'){trainingNotice=msg;trainingNoticeUntil=elapsed+2.5}else{ruleTip=msg;ruleTipUntil=elapsed+2.5}}
function evTick(dt){
 if(!ev)return;const t=active.type;ev.cd=Math.max(0,ev.cd-dt);ev.age+=dt;
 field.zones=field.zones.filter(z=>!z.ev||z.until>roundElapsed);
 if(field.evPortalUntil&&field.evPortalUntil<=roundElapsed){field.portals=[];field.evPortalUntil=0}
 for(const b of field.balls){if(b.evResizeUntil&&b.evResizeUntil<roundElapsed){const r=marbleRadius(b.type);if(r<=b.r||evFree(field,b,r,b)){b.r=r;b.evResizeUntil=0}}}
 ev.historyClock+=dt;if(ev.historyClock>=.10){ev.historyClock=0;ev.history.push({x:active.x,y:active.y});if(ev.history.length>40)ev.history.shift()}
 if(t===68&&ev.age>=5&&ev.history.length>=20){ev.age=0;const p=ev.history[ev.history.length-20];if(evFree(field,p,active.r,active)){active.x=p.x;active.y=p.y;vx=vy=0;burst(p.x,p.y,TYPES[t].c)}}
 if(t===35&&Math.floor(activeAge/3)>ev.lastEvent){ev.lastEvent=Math.floor(activeAge/3);const p={x:active.x+18*Math.cos(ev.lastEvent*2.4),y:active.y+18*Math.sin(ev.lastEvent*2.4)};if(evFree(field,p,active.r,active)){active.x=p.x;active.y=p.y}}
 if(t===81||t===85){let r=t===81?R*(1+.36*Math.sin(activeAge*2)):R*(1.28-.58*Math.min(1,Math.hypot(vx,vy)/300));if(r<=active.r||evFree(field,active,r,active))active.r=r}
 if(t===48){for(const b of field.balls){if(b.state!=='idle')continue;let d=dist(active,b);if(d>35&&d<105){let p={x:b.x-(b.y-active.y)*dt*.42,y:b.y+(b.x-active.x)*dt*.42};if(evFree(field,p,b.r,b)){b.x=p.x;b.y=p.y}}}}
 if([52,53,54,56,57,69,74,87,89,91,94,97].includes(t)&&ev.cd<=0){
  ev.cd=.15;
  if(t===53||t===69&&Math.hypot(vx,vy)<18)for(const h of field.hazards)if(t===69||dist(h,active)<115)h.evFrozenUntil=roundElapsed+.7;
  if(t===52||t===54)for(const h of field.hazards){if(h.kind==='fixed')continue;let d=dist(h,active);if(d<115&&d>8){let sign=t===52?-1:1,p={x:h.ox+sign*(active.x-h.x)/d*2,y:h.oy+sign*(active.y-h.y)/d*2};if(evFree(field,p,h.r+24,h)){h.ox=p.x;h.oy=p.y}}}
  if(t===56)for(const w of field.walls)if(w.kind==='laser'&&Math.hypot(w.x+w.w/2-active.x,w.y+w.h/2-active.y)<95)w.evOffUntil=roundElapsed+2;
  if(t===57)for(const w of field.walls){if(w.removed||w.evRotated||!w.evRotatable||Math.hypot(w.x+w.w/2-active.x,w.y+w.h/2-active.y)>70)continue;const q={...w,x:w.x+(w.w-w.h)/2,y:w.y+(w.h-w.w)/2,w:w.h,h:w.w};if(field.balls.every(b=>!wallCollision({...b,r:b.r+10},q))&&field.hazards.every(h=>!wallCollision({...h,r:h.r+24},q))&&field.checkpoints.every(c=>!wallCollision(c,q))&&field.portals.every(c=>!wallCollision(c,q))&&(!field.exit||!wallCollision(field.exit,q))){Object.assign(w,q,{evRotated:true});}}
  if(t===74)for(const w of field.walls)if(w.kind==='gate'&&Math.hypot(w.x+w.w/2-active.x,w.y+w.h/2-active.y)<95){switched=true;w.removed=true}
  if(t===89&&!ev.used){ev.used=true;field.evDecoy={...ev.origin,until:roundElapsed+6};}
  if(t===91)field.zones=field.zones.filter(z=>dist(z,active)>70||z.kind==='boost');
 }
 if(ev.points[ev.point]&&dist(active,ev.points[ev.point])<active.r+ev.points[ev.point].r){ev.point++;evNotice('Punto guida '+ev.point+'/'+ev.points.length)}
 if(t===77&&ev.distance>Math.max(240,(field.route||500)/Math.max(1,total)*2.5)&&!(mode==='training'&&trainingVariant==='free')){if(fail('Distanza biglia esaurita'))return}
 if(t===97){const phase=Math.floor(activeAge/3)%2;for(let i=0;i<field.hazards.length;i++){const h=field.hazards[i];h.evDimensionOff=i%2!==phase||h.evDimensionOff&&dist(active,h)<active.r+h.r+5}for(let i=0;i<field.walls.length;i++){const w=field.walls[i];w.evDimensionOff=i%2!==phase||w.evDimensionOff&&wallCollision({...active,r:active.r+3},w)}}
 else{for(const h of field.hazards)h.evDimensionOff=false;for(const w of field.walls)w.evDimensionOff=false}
}
function evInput(x,y,dt){
 if(!ev)return{x,y};const t=active.type,m=Math.hypot(x,y);
 ev.pulse=m>.12?Math.min(3,ev.pulse+dt):Math.max(0,ev.pulse-dt*2);
 if(t===33){if(Math.abs(x)>Math.abs(y))y=0;else x=0}
 if(t===67&&activeAge%2.1>1.45)x=y=0;
 if(t===71){ev.delay.push({x,y});const n=Math.round(.28/dt);if(ev.delay.length>n){const p=ev.delay.shift();x=p.x;y=p.y}else x=y=0;}
 if(t===31&&m>.87&&ev.cd===0&&Math.hypot(ev.previousInput.x,ev.previousInput.y)<.8){ev.cd=2;vx=x*530;vy=y*530;evNotice('JET');}
 if(t===58&&m>.88&&ev.cd===0&&Math.hypot(ev.previousInput.x,ev.previousInput.y)<.8){ev.cd=2.8;const p={x:active.x+x*62,y:active.y+y*62};if(evFree(field,p,active.r,active)){active.x=p.x;active.y=p.y;burst(p.x,p.y,TYPES[t].c)}}
 if(t===60&&m>.82&&ev.cd===0){const w=field.walls.find(w=>!w.removed&&w.kind!=='laser'&&wallCollision({x:active.x+x*26,y:active.y+y*26,r:active.r},w));if(w){const p={x:active.x+x*72,y:active.y+y*72};if(evFree(field,p,active.r,active)){active.x=p.x;active.y=p.y;ev.cd=3;burst(p.x,p.y,TYPES[t].c)}}}
 if(ev.inheritedUntil>roundElapsed)x=-x;
 if(t===98&&field.evGlobal==='invert')x=-x;
 if(field.evGlobal==='wind')x+=.18;
 ev.previousInput={x,y};return{x,y};
}
function evBoundary(px,py){
 if(!ev||active.type!==59)return;let p={x:active.x,y:active.y},r=active.r,changed=false;
 if(p.x<r){p.x=W-r-4;changed=true}else if(p.x>W-r){p.x=r+4;changed=true}
 if(p.y<r){p.y=H-r-4;changed=true}else if(p.y>H-r){p.y=r+4;changed=true}
 if(changed&&evFree(field,p,r,active)){active.x=p.x;active.y=p.y;}
}
function evAfterMove(px,py,dt){
 if(!ev)return;const t=active.type,delta=Math.hypot(active.x-px,active.y-py);ev.distance+=delta;ev.trailDistance+=delta;ev.lastSpeed=Math.hypot(vx,vy);
 if(wallHits>ev.lastWall){if(t===65)charges+=(wallHits-ev.lastWall)*1.5;if(t===79)ev.mut+=wallHits-ev.lastWall;ev.lastWall=wallHits;}
 if(mode==='training'&&trainingVariant==='free')return;
 if(ev.trailDistance>=60&&[37,38,39,41,42,70,99].includes(t)){ev.trailDistance=0;const p=ev.history[Math.max(0,ev.history.length-6)]||{x:px,y:py};const kind=({37:'lava',38:'mud',39:'ice',41:'seed',42:'orbit',70:'echo',99:'chaos'})[t];if(field.balls.every(b=>b===active||dist(b,p)>b.r+34)&&(!field.exit||dist(p,field.exit)>50))evZone(field,{...p,type:t},kind,22,7,t===41?2:t===70?1.5:0);}
 if(t===43||t===91)field.zones=field.zones.filter(z=>dist(z,active)>65||t===43&&!z.ev);
}
function evWallContact(w,speed){if(!ev)return false;
 if(active.type===40&&w.kind==='break'){w.evCorrosion=(w.evCorrosion||0)+1/120;if(w.evCorrosion>.23){w.removed=true;return true}}
 if(active.type===56&&w.kind==='laser'){w.evOffUntil=roundElapsed+2;return true}
 return false;
}
function evHazardContact(h,speed){
 if(!ev)return false;
 if(active.type===51&&!ev.used&&h.kind==='fixed'&&speed>=130){ev.used=true;h.evDestroyed=true;burst(h.x,h.y,TYPES[51].c);return true;}
 if(active.type===55&&!ev.used&&h.kind==='fixed'){let a=evSpot(field,h.x-22,h.y,7,h),b=evSpot(field,h.x+22,h.y,7,h);if(a&&b&&dist(a,b)>20){ev.used=true;h.evDestroyed=true;field.hazards.push({...a,ox:a.x,oy:a.y,r:7,kind:'fixed',phase:0,visible:true},{...b,ox:b.x,oy:b.y,r:7,kind:'fixed',phase:0,visible:true});return true}}
 return false;
}
function evCollision(reason){
 if(ev?.shield){ev.shield=false;phasePower=.8;vx=vy=0;evNotice('SCUDO UTILIZZATO');return true}return false;
}
function evClones(b){if(b.type!==93)return [];return [2*Math.PI/3,4*Math.PI/3].map(a=>{let x=b.x-W/2,y=b.y-H/2;return{x:clamp(W/2+x*Math.cos(a)-y*Math.sin(a),b.r,W-b.r),y:clamp(H/2+x*Math.sin(a)+y*Math.cos(a),b.r,H-b.r),r:b.r}})}
function evAllowTransfer(b,speed){
 if(!ev)return true;
 if(active.type===72&&ev.guide&&ev.guide.state==='idle'&&b!==ev.guide){evNotice('Segui la biglia evidenziata');return false}
 if(active.type===75&&(speed<45||speed>175)){evNotice('Impatto richiesto: 45–175');return false}
 if(ev.point<ev.points.length){evNotice('Raggiungi prima i punti guida');return false}
 return true;
}
function evBeforeTransfer(old,b){
 if(!ev)return;const t=old.type;
 if(t===46&&!ev.used&&field.balls.length<18&&(mode!=='training'||trainingVariant!=='free')&&!['twin','last','recycle'].includes(field.rule)){ev.used=true;for(let i=0;i<2;i++){const p=evSpot(field,old.x+(i?65:-65),old.y-45,marbleRadius(15));if(p){field.balls.push({...p,r:marbleRadius(15),type:15,state:'idle',order:++initialBallCount,id:initialBallCount});total++}}}
 if(t===47){const a=field.balls.filter(q=>q.state==='idle'&&q!==b&&q.type!==16&&q.type!==93).sort((a,b)=>dist(a,old)-dist(b,old));if(a.length>=2&&Math.abs(a[0].r-a[1].r)<.01){[a[0].x,a[1].x]=[a[1].x,a[0].x];[a[0].y,a[1].y]=[a[1].y,a[0].y]}}
 if(t===49||t===50)for(const q of field.balls){if(q===old||q.state!=='spent'||dist(q,old)>130)continue;let r=marbleRadius(q.type)*(t===49?.70:1.28);if(r<=q.r||evFree(field,q,r,q)){q.r=r;q.evResizeUntil=roundElapsed+8}}
 if(t===61&&!field.portals.length&&evPortalPair(field,ev.origin,b))field.evPortalUntil=roundElapsed+12;
 if(t===66){if(Number.isFinite(field.evDeadline))field.evDeadline+=4;field.timeLimit+=4}
 if(t===90)field.evLaserUntil=roundElapsed+6;
 if(t===92)evZone(field,old,'sentinel',48,10);
 if(t===95){for(const h of field.hazards){if(h.kind==='fixed')continue;const d=dist(h,old);if(d<140&&d>0){const p={x:h.ox+(h.x-old.x)/d*30,y:h.oy+(h.y-old.y)/d*30};if(evFree(field,p,h.r+24,h)){h.ox=p.x;h.oy=p.y}}}evZone(field,old,'boost',40,8)}
 if(t===98){const order=['wind','mud','ice','none'];field.evGlobal=order[(order.indexOf(field.evGlobal)+1)%order.length];evNotice('DOMINIO · '+field.evGlobal);}
}
function evAfterTransfer(old,b){evReset(b,old.type);if(old.type===44){ev.inheritedUntil=roundElapsed+5;evNotice('CONTAGIO · inversione orizzontale')}if(old.type===91)ev.inheritedUntil=0;}
function evZoneActive(z){return !z.ev||roundElapsed>=z.from&&roundElapsed<z.until}
function evExtraForce(b){
 let x=0,y=0;for(const q of field.balls){if(q.state!=='spent'||q.type!==63)continue;let d=dist(q,b);if(d>0&&d<125){let k=.80*(1-d/125);x+=(q.x-b.x)/d*k;y+=(q.y-b.y)/d*k}}
 return{x,y};
}
function evTrainingField(type,variant,combo){
 const f={level:1,wi:0,stage:0,world:'Training',topic:'Allenamento libero',lesson:null,boss:false,rule:'none',balls:[{x:W/2,y:variant==='free'?H/2:465,type,state:'active',r:marbleRadius(type)}],hazards:[],portals:[],zones:[],walls:[],checkpoints:[],exit:null,exit2:null,switcher:null,hunter:null,target:0,energy:Infinity,timeLimit:Infinity,route:500,seed:0,evDeadline:Infinity,evGlobal:'none'};
 if(variant==='free')return f;
 const types=variant==='combo'?combo:[0,0,0];
 types.forEach((t,i)=>{const spots=[[105,380],[255,280],[105,160],[255,100]];const p=spots[i];f.balls.push({x:p[0],y:p[1],type:t,r:marbleRadius(t),state:'idle',order:i+1,id:i+1})});
 // Optional special targets are selected to suit the ability, not random clutter.
 if(type<30){if(type===13){f.rule='clock';f.timeLimit=35;}if([7,8,10,16,19,21].includes(type))evHazard(f,260,410,'fixed');if(type===10)evWall(f,100,230,'break');if(type===9||type===21){const p=evSpot(f,180,370,R);if(p)f.balls.push({...p,type:0,r:R,state:'spent',order:0})}}
 else evFixtures(f,type);
 if([9,21,49,50].includes(type)&&!f.balls.some(b=>b.state==='spent')){const p=evSpot(f,175,410,R);if(p)f.balls.push({...p,type:0,r:R,state:'spent',order:0})}
 if([65,66].includes(type))f.evDeadline=35;
 for(const t of combo||[])if(variant==='combo')evFixtures(f,t);
 return f;
}
