const LINES={
 o1:["Mum","Sasha, where have you got to? I’ve got to go in eleven minutes, and you’ve got my keys."],
 o2:["Sasha","I’m nearly home, Mum. I’m just coming up to the arch."],
 k0:["Kirill","Pull it tight. It’s one ruble, and nobody gets through without paying."],
 p0:["Pasha","What if it’s somebody bigger than us?"],
 k01:["Kirill","Then it’s free."],
 k1:["Kirill","Toll road. One ruble."],
 s1:["Sasha","Since when?"],
 k2:["Kirill","Since we started standing here."],
 p1:["Pasha","It’s a good rope, this. He got it off the third-floor landing."],
 k3:["Kirill","Shut up, Pasha."],
 k4:["Kirill","See? Easy. Same again tomorrow."],
 a1:["Anya","Sasha! Up here! That’s my gran’s washing line! Ring thirty-two!"],
 n1:["A neighbour","Who’s that? It’s my day off!"],
 g1:["Anya’s gran","Yes? Who is it?"],
 s2:["Sasha","It’s Sasha. I know where your washing line is."],
 g2:["Anya’s gran","Kirill! Is that my washing line? You bring that back up here this minute!"],
 k5:["Kirill","Oh no. Pasha, let go. Let go of it!"],
 p2:["Pasha","Mine! I’ve got it!"],
 k6:["Kirill","Pasha! What about the rope?"],
 k7:["Kirill","Hey! Where do you think you’re going?"],
 k8:["Kirill","Got you! The price has just gone up."],
 k9:["Kirill","Fine! Go on, then! See if I care!"],
 v1:["Viktor","That’s enough, lad. Leave the kid alone, or I’ll come up and see your father."],
 m0:["Mum","Three minutes, Sasha!"],
 m1:["Mum","There you are. Keys. Thank you, love."],
 m2:["Mum","You paid them? Then they’ll be there tomorrow as well."],
 m3:["Mum","I heard Anya’s gran from in here. I think the whole street did."],
 m4:["Mum","I saw that from the window. He’s not a bad goalkeeper, that boy."],
 m5:["Mum","Look at your coat. Did you come through that fence again?"],
 m6:["Mum","You went all the way round? Good. Nobody can charge you for that."],
 m7:["Mum","Sasha, I’ve missed my bus. That’s the second time this week."],
 m8:["Mum","What shall we do if they’re there again tomorrow?"],
 m9:["Mum","Good. Nobody should have to do that on their own."],
 m10:["Mum","All right. Then we’ll get you out of bed a bit earlier."]
}
// People talking out in the world: a camera on whoever's speaking, their voice, their mouth
// moving and the words underneath. Any chapter can use it.
//   await say(person,'k1',{to:shot})   somebody says a line, and it carries on when they've finished
//   await pick(['Yes','No'])           the player answers: click, tap, or press 1 or 2
// Call filmStart() first to take over the camera and filmEnd() afterwards. Without that it's a
// shout across the yard, and the player keeps playing.
let film=null,spoken=null,waits=[],answers=null
const voiceClips={},sayBox=$('#say')
function voice(id){
 return voiceClips[id]??=(async()=>{
 if(!voiceURLs[id]||!audioContext){delete voiceClips[id];return null}
 let b=await audioContext.decodeAudioData(await (await fetch(voiceURLs[id])).arrayBuffer()),d=b.getChannelData(0),n=Math.floor(b.sampleRate/30),loud=[]
 for(let i=0;i<d.length;i+=n){let s=0;for(let j=i;j<Math.min(d.length,i+n);j++)s+=d[j]*d[j];loud.push(Math.min(1,Math.sqrt(s/n)*5.5))}
 return {b,loud}
 })().catch(()=>null)
}
function filmStart(){film={shot:null,skip:false};keys={};document.body.classList.add('film')}
function filmEnd(){film=null;document.body.classList.remove('film');hush()}
// Drop everything that was going to happen next. Whoever was waiting on it never carries on.
function filmCancel(){waits=[];answers=null;filmEnd()}
function hush(){
 if(spoken){try{spoken.source?.stop()}catch{}if(spoken.who)spoken.who.open=0}
 spoken=null;if(!answers)sayBox.hidden=true
}
function pause(s){return film?.skip?Promise.resolve():new Promise(done=>waits.push({at:clock+s,done}))}
function say(who,id,{shot,far=0}={}){
 let [name,text]=LINES[id];hush()
 if(film&&shot)film.shot=shot
 if(film?.skip)return Promise.resolve()
 return new Promise(done=>{
 let me=spoken={who,id,text,done,start:clock,end:clock+1+text.length*.058,loud:null,source:null}
 sayBox.hidden=false;sayBox.replaceChildren();let b=document.createElement('b'),t=document.createElement('span');b.textContent=name;t.textContent=text;sayBox.append(b,t)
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
 if(k==='escape')film.skip=true
 if(['e',' ','enter','escape','tap'].includes(k)){let all=film.skip?waits.splice(0):[];said();all.forEach(w=>w.done())}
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
function shotOf(p,{side=.42,back=1.5,up=.02,aim=0,drift=.05}={}){
 let t=0,at=new T.Vector3()
 return dt=>{
 t+=dt;p.joints[p.head].getWorldPosition(at);at.y+=.085*p.scale.y;let a=p.rotation.y,far=back
 for(let n=.4;n<=back;n+=.1){let x=at.x+Math.sin(a)*n+Math.cos(a)*side*n/back,z=at.z+Math.cos(a)*n-Math.sin(a)*side*n/back;if(yardSolid(x,z)||blocked(x,z,at.y,true)){far=Math.max(.7,n-.15);break}}
 let s=side+drift*Math.sin(t*.35)
 camera.position.set(at.x+Math.sin(a)*far+Math.cos(a)*s,at.y+up,at.z+Math.cos(a)*far-Math.sin(a)*s)
 camera.lookAt(at.x-Math.cos(a)*aim,at.y-.05,at.z+Math.sin(a)*aim)
 }
}
function shotFrom(from,to,look,secs=6){
 let t=0,p=new T.Vector3();return dt=>{t+=dt;let k=Math.min(1,t/secs);k=k*k*(3-2*k);camera.position.copy(p.copy(from).lerp(to,k));camera.lookAt(look.isVector3?look:look())}
}
