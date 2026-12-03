export class GameAudio {
  constructor(enabled=true){this.enabled=enabled;this.ctx=null;this.master=null;this.noise=null}
  async unlock(){if(!this.enabled)return;const C=window.AudioContext||window.webkitAudioContext;if(!C)return;if(!this.ctx){this.ctx=new C();this.master=this.ctx.createGain();this.master.gain.value=.32;this.master.connect(this.ctx.destination);const b=this.ctx.createBuffer(1,this.ctx.sampleRate*.45,this.ctx.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,1.7);this.noise=b}if(this.ctx.state==='suspended')await this.ctx.resume()}
  setEnabled(v){this.enabled=v;if(this.master)this.master.gain.value=v?.32:0}
  tone(freq,duration=.12,type='sine',gain=.16,slide=.7){if(!this.enabled||!this.ctx)return;const t=this.ctx.currentTime,o=this.ctx.createOscillator(),g=this.ctx.createGain();o.type=type;o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(Math.max(30,freq*slide),t+duration);g.gain.setValueAtTime(gain,t);g.gain.exponentialRampToValueAtTime(.001,t+duration);o.connect(g).connect(this.master);o.start(t);o.stop(t+duration)}
  noiseHit(duration=.16,gain=.2,filter=1200){if(!this.enabled||!this.ctx||!this.noise)return;const t=this.ctx.currentTime,s=this.ctx.createBufferSource(),f=this.ctx.createBiquadFilter(),g=this.ctx.createGain();s.buffer=this.noise;f.type='bandpass';f.frequency.value=filter;f.Q.value=.7;g.gain.setValueAtTime(gain,t);g.gain.exponentialRampToValueAtTime(.001,t+duration);s.connect(f).connect(g).connect(this.master);s.start(t);s.stop(t+duration)}
  whoosh(speed=1){this.noiseHit(.09,.06+Math.min(.1,speed*.03),2100)}
  slice(kind='soft'){if(kind==='coconut'){this.noiseHit(.23,.32,620);this.tone(100,.16,'square',.08,.45)}else{this.noiseHit(.18,.22,1150);this.tone(280,.10,'triangle',.08,.62)}}
  miss(){this.tone(120,.22,'sawtooth',.09,.5)}
  combo(n){this.tone(460+n*75,.18,'sine',.14,1.35)}
  wave(){this.tone(420,.12,'triangle',.12,1.5);setTimeout(()=>this.tone(680,.2,'triangle',.12,1.35),100)}
  gameOver(){this.tone(230,.45,'sawtooth',.12,.25)}
}
