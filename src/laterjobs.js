// People who could do with a hand from the time Sasha has a counter of his own.
QUESTS.push({key:'clock',was:35,title:'Nine things',from:52,to:64,who:['gran',8,80],at:[-13.4,-18.3,.25],what:'Anya’s gran has left something at the station, and she’s not sure what'})
// A line said out loud while there's a card on the screen
function aloud(id){voice(id).then(c=>{if(!c||muted||!audioContext)return;aloud.was?.stop?.();let s=audioContext.createBufferSource();s.buffer=c.b;s.connect(audioContext.destination);s.start();aloud.was=s}).catch(()=>{})}
// ---- Nine things, and she'll tell you about it if you ask the right way
const NINE=[ // name, red, opens, makes a noise, heavy, and how to draw it on a 90 by 70 card
 ['An alarm clock',0,0,1,0,g=>{g.ring(45,38,20,'#5f7f8c');g.disc(45,38,16,'#f4efdf');g.line(45,38,45,27);g.line(45,38,53,41);g.disc(33,16,7,'#5f7f8c');g.disc(57,16,7,'#5f7f8c')}],
 ['A radio',1,0,1,1,g=>{g.box(16,24,58,34,'#a8352a');g.disc(32,41,11,'#2a2420');g.box(50,31,18,8,'#f0dfae');g.disc(54,49,4,'#f0dfae');g.disc(65,49,4,'#f0dfae');g.line(62,24,74,8)}],
 ['A bicycle bell',1,0,1,0,g=>{g.dome(45,46,22,'#b93a2c');g.box(21,46,48,6,'#8d979b');g.line(67,48,78,40)}],
 ['A suitcase',0,1,0,1,g=>{g.box(14,22,62,38,'#6b4a2e');g.box(25,22,6,38,'#2f2118');g.box(59,22,6,38,'#2f2118');g.ring(45,20,8,'#2f2118',.5)}],
 ['An umbrella',1,1,0,0,g=>{g.dome(45,34,28,'#b32f3a');g.line(45,34,45,58);g.ring(50,58,5,'#40342a',.5,1)}],
 ['A birdcage',0,1,1,0,g=>{for(let i=0;i<6;i++)g.line(26+i*7.6,22,26+i*7.6,58);g.box(22,56,46,5,'#8a7f52');g.ring(45,24,20,'#8a7f52',.5);g.disc(44,42,7,'#d8b43c');g.disc(50,37,4,'#d8b43c')}],
 ['A samovar',0,1,1,1,g=>{g.egg(45,36,17,21,'#b98a35');g.box(36,54,18,8,'#8b6524');g.box(38,8,14,8,'#8b6524');g.line(61,40,72,44);g.line(72,44,72,51);g.ring(26,34,6,'#8b6524')}],
 ['An iron',0,0,0,1,g=>{g.poly([14,54,74,54,68,34,38,34],'#6d7579');g.ring(50,26,14,'#3a3029',.5)}],
 ['A pair of boots',1,0,0,0,g=>{for(let x of [0,34]){g.box(14+x,12,15,36,'#a53128');g.poly([14+x,46,29+x,46,40+x,58,14+x,58],'#a53128')}}]]
const ASK_=[['Was it red?',1,'q_clock_4',0],['Did it open?',2,'q_clock_5',0],['Did it make a noise?',3,'q_clock_6',1],['Was it heavy?',4,'q_clock_7',0]]
function thingPic(draw){
 let c=document.createElement('canvas');c.width=180;c.height=140;let k=c.getContext('2d');k.scale(2,2);k.lineCap='round';k.lineWidth=3;
 draw({disc(x,y,r,f){k.fillStyle=f;k.beginPath();k.arc(x,y,r,0,TAU);k.fill()},ring(x,y,r,f,part=1,down){k.strokeStyle=f;k.beginPath();k.arc(x,y,r,down?0:part<1?PI:0,down?PI:part<1?TAU:TAU);k.stroke()},dome(x,y,r,f){k.fillStyle=f;k.beginPath();k.arc(x,y,r,PI,TAU);k.fill()},egg(x,y,a,b,f){k.fillStyle=f;k.beginPath();k.ellipse(x,y,a,b,0,0,TAU);k.fill()},box(x,y,w,h,f){k.fillStyle=f;k.beginPath();k.roundRect(x,y,w,h,3);k.fill()},line(a,b,x,y){k.strokeStyle='#40342a';k.beginPath();k.moveTo(a,b);k.lineTo(x,y);k.stroke()},poly(p,f){k.fillStyle=f;k.beginPath();for(let i=0;i<p.length;i+=2)k.lineTo(p[i],p[i+1]);k.fill()}});return c
}
var remembering=null
const whatWasIt=()=>new Promise(done=>{
 let asked=new Set(),stop=false;modal('<small>Nine things</small><h2 id=wn>Ask her about it</h2><div class=asks></div><div class=things></div>');panel.classList.add('speech');let H=$('#wn'),A=panel.querySelector('.asks'),G=panel.querySelector('.things')
 let cards=NINE.map(([name,,,,,draw],i)=>{let b=btn('',()=>{if(stop||b.disabled)return;if(i){aloud('q_clock_8');H.textContent='“'+LINES.q_clock_8[1]+'”';b.disabled=true;return}stop=true;b.classList.add('fine');sound('ring',.7);H.textContent='That’s the one';setTimeout(()=>{remembering=null;closePanel();done(asked.size)},1100)},'thing',G);b.append(thingPic(draw),name);return b})
 ASK_.forEach(([t,k,id,yes],n)=>{let b=btn(t,()=>{if(stop)return;asked.add(n);b.disabled=true;aloud(id);H.textContent='“'+LINES[id][1]+'”';cards.forEach((c,i)=>{if(NINE[i][k]!==yes)c.disabled=true})},'',A)});remembering={left:()=>cards.filter(c=>!c.disabled).length}
})
jobBeats('clock',async()=>{
 let G=asker();await chat(G,[[G,'q_clock_1'],[actor,'q_clock_2'],[G,'q_clock_3']]);film.shot=shotOn(G,.34,1.2);await whatWasIt();await pause(.2);await say(G,'q_clock_9',{shot:shotOn(G,-.28,1.1)});await say(actor,'q_clock_10',{shot:shotOn(actor,-.32,1.15)});await say(G,'q_clock_11',{shot:shotOn(G,.24,1.0)});await pause(.4);await questDone('It’s still on the shelf, behind the birdcage. I wound it up, and it still works.',1)
})
// ---- Five letters, and the rain's had the envelopes
QUESTS.push({key:'post',was:36,title:'First lines',from:62,to:84,who:['zoya',12,52],at:[19.5,-6.2,-2.1],what:'Zoya’s got everybody’s letters'},{key:'candles',was:37,title:'Ninety-one',from:86,to:98,who:['anya',1,31],at:[-10.3,8.4,-2],what:'Anya needs somebody who can count'})
const POST_=[['gran','q_post_4'],['viktor','q_post_5'],['andrei','q_post_6'],['cold','q_post_7'],['zoya','q_post_8']],DOORS_=[['viktor','Viktor, downstairs'],['zoya','Zoya'],['gran','Anya’s gran'],['cold','The man at number seventeen'],['andrei','Andrei, from the market']]
const whoseLetter=()=>new Promise(done=>{
 let n=0,stop=false;modal('<small>First lines</small><h2 id=pl></h2><div class="needs post_"></div>');panel.classList.add('speech');let G=panel.querySelector('.needs'),show=()=>{let [k,id]=POST_[n];$('#pl').textContent=LINES[id][1];G.dataset.want=k;aloud(id)}
 DOORS_.forEach(([k,name])=>{let b=btn(name,()=>{if(stop||b.disabled)return;if(k!==POST_[n][0]){sound('drop',.4);return toast('It isn’t for '+({viktor:'Viktor',zoya:'Zoya',gran:'her',cold:'him',andrei:'Andrei'})[k])}b.disabled=true;sound('paper',.9);if(++n<POST_.length)return show();stop=true;$('#pl').textContent='She’s gone very quiet';setTimeout(()=>{closePanel();done()},1300)},'need',G);b.dataset.k=k});show()
})
jobBeats('post',async()=>{
 let Z=asker();await chat(Z,[[Z,'q_post_1'],[actor,'q_post_2'],[Z,'q_post_3']]);film.shot=shotOn(Z,.34,1.2);await whoseLetter();film.shot=shotOn(Z,-.26,1.05);await pause(1.2);await say(Z,'q_post_9');await say(actor,'q_post_10',{shot:shotOn(actor,-.32,1.15)});await say(Z,'q_post_11',{shot:shotOn(Z,.22,1.0)});await pause(.4);await questDone('Zoya’s daughter’s coming home on Friday. I could hear the hoover from the yard.',1)
})
// ---- The shop only sells them in packets
const PACKETS=[36,25,20,17,13,10,8]
const ninetyOne=()=>new Promise(done=>{
 let on=new Set(),stop=false;modal('<small>Ninety-one</small><h2 id=nn></h2><div class=packets></div>');panel.classList.add('speech');let G=panel.querySelector('.packets'),H=$('#nn'),draw=()=>{let n=[...on].reduce((a,i)=>a+PACKETS[i],0);H.textContent=n===91?'Ninety-one. Exactly':n?n+(n>91?'. She’d never forgive you':', and you need ninety-one'):'You need ninety-one, and you can’t split a packet';if(n===91&&!stop){stop=true;sound('bell',.6);setTimeout(()=>{closePanel();done()},1500)}};PACKETS.forEach((n,i)=>{let b=btn('',()=>{if(stop)return;on.has(i)?on.delete(i):on.add(i);sound('tick',.6);b.classList.toggle('on',on.has(i));draw()},'packet',G);b.dataset.n=n;b.innerHTML='<i>'+'|'.repeat(Math.min(12,Math.round(n/3)))+'</i><b>'+n+'</b>'});draw()
})
jobBeats('candles',async()=>{
 let A=asker();await chat(A,[[A,'q_candles_1'],[actor,'q_candles_2'],[A,'q_candles_3']]);film.shot=shotOn(A,.34,1.2);await ninetyOne();await pause(.2);await say(A,'q_candles_4',{shot:shotOn(A,-.28,1.1)});dark(true);await pause(.5);await caption('The next day','',1.6)
 // And then somebody has to be told to make a wish
 let [x,z]=[-13.4,-18.3];sendOff('anya');let G=bring('gran',8,89,x,z,.25,{move:true,arms:FOLDED}),B=bring('anya',1,31,x+1.1,z-.35,-.3,{move:true});B.stare=[x,z+1];outside(...spot(x+.5,z+1.6),0);if(!film)filmStart();stand(x+.4,z+1.5,towards(x+.4,z+1.5,x,z));film.face=towards(x+.4,z+1.5,x,z);G.stare='me';let c=group(stage.g,archX+x+.25,floorAt(archX+x,archZ+z)+.92,archZ+z+.62);shape(c,cylinderS,cloth('#f4ecd8',.6),0,.05,0,.17,.10,.17).castShadow=true;shape(c,cylinderS,cloth('#8a4a2c',.7),0,.005,0,.19,.02,.19);let fire=new T.MeshBasicMaterial({color:0xffc24a}),r=seeded(9);for(let i=0;i<91;i++){let a=i*2.4,d=.155*Math.sqrt(i/91),u=d*Math.cos(a),v=d*Math.sin(a);shape(c,cylinderS,cloth(['#b3382c','#31567a','#e9b53a','#f2efe6'][i%4],.6),u,.125,v,.0035,.05,.0035);ovalS(c,fire,u,.157,v,.0045,.010,.0045)}
 film.shot=shotFrom(high(x+1.9,1.65,z+2.6),high(x+1.5,1.5,z+2.2),high(x+.2,1.0,z+.5),8);dark(false);await pause(1.9);await say(G,'q_candles_5',{shot:shotOn(G,.30,1.25)});await say(actor,'q_candles_6',{shot:shotOn(actor,-.30,1.1)});await say(G,'q_candles_7',{shot:shotOn(G,-.24,1.1)});await pause(.6);await questDone('She’s ninety-one. She blew out eleven of them, and then she said the rest were somebody else’s job.',1)
})
