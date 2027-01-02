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
// Things you hear in a scene: somebody knocking, a coin, a cup hitting the step
function sound(kind,volume=1){
 if(muted||!audioContext||audioContext.state!=='running')return
 let a=audioContext,now=a.currentTime+.01,ping=(f,t,len,v,type='sine')=>{let o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(v*volume,now+t);g.gain.exponentialRampToValueAtTime(.0001,now+t+len);o.connect(g);g.connect(a.destination);o.start(now+t);o.stop(now+t+len)}
 let hiss=(t,len,v,f,type='lowpass',q=.7)=>{let s=a.createBufferSource(),b=a.createBiquadFilter(),g=a.createGain();s.buffer=noiseBuffer();b.type=type;b.frequency.value=f;b.Q.value=q;g.gain.setValueAtTime(v*volume,now+t);g.gain.exponentialRampToValueAtTime(.0001,now+t+len);s.connect(b);b.connect(g);g.connect(a.destination);s.start(now+t,Math.random());s.stop(now+t+len)}
 if(kind==='knock'){ping(165,0,.10,.30,'triangle');ping(96,0,.14,.34);hiss(0,.05,.5,900)}
 if(kind==='shutter'){hiss(0,.03,.5,3000,'bandpass',1.2);ping(210,0,.03,.14,'square');hiss(.085,.04,.4,2200,'bandpass',1.2);ping(160,.085,.03,.10,'square')}
 if(kind==='clap')hiss(0,.075,.55,1500,'bandpass',.9)
 if(kind==='coin'){ping(3180,0,.35,.05);ping(4720,.005,.28,.035);ping(3180,.09,.4,.035)}
 if(kind==='car'){hiss(0,.12,.8,240);ping(72,0,.16,.5);hiss(.02,.05,.25,2400)}
 if(kind==='smash'){hiss(0,.28,.7,3600,'highpass');for(let [f,t] of [[2650,0],[3900,.02],[5200,.05],[3300,.11],[4400,.17],[2900,.26]])ping(f,t,.16,.05)}
 if(kind==='whistle'){for(let t of volume>.55?[0,.28,.56]:[0]){let o=a.createOscillator(),l=a.createOscillator(),m=a.createGain(),g=a.createGain(),len=volume>.55&&t>.5?.6:.2;o.type='square';o.frequency.value=2350;l.frequency.value=34;m.gain.value=130;l.connect(m);m.connect(o.frequency);g.gain.setValueAtTime(.0001,now+t);g.gain.linearRampToValueAtTime(.022,now+t+.02);g.gain.setValueAtTime(.022,now+t+len);g.gain.linearRampToValueAtTime(.0001,now+t+len+.04);o.connect(g);g.connect(a.destination);for(let q of [o,l]){q.start(now+t);q.stop(now+t+len+.06)}}}
 if(kind==='cheer')for(let i=0;i<9;i++)hiss(i*.07,.9,.10,700+i*130,'bandpass',1.2)
 if(kind==='flap')for(let i=0;i<11;i++)hiss(i*.07+.02*Math.random(),.045,.30*(1-i/12),1500+Math.random()*900,'bandpass',.8)
 if(kind==='cloth'){hiss(0,.16,.22,2600,'bandpass',.6)}
 if(kind==='paper')hiss(0,.12,.18,3800,'highpass')
 if(kind==='switch'){hiss(0,.03,.5,2500);ping(900,0,.03,.1)}
 if(kind==='drop')hiss(0,.10,.3,420)
 if(kind==='ratchet')for(let i=0;i<4;i++){hiss(i*.055,.025,.4,2900,'bandpass',2);ping(1250,i*.055,.02,.03)}
 if(kind==='tick'){hiss(0,.02,.18,3200,'bandpass',3);ping(2100,0,.015,.02)}
 if(kind==='chime')for(let i=0;i<4;i++){ping(392,i*1.05,1.5,.09);ping(784,i*1.05,1.1,.035);ping(1083,i*1.05,.7,.018)}
 if(kind==='bell'){ping(1046,0,1.1,.07);ping(2093,0,.6,.03);ping(1568,.01,.8,.02)}
 if(kind==='air'){hiss(0,.7,.22,3400,'highpass');hiss(.05,.5,.10,1200,'bandpass',.8)}
 if(kind==='ring')for(let n=0;n<2;n++)for(let i=0;i<14;i++){ping(1180,n*.62+i*.032,.05,.05,'triangle');ping(1490,n*.62+.016+i*.032,.05,.04,'triangle')}
 if(kind==='splash'){hiss(0,.10,.35,900);hiss(.04,.22,.18,2400,'bandpass',.8);ping(210,.02,.12,.10)}
 if(kind==='static')hiss(0,.16,.16,2100,'bandpass',.5)
 if(kind==='putt'){ping(88,0,.07,.16,'sawtooth');hiss(0,.06,.30,420)}
 if(kind==='grind')hiss(0,.26,.16,5200,'bandpass',2.5)
 if(kind==='fire')for(let i=0;i<16;i++){hiss(Math.random()*1.1,.02+.05*Math.random(),.12+.3*Math.random(),900+2600*Math.random(),'bandpass',1.4);if(!i)hiss(0,1.25,.30,320)}
 if(kind==='crash'){hiss(0,.9,.9,520);hiss(.05,.5,.6,1900);for(let i=0;i<8;i++){ping(70+i*23,i*.07,.16,.16,'triangle');hiss(.1+i*.08,.07,.4,1200+i*200)}}
 if(kind==='laugh')for(let v=0;v<9;v++){ // a crowd: each voice is a buzz through two vowels, in short bursts that get lower and quieter
  let low=[118,132,104,205,236,221,148,252,126][v],o=a.createOscillator(),g=a.createGain(),f1=a.createBiquadFilter(),f2=a.createBiquadFilter(),t0=now+.05+v*.09*Math.random()+(v%3)*.08,n=7+v%4,rate=.165+.02*(v%3);o.type='sawtooth';f1.type=f2.type='bandpass';f1.frequency.value=720+40*(v%4);f2.frequency.value=1180+70*(v%3);f1.Q.value=3.2;f2.Q.value=4.5;g.gain.setValueAtTime(.0001,now)
  for(let i=0;i<n;i++){let t=t0+i*rate,k=.045*volume*(1-.6*i/n);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(k,t+.025);g.gain.exponentialRampToValueAtTime(.0001,t+rate*.78);o.frequency.setValueAtTime(low*(1.28-.30*i/n),t);o.frequency.linearRampToValueAtTime(low*(1.05-.28*i/n),t+rate*.8);hiss(t-now,.05,.05,1500,'bandpass',1)}
  o.connect(f1);o.connect(f2);f1.connect(g);f2.connect(g);g.connect(a.destination);o.start(now);o.stop(t0+n*rate+.1)}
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
