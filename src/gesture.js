export class BladeGesture {
  constructor(canvas,{sensitivity=2,onSegment=()=>{},onEnd=()=>{}}={}){
    this.canvas=canvas;this.ctx=canvas.getContext('2d');this.sensitivity=sensitivity;this.onSegment=onSegment;this.onEnd=onEnd;
    this.active=false;this.points=[];this.stroke={length:0,hits:new Set(),scores:[]};this.resize();
    this.down=e=>this.pointerDown(e);this.move=e=>this.pointerMove(e);this.up=e=>this.pointerUp(e);
    canvas.addEventListener('pointerdown',this.down);canvas.addEventListener('pointermove',this.move);window.addEventListener('pointerup',this.up);window.addEventListener('pointercancel',this.up);window.addEventListener('resize',()=>this.resize(),{passive:true});
  }
  setEnabled(v){this.enabled=v;this.canvas.style.pointerEvents=v?'auto':'none';if(!v)this.cancel()}
  resize(){const d=Math.min(devicePixelRatio||1,2),r=this.canvas.getBoundingClientRect();this.canvas.width=Math.max(1,Math.round(r.width*d));this.canvas.height=Math.max(1,Math.round(r.height*d));this.ctx.setTransform(d,0,0,d,0,0)}
  pointerDown(e){if(!this.enabled||e.button>0)return;e.preventDefault();this.active=true;this.canvas.setPointerCapture?.(e.pointerId);const p=this.point(e);this.points.push(p);this.stroke={length:0,hits:new Set(),scores:[],started:p.t};}
  pointerMove(e){if(!this.active||!this.enabled)return;e.preventDefault();const now=this.point(e),prev=this.points[this.points.length-1];if(!prev)return;const dx=now.x-prev.x,dy=now.y-prev.y,dist=Math.hypot(dx,dy);if(dist<1)return;const spacing=7,steps=Math.max(1,Math.ceil(dist/spacing));
    for(let i=1;i<=steps;i++){const p={x:prev.x+dx*i/steps,y:prev.y+dy*i/steps,t:prev.t+(now.t-prev.t)*i/steps};const a=this.points[this.points.length-1];const d=Math.hypot(p.x-a.x,p.y-a.y);this.stroke.length+=d;this.points.push(p);const speed=d/Math.max(1,p.t-a.t);this.onSegment(a,p,speed,this.stroke)}
  }
  pointerUp(e){if(!this.active)return;e?.preventDefault?.();this.active=false;this.onEnd(this.stroke);this.stroke={length:0,hits:new Set(),scores:[]}}
  point(e){const r=this.canvas.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top,t:performance.now()}}
  render(now=performance.now()){
    const c=this.ctx,w=this.canvas.clientWidth,h=this.canvas.clientHeight;c.clearRect(0,0,w,h);this.points=this.points.filter(p=>now-p.t<250);if(this.points.length<2)return;
    c.save();c.lineCap='round';c.lineJoin='round';for(let i=1;i<this.points.length;i++){const a=this.points[i-1],b=this.points[i],life=Math.max(0,1-(now-b.t)/250),speed=Math.min(1,Math.hypot(b.x-a.x,b.y-a.y)/12);c.strokeStyle=`rgba(181,255,124,${life*(.38+.62*speed)})`;c.shadowColor='#d7ff9a';c.shadowBlur=10+speed*16;c.lineWidth=2+life*5;c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke()}c.restore();
  }
  cancel(){this.active=false;this.points.length=0;this.stroke={length:0,hits:new Set(),scores:[]};this.ctx.clearRect(0,0,this.canvas.width,this.canvas.height)}
  dispose(){this.canvas.removeEventListener('pointerdown',this.down);this.canvas.removeEventListener('pointermove',this.move);window.removeEventListener('pointerup',this.up);window.removeEventListener('pointercancel',this.up)}
}
