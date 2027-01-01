// Procedural, non-musical sound effects. Created on the first interaction.
let soundNoise=null,engine=null,lastStep=0,wasOut=false,wind=null
function noiseBuffer(){
 if(soundNoise)return soundNoise
 const a=audioContext,n=a.sampleRate*2,buf=a.createBuffer(1,n,a.sampleRate),d=buf.getChannelData(0)
 let r=seeded(553),v=0
 for(let i=0;i<n;i++){v=.3*v+.7*(r()*2-1);d[i]=v}
 return soundNoise=buf
}
function soundBurst(type,volume=.07){
 if(muted||!audioContext||audioContext.state!=='running')return
 if(type==='horn'){let a=audioContext,g=a.createGain(),t=a.currentTime;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(volume*.5,t+.06);g.gain.setValueAtTime(volume*.5,t+1.3);g.gain.linearRampToValueAtTime(0,t+1.6);g.connect(a.destination);for(let q of [311,370,466]){let o=a.createOscillator();o.type='sawtooth';o.frequency.value=q;let f=a.createBiquadFilter();f.type='lowpass';f.frequency.value=1500;o.connect(f);f.connect(g);o.start(t);o.stop(t+1.7)}return}
 let a=audioContext,s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain(),time=type==='kick'?.13:type==='door'?.21:.11
 s.buffer=noiseBuffer();f.type='lowpass';f.frequency.value=type==='door'?690:type==='kick'?260:indoors>=0?1200:1800;g.gain.setValueAtTime(volume,a.currentTime);g.gain.exponentialRampToValueAtTime(.0001,a.currentTime+time)
 s.connect(f);f.connect(g);g.connect(a.destination);s.start(a.currentTime,Math.random());s.stop(a.currentTime+time)
}
function updateSound(distanceMoved){
 if(!audioContext||audioContext.state!=='running')return
 let a=audioContext,t=a.currentTime
 if(!engine){
 let o=a.createOscillator(),f=a.createBiquadFilter(),g=a.createGain()
 o.type='sawtooth';o.frequency.value=38;f.type='lowpass';f.frequency.value=115;g.gain.value=0;o.connect(f);f.connect(g);g.connect(a.destination);o.start();engine={o,f,g}
 let s=a.createBufferSource(),wf=a.createBiquadFilter(),wg=a.createGain();s.buffer=noiseBuffer();s.loop=true;wf.type='lowpass';wf.frequency.value=150;wg.gain.value=0;s.connect(wf);wf.connect(wg);wg.connect(a.destination);s.start();wind={wg}
 }
 let enabled=!muted&&shade.hidden&&!document.hidden
 engine.g.gain.setTargetAtTime(enabled&&driving?.025:0,t,.07);engine.o.frequency.setTargetAtTime(39+Math.abs(carSpeed)*4.4,t,.08);engine.f.frequency.setTargetAtTime(110+Math.abs(carSpeed)*22,t,.08)
 wind.wg.gain.setTargetAtTime(enabled&&indoors<0?.017:0,t,.25)
 if(!enabled||driving){lastStep=0;return}
 lastStep+=distanceMoved
 if(lastStep>(actor.scale.x*actor.gaitLength(isRunning())/2)){lastStep=0;soundBurst('step',.05)}
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&engine){let t=audioContext.currentTime;engine.g.gain.setTargetAtTime(0,t,.04);wind.wg.gain.setTargetAtTime(0,t,.04)}})
