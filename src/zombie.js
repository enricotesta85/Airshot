import * as THREE from 'three';

const skinTexture = (base, wounds = 9) => {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const x = c.getContext('2d'); x.fillStyle = base; x.fillRect(0,0,256,256);
  for(let i=0;i<110;i++){ const v=35+Math.random()*45; x.fillStyle=`rgba(${v},${v*.9},${v*.76},${.025+Math.random()*.06})`; x.beginPath(); x.arc(Math.random()*256,Math.random()*256,2+Math.random()*16,0,Math.PI*2); x.fill(); }
  for(let i=0;i<wounds;i++){ x.strokeStyle=`rgba(${90+Math.random()*55},0,7,${.4+Math.random()*.4})`; x.lineWidth=2+Math.random()*5; x.beginPath(); const px=Math.random()*240,py=Math.random()*240; x.moveTo(px,py); x.lineTo(px+Math.random()*28-14,py+12+Math.random()*33); x.stroke(); }
  const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; return t;
};

const clothTexture = color => {
  const c=document.createElement('canvas'); c.width=c.height=128; const x=c.getContext('2d'); x.fillStyle=color; x.fillRect(0,0,128,128);
  for(let i=0;i<45;i++){x.fillStyle=`rgba(0,0,0,${.04+Math.random()*.14})`;x.fillRect(Math.random()*128,Math.random()*128,3+Math.random()*35,1+Math.random()*8)}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;
};

const shared = {};
function materials(type){
  if(shared[type]) return shared[type];
  const palette = type==='giant'?['#737a70','#20252a','#2e2925']:type==='runner'?['#92796c','#342326','#20252a']:['#7f8e71','#252b31','#302622'];
  return shared[type]={
    skin:new THREE.MeshStandardMaterial({map:skinTexture(palette[0],type==='giant'?15:9),roughness:.88,metalness:0,color:0xd9d3c3}),
    cloth:new THREE.MeshStandardMaterial({map:clothTexture(palette[1]),roughness:1,color:0xb8b8b8}),
    pants:new THREE.MeshStandardMaterial({map:clothTexture(palette[2]),roughness:1,color:0x9b9b9b}),
    blood:new THREE.MeshStandardMaterial({color:0x480006,roughness:.55}),
    eye:new THREE.MeshStandardMaterial({color:0xe6e1bb,emissive:0x8f3428,emissiveIntensity:.6,roughness:.35})
  };
}

function part(geometry, material, name, zone, root){
  const mesh=new THREE.Mesh(geometry,material);mesh.name=name;mesh.castShadow=true;mesh.receiveShadow=true;
  mesh.userData={hitZone:zone,zombieRoot:root}; return mesh;
}

export class Zombie {
  constructor(THREERef, type, stats, quality='medium'){
    this.type=type;this.stats=stats;this.hp=stats.hp;this.state='spawn';this.stateTime=0;this.dead=false;this.attackClock=0;this.hitFlash=0;this.velocity=new THREE.Vector3();
    this.group=new THREE.Group();this.group.name=`zombie-${type}`;this.group.userData.zombie=this;
    this.visual=new THREE.Group();this.group.add(this.visual);const m=materials(type), seg=quality==='high'?18:quality==='medium'?12:8;
    const root=this.group,s=stats.scale;
    this.hips=new THREE.Group();this.hips.position.y=.88*s;this.visual.add(this.hips);
    const pelvis=part(new THREE.BoxGeometry(.37*s,.25*s,.23*s),m.pants,'pelvis','torso',root);this.hips.add(pelvis);
    this.torso=new THREE.Group();this.torso.position.y=.2*s;this.hips.add(this.torso);
    const body=part(new THREE.CapsuleGeometry(.29*s,.48*s,4,seg),m.cloth,'torso','torso',root);body.position.y=.34*s;body.scale.z=.72;this.torso.add(body);
    const tear=part(new THREE.BoxGeometry(.18*s,.13*s,.012),m.blood,'wound','torso',root);tear.position.set(.13*s,.35*s,.22*s);tear.rotation.z=-.4;this.torso.add(tear);
    this.neck=new THREE.Group();this.neck.position.set(0,.78*s,0);this.torso.add(this.neck);
    const neckMesh=part(new THREE.CylinderGeometry(.10*s,.11*s,.18*s,seg),m.skin,'neck','torso',root);this.neck.add(neckMesh);
    this.head=part(new THREE.SphereGeometry(.205*s,seg,Math.max(8,seg-2)),m.skin,'head','head',root);this.head.scale.set(.86,1.12,.92);this.head.position.y=.22*s;this.neck.add(this.head);
    const jaw=part(new THREE.BoxGeometry(.22*s,.12*s,.18*s),m.skin,'jaw','head',root);jaw.position.set(0,.10*s,.08*s);jaw.rotation.x=.12;this.neck.add(jaw);
    for(const side of [-1,1]){const eye=part(new THREE.SphereGeometry(.032*s,8,6),m.eye,'eye','head',root);eye.position.set(side*.072*s,.27*s,.175*s);eye.scale.y=.7;this.neck.add(eye)}
    this.arms=[];for(const side of [-1,1]){const shoulder=new THREE.Group();shoulder.position.set(side*.34*s,.62*s,0);this.torso.add(shoulder);shoulder.rotation.z=side*.28;const upper=part(new THREE.CapsuleGeometry(.09*s,.37*s,3,seg),m.cloth,'upper-arm','limb',root);upper.position.y=-.23*s;shoulder.add(upper);const elbow=new THREE.Group();elbow.position.y=-.48*s;shoulder.add(elbow);elbow.rotation.x=type==='runner'?-1.05:-.55;const fore=part(new THREE.CapsuleGeometry(.075*s,.34*s,3,seg),m.skin,'forearm','limb',root);fore.position.y=-.22*s;elbow.add(fore);const hand=part(new THREE.SphereGeometry(.09*s,seg,8),m.skin,'hand','limb',root);hand.scale.set(.75,1.35,.55);hand.position.y=-.46*s;elbow.add(hand);this.arms.push({shoulder,elbow})}
    this.legs=[];for(const side of [-1,1]){const hip=new THREE.Group();hip.position.set(side*.14*s,-.10*s,0);this.hips.add(hip);const thigh=part(new THREE.CapsuleGeometry(.115*s,.46*s,3,seg),m.pants,'thigh','limb',root);thigh.position.y=-.29*s;hip.add(thigh);const knee=new THREE.Group();knee.position.y=-.58*s;hip.add(knee);const shin=part(new THREE.CapsuleGeometry(.095*s,.45*s,3,seg),m.pants,'shin','limb',root);shin.position.y=-.29*s;knee.add(shin);const foot=part(new THREE.BoxGeometry(.18*s,.12*s,.35*s),m.pants,'foot','limb',root);foot.position.set(0,-.57*s,.08*s);knee.add(foot);this.legs.push({hip,knee})}
    this.visual.rotation.z=(Math.random()-.5)*.09;this.visual.rotation.x=type==='runner'?.18:.04;
    this.group.scale.setScalar(.02);this.radius=.34*s;
  }
  setPosition(v){this.group.position.copy(v)}
  hit(zone, amount){if(this.dead)return false;this.hp-=amount;this.state='hit';this.stateTime=0;this.hitFlash=.15;if(this.hp<=0){this.state='dead';this.dead=true;this.stateTime=0;return true}return false}
  update(dt, player, floorY, peers, onAttack){
    this.stateTime+=dt;this.attackClock=Math.max(0,this.attackClock-dt);this.hitFlash=Math.max(0,this.hitFlash-dt);
    if(this.state==='spawn'){const k=Math.min(1,this.stateTime/1.1);this.group.scale.setScalar(1-(1-k)*(1-k));this.visual.position.y=-.55*(1-k);if(k>=1){this.state='search';this.stateTime=0}}
    if(this.dead){const k=Math.min(1,this.stateTime/1.0);this.visual.rotation.z=-1.52*k;this.visual.position.y=-.18*k;this.group.scale.y=1-.12*k;return this.stateTime>3.1?'remove':null}
    if(this.state==='hit'){this.visual.position.z=.12*Math.sin(Math.min(1,this.stateTime/.28)*Math.PI);if(this.stateTime>.34){this.visual.position.z=0;this.state='chase';this.stateTime=0}return null}
    const toPlayer=new THREE.Vector3(player.x-this.group.position.x,0,player.z-this.group.position.z);const dist=toPlayer.length();
    if(this.state==='search'&&this.stateTime>.55)this.state='chase';
    if(dist<1.05){this.state='attack';if(this.attackClock<=0&&this.stateTime>.35){this.attackClock=this.stats.attackCooldown||1.15;onAttack(this)}}else if(this.state==='attack'&&dist>1.3){this.state='chase';this.stateTime=0}
    if(this.state==='chase'||this.state==='search'){
      toPlayer.normalize();const avoid=new THREE.Vector3();for(const p of peers){if(p===this||p.dead)continue;const d=this.group.position.distanceTo(p.group.position);if(d>0&&d<.72)avoid.add(new THREE.Vector3().subVectors(this.group.position,p.group.position).normalize().multiplyScalar((.72-d)*1.8))}
      this.velocity.copy(toPlayer).multiplyScalar(this.stats.speed).add(avoid).clampLength(0,this.stats.speed*1.15);this.group.position.addScaledVector(this.velocity,dt);const angle=Math.atan2(toPlayer.x,toPlayer.z);this.group.rotation.y+=(angle-this.group.rotation.y)*Math.min(1,dt*7);
    }
    this.group.position.y=floorY;this.animate(dt,dist);return null;
  }
  animate(dt,dist){
    const moving=this.state==='chase'||this.state==='search',rate=this.type==='runner'?9:this.type==='giant'?4.2:5.7,t=this.stateTime*rate,amp=this.type==='runner'?.63:.42;
    for(let i=0;i<2;i++){const side=i===0?-1:1;this.legs[i].hip.rotation.x=moving?Math.sin(t+side)*amp:0;this.legs[i].knee.rotation.x=moving?Math.max(0,-Math.sin(t+side))*.55:0;this.arms[i].shoulder.rotation.x=this.state==='attack'?-1.35: moving?Math.sin(t-side)*amp*.65:-.35;this.arms[i].elbow.rotation.x=this.state==='attack'?-1.0:-.55}
    this.hips.position.y=.88*this.stats.scale+(moving?Math.abs(Math.sin(t))*0.025:Math.sin(t*.25)*.008);this.torso.rotation.y=moving?Math.sin(t)*.05:Math.sin(t*.3)*.035;this.neck.rotation.z=Math.sin(t*.19)*.07;
    if(this.state==='attack'){const k=Math.sin(Math.min(1,this.stateTime/.75)*Math.PI);this.torso.rotation.x=-.48*k;this.arms.forEach(a=>a.shoulder.rotation.x=-1.55*k)}else this.torso.rotation.x=0;
  }
}
