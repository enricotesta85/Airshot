import * as THREE from 'three';

const dropGeometry=new THREE.IcosahedronGeometry(.018,1);

export class Effects {
  constructor(scene,screen,quality='medium',intensity='medium'){
    this.scene=scene;this.screen=screen;this.quality=quality;this.intensity=intensity;this.particles=[];this.labels=[];
  }
  burst(position,color,normal,power=1){
    const base={low:7,medium:13,high:20}[this.intensity]||13,count=Math.round(base*(this.quality==='low'?.7:1));
    for(let i=0;i<count;i++){const mat=new THREE.MeshBasicMaterial({color,transparent:true,opacity:.9}),mesh=new THREE.Mesh(dropGeometry,mat);mesh.position.copy(position);const spread=new THREE.Vector3((Math.random()-.5)*1.5,Math.random()*1.25,(Math.random()-.5)*1.5);const v=normal.clone().multiplyScalar((.35+Math.random()*1.2)*power).add(spread);mesh.scale.setScalar(.55+Math.random()*1.8);this.scene.add(mesh);this.particles.push({mesh,v,age:0,life:.65+Math.random()*.75})}
    if(this.screen){this.screen.style.background=`radial-gradient(circle at 50% 50%,transparent 0 42%,#${new THREE.Color(color).getHexString()}44 72%,transparent 100%)`;this.screen.classList.remove('splash');void this.screen.offsetWidth;this.screen.classList.add('splash')}
  }
  scoreLabel(position,text,color='#eaffb5'){
    const canvas=document.createElement('canvas');canvas.width=256;canvas.height=96;const c=canvas.getContext('2d');c.font='900 42px system-ui';c.textAlign='center';c.fillStyle=color;c.shadowColor='#102b16';c.shadowBlur=10;c.fillText(text,128,58);const tex=new THREE.CanvasTexture(canvas),mat=new THREE.SpriteMaterial({map:tex,transparent:true,depthTest:false}),sprite=new THREE.Sprite(mat);sprite.position.copy(position);sprite.scale.set(1.05,.39,1);this.scene.add(sprite);this.labels.push({sprite,age:0,life:.85})
  }
  update(dt){
    for(let i=this.particles.length-1;i>=0;i--){const p=this.particles[i];p.age+=dt;p.v.y-=4.6*dt;p.mesh.position.addScaledVector(p.v,dt);p.mesh.rotation.x+=dt*5;p.mesh.material.opacity=Math.max(0,1-p.age/p.life);if(p.age>=p.life){this.scene.remove(p.mesh);p.mesh.material.dispose();this.particles.splice(i,1)}}
    for(let i=this.labels.length-1;i>=0;i--){const p=this.labels[i];p.age+=dt;p.sprite.position.y+=dt*.32;p.sprite.material.opacity=Math.max(0,1-p.age/p.life);if(p.age>=p.life){this.scene.remove(p.sprite);p.sprite.material.map.dispose();p.sprite.material.dispose();this.labels.splice(i,1)}}
  }
  clear(){for(const p of this.particles){this.scene.remove(p.mesh);p.mesh.material.dispose()}for(const p of this.labels){this.scene.remove(p.sprite);p.sprite.material.map.dispose();p.sprite.material.dispose()}this.particles=[];this.labels=[]}
}
