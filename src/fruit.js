import * as THREE from 'three';

const geometryCache=new Map(),textureCache=new Map();
const tmpQ=new THREE.Quaternion(),tmpN=new THREE.Vector3(),tmpP=new THREE.Vector3();

function surfaceTexture(def){
  const key=`skin-${def.id}`;if(textureCache.has(key))return textureCache.get(key);
  const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');
  const g=x.createRadialGradient(80,60,8,128,128,190);g.addColorStop(0,def.skin2);g.addColorStop(1,def.skin);x.fillStyle=g;x.fillRect(0,0,256,256);
  for(let i=0;i<420;i++){const a=.025+Math.random()*.11;x.fillStyle=Math.random()>.5?`rgba(255,255,255,${a})`:`rgba(20,10,0,${a})`;x.beginPath();x.arc(Math.random()*256,Math.random()*256,.5+Math.random()*3,0,Math.PI*2);x.fill()}
  if(def.shape==='watermelon'){x.globalAlpha=.42;x.strokeStyle='#173e20';x.lineWidth=15;for(let i=-100;i<360;i+=55){x.beginPath();x.moveTo(i,0);x.bezierCurveTo(i+45,70,i-25,170,i+20,256);x.stroke()}x.globalAlpha=1}
  if(def.shape==='pineapple'){x.strokeStyle='#6b4c15';x.lineWidth=4;for(let i=-256;i<512;i+=28){x.beginPath();x.moveTo(i,0);x.lineTo(i+256,256);x.stroke();x.beginPath();x.moveTo(i,256);x.lineTo(i+256,0);x.stroke()}}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;textureCache.set(key,t);return t;
}

function insideTexture(def){
  const key=`inside-${def.id}`;if(textureCache.has(key))return textureCache.get(key);
  const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');
  const g=x.createRadialGradient(128,128,5,128,128,128);g.addColorStop(0,def.id==='coconut'?'#f7f3e7':def.inside);g.addColorStop(.8,def.inside);g.addColorStop(1,def.id==='watermelon'?'#ecf0cf':def.skin2);x.fillStyle=g;x.fillRect(0,0,256,256);
  x.globalAlpha=.28;for(let r=20;r<130;r+=14){x.strokeStyle='#fff';x.lineWidth=2;x.beginPath();x.arc(128,128,r,0,Math.PI*2);x.stroke()}x.globalAlpha=1;
  const seedCount=['kiwi','watermelon','pomegranate'].includes(def.id)?36:['apple','pear','melon'].includes(def.id)?9:4;
  x.fillStyle=def.seed;for(let i=0;i<seedCount;i++){const a=Math.random()*Math.PI*2,r=def.id==='kiwi'?45+Math.random()*38:18+Math.random()*74;x.save();x.translate(128+Math.cos(a)*r,128+Math.sin(a)*r);x.rotate(a);x.beginPath();x.ellipse(0,0,2+Math.random()*3,5+Math.random()*5,0,0,Math.PI*2);x.fill();x.restore()}
  if(['orange','lemon'].includes(def.id)){x.strokeStyle='#fff9';x.lineWidth=4;for(let i=0;i<10;i++){const a=i/10*Math.PI*2;x.beginPath();x.moveTo(128,128);x.lineTo(128+Math.cos(a)*128,128+Math.sin(a)*128);x.stroke()}}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;textureCache.set(key,t);return t;
}

function geometryFor(def,segments){
  const key=`${def.shape}-${segments}`;if(geometryCache.has(key))return geometryCache.get(key);
  let geo;
  if(def.shape==='pear'){
    const pts=[];for(let i=0;i<=18;i++){const y=-.5+i/18,r=.12+.34*Math.sin(Math.PI*i/18)*(.72+.42*(1-i/18));pts.push(new THREE.Vector2(r,y))}geo=new THREE.LatheGeometry(pts,segments);
  }else if(def.shape==='banana'){
    geo=new THREE.TorusGeometry(.36,.115,Math.max(8,segments/2),segments,Math.PI*1.42);geo.rotateZ(.78);geo.translate(-.08,-.06,0);
  }else{
    geo=new THREE.SphereGeometry(.5,segments,Math.max(12,Math.floor(segments*.72)));
    const p=geo.attributes.position,v=new THREE.Vector3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);if(def.shape==='apple'){const pinch=1-.20*Math.pow(Math.abs(v.y)/.5,5);v.x*=pinch;v.z*=pinch;v.y+=.025*Math.sin(v.x*12)}else if(def.shape==='berry'){const k=.76+.24*(v.y+.5);v.x*=k;v.z*=k}else if(def.shape==='mango'){v.x*=.93+v.y*.12;v.z*=.88}else if(def.shape==='pomegranate'&&v.y>.35){v.x*=.88;v.z*=.88}p.setXYZ(i,v.x,v.y,v.z)}p.needsUpdate=true;geo.computeVertexNormals();
  }
  geometryCache.set(key,geo);return geo;
}

function decoration(def){
  const group=new THREE.Group(),green=new THREE.MeshStandardMaterial({color:0x3e7d2c,roughness:.85}),brown=new THREE.MeshStandardMaterial({color:0x50301b,roughness:1});
  if(['apple','pear','peach','mango','avocado'].includes(def.id)){const stem=new THREE.Mesh(new THREE.CylinderGeometry(.025,.035,.25,7),brown);stem.position.y=.56;stem.rotation.z=.12;group.add(stem);const leaf=new THREE.Mesh(new THREE.CircleGeometry(.11,12),green);leaf.scale.y=.48;leaf.position.set(.10,.62,0);leaf.rotation.set(-1.1,.2,.4);group.add(leaf)}
  if(['strawberry','pineapple'].includes(def.id)){const count=def.id==='pineapple'?12:6;for(let i=0;i<count;i++){const leaf=new THREE.Mesh(new THREE.ConeGeometry(def.id==='pineapple'?.07:.08,def.id==='pineapple'?.55:.2,5),green);const a=i/count*Math.PI*2;leaf.position.set(Math.cos(a)*.09,.55+Math.random()*.12,Math.sin(a)*.09);leaf.rotation.z=(Math.random()-.5)*.45;group.add(leaf)}}
  return group;
}

function materialSet(def){return{
  outer:new THREE.MeshStandardMaterial({map:surfaceTexture(def),color:0xffffff,roughness:def.rough,metalness:0}),
  inside:new THREE.MeshStandardMaterial({map:insideTexture(def),color:0xffffff,roughness:.76,side:THREE.DoubleSide})
}}

export class FruitPiece{
  constructor(def,quality='medium',opts={}){
    this.def=def;this.depth=opts.depth||0;this.clipSpecs=opts.clipSpecs||[];this.isFragment=this.depth>0;this.alive=true;this.age=0;this.physics=this.isFragment;this.velocity=opts.velocity?.clone()||new THREE.Vector3();this.angular=opts.angular?.clone()||new THREE.Vector3();this.phase=Math.random()*Math.PI*2;this.speed=opts.speed||.45;this.special=opts.special||null;this.group=new THREE.Group();this.group.userData.actor=this;
    const seg=quality==='high'?32:quality==='medium'?24:16;this.geometry=geometryFor(def,seg);const mats=materialSet(def);this.outerMaterial=mats.outer.clone();if(this.special==='golden'){this.outerMaterial.color.set(0xffd536);this.outerMaterial.metalness=.45;this.outerMaterial.roughness=.3}else if(this.special==='frozen'){this.outerMaterial.color.set(0x9feaff);this.outerMaterial.transparent=true;this.outerMaterial.opacity=.82}
    this.outer=new THREE.Mesh(this.geometry,this.outerMaterial);this.outer.castShadow=true;this.outer.receiveShadow=true;this.outer.userData.actor=this;this.group.add(this.outer);
    const sc=def.scale||[1,1,1];this.group.scale.set(def.diameter*sc[0],def.diameter*sc[1],def.diameter*sc[2]);
    if(opts.position)this.group.position.copy(opts.position);if(opts.quaternion)this.group.quaternion.copy(opts.quaternion);if(opts.scale)this.group.scale.copy(opts.scale);
    if(!this.isFragment)this.group.add(decoration(def));
    this.capMaterials=[];if(this.clipSpecs.length)this.addCaps(mats.inside);
  }
  addCaps(inside){
    const specs=this.clipSpecs.slice(-2);for(const spec of specs){const mat=inside.clone(),cap=new THREE.Mesh(new THREE.CircleGeometry(.49,32),mat);cap.userData.actor=this;cap.position.copy(spec.localPoint);cap.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),spec.localNormal.clone().multiplyScalar(spec.keep));cap.position.addScaledVector(spec.localNormal,spec.keep*.006);this.group.add(cap);this.capMaterials.push(mat)}
  }
  syncClipping(){
    if(!this.clipSpecs.length)return;this.group.updateMatrixWorld(true);const q=this.group.getWorldQuaternion(tmpQ);const planes=this.clipSpecs.map(spec=>{const n=tmpN.copy(spec.localNormal).applyQuaternion(q).multiplyScalar(spec.keep).clone();const p=tmpP.copy(spec.localPoint).applyMatrix4(this.group.matrixWorld).clone();return new THREE.Plane().setFromNormalAndCoplanarPoint(n,p)});this.outerMaterial.clippingPlanes=planes;this.outerMaterial.clipIntersection=false;
  }
  update(dt,player,floorY,time){
    this.age+=dt;if(this.physics){this.velocity.y-=9.81*dt;this.group.position.addScaledVector(this.velocity,dt);this.group.rotation.x+=this.angular.x*dt;this.group.rotation.y+=this.angular.y*dt;this.group.rotation.z+=this.angular.z*dt;if(this.group.position.y<floorY+.06&&this.velocity.y<0){this.group.position.y=floorY+.06;this.velocity.y*=-.2;this.velocity.x*=.74;this.velocity.z*=.74;this.angular.multiplyScalar(.84)}if(this.age>4.4){const fade=Math.max(0,1-(this.age-4.4)/1.1);this.outerMaterial.transparent=true;this.outerMaterial.opacity=fade;for(const m of this.capMaterials){m.transparent=true;m.opacity=fade}}if(this.age>5.5)this.alive=false}
    else{const toward=new THREE.Vector3(player.x-this.group.position.x,0,player.z-this.group.position.z);if(toward.lengthSq()>.001){toward.normalize();this.velocity.lerp(toward.multiplyScalar(this.speed),Math.min(1,dt*1.4))}this.group.position.addScaledVector(this.velocity,dt);this.group.position.y+=Math.sin(time*.0015+this.phase)*dt*.10;this.group.rotation.x+=dt*(.25+this.speed*.22);this.group.rotation.y+=dt*(.38+this.speed*.17)}this.syncClipping();
  }
  distance2D(player){return Math.hypot(this.group.position.x-player.x,this.group.position.z-player.z)}
}

export function splitPiece(piece,hitPoint,worldNormal,bladeVelocity,quality='medium'){
  piece.group.updateMatrixWorld(true);const worldQ=piece.group.getWorldQuaternion(new THREE.Quaternion()),invQ=worldQ.clone().invert();const localPoint=piece.group.worldToLocal(hitPoint.clone()),localNormal=worldNormal.clone().applyQuaternion(invQ).normalize();const base={position:piece.group.position,quaternion:piece.group.quaternion,scale:piece.group.scale,depth:piece.depth+1,special:piece.special,speed:piece.speed};const impulse=Math.min(2.4,.45+bladeVelocity*.0024),pieces=[];
  for(const sign of [-1,1]){const clips=[...piece.clipSpecs.map(s=>({localNormal:s.localNormal.clone(),localPoint:s.localPoint.clone(),keep:s.keep})),{localNormal:localNormal.clone(),localPoint:localPoint.clone(),keep:sign}];const v=piece.velocity.clone().addScaledVector(worldNormal,sign*impulse).add(new THREE.Vector3((Math.random()-.5)*.35,.35+Math.random()*.4,(Math.random()-.5)*.35));const p=new FruitPiece(piece.def,quality,{...base,clipSpecs:clips,velocity:v,angular:new THREE.Vector3((Math.random()-.5)*4,(Math.random()-.5)*4,(Math.random()-.5)*4)});pieces.push(p)}return pieces;
}
