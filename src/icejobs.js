// People who could do with a hand when Sasha's seventeen: a musician with half a tune, and a photographer who's been paid to lose somebody.
QUESTS.push(
 {key:'tune',was:33,title:'Half a tune',from:42,to:54,who:['busker',43,58],at:[-10.3,8.4,-2],what:'There’s a man with an accordion in the yard'},
 {key:'fewer',was:34,title:'One man fewer',from:45,to:55,who:['foto',36,35],at:[19.5,-6.2,-2.1],what:'The photographer’s looking for somebody with good eyes'})
// ---- Half a tune. Five notes, and it's Dad's: he whistled it in the kitchen, and he whistles it on the train
const REEDS=[293.66,349.23,392,440,523.25],TUNE=[[0,.36],[1,.36],[2,.36],[3,.72],[2,.36],[1,.36],[2,.36],[0,.9]],LATER=[[3,.36],[4,.36],[3,.36],[2,.72],[1,.36],[2,.36],[1,.36],[0,1.3]]
function reed(hz,len=.4,vol=.05){
 if(muted||!audioContext||audioContext.state!=='running')return;let a=audioContext,t=a.currentTime,f=a.createBiquadFilter(),g=a.createGain();f.type='lowpass';f.frequency.value=1700;f.Q.value=.8;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.05);g.gain.setValueAtTime(vol*.85,t+len*.8);g.gain.exponentialRampToValueAtTime(.0001,t+len+.12);f.connect(g);g.connect(a.destination)
 for(let d of [-4,5,1203]){let o=a.createOscillator();o.type='sawtooth';o.frequency.value=hz;o.detune.value=d;let q=a.createGain();q.gain.value=d>1000?.22:.5;o.connect(q);q.connect(f);o.start(t);o.stop(t+len+.15)}
}
function whistled(hz,len=.4,vol=.045){
 if(muted||!audioContext||audioContext.state!=='running')return;let a=audioContext,t=a.currentTime,o=a.createOscillator(),v=a.createOscillator(),w=a.createGain(),g=a.createGain();o.type='sine';o.frequency.setValueAtTime(hz*3.9,t);o.frequency.exponentialRampToValueAtTime(hz*4,t+.05);v.frequency.value=5.6;w.gain.value=hz*.045;v.connect(w);w.connect(o.frequency);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.05);g.gain.setValueAtTime(vol*.8,t+len*.75);g.gain.exponentialRampToValueAtTime(.0001,t+len+.05);o.connect(g);g.connect(a.destination);o.start(t);v.start(t);o.stop(t+len+.1);v.stop(t+len+.1)
}
const playOut=async(notes,voice=reed,each)=>{for(let [i,l] of notes){each?.(i);voice(REEDS[i],l*.9);await pause(l)}}
let busking=null
const copyHim=()=>inScene(done=>{
 modal('<small>Half a tune</small><h2 id=bt>Listen</h2><div class=reeds></div><p class=beads></p>');panel.classList.add('speech');let R=panel.querySelector('.reeds'),H=$('#bt'),beads=panel.querySelector('.beads'),round=0,LEN=[3,5,8],at=0,mine=false,stop=false,keys=REEDS.map((hz,i)=>{let b=btn(String(i+1),()=>press(i),'reed',R);b.setAttribute('aria-label','Note '+(i+1));return b})
 let flash=i=>{let k=keys[i];k.classList.remove('lit');void k.offsetWidth;k.classList.add('lit')},dots=()=>beads.innerHTML=Array.from({length:LEN[round]},(_,i)=>'<i'+(i<at?' class=on':'')+'></i>').join(''),K=e=>{let n=Number(e.key)-1;if(n>=0&&n<5){e.preventDefault();e.stopImmediatePropagation();press(n)}},end=()=>{stop=true;busking=null;removeEventListener('keydown',K,true)}
 let show=async()=>{mine=false;at=0;dots();H.textContent='Listen';R.classList.add('his');for(let [i,l] of TUNE.slice(0,LEN[round])){if(stop||shade.hidden)return end();flash(i);reed(REEDS[i],l*.9);await new Promise(r=>setTimeout(r,l*1000))}if(stop||shade.hidden)return end();mine=true;R.classList.remove('his');H.textContent='Now you'}
 let press=i=>{if(!mine)return;flash(i);reed(REEDS[i],.32);if(i!==TUNE[at][0]){mine=false;H.textContent='Not quite. Listen again';soon(()=>!stop&&!shade.hidden&&show(),1000);return}at++;dots();if(at<LEN[round])return;mine=false;if(++round<LEN.length){H.textContent='That’s it. There’s a bit more';soon(()=>!stop&&!shade.hidden&&show(),1000)}else{end();H.textContent='That’s as far as he goes';soon(()=>{closePanel();done()},1100)}}
 busking={get next(){return mine?TUNE[at][0]:-1},get mine(){return mine}};listening('keydown',K,true);dots();soon(show,700)
})
// The box itself: two ends, and a lot of folded card between them
function squeezebox(p){
 let g=group(p,0,1.13,.27),red=paintOn('#7c1f26',.25),pearl=paintOn('#efe6d4',.3),gold=paintOn('#c9a24a',.35),end=s=>{let e=group(g,s*.17,0,0);box(e,red,0,0,0,.10,.34,.19).castShadow=true;box(e,gold,s*-.048,0,0,.006,.345,.195);return e},R=end(-1),L=end(1)
 box(R,pearl,-.045,0,.10,.05,.32,.035);for(let i=0;i<12;i++)if(![2,6,9].includes(i))box(R,paintOn('#15171a',.3),-.060,-.14+i*.025,.121,.028,.011,.010);for(let i=0;i<15;i++)ovalS(L,pearl,.053,-.10+.05*(i%5),-.05+.05*Math.floor(i/5),.008,.008,.008)
 let folds=group(g);for(let i=0;i<9;i++)box(folds,paintOn(i%2?'#1e1c1b':'#8a2a2c',.8),-.112+i*.028,0,0,.026,i%2?.29:.325,i%2?.15:.178);g.pull=k=>{folds.scale.x=1+k;L.position.x=.17+.24*k*.5*1.1;folds.position.x=.066*k;R.position.x=-.17-.0*k;L.rotation.z=-k*.25};return g
}
function flatCap(p){let g=group(p.brow,0,.158,-.006),c=paintOn('#4a4640',.95),top=shape(g,new T.SphereGeometry(1,24,12,0,TAU,0,PI*.54),c,0,0,0,.121,.098,.145);top.rotation.x=.07;let k=ovalS(g,c,0,-.012,.120,.088,.010,.072);k.rotation.x=.20;ovalS(g,c,0,.098,-.004,.014,.008,.014);g.traverse(o=>{if(o.isMesh)o.castShadow=true})}
const SQUEEZE=k=>[[-.30,-.80,.30,.28,.34,.90,0],[.34+k*.25,-.78,.28,-.16+k*.40,.30,.92,0]]
jobBeats('tune',async()=>{
 let M=asker(),A=squeezebox(M),t=0;flatCap(M);stage.tick=dt=>{t+=dt;let k=.5+.5*Math.sin(t*1.5);A.pull(k);M.arms=SQUEEZE(k)};await chat(M,[[M,'q_tune_1'],[actor,'q_tune_2'],[M,'q_tune_3']]);await copyHim();await say(actor,'q_tune_4',{shot:shotOn(actor,-.34,1.2)})
 // Nobody says anything while he whistles the rest
 let [x,z]=local(M);film.shot=shotFrom(high(x+5.2,1.7,z-4.6),high(x+4.2,1.6,z-3.7),high(x+.4,1.15,z-.5),9);actor.look=[.25,-.15];await pause(.5);await playOut(LATER,whistled);await pause(.3);M.stare='me';film.shot=shotOn(M,.30,1.1);await pause(1.3);actor.look=null;await say(M,'q_tune_5');await say(actor,'q_tune_6',{shot:shotOn(actor,-.30,1.15)});film.shot=shotOn(M,-.26,1.0);await pause(1.2);await say(M,'q_tune_7');await pause(.5);await questDone('He’d got the first half from a man on the Thursday train. I knew the second half. Dad used to whistle it in the kitchen.',2)
})
// ---- One man fewer: a picture with somebody taken out of it, and not very well
let leftBehind=null
const lookClosely=(pic,spots)=>inScene(done=>{
 modal('<small>One man fewer</small><h2 id=lk>Find the three bits of him that are still there</h2><div class=old></div>');panel.classList.add('speech');let box_=panel.querySelector('.old'),found=0,c=pic.getContext('2d');box_.append(pic);leftBehind=spots
 pic.onclick=e=>{let r=pic.getBoundingClientRect(),x=(e.clientX-r.left)*pic.width/r.width,y=(e.clientY-r.top)*pic.height/r.height,s=spots.filter(s=>!s.got&&Math.hypot(x-s.x,(y-s.y)*(s.flat||1))<Math.max(s.r,30)).sort((a,b)=>Math.hypot(x-a.x,y-a.y)-Math.hypot(x-b.x,y-b.y))[0];if(!s){if(!spots.some(s=>s.got&&Math.hypot(x-s.x,(y-s.y)*(s.flat||1))<Math.max(s.r,30))){sound('tick');toast('There’s nothing wrong with that bit')}return}
  s.got=true;found++;sound('paper');c.strokeStyle='#d8432b';c.lineWidth=4;c.beginPath();c.ellipse(s.x,s.y,Math.max(s.r,26),Math.max(s.r,26)/(s.flat||1),0,0,TAU);c.stroke();$('#lk').textContent=s.say+(found<3?' '+(3-found)+' to go':'');if(found>2)soon(()=>{leftBehind=null;closePanel();done()},1500)}
})
// It's a real photograph: everybody stands under the arch, it's taken twice, once without him, and then bits of him are put back
async function takeHimOut(){
 dark(true);await pause(.5);dusk(false);let was=[px,pz],F=stage.who.foto,home=local(F);px=archX-10;pz=archZ;film.hide=true;place(F,-16,6,0);let men=[['o1',32,30,-1.25,0],['o2',16,19,-.42,0],['o3',21,33,.44,-.12],['o4',33,29,1.22,-.08]].map(([k,id,age,z,d])=>bring(k,id,age,-3.3+d,z,-PI/2+z*-.10,{stare:null}));for(let p of men)p.look=[0,0];men[0].arms=FOLDED;men[1].arms=POCKETS;men[2].arms=[[-.80,-.42,.42,-.86,.50,-.02,0],null];men[3].arms=GIVE
 let back=()=>Math.max(3.6,2.0/(Math.tan(camera.fov*PI/360)*camera.aspect)); // far enough away to get them all in, on a phone held upright
 film.shot=()=>{camera.position.copy(high(-3.3-back(),1.45,.0));camera.lookAt(high(-3.3,1.02,0))};await inScene(done=>Promise.all(men.map(p=>p.dressed)).then(done));film.shot();camera.updateMatrixWorld();await pause(1.2)
 let W=620,H=400,full=photograph(W,H),D=men[2],at=v=>{let s=renderer.domElement,k=Math.min(s.width/W,s.height*.80/H),q=v.clone().project(camera);return [((q.x+1)/2*s.width-(s.width-W*k)/2)/k,((1-q.y)/2*s.height-(s.height-H*k)/2)/k]},hand=at(handOf(D,0)),feet=at(D.position.clone().add(new T.Vector3(0,.05,0))),top=at(D.position.clone().add(new T.Vector3(0,1.7,0))),tall=feet[1]-top[1]
 D.visible=D.blob.visible=false;await pause(.3);let out=photograph(W,H),c=out.getContext('2d'),keep=(x,y,a,b)=>{let m=document.createElement('canvas');m.width=W;m.height=H;let q=m.getContext('2d');q.filter='blur(2px)';q.beginPath();q.ellipse(x,y,a,b,0,0,TAU);q.fill();q.filter='none';q.globalCompositeOperation='source-in';q.drawImage(full,0,0);c.drawImage(m,0,0)}
 // Everybody's got a shadow, and so has he. They lie along the ground, whichever way the camera's looking at it
 let along=(p,t,w=0)=>at(p.position.clone().add(new T.Vector3(-.95*t+.78*w,.01,1.25*t+.62*w)));for(let p of men){c.save();c.globalAlpha=.36;c.filter='blur(2.5px)';c.fillStyle='#000';c.beginPath();[[0,-.15],[0,.15],[.45,.19],[.80,.25],[.86,.09],[.86,-.09],[.80,-.25],[.45,-.19]].forEach(([t,w],n)=>n?c.lineTo(...along(p,t,w)):c.moveTo(...along(p,t,w)));c.fill();let [x,y]=along(p,.95),[a,b]=along(p,1.06),[u,v]=along(p,.95,.12);c.beginPath();c.ellipse(x,y,Math.max(5,Math.hypot(a-x,b-y)),Math.max(3,Math.hypot(u-x,v-y)*.7),Math.atan2(b-y,a-x),0,TAU);c.fill();c.restore()}
 keep(hand[0],hand[1],tall*.085,tall*.060);keep(feet[0],feet[1]+tall*.030,tall*.13,tall*.062)
 c.globalCompositeOperation='multiply';c.fillStyle='#e8d6ae';c.fillRect(0,0,W,H);c.globalCompositeOperation='source-over';c.strokeStyle='#efe6d0';c.lineWidth=16;c.strokeRect(0,0,W,H);c.fillStyle='#f3ead2';c.font='italic bold 22px Georgia,serif';c.fillText('1995',W-82,H-24)
 dark(true);for(let k of ['o1','o2','o3','o4'])sendOff(k);[px,pz]=was;film.hide=false;place(F,...home,F.rotation.y)
 let middle=along(D,.68)
 return [out,[{x:hand[0],y:hand[1],r:tall*.10,say:'A hand.'},{x:feet[0],y:feet[1]+tall*.030,r:tall*.12,say:'Two shoes.'},{x:middle[0],y:middle[1],r:tall*.24,flat:tall*.24/Math.max(18,Math.abs(along(D,1.05)[1]-along(D,.3)[1])*.5+6),say:'His shadow.'}]]
}
jobBeats('fewer',async()=>{
 let F=asker();await chat(F,[[F,'q_fewer_1'],[actor,'q_fewer_2'],[F,'q_fewer_3']]);let a=local(actor),b=actor.rotation.y,[pic,spots]=await takeHimOut();stand(...a,b);film.face=b;F.stare='me';film.shot=bothOf(F);dark(false);await pause(.6);await lookClosely(pic,spots);await say(actor,'q_fewer_4',{shot:shotOn(actor,-.34,1.2)});await say(F,'q_fewer_5',{shot:shotOn(F,.32,1.15)});film.shot=shotOn(actor,-.24,1.0);await pause(1.6);await questDone('He’d taken a man out of an old picture of our arch, and left a hand, two shoes and a shadow. Gleb’s in it. He only looks about nineteen.',3)
})
