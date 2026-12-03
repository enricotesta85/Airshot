import * as THREE from 'three';
import {CONFIG,loadBest,saveBest} from './config.js';
import {FRUITS} from './fruit-catalog.js';
import {FruitPiece,splitPiece} from './fruit.js';
import {BladeGesture} from './gesture.js';
import {Effects} from './effects.js';
import {GameAudio} from './audio.js';

const emit=(name,detail={})=>window.dispatchEvent(new CustomEvent(`fruitblade:${name}`,{detail}));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

export class FruitBladeGame {
  constructor({app,stage,video,blade,juice,settings}){
    this.app=app;this.stage=stage;this.video=video;this.settings=settings;this.mode='demo';this.state='idle';this.pieces=[];this.wholes=new Set();this.player=new THREE.Vector3(0,1.58,0);this.floorY=0;this.clock=new THREE.Clock();this.raycaster=new THREE.Raycaster();this.lastWhoosh=0;this.best=loadBest();this.orientationSeen=false;this.stream=null;this.xrSession=null;this.hitSource=null;this.scanStart=0;this.intentionalXREnd=false;
    this.initThree();this.effects=new Effects(this.scene,juice,settings.quality,settings.particles);this.audio=new GameAudio(settings.audio);
    this.gesture=new BladeGesture(blade,{sensitivity:settings.sensitivity,onSegment:(a,b,s,stroke)=>this.sliceSegment(a,b,s,stroke),onEnd:stroke=>this.finishStroke(stroke)});this.gesture.setEnabled(false);
    this.onOrientation=e=>this.applyOrientation(e);window.addEventListener('deviceorientation',this.onOrientation,true);window.addEventListener('resize',()=>this.resize(),{passive:true});
    this.renderer.setAnimationLoop((time,frame)=>this.frame(time,frame));
  }
  initThree(){
    this.renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance',premultipliedAlpha:false});this.renderer.setClearColor(0x000000,0);this.renderer.outputColorSpace=THREE.SRGBColorSpace;this.renderer.toneMapping=THREE.ACESFilmicToneMapping;this.renderer.toneMappingExposure=1.08;this.renderer.localClippingEnabled=true;this.renderer.shadowMap.enabled=this.settings.quality!=='low';this.renderer.shadowMap.type=THREE.PCFSoftShadowMap;this.stage.replaceChildren(this.renderer.domElement);
    this.scene=new THREE.Scene();this.camera=new THREE.PerspectiveCamera(62,innerWidth/innerHeight,.02,30);this.camera.position.set(0,1.58,0);this.camera.lookAt(0,1.5,-1);
    const hemi=new THREE.HemisphereLight(0xe9fff4,0x263823,1.45);this.scene.add(hemi);this.key=new THREE.DirectionalLight(0xfff1d0,2.1);this.key.position.set(-2.2,5,1.5);this.key.castShadow=true;this.key.shadow.mapSize.set(512,512);this.key.shadow.camera.left=-6;this.key.shadow.camera.right=6;this.key.shadow.camera.top=6;this.key.shadow.camera.bottom=-6;this.scene.add(this.key);
    const fill=new THREE.PointLight(0x8cffb2,8,7,2);fill.position.set(1.5,2,-1);this.scene.add(fill);
    const ground=new THREE.Mesh(new THREE.CircleGeometry(7,48),new THREE.ShadowMaterial({opacity:.2}));ground.rotation.x=-Math.PI/2;ground.position.y=this.floorY;ground.receiveShadow=true;this.scene.add(ground);this.ground=ground;this.resize();
  }
  resize(){const w=Math.max(1,this.stage.clientWidth),h=Math.max(1,this.stage.clientHeight);this.camera.aspect=w/h;this.camera.updateProjectionMatrix();this.renderer.setPixelRatio(Math.min(devicePixelRatio||1,CONFIG.quality[this.settings.quality].pixelRatio));this.renderer.setSize(w,h,false);this.gesture?.resize()}
  async start(mode){
    await this.audio.unlock();await this.stopMedia();this.mode=mode;this.reset();this.app.classList.toggle('camera',mode==='camera');this.app.classList.toggle('demo',mode==='demo');this.app.classList.toggle('xr',mode==='xr');
    if(mode==='camera')await this.startCamera();else if(mode==='xr')await this.startXR();
    if(mode!=='xr')this.beginRound();emit('mode',{mode,orientation:this.orientationSeen});
  }
  async startCamera(){
    if(!navigator.mediaDevices?.getUserMedia)throw new Error('La fotocamera non è disponibile in questo browser.');
    this.stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1920},height:{ideal:1080}},audio:false});this.video.srcObject=this.stream;await this.video.play();
    if(typeof window.DeviceOrientationEvent?.requestPermission==='function'){const p=await window.DeviceOrientationEvent.requestPermission();if(p!=='granted')emit('notice',{text:'Sensori non autorizzati: visuale fissa'});}
  }
  async startXR(){
    if(!navigator.xr)throw new Error('WebXR non è disponibile. Usa “Gioca con fotocamera”.');
    if(!await navigator.xr.isSessionSupported('immersive-ar'))throw new Error('Questo browser non espone una sessione immersive-ar. Usa la modalità fotocamera.');
    this.renderer.xr.enabled=true;this.renderer.xr.setReferenceSpaceType('local-floor');this.intentionalXREnd=false;
    const session=await navigator.xr.requestSession('immersive-ar',{requiredFeatures:['local-floor'],optionalFeatures:['hit-test','dom-overlay','light-estimation'],domOverlay:{root:this.app}});this.xrSession=session;await this.renderer.xr.setSession(session);this.state='scanning';this.scanStart=performance.now();emit('scan',{show:true});
    session.addEventListener('end',()=>{this.xrSession=null;this.hitSource=null;this.renderer.xr.enabled=false;if(!this.intentionalXREnd&&this.state!=='idle')emit('xrlost',{message:'La sessione AR spaziale è terminata. Puoi continuare subito con la fotocamera.'})},{once:true});
    try{const viewer=await session.requestReferenceSpace('viewer');this.hitSource=await session.requestHitTestSource({space:viewer})}catch{this.hitSource=null;emit('notice',{text:'Pavimento non rilevabile: altezza virtuale standard'})}
  }
  beginRound(){this.state='playing';this.gesture.setEnabled(true);this.spawnTimer=.45;this.waveDelay=0;emit('scan',{show:false});emit('start',this.snapshot());emit('notice',{text:`ONDATA ${this.wave+1}`})}
  reset(){
    for(const p of this.pieces)this.scene.remove(p.group);this.pieces=[];this.wholes.clear();this.effects.clear();this.score=0;this.lives=3;this.wave=0;this.spawned=0;this.resolved=0;this.cuts=0;this.maxCombo=1;this.chain=0;this.lastCutAt=0;this.state='loading';this.floorY=0;this.ground.position.y=0;this.camera.position.set(0,1.58,0);this.camera.quaternion.identity();emit('state',this.snapshot())
  }
  snapshot(){return{score:Math.round(this.score),best:Math.max(this.best,Math.round(this.score)),lives:this.lives,wave:this.wave+1,cuts:this.cuts,maxCombo:this.maxCombo,mode:this.mode,state:this.state}}
  applyOrientation(event){
    if(this.mode!=='camera'||event.alpha==null)return;this.orientationSeen=true;const d=Math.PI/180,alpha=event.alpha*d,beta=(event.beta||0)*d,gamma=(event.gamma||0)*d,orient=(screen.orientation?.angle||window.orientation||0)*d;const euler=new THREE.Euler(beta,alpha,-gamma,'YXZ'),q1=new THREE.Quaternion(-Math.sqrt(.5),0,0,Math.sqrt(.5)),q0=new THREE.Quaternion();q0.setFromAxisAngle(new THREE.Vector3(0,0,1),-orient);this.camera.quaternion.setFromEuler(euler).multiply(q1).multiply(q0)
  }
  randomFruit(){
    const progress=this.wave/9,max=Math.min(FRUITS.length,5+Math.floor(progress*FRUITS.length));let def=FRUITS[Math.floor(Math.pow(Math.random(),.78)*max)];if(this.wave===0)def=FRUITS[Math.floor(Math.random()*5)];return def;
  }
  spawnFruit(){
    const def=this.randomFruit(),q=this.settings.quality;let special=null;if(this.wave>2&&Math.random()<CONFIG.specialChance){special=Math.random()<.58?'golden':Math.random()<.76?'frozen':Math.random()<.9?'rainbow':'life'}
    const piece=new FruitPiece(def,q,{speed:(.44+this.wave*.075)*(1+(Number(this.settings.difficulty)-1)*.12),special});const forward=new THREE.Vector3(0,0,-1).applyQuaternion(this.camera.quaternion);forward.y=0;if(forward.lengthSq()<.1)forward.set(0,0,-1);forward.normalize();const side=new THREE.Vector3(-forward.z,0,forward.x);const stationary=this.settings.stationary,angle=(Math.random()-.5)*(stationary?1.55:Math.PI*1.65),dir=forward.clone().multiplyScalar(Math.cos(angle)).addScaledVector(side,Math.sin(angle));const distance=CONFIG.spawn.minDistance+Math.random()*(CONFIG.spawn.maxDistance-CONFIG.spawn.minDistance),origin=this.currentPlayer();piece.group.position.copy(origin).addScaledVector(dir,distance);piece.group.position.y=this.floorY+CONFIG.spawn.minHeight+Math.random()*(CONFIG.spawn.maxHeight-CONFIG.spawn.minHeight);piece.group.rotation.set(Math.random()*2,Math.random()*2,Math.random()*2);piece.isWhole=true;piece.hitCount=0;this.scene.add(piece.group);this.pieces.push(piece);this.wholes.add(piece);this.spawned++;
  }
  sliceSegment(a,b,speed,stroke){
    if(this.state!=='playing')return;const idx=clamp(Number(this.settings.sensitivity||2)-1,0,2);if(stroke.length<CONFIG.blade.minLength[idx]||speed<CONFIG.blade.minSpeed[idx])return;
    const now=performance.now();if(now-this.lastWhoosh>85){this.audio.whoosh(speed);this.lastWhoosh=now}
    const rect=this.renderer.domElement.getBoundingClientRect(),samples=[b,{x:(a.x+b.x)/2,y:(a.y+b.y)/2}];let hit=null;
    for(const s of samples){const ndc=new THREE.Vector2(s.x/rect.width*2-1,-s.y/rect.height*2+1);this.raycaster.setFromCamera(ndc,this.camera);const objects=this.pieces.filter(p=>p.alive).map(p=>p.outer),hits=this.raycaster.intersectObjects(objects,false);const found=hits.find(h=>!stroke.hits.has(h.object.userData.actor));if(found){hit=found;break}}
    if(!hit)return;const piece=hit.object.userData.actor;if(!piece||!piece.alive||stroke.hits.has(piece))return;stroke.hits.add(piece);
    if(piece.special==='frozen'&&piece.hitCount++<1){this.effects.burst(hit.point,0xa9efff,new THREE.Vector3(0,1,0),.5);this.effects.scoreLabel(hit.point,'CREPA!', '#c9f8ff');this.audio.slice('coconut');return}
    const dx=b.x-a.x,dy=b.y-a.y,camQ=this.camera.getWorldQuaternion(new THREE.Quaternion()),right=new THREE.Vector3(1,0,0).applyQuaternion(camQ),up=new THREE.Vector3(0,1,0).applyQuaternion(camQ),view=new THREE.Vector3(0,0,-1).applyQuaternion(camQ),tangent=right.multiplyScalar(dx).addScaledVector(up,-dy).normalize(),planeNormal=view.cross(tangent).normalize();if(planeNormal.lengthSq()<.1)planeNormal.set(1,0,0);
    this.cutPiece(piece,hit.point,planeNormal,speed,stroke);
  }
  cutPiece(piece,point,normal,speed,stroke){
    const fragments=this.pieces.filter(p=>p.physics).length;if(piece.depth>=3||fragments>=CONFIG.maxFragments-2){this.removePiece(piece);this.effects.burst(point,piece.def.juice,normal,1.1);return}
    const next=splitPiece(piece,point,normal,speed*1000,this.settings.quality);this.removePiece(piece);for(const p of next){p.isWhole=false;p.physics=true;this.scene.add(p.group);this.pieces.push(p)}
    if(piece.isWhole){this.resolved++;this.wholes.delete(piece)}
    const depth=piece.depth,base=Math.max(2,Math.round(piece.def.points/Math.pow(2,depth)));let gained=base;if(piece.special==='golden')gained*=5;if(piece.special==='rainbow')gained*=2;if(piece.special==='life')this.lives=Math.min(5,this.lives+1);this.score+=gained;this.cuts++;stroke.scores.push(gained);this.lastCutAt=performance.now();this.chain++;this.maxCombo=Math.max(this.maxCombo,this.chain);
    this.effects.burst(point,piece.def.juice,normal,1+Math.min(1,speed));this.effects.scoreLabel(point,`+${gained}${piece.special==='golden'?' ✦':''}`);this.audio.slice(piece.def.id==='coconut'?'coconut':'soft');if(this.settings.vibration&&navigator.vibrate)navigator.vibrate(piece.def.id==='coconut'?[18,16,24]:18);emit('state',this.snapshot());
  }
  finishStroke(stroke){
    const n=stroke.scores.length;if(!n)return;const mult=CONFIG.comboMultipliers[Math.min(n,5)-1],sum=stroke.scores.reduce((a,b)=>a+b,0),bonus=Math.round(sum*(mult-1));if(bonus)this.score+=bonus;if(n>1){this.audio.combo(n);emit('notice',{text:`${n} FRUTTI  ×${mult}`})}this.maxCombo=Math.max(this.maxCombo,n);emit('state',this.snapshot())
  }
  removePiece(piece){piece.alive=false;this.scene.remove(piece.group);const i=this.pieces.indexOf(piece);if(i>=0)this.pieces.splice(i,1);this.wholes.delete(piece)}
  currentPlayer(){if(this.mode==='xr'&&this.xrSession){const cam=this.renderer.xr.getCamera(this.camera);cam.getWorldPosition(this.player)}else this.player.copy(this.camera.position);return this.player}
  frame(time,frame){
    const dt=Math.min(.05,this.clock.getDelta()||.016);this.gesture.render(time);if(this.state==='scanning'){this.scanXR(frame,time)}
    if(this.state==='playing')this.update(dt,time);this.effects.update(dt);this.renderer.render(this.scene,this.camera)
  }
  scanXR(frame,time){
    if(frame&&this.hitSource){const ref=this.renderer.xr.getReferenceSpace(),hits=frame.getHitTestResults(this.hitSource);if(hits.length){const pose=hits[0].getPose(ref);if(pose){this.floorY=pose.transform.position.y;this.ground.position.y=this.floorY;this.beginRound();return}}}if(time-this.scanStart>5000)this.beginRound()
  }
  update(dt,time){
    const player=this.currentPlayer();this.spawnTimer-=dt;const waveTotal=CONFIG.waves[this.wave]||CONFIG.waves.at(-1),max=CONFIG.quality[this.settings.quality].maxActive;
    if(this.spawned<waveTotal&&this.wholes.size<max&&this.spawnTimer<=0){this.spawnFruit();this.spawnTimer=Math.max(.35,CONFIG.spawn.interval-this.wave*.065)*(Number(this.settings.difficulty)===3?.82:1)}
    for(const p of [...this.pieces]){p.update(dt,player,this.floorY,time);if(!p.alive){this.removePiece(p);continue}if(p.isWhole&&p.distance2D(player)<.78){this.removePiece(p);this.resolved++;this.lives--;this.chain=0;this.audio.miss();if(this.settings.vibration&&navigator.vibrate)navigator.vibrate([45,35,45]);emit('notice',{text:'FRUTTO SFUGGITO!'});emit('state',this.snapshot());if(this.lives<=0){this.endGame();return}}}
    if(performance.now()-this.lastCutAt>1400)this.chain=0;
    if(this.spawned>=waveTotal&&this.resolved>=waveTotal){this.waveDelay+=dt;if(this.waveDelay>1.8){if(this.wave>=CONFIG.waves.length-1){this.endGame(true);return}this.wave++;this.spawned=0;this.resolved=0;this.waveDelay=0;this.spawnTimer=.5;this.audio.wave();emit('notice',{text:`ONDATA ${this.wave+1}`});emit('state',this.snapshot())}}
  }
  endGame(completed=false){this.state='gameover';this.gesture.setEnabled(false);this.best=Math.max(this.best,Math.round(this.score));saveBest(this.best);this.audio.gameOver();emit('gameover',{...this.snapshot(),best:this.best,completed})}
  pause(){if(this.state==='playing'){this.state='paused';this.gesture.setEnabled(false);emit('pause',{paused:true})}}
  resume(){if(this.state==='paused'){this.state='playing';this.clock.getDelta();this.gesture.setEnabled(true);emit('pause',{paused:false})}}
  async quit(){this.state='idle';this.gesture.setEnabled(false);for(const p of [...this.pieces])this.removePiece(p);this.effects.clear();await this.stopMedia();this.app.classList.remove('camera','demo','xr');emit('quit')}
  async stopMedia(){if(this.stream){for(const t of this.stream.getTracks())t.stop();this.stream=null;this.video.srcObject=null}if(this.xrSession){this.intentionalXREnd=true;try{await this.xrSession.end()}catch{}this.xrSession=null}this.renderer&&(this.renderer.xr.enabled=false)}
  updateSettings(settings){this.settings=settings;this.audio.setEnabled(settings.audio);this.effects.intensity=settings.particles;this.effects.quality=settings.quality;this.renderer.shadowMap.enabled=settings.quality!=='low';this.resize()}
}

export async function diagnostics(){
  const secure=isSecureContext,media=!!navigator.mediaDevices?.getUserMedia,orientation='DeviceOrientationEvent'in window,webgl=(()=>{try{return!!document.createElement('canvas').getContext('webgl2')}catch{return false}})();let xr=false;if(navigator.xr)try{xr=await navigator.xr.isSessionSupported('immersive-ar')}catch{}return{secure,media,orientation,webgl,xr,userAgent:navigator.userAgent}
}
