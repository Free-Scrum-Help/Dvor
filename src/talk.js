// People talking out in the world: a camera on whoever's speaking, their voice, their mouth
// moving and the words underneath. Any chapter can use it.
//   await say(person,'k1',{to:shot})   somebody says a line, and it carries on when they've finished
//   await pick(['Yes','No'])           the player answers: click, tap, or press 1 or 2
// Call filmStart() first to take over the camera and filmEnd() afterwards. Without that it's a
// shout across the yard, and the player keeps playing.
// Inside one of the rooms in sets.js, or null out in the town. What's underfoot and what's in the way come from there
let stageRoom=null
const baseAt=(x,z)=>stageRoom?stageRoom.y:terrainY(x,z),floorAt=(x,z)=>stageRoom?stageRoom.floor?stageRoom.floor(x-archX-INN[0],z-archZ-INN[1]):stageRoom.y:surfaceHeight(x,z)
let film=null,spoken=null,waits=[],answers=null,lensNow=59
const voiceClips={},sayBox=$('#say')
function voice(id){
 return voiceClips[id]??=(async()=>{
 if(!voiceURLs[id]||!audioContext){delete voiceClips[id];return null}
 let b=await audioContext.decodeAudioData(await (await fetch(voiceURLs[id])).arrayBuffer()),d=b.getChannelData(0),n=Math.floor(b.sampleRate/30),loud=[]
 for(let i=0;i<d.length;i+=n){let s=0;for(let j=i;j<Math.min(d.length,i+n);j++)s+=d[j]*d[j];loud.push(Math.min(1,Math.sqrt(s/n)*5.5))}
 return {b,loud}
 })().catch(()=>{delete voiceClips[id];return null})
}
function filmStart(){film={shot:null,skip:false};sayBox.replaceChildren();keys={};document.body.classList.add('film')}
function filmEnd(){film=null;document.body.classList.remove('film');lens();hush()}
// Where you are while it's being filmed: walking somewhere, or standing the way you've been told to
function filmActor(dt){
 if(film?.walk){let [a,b]=film.walk,d=dist(archX+a-px,archZ+b-pz);if(d>.2&&!film.skip){let n=Math.min(d,(film.speed||1.25)*dt);px+=(archX+a-px)/d*n;pz+=(archZ+b-pz)/d*n;actor.rotation.y=Math.atan2(archX+a-px,archZ+b-pz);stride+=n/(actor.scale.x*actor.gaitLength(0))*TAU;film.pace=1}else{if(film.skip){px=archX+a;pz=archZ+b}film.pace=0;film.walk=null}}
 else if(film?.face!=null){film.pace=0;turnTo(actor,film.face,dt,7)}
}
// Drop everything that was going to happen next. Whoever was waiting on it never carries on.
function filmCancel(){waits=[];answers=null;filmEnd()}
function hush(){
 if(spoken){try{spoken.source?.stop()}catch{}if(spoken.who)spoken.who.open=0}
 spoken=null;if(!answers)sayBox.hidden=true
}
function pause(s){return film?.skip?Promise.resolve():new Promise(done=>waits.push({at:clock+s,done}))}
function say(who,id,{shot,far=0}={}){
 let [name,text]=LINES[id];hush();if(who)who.mouth=id
 if(film&&shot)film.shot=shot
 if(who&&!film?.skip)perform(who,id,text)
 if(film?.skip)return Promise.resolve()
 return new Promise(done=>{
 let me=spoken={who,id,text,done,start:clock,end:clock+1+text.length*.058,loud:null,source:null}
 sayBox.hidden=false;sayBox.replaceChildren();let b=document.createElement('b'),t=document.createElement('span');b.textContent=who?.calls||name;t.textContent=text;sayBox.append(b,t)
 voice(id).then(c=>{
 if(spoken!==me||!c)return
 me.loud=c.loud;me.start=clock;me.end=clock+c.b.duration+.28
 if(muted)return
 let a=audioContext,s=a.createBufferSource(),g=a.createGain();s.buffer=c.b;g.gain.value=1/(1+far/16);s.connect(g)
 if(id==='o1'||id==='m0'){let f=a.createBiquadFilter();f.type='bandpass';f.frequency.value=1500;f.Q.value=.7;g.connect(f);f.connect(a.destination)}else g.connect(a.destination)
 s.start();me.source=s
 })
 })
}
function said(){let s=spoken;if(!s)return;hush();s.done()}
function pick(options){
 return new Promise(done=>{
 answers=done;sayBox.hidden=false;let old=sayBox.querySelector('.answers');if(old)old.remove()
 let row=document.createElement('div');row.className='answers';sayBox.append(row)
 options.forEach((t,i)=>btn((touchy?'':i+1+'  ')+t,()=>choose(i),i?'':'hot',row))
 })
}
function choose(i){
 let a=answers;if(!a||!sayBox.querySelectorAll('.answers button')[i])return
 answers=null;sayBox.hidden=true;signal(520,.06,.03);a(i)
}
// A key or a tap moves whoever's talking on. Escape skips to the next thing you have to decide.
function filmKey(k){
 if(answers){if(k>='1'&&k<='9')choose(k-1);return}
 if(!film||film.keys?.(k))return
 if(k==='escape')film.skip=true
 if(['e',' ','enter','escape','tap'].includes(k)){let all=film.skip?waits.splice(0):waits.filter(w=>w.tap);waits=waits.filter(w=>!all.includes(w));said();all.forEach(w=>w.done())}
}
const faces=[]
function talkFrame(){
 for(let w of waits.filter(w=>clock>=w.at)){waits.splice(waits.indexOf(w),1);w.done()}
 if(spoken){
 let s=spoken,t=clock-s.start
 if(s.who)s.who.open=s.loud?s.loud[Math.floor(t*30)]||0:Math.max(0,.45*Math.sin(t*17)*Math.sin(t*5.3+1))
 if(clock>s.end)said()
 }
}
// Shots. A person's shot stands in front of them, a bit to one side, and comes closer if there's a wall in the way.
function shotOf(p,{side=.42,back=1.5,up=.02,aim=0,drift=.05,through=false}={}){
 let t=0,at=new T.Vector3(),head=new T.Vector3()
 let shot=dt=>{
 // People move when they talk. The camera's being held by somebody, so it follows a little late
 p.brow.getWorldPosition(head);head.y+=.085*p.scale.y;if(!t||at.distanceTo(head)>.6)at.copy(head);else at.lerp(head,1-Math.exp(-dt*2.2));t+=dt;let a=p.rotation.y,far=back
 for(let n=.4;n<=back;n+=.1){let x=at.x+Math.sin(a)*n+Math.cos(a)*side*n/back,z=at.z+Math.cos(a)*n-Math.sin(a)*side*n/back;if(!stageRoom&&!through&&(yardSolid(x,z)||blocked(x,z,at.y,true))){far=Math.max(.7,n-.15);break}}
 let s=side+drift*Math.sin(t*.35)
 camera.position.set(at.x+Math.sin(a)*far+Math.cos(a)*s,at.y+up,at.z+Math.cos(a)*far-Math.sin(a)*s)
 camera.lookAt(at.x-Math.cos(a)*aim,at.y-.05,at.z+Math.sin(a)*aim)
 }
 // A longer lens, so that you can see what their face is doing. Less so if it's close already
 shot.fov=Math.min(59,(innerWidth<innerHeight?52:47)+Math.max(0,1.3-back)*17);return shot
}
function shotFrom(from,to,look,secs=6){
 let t=0,p=new T.Vector3();return dt=>{t+=dt;let k=Math.min(1,t/secs);k=k*k*(3-2*k);camera.position.copy(p.copy(from).lerp(to,k));camera.lookAt(look.isVector3?look:look())}
}
