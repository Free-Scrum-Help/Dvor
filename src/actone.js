// Act 1: the opening in 2026, and chapters 2 to 10. Chapter 1 is in rope.js.
const PITCH=[P.courts[0][0]-archX,P.courts[0][1]-archZ],DOORSTEP=[-13.05,-22.75],SEVENTEEN=[-32.0,-25.9],WORKSHOP=[-58.3,-35.7],MUMDOOR=[27,-12.55],GARAGE=[-93.51,1.21],SANDPIT=[-27,-1]
const choiceWas=c=>state.decisions[c-1]||0,paidUp=()=>state.arch==='paid'
function boys(up=true){let K=bring('kirill',5,14,-1.75,-1.36,-PI/2,{stare:null}),B=bring('pasha',7,14,-1.75,1.36,-PI/2,{stare:null});stage.rope={up,down:up?0:1};return [K,B]}
const dusk=b=>state.evening=b
// ================================================================ The opening
function futureFrame(dt){
 let C=rope.cast;for(let p of [C.kirill,C.pasha,C.viktor,C.mum])p.visible=p.blob.visible=false;C.anya.visible=C.gran.visible=rope.ball.visible=false
 stageLife(dt);rope.gear.visible=true;lineOfRope(high(-1.72,1.0,-1.98),high(-1.72,1.0,1.98),.12)
}
async function openingFilm(){
 let C=rope.cast,loaded=0,t0=clock;stageClear();rope.future=true;dusk(false);filmStart();film.hide=true;dark(true);ready('x')
 Promise.all([loadAutos(),outfitOf('sasha_boss'),outfitOf('linegirl')]).then(()=>loaded=1,()=>loaded=1)
 await caption('Orsha, 2026','',2.4);await until(()=>loaded||clock>t0+12||film?.skip)
 let me=bring('boss',15,36,-7.4,1.0,PI/2,{visible:false,stare:null}),girl=bring('girl',17,7,-1.45,.15,-PI/2,{stare:null,arms:FOLDED}),car=bringCar('shestisoty',null,-33,-6.33,1.354),from=[-33,-6.33],to=[-10.4,-1.35],t=0,was=0
 girl.scale.multiplyScalar(.93);car.auto.driver=[13,30];let along=()=>{let k=Math.min(1,t/7);return k<.5?k*1.3:1-(1-k)**2*1.4}
 stage.tick=dt=>{t+=dt;let k=Math.min(1,along()),x=archX+from[0]+(to[0]-from[0])*k,z=archZ+from[1]+(to[1]-from[1])*k;car.position.set(x,surfaceHeight(x,z),z);car.auto.spin+=(k-was)*23.1/.33;car.auto.brake=t>3.4&&t<9;car.auto.lit=true;was=k}
 let at=(h,u=0,v=0)=>()=>new T.Vector3(car.position.x+u,car.position.y+h,car.position.z+v)
 film.shot=shotFrom(high(-14.6,.75,-6.4),high(-13.9,1.0,-6.8),at(.72),7);dark(false);await pause(.9);await say(null,'x1');await until(()=>t>6.6||film?.skip);if(film?.skip)t=9
 film.shot=shotFrom(high(-17.2,2.3,-4.9),high(-16.2,2.1,-4.5),high(-1.7,1.15,.1),6);await pause(.5);await say(null,'x2');await say(null,'x3',{shot:shotFrom(high(-7.2,1.25,-1.4),high(-6.2,1.2,-1.1),high(-1.5,.95,.15),5)})
 sound('car');me.visible=true;film.shot=shotFrom(high(-11.8,1.9,4.6),high(-10.6,1.8,4.2),high(-4,1.1,.2),5);await walk(me,[[-3.75,.12]],1.5)
 me.stare=girl;girl.stare=me;await pause(.35);await say(girl,'x4',{shot:shotOn(girl,.38,1.5)})
 await say(me,'x5',{shot:shotOn(me,-.42,1.45)});await pause(.25);await say(girl,'x6',{shot:shotOn(girl,-.3,1.15)})
 film.shot=shotOn(me,.3,1.15);await pause(1.9);film.shot=shotFrom(high(3.6,1.5,.6),high(4.6,1.55,.75),high(-3,1.15,.1),6);await pause(2);dark(true);await pause(.8)
 await caption('Orsha, 2000','Twenty-six years earlier',2.8);stageClear();rope.future=false;C.viktor.visible=C.viktor.blob.visible=C.mum.visible=C.mum.blob.visible=rope.ball.visible=true;film.hide=false;dark(false);sayChapter(1)
}
// ================================================================ 2. A window opens
function upstairs(gran=false,twin=false){
 let b=rope.balcony;rope.cast.anya.visible=true;rope.cast.gran.visible=gran;if(!rope.twin){let p=rope.twin=character(0,10);b.add(p);p.position.set(.5,0,.86);p.scale.multiplyScalar(1.1);Object.assign(p,{open:0,easy:true})}
 rope.twin.visible=twin;rope.cast.anya.stare='me';rope.cast.anya.arms=null;return rope.cast.anya
}
// Somebody comes up to the rope. They pay, or they're let through, or they turn round
async function passBy(key,id,age,what,speed=2.1){
 let p=bring(key,id,age,-8.2,1.1,PI/2,{move:true}),K=stage.who.kirill,r=stage.rope;p.stare=K;await walk(p,[[-5.5,.3],[-2.95,-.35]],speed)
 if(what==='pay'){p.arms=GIVE;K.holding=false;await after(.45);sound('coin');await after(.35)}else if(what==='back'){K.stare=p;await after(.9)}else await after(.25)
 if(what==='back'){walk(p,[[-5.5,1.6],[-10,3.5]],1.5).then(()=>sendOff(key));return after(1)}
 r.up=false;walk(p,[[-.2,0],[5,.6],[13,1]],speed).then(()=>sendOff(key));await after(1.25);r.up=true;await after(.15)
}
const PAYERS='Zoya|Ilya|Nina|Old Fyodor|Vera|Petya’s dad|Tamara|The postman|Galina|Oleg|Sveta|Lyuba|Anton|Raya|Valya|Stepan|Zina|Katya|Sasha’s mum|Yura|Larisa|Maxim|Tonya|Pavel|Rita|Gena|Alla|Roma|Nadya|Timur|Liza|Kostik|Marina|Andrei|Klava|Denis|Inna|Vadim|Yana|Grisha|Polina'.split('|')
function paperCard(top,html,below=''){modal('<small>'+top+'</small><div class=paper>'+html+'</div>'+below)}
const theList=()=>inScene(done=>{
 paperCard('Anya’s notebook','<h2>Who paid this week</h2><div class=names></div>','<p>One of them’s been underlined. Which one?</p>')
 let box=panel.querySelector('.names');PAYERS.forEach((n,i)=>btn(n,()=>{if(n==='Sasha’s mum'){closePanel();done()}else toast('That one isn’t underlined')},n==='Sasha’s mum'?'under':'',box));let c=document.createElement('p');c.className='sum';c.textContent=PAYERS.length+' people';panel.querySelector('.paper').append(c)
})
SCENES[2]=[async()=>{
 startAt(-31,-9,1.9);let [K,B]=boys(),A=upstairs(),[bx,bz]=BALCONY;stage.tick=()=>A.arms=!film&&!spoken?wave():null
 after(1.4).then(()=>shout(A,'c2_1',8));await errand(...DOORSTEP,'Go up to Anya’s',{use:'Go up'})
 filmStart();dark(true);sound('car',.4);await pause(.8);upstairs(false,true);let me=rope.twin;A.stare=.75;me.stare=-.75;dark(false)
 let both=shotFrom(high(bx+1.9,9.75,bz+3.9),high(bx+1.3,9.7,bz+3.3),high(bx,9.3,bz+.8),9);film.shot=both;await pause(.5);await say(A,'c2_2');await say(me,'c2_3',{shot:shotOn(me,.35,1.2)});await say(A,'c2_4',{shot:shotOn(A,-.35,1.2)})
 // Anya's gran's opera glasses
 let sway=0;document.body.classList.add('glasses');lens(innerWidth<innerHeight?30:11);film.shot=dt=>{sway+=dt;camera.position.copy(high(bx+.6,10.05,bz+1.5));camera.lookAt(high(-2.75+.10*Math.sin(sway*.7),1.05+.05*Math.sin(sway*1.1),.0))}
 await pause(.8);await passBy('a',12,40,'pay');await passBy('b',6,8,'back');await passBy('c',9,30,'pay',2.3);await passBy('d',13,35,'free');await passBy('e',8,30,'pay',2.3)
 document.body.classList.remove('glasses');lens();film.shot=both;await say(A,'c2_5',{shot:shotOn(A,-.35,1.25)});await say(A,await reply(['Two','Three','Four'])===1?'c2_6':'c2_7',{shot:shotOn(A,-.3,1.15)})
 await say(A,'c2_8');let j=await reply(['I’ll help you','Keep my name out of it']);await say(A,j?'c2_10':'c2_9',{shot:shotOn(A,-.4,1.2)})
 await say(A,'c2_11');await theList();await say(me,'c2_12',{shot:shotOn(me,.3,1.1)});await say(A,'c2_13',{shot:shotOn(A,-.3,1.05)});await pause(1.1);chapterOver(j)
}]
// ================================================================ 3. Chalk line
const little=()=>[bring('boy',9,8,PITCH[0]-5.2,PITCH[1]+10.6,2,{stare:[PITCH[0],PITCH[1]-6]}),bring('tot',6,7,PITCH[0]-6.3,PITCH[1]+9.6,2,{stare:[PITCH[0],PITCH[1]-6]})]
function onPitch(){let [x,z]=PITCH;return [bring('misha',2,10,x-3.4,z+9,2.6),bring('pasha',7,14,x,z-10.4,0),little()]}
SCENES[3]=[async()=>{
 let [x,z]=PITCH;startAt(137,12.5,PI/2+.5);let [M,B]=onPitch();await errand(x-2.6,z+7.4,'Find Misha at the pitch',{r:3.2})
 filmStart();squareUp(M,1.5);film.shot=shotOn(M,.45,1.5);await say(M,'c3_1');stand(x-.6,z-7.4,PI);B.stare='me';film.shot=bothOf(B,actor,{back:3.4});await say(B,'c3_2',{shot:shotOn(B,.4,1.5)});await say(actor,'c3_3',{shot:shotOn(actor,-.45,1.5)});await say(B,'c3_4',{shot:shotOn(B,-.35,1.3)});filmEnd()
},async()=>{
 let [x,z]=PITCH;startAt(x,z+5,PI);let [M,B]=onPitch();M.stare='me';toast('Walk up to the ball, turn to aim, and press '+(touchy?'Kick':'E')+'. Three goals in ninety seconds.')
 for(;;){
  let won=null,quiet=0,near=0;stand(x,z+5,PI)
practice={i:0,score:0,end:clock+90,x:0,z:2,vx:0,vz:0,reset:0,story:{at:0,win:()=>won=true,lose:()=>won=false,saved:()=>{near=.5;if(clock>quiet){quiet=clock+7;shout(B,'c3_6',5)}},scored:()=>shout(M,'c3_7',5)}};courtViews[0].ball.visible=true
   B.act=dt=>{let s=practice?.story;if(!s)return;let u=archX+x+s.at-B.position.x;B.position.x+=u;B.position.z=archZ+z-10.45;B.rotation.y=0;B.stare=0;B.tread+=dt*6;B.moving=.3;near=Math.max(0,near-dt);B.arms=near?[[-.5,.1,.8,-.1,.7,.7],[.5,.1,.8,.1,.7,.7]]:[[-.55,-.6,.45,-.25,-.1,.95],[.55,-.6,.45,.25,-.1,.95]]}
  await until(()=>won!==null||!practice);B.act=null;B.arms=null;if(won===null)continue // gone off somewhere on the map: start the match again
  if(won)break;filmStart();B.stare='me';await say(B,'c3_5',{shot:shotOn(B,.4,1.5)});await reply(['Have another go']);filmEnd()
 }
},async()=>{
 let [x,z]=PITCH;startAt(x,z-6.5,PI);let [M,B,[k1,k2]]=onPitch();filmStart();place(B,x+.2,z-10,0);stand(x-.3,z-8,PI);B.stare='me';await say(B,'c3_8',{shot:shotOn(B,.4,1.45)})
 place(M,x-2,z-6.7,2);M.stare='me';film.face=towards(x-.3,z-8,x-2,z-6.7);film.shot=bothOf(M);await say(M,'c3_9',{shot:shotOn(M,.4,1.4)});let j=await reply(['Everybody','Our block first']);await say(M,j?'c3_11':'c3_10',{shot:shotOn(M,-.35,1.3)})
 let car=bringCar(...WHITE,x+13.4,z-3,0),G=bring('gleb',16,23,x+11.4,z-2.6,-PI/2,{stare:[x,z-8]});if(!j){walk(k1,[[x+2,z+3]],2.9);walk(k2,[[x-1,z+1]],2.7)}
 let t=0,c=0;G.act=dt=>{t+=dt;let k=(t%.95)/.95,o=k<.2?k/.2:k>.55?1:Math.max(0,1-(k-.2)/.06);if(k>.26&&k<.55)o=0;if(Math.floor(t/.95+.72)>c){c++;sound('clap',.8)}let w=.64-.42*o;G.arms=[[-.12,-.8,.58,w,.28,.8],[.12,-.8,.58,-w,.28,.8]]}
 film.shot=shotFrom(high(x-2,1.7,z+1.5),high(x-.5,1.7,z+1.2),high(x-1,1.1,z-7),5);await pause(1.9);M.stare=B.stare=[x+11.4,z-2.6];film.face=towards(x-.3,z-8,x+11.4,z-2.6)
 film.shot=shotFrom(high(x+6.5,1.7,z-6.5),high(x+7.6,1.65,z-5.6),high(x+11.9,1.15,z-2.5),6);await pause(1.6);await say(M,'c3_12',{shot:shotOn(M,.35,1.2)});film.shot=shotOn(G,.3,1.5);await pause(1.8);B.rotation.y=.4;B.stare='me';await say(B,'c3_13',{shot:shotOn(B,.35,1.1)});film.shot=shotOn(G,-.25,1.05);await pause(2);chapterOver(j)
}]
// ================================================================ 4. Exact change
// Kirill's way to the garage. At the ones with a 1 he stops and looks back
const ROUND=[[-20,-6],[-41.5,-14.6,1],[-45.6,-29.5],[-47.6,-37.2,1],[-69,-36.9,1],[-80,-29.5],[-85.6,-14.5,1],[-88.6,-3],[-91.9,.85]]
function inSight(a,b,x,z){let d=dist(x-a,z-b),y=baseAt(archX+x,archZ+z)+1;for(let n=.9;n<d-.35;n+=.5){let u=archX+a+(x-a)*n/d,v=archZ+b+(z-b)*n/d;if(stageRoom){if(roomSolid(u,v,0,1))return false;continue}if(blocked(u,v)||yardSolid(u,v)||carAt(u,v,0)||townTall(u,v,y,false))return false}return true}
function tailing(){return inScene(done=>{
 let K=stage.who.kirill,t={i:1,from:1,notice:0,gone:0,stop:0,caught:0,called:false},leg=()=>{K.stare=null;K.speed=1.28;K.path=routeTo(...local(K),...ROUND[t.i]).slice(1)}
 stage.tail=t;leg();stage.goals.push({hide:true,text:'Follow Kirill, and don’t let him see you'});hud()
 let again=why=>{let q=ROUND[t.from-1],back=[,[-8.2,1.8],[-24,-7],[-44.5,-20],[-45.8,-30],[-54,-37.6],[-64,-37.2],[-78,-31.5],[-80,-29]][t.from];t.i=t.from;t.notice=t.gone=t.stop=t.caught=0;place(K,...q,towards(...q,...ROUND[t.i]));stand(...back,towards(...back,...q));stage.trail=[];leg();toast(why)}
 t.again=again
 stage.tick=(dt,x,z)=>{
  if(film)return;let [a,b]=local(K),d=dist(x-a,z-b),pace=dist(velocityX,velocityZ)
  if(t.caught){t.caught+=dt;K.stare='me';stage.say='';eyes(1,K,true);if(t.caught>2.3)again('He saw you. Have another go at that bit.');return}
  if(t.stop>0){t.stop-=dt;let p=ROUND[t.i-2]||[-2,0];K.stare=towards(a,b,...p)+.75*Math.sin(t.stop*2.3);if(t.stop<=0){if(t.i>=ROUND.length)return;t.from=t.i;leg()}}
  else if(!K.path){let q=ROUND[t.i];t.i++;if(t.i>=ROUND.length){stage.tick=null;stage.say='';eyes(0);stage.tail=null;stage.goals=[];return done()}if(q[2]){t.stop=2.9;if(!t.called){t.called=true;shout(K,'c4_4')}}else leg()}
  let off=Math.atan2(x-a,z-b)-K.rotation.y;off=Math.abs(Math.atan2(Math.sin(off),Math.cos(off)));let see=off<1.1&&d<27&&inSight(a,b,x,z)?(1-d/30)*1.5*(pace>1.9?1.5:pace>.2?1:.26):d<8&&pace>1.9?.55:d<3.2?.5:0
  t.notice=Math.max(0,Math.min(1,t.notice+(see||-.34)*dt));if(t.notice>=1){t.caught=.01;K.path=null;shout(K,'c4_5');return}
  t.gone=d>40?t.gone+dt:0;if(t.gone>3.5)return again('You lost him. Try to keep him in sight.')
  eyes(t.notice,K);stage.say=t.stop>0?'He’s looking round. Keep still, or get behind something':d>29?'You’re losing him':d<7?'Too close. Drop back a bit':''
 }
})}
let eyeMarks=null
function eyes(n,p,seen=false){if(!eyeMarks){eyeMarks=[sightMark('?','#f4c873'),sightMark('!','#e0502c')];eyeMarks.forEach(m=>scene.add(m))}let [q,s]=eyeMarks;q.visible=!seen&&n>.04;s.visible=seen&&n>0;if(p)for(let m of eyeMarks){m.position.copy(p.position).y+=1.95}q.material.opacity=Math.min(1,.35+n);q.scale.setScalar(.26+.2*n)}
// Something small catching the light
let glintPic=null
function glint(parent,x,y,z){glintPic??=texture(64,64,g=>{let d=g.createRadialGradient(32,32,0,32,32,32);d.addColorStop(0,'#fffbe8');d.addColorStop(.18,'#ffe9a0aa');d.addColorStop(1,'#ffe9a000');g.fillStyle=d;g.fillRect(0,0,64,64);g.fillStyle='#fff8dc';g.fillRect(31,4,2,56);g.fillRect(4,31,56,2)});let s=new T.Sprite(new T.SpriteMaterial({map:glintPic,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));s.position.set(x,y,z);parent.add(s);s.onBeforeRender=()=>{let k=.5+.5*Math.sin(clock*4);s.material.opacity=.25+.75*k;s.scale.setScalar(.10+.10*k)};return s}
// The old ruble. It's the same one all the way through the story
function coin(parent,x,y,z){let g=group(parent,x,y,z),m=new T.MeshStandardMaterial({color:new T.Color('#c9c5b8').convertSRGBToLinear(),metalness:.55,roughness:.35});shape(g,new T.CylinderGeometry(.0175,.0175,.003,24),m,0,0,0,1,1,1);shape(g,new T.TorusGeometry(.0165,.0016,6,28),m,0,0,0,1,1,1).rotation.x=PI/2;coinFace??=new T.MeshStandardMaterial({map:texture(128,128,c=>{let d=c.createRadialGradient(52,44,8,64,64,66);d.addColorStop(0,'#e6e2d4');d.addColorStop(1,'#a9a597');c.fillStyle=d;c.fillRect(0,0,128,128);c.textAlign='center';for(let [o,k] of [[2,'#f4f1e6'],[0,'#6f6b5e']]){c.fillStyle=c.strokeStyle=k;c.font='bold 66px Georgia,serif';c.fillText('1',64+o*.7,80+o*.7);c.font='bold 17px Georgia,serif';c.fillText('РУБЛЬ',64+o*.5,104+o*.5);c.lineWidth=2;c.beginPath();c.arc(64+o*.5,64+o*.5,55,0,TAU);c.stroke()}}),metalness:.35,roughness:.4});for(let s of [-1,1]){let f=shape(g,new T.CircleGeometry(.0162,28),coinFace,0,s*.0018,0,1,1,1);f.rotation.x=-s*PI/2}return g}
let coinFace=null
function garageDoors(){
 if(stage.doors?.parent===stage.props)return stage.doors;let [x,z]=GARAGE,g=group(stage.props,x,terrainY(archX+x,archZ+z)-yard.position.y,z);g.rotation.y=1.429;stage.doors=g
 box(g,'#6b6a63',0,2.42,.16,3.1,.18,.46);for(let s of [-1,1])box(g,'#6b6a63',s*1.48,1.2,.16,.16,2.4,.46);box(g,new T.MeshBasicMaterial({color:0x07080a}),0,1.17,.22,2.8,2.34,.04)
 g.leaves=[-1,1].map(s=>{let h=group(g,s*1.4,0,.33);box(h,'#4b6659',-s*.69,1.17,0,1.36,2.28,.05);for(let y of [.25,1.17,2.1])box(h,'#3e564b',-s*.69,y,.04,1.3,.09,.04);box(h,'#3e564b',-s*1.28,1.17,.04,.07,2.2,.04);box(h,'#a9a79c',-s*1.2,1.12,.09,.05,.16,.06);return h})
 label(g,'24',-1.0,2.0,.42,'#2f443b',.5);return g
}
SCENES[4]=[async()=>{
 startAt(-29,9.5,1.7);boys();upstairs().visible=false;let A=bring('anya',1,10,-12.2,7.2,-1);garageDoors();await errand(-13.3,7.9,'Talk to Anya',{use:'Talk to Anya',r:2.4})
 filmStart();squareUp(A,1.5);film.shot=bothOf(A);await pause(.3);await say(A,'c4_1',{shot:shotOn(A,.42,1.4)});await say(actor,'c4_2',{shot:shotOn(actor,-.42,1.4)});await say(A,'c4_3',{shot:shotOn(A,-.35,1.3)});filmEnd();toast('Keep well back. When he stops, keep still or get behind something.')
},async()=>{
 startAt(-8.2,1.8,-2.1);let K=bring('kirill',5,14,-20,-6,-1.9,{stare:null}),B=stage.who.pasha;place(K,-20,-6,-1.9);K.rise=null;if(!stage.fresh)stand(-8.2,1.8,-2.1);if(B&&stage.rope){stage.rope=null;B.holding=false;B.arms=null;walk(B,[[2,0],[14,2]],1.3).then(()=>sendOff('pasha'))}K.holding=false;K.arms=null;garageDoors();upstairs().visible=!stage.who.anya
 await tailing()
},async()=>{
 startAt(-82,-22,.3);let K=bring('kirill',5,14,-91.9,.85,-1.6,{stare:-1.6});garageDoors();let y=surfaceHeight(archX-86.6,archZ-8.6)-yard.position.y,c=coin(stage.props,-86.6,y+.012,-8.6),glow=glint(stage.props,-86.6,y+.05,-8.6);sound('coin',.7)
 await errand(-86.6,-8.6,'He’s dropped something',{use:'See what it is',r:2})
 filmStart();stand(-86.1,-9.4,towards(-86.1,-9.4,-86.6,-8.6));actor.squat={down:.42,back:.06,lean:.35,knees:.4};actor.arms=[[-.05,-.75,.65,.1,-.75,.65],null]
 film.shot=shotFrom(high(-86.15,.50,-8.05),high(-86.35,.30,-8.28),high(-86.6,.02,-8.6),4);await pause(1.4);let j=await reply(['Leave it where he’ll find it','Keep it']);if(j){glow.visible=c.visible=false;state.money++;sound('coin')}await pause(.6);actor.squat=null;actor.arms=null
 // Leave it, and he comes back for it
 if(!j){dark(true);await pause(.45);stand(-81.6,-17.5,towards(-81.6,-17.5,-86.6,-8.6));place(K,-90.3,-4.4,towards(-90.3,-4.4,-86.9,-8.1));K.stare=null;K.look=[0,-.3];film.shot=shotFrom(high(-85.3,.50,-10.2),high(-85.5,.46,-9.9),high(-87.2,.85,-7.4),6);dark(false);await walk(K,[[-87.05,-8.1]],1.5);K.squat={down:.45,back:.08,lean:.34,knees:.4};K.arms=[[-.05,-.75,.65,.1,-.75,.65],null];await pause(.9);glow.visible=c.visible=false;sound('coin');await pause(.7);K.squat=K.arms=K.look=null;walk(K,[[-91.9,.85]],1.9);await pause(1.5);dark(true);await pause(.4);place(K,-91.9,.85,-1.6);K.path=null;K.stare=-1.6;stand(-86.1,-9.4,.3);dark(false)}
 filmEnd();state.kept=j;hud()
 await errand(-90.1,6.8,'Get close enough to hear',{r:1.3})
 // A door opens a crack
 let D=garageDoors(),G=bring('gleb',16,23,-93.62,1.78,1.43,{stare:1.43,visible:false});K.stare=-1.6;filmStart();film.face=-2.8
 film.shot=shotFrom(high(-88.7,1.5,-2.6),high(-89.3,1.48,-1.9),high(-92.8,1.25,1.4),8);K.arms=[[-.1,-.35,.9,.05,.75,.6],null];for(let i=0;i<2;i++){await pause(.45);sound('knock')}await pause(.7);K.arms=null
 let w=0,open=.0;stage.tick=dt=>{w+=(open-w)*(1-Math.exp(-3*dt));D.leaves[0].rotation.y=-w};open=.62;sound('car',.35);await pause(1.2);await say(null,'c4_6');await say(K,'c4_7',{shot:shotOn(K,.5,1.25)})
 G.visible=true;G.arms=[[-.1,-.8,.6,.02,.04,1,1.35],null];K.arms=GIVE;film.shot=shotFrom(high(-92.1,1.5,-1.15),high(-92.15,1.42,-.75),high(-92.55,1.08,1.6),5);await pause(.9);sound('coin');await pause(.7);K.arms=null
 if(j){await say(null,'c4_9');await say(K,'c4_10',{shot:shotOn(K,.45,1.2)});await say(null,'c4_11',{shot:shotOn(K,-.35,1.2)})}else await say(null,'c4_8')
 G.visible=false;await say(null,'c4_12',{shot:shotFrom(high(-90.5,1.5,-.9),high(-90.9,1.5,-.5),high(-93.3,1.4,1.6),5)});let paid=paidUp();await say(K,paid?'c4_13':'c4_14',{shot:shotOn(K,.4,1.2)});await say(null,paid?'c4_15':'c4_16',{shot:shotFrom(high(-90.9,1.5,-.5),high(-91.3,1.5,-.1),high(-93.4,1.45,1.65),5)});await pause(.7);await say(K,'c4_17',{shot:shotOn(K,.3,1.0)})
 film.shot=shotFrom(high(-89.9,1.5,-1.3),high(-89.5,1.5,-1.7),high(-93,1.25,1.3),5);await pause(.5);open=0;G.visible=false;await pause(.55);sound('car',.9);await pause(1.3);chapterOver(j)
}]
// ================================================================ 5. Bent wheel
function scooter(parent,x,y,z){
 let g=group(parent,x,y,z),red='#b2382c',steel='#9aa3a6';box(g,red,0,.13,-.05,.115,.03,.52);box(g,'#22262a',0,.15,-.05,.10,.008,.46);box(g,red,0,.20,.24,.05,.05,.16).rotation.x=-.7;let f=group(g,0,.19,.31);f.rotation.x=-.2;box(f,steel,0,.33,0,.032,.7,.032);box(f,steel,0,.68,0,.36,.028,.028);for(let s of [-1,1]){box(f,'#22262a',s*.17,.68,0,.09,.04,.04);box(f,steel,s*.045,-.06,.03,.014,.2,.03)}
 let wheel=(px_,z_)=>{let w=group(g,0,.11,z_);let t=new T.Mesh(new T.TorusGeometry(.088,.02,10,26),mat('#1d2022'));t.rotation.y=PI/2;w.add(t);for(let i=0;i<6;i++){let s=box(w,steel,0,0,0,.012,.15,.008);s.rotation.x=i*PI/6}box(w,steel,0,0,0,.06,.03,.03);return w};g.front=wheel(0,.36);g.back=wheel(0,-.34);return g
}
const mend=(text,n,title='Bent wheel',verb='Turn the spanner')=>inScene(done=>{ // stop the marker in the green
 modal('<small>'+title+'</small><h2>'+text+'</h2><div id=progress><b></b><i id=needle></i></div>');panel.classList.add('speech');let b=btn(verb+(touchy?'':' · Space'),()=>mini&&mini.hit(),'hot')
 mini={t:0,offset:n*2.1,hit:()=>{if(Math.abs(mini.t-.5)>.14){signal(250);toast('Not quite. Wait for the green bit.');return}signal(620);mini=null;closePanel();done()}}
})
SCENES[5]=[async()=>{
 startAt(-36,-8,1.2);let M=bring('misha',2,10,-21.9,3.4,-1.9);let y=terrainY(archX-22.8,archZ+2.8)-yard.position.y,s=stage.scooter=scooter(stage.props,-22.9,y,2.7);s.rotation.set(0,.9,0);s.front.rotation.set(.5,0,.5);s.scale.setScalar(1.05)
 await errand(-22.9,3.4,'See what’s wrong with Misha',{r:2.8});filmStart();squareUp(M,1.6);let [mx,mz]=local(M),a=M.rotation.y;s.position.set(mx+Math.sin(a+.9)*.75,y,mz+Math.cos(a+.9)*.75);s.rotation.y=a+2.2
 film.shot=bothOf(M);await pause(.4);await say(actor,'c5_1',{shot:shotOn(actor,-.4,1.4)});await say(M,'c5_2',{shot:shotOn(M,.4,1.35)});let w=s.front.getWorldPosition(new T.Vector3());film.shot=shotFrom(w.clone().add(new T.Vector3(.7,.45,.6)),w.clone().add(new T.Vector3(.5,.32,.45)),w,4);await pause(.7);await say(actor,'c5_3');await say(M,'c5_4',{shot:shotOn(M,-.35,1.25)});filmEnd()
},async()=>{
 startAt(-20,1.5,1);if(stage.fresh)await standIn();let V=bring('viktor',3,54,-10.5,8.2,-2);sweeping(V);await errand(-11.3,7.3,'Ask Viktor for a spanner',{use:'Ask for a spanner'});filmStart();squareUp(V,1.6);V.broom.visible=false;V.act=null;V.arms=null;film.shot=bothOf(V);await say(actor,'c5_5',{shot:shotOn(actor,-.4,1.5)});V.arms=GIVE;await say(V,'c5_6',{shot:shotOn(V,.4,1.45)});V.arms=null;spanner();filmEnd();sweeping(V)
},async()=>{
 startAt(-15,5,-1.6);if(stage.fresh){await standIn();spanner()}let M=stage.who.misha,[mx,mz]=local(M),s=stage.scooter;await errand(mx-.9,mz-.5,'Mend the scooter',{use:'Mend the wheel'})
 filmStart();squareUp(M,1.6);let crouch=()=>{actor.squat={down:.44,back:.08,lean:.3,knees:.5};actor.arms=KNEES;M.squat={down:.42,back:.08,lean:.25,knees:.5};M.arms=KNEES},w=new T.Vector3(),down=()=>{s.front.getWorldPosition(w);return shotFrom(w.clone().add(new T.Vector3(.75,.5,.7)),w.clone().add(new T.Vector3(.6,.4,.55)),w,5)}
 {let [u,v]=local(actor),f=[(mx+u)/2,(mz+v)/2],q=M.rotation.y+PI/2;s.position.x=f[0]+Math.sin(q)*.25;s.position.z=f[1]+Math.cos(q)*.25;s.rotation.y=q}crouch();await pause(.5);let bend=.5,ease=dt=>{s.front.rotation.z+=(bend-s.front.rotation.z)*(1-Math.exp(-5*dt))};stage.tick=ease
 film.shot=down();await pause(.5);await mend('Hold the spanner on the bent bit, and push when it’s in the green.',0);bend=.28;await pause(.7);await say(M,'c5_7',{shot:shotOn(M,.4,1.2)})
 let who=await reply(['Why your scooter?','Who told him to do it?']),ask=async k=>{await say(actor,k?'c5_10':'c5_11',{shot:shotOn(actor,-.35,1.2)});await say(M,k?'c5_9':'c5_8',{shot:shotOn(M,.35,1.15)})};await ask(who)
 film.shot=down();await pause(.3);await mend('Nearly. One more push.',1);bend=.1;await pause(.6);await ask(1-who);film.shot=down();await pause(.3);await mend('Now the nut. Tighten it up.',2);bend=0;s.front.rotation.x=0;stage.tick=dt=>{ease(dt);s.front.rotation.x+=dt*7};await pause(1)
 await say(M,'c5_12',{shot:shotOn(M,-.35,1.15)});await say(actor,'c5_13',{shot:shotOn(actor,-.35,1.15)});await pause(.6);await say(M,'c5_14',{shot:shotOn(M,.25,1.0)});await pause(.7)
 let j=await reply(['It’s all right','You gave him my name?']);await say(actor,j?'c5_17':'c5_15',{shot:shotOn(actor,-.35,1.15)});await say(M,j?'c5_18':'c5_16',{shot:shotOn(M,.35,1.15)})
 actor.squat=actor.arms=M.squat=M.arms=null;bringCar(...WHITE,-41,-15.5,1.25);film.shot=shotFrom(high(-20.5,1.5,5),high(-20.8,1.55,4.8),high(-38,.8,-13),5);await pause(.9);lens(13);film.shot=shotFrom(high(-22,1.5,1),high(-22.5,1.5,.6),high(-40.7,.85,-15.3),5);await pause(2.4);spanner(false);chapterOver(j)
}]
async function standIn(){let M=bring('misha',2,10,-21.9,3.4,-1.9),y=terrainY(archX-22.8,archZ+2.8)-yard.position.y,s=stage.scooter=scooter(stage.props,-22.5,y,2.6);s.rotation.y=.9;s.front.rotation.z=.5;s.scale.setScalar(1.05)}
function spanner(on=true){let h=actor.palms[0];for(let o of [...h.children])h.remove(o);if(on){let g=group(h,-.01,.01,.03);box(g,'#8d9598',0,0,0,.012,.018,.17);box(g,'#8d9598',0,.012,.09,.014,.03,.03);box(g,'#8d9598',0,-.012,.09,.014,.02,.03)}}
function sweeping(V){
 if(!V.broom){let b=V.broom=group(V);b.position.set(0,.95,.42);box(b,'#a98559',0,-.1,0,.03,1.7,.03);for(let i=0;i<7;i++)box(b,'#7c5b2e',-.12+i*.04,-1.02,.02,.022,.34,.05).rotation.z=(i-3)*-.09}
 V.broom.visible=true;V.stare=-2;V.act=()=>{let s=Math.sin(clock*2.3);V.broom.rotation.set(-.55,0,.32*s);V.arms=[[-.12,-.8,.5+.1*s,.3,-.35,.8],[.12,-.75,.55-.1*s,-.3,-.1,.9]]}
}
// ================================================================ 6. Three knocks
// Knock with E, three times, as evenly as you can
function knockAt(x,z,text,who,right,wrong){
 return inScene(done=>{let hits=[];errand(x,z,text,{r:2.2,use:()=>hits.length&&clock-hits.at(-1)<1.4?'Knock · '+hits.length+' of 3':'Knock three times',on:g=>{
  if(spoken)return;if(hits.length&&clock-hits.at(-1)>1.4)hits=[];rap();hits.push(clock);if(hits.length<3)return prompt()
  let a=hits[1]-hits[0],b=hits[2]-hits[1];hits=[];if(Math.abs(a-b)<.3){goalDone(g);after(.55).then(()=>{shout(who,right,3);until(()=>!spoken).then(done)})}else after(.4).then(()=>{if(wrong)shout(who,wrong,3);else toast('Try to keep them even: knock, knock, knock')})
 }})})
}
function friends(){return [bring('anya',1,10,-12.3,-21.3,-2.2),bring('misha',2,10,-11.2,-20.3,-2.2)]}
SCENES[6]=[async()=>{
 startAt(-21,-15,2.6,true);upstairs().visible=false;let [A,M]=friends();await errand(-13.2,-20.3,'Meet Anya and Misha',{r:2.6});filmStart();stand(-13.5,-19.9,towards(-13.5,-19.9,-11.7,-20.9));let three=shotFrom(high(-15.4,1.6,-18.3),high(-15,1.5,-18.6),high(-12.2,1.1,-20.6),9);film.shot=three;await pause(.3)
 await say(A,'c6_1',{shot:shotOn(A,.4,1.35)});await say(M,'c6_2',{shot:shotOn(M,-.4,1.3)});A.stare=M;await say(A,'c6_3',{shot:shotOn(A,-.5,1.3)});M.stare=A;await say(M,'c6_4',{shot:shotOn(M,.4,1.25)});A.stare=M.stare='me';await say(actor,'c6_5',{shot:shotOn(actor,-.4,1.35)});await say(A,'c6_6',{shot:three})
 let j=state.kept=await reply(['Everyone on the stairs','Just the three of us']);if(j)await say(A,'c6_9',{shot:shotOn(A,.4,1.3)});else{await say(A,'c6_7',{shot:shotOn(A,.4,1.3)});await say(actor,'c6_8',{shot:shotOn(actor,-.35,1.25)})}filmEnd()
},async()=>{
 startAt(-14.5,-19,2.6,true);upstairs().visible=false;let [A,M]=friends(),j=state.kept||0
 if(j){M.visible=false;sayAt('Misha’s gone in to listen');await knockAt(...DOORSTEP,'Knock on Anya’s door',null,'c6_13')}
 else{A.follow=[1.4,.7];M.follow=[2,-.7];await Promise.all([knockAt(...DOORSTEP,'Anya’s gran',null,'c6_10','c6_15'),knockAt(...SEVENTEEN,'Number seventeen',null,'c6_11','c6_14'),knockAt(...WORKSHOP,'Viktor’s workshop',null,'c6_12')])}
 await until(()=>!spoken);filmStart();dark(true);await pause(.8)
 // That night
 await caption('That night','',2);stage.goals=[];for(let k of ['anya','misha'])sendOff(k);let V=bring('viktor',3,54,26.1,-12.45,PI/2,{stare:PI/2,move:true});stand(22,20,0)
 for(let i=0;i<3;i++){sound('knock');await pause(.45)}await pause(.6);await say(null,'c6_16');await pause(.5);for(let i=0;i<3;i++){sound('knock');await pause(.45)}await pause(.4);await say(null,'c6_17');V.arms=null
 lens(34);film.shot=shotFrom(high(17.5,1.75,-8.2),high(18.6,1.7,-8.8),high(26.2,1.35,-12.4),6);dark(false);await pause(2.6);chapterOver(j)
}]
function sayAt(t){toast(t)}
// ================================================================ 7. A blank form
const SAW=['Two boys holding a washing line across the arch','The man in the garage stealing a car','Kirill taking the money to a garage','A policeman taking some of the money','A hand coming out and taking it'],TRUE=[0,2,4]
function theForm(V){return inScene(done=>{
 let wrote=[],draw=()=>{
  paperCard('Statement','<h2>What I saw</h2>'+TRUE.map((_,i)=>'<p class=line>'+(wrote[i]===undefined?'&nbsp;':SAW[wrote[i]])+'</p>').join(''),'<p>What did you see with your own eyes?</p>');panel.classList.add('form')
  SAW.forEach((t,i)=>{if(!wrote.includes(i))btn(t,()=>{if(!TRUE.includes(i)){closePanel();return say(V,'c7_5',{shot:shotOn(V,.4,1.2)}).then(draw)}wrote.push(i);signal(520);if(wrote.length===3){closePanel();done()}else draw()},'full')})
 };draw()
})}
function statement(signed,ring){return texture(420,600,c=>{
 c.fillStyle='#efe9d8';c.fillRect(0,0,420,600);c.fillStyle='#22262b';c.font='bold 30px Georgia,serif';c.fillText('STATEMENT',34,62);c.font='20px Georgia,serif';c.fillText('What I saw',34,96);c.strokeStyle='#8f9aa6';c.lineWidth=1;for(let i=0;i<9;i++){c.beginPath();c.moveTo(34,142+i*38);c.lineTo(386,142+i*38);c.stroke()}
 c.fillStyle='#1d3a7a';c.font='italic 23px "Segoe Print","Bradley Hand","Comic Sans MS",cursive';['Two boys holding a','washing line across the arch.','Kirill taking the money','to a garage.','A hand coming out','and taking it.'].forEach((t,i)=>c.fillText(t,40,136+i*38));c.fillStyle='#22262b';c.font='18px Georgia,serif';c.fillText('Name:',34,538);c.beginPath();c.moveTo(94,542);c.lineTo(330,542);c.stroke()
 if(signed){c.fillStyle='#1d3a7a';c.font='italic 34px "Segoe Print","Bradley Hand","Comic Sans MS",cursive';c.fillText('Sasha',130,534)}
 if(ring){c.strokeStyle='#c8281c';c.lineWidth=7;c.beginPath();c.ellipse(200,522,138,42,-.06,.3,TAU+.1);c.stroke();c.lineWidth=5;c.beginPath();c.ellipse(204,524,146,48,-.03,.9,TAU+.5);c.stroke()}
})}
SCENES[7]=[async()=>{
 startAt(24.9,-11.4,PI/2,true);dusk(true);stage.goals=[];let V=bring('viktor',3,54,25.3,-12.2,PI/2,{move:true});filmStart();stand(26.75,-12.45,towards(26.75,-12.45,25.3,-12.2));V.stare='me';film.shot=bothOf(V,actor,{back:2.6});dark(false);await pause(.5)
 await say(V,choiceWas(6)?'c7_13':'c7_1',{shot:shotOn(V,.4,1.4)});await say(V,'c7_2',{shot:shotOn(V,-.35,1.3)});await say(actor,'c7_3',{shot:shotOn(actor,.4,1.35)});await say(V,'c7_4',{shot:shotOn(V,.35,1.25)});await theForm(V)
 await say(V,'c7_6',{shot:shotOn(V,.4,1.3)});let j=state.kept=await reply(['Sign it','Leave it blank']);if(!j)signal(600,.2,.03);await say(V,j?'c7_8':'c7_7',{shot:shotOn(V,-.35,1.2)});await say(V,'c7_9',{shot:shotOn(V,.35,1.2)});film.shot=bothOf(V,actor,{back:3.2});walk(V,[[21,-8.5],[14,-2]],1.2);await pause(2);dark(true);await pause(.7);await caption('In the morning','',2);filmEnd();sendOff('viktor')
},async()=>{
 let j=state.kept||0;startAt(24.6,-10.6,-1.9);if(!stage.fresh)stand(24.6,-10.6,-1.9);dusk(false);stage.rope=null;let A=bring('anya',1,10,-2.75,5.5,1.6,{stare:[-1.4,4]});upstairs().visible=false;let p=new T.Mesh(new T.PlaneGeometry(.46,.66),new T.MeshStandardMaterial({map:statement(!j,true),roughness:.9}));p.position.set(-1.475,1.62,4);p.rotation.set(0,-PI/2,.05);stage.props.add(p);box(stage.props,'#c8281c',-1.49,1.92,4.0,.02,.03,.03);dark(false)
 await errand(-3.3,4,'Go to school, through the arch',{r:2.2});filmStart();stand(-3.1,3.7,PI/2);A.stare='me';await say(A,'c7_10',{shot:shotOn(A,.4,1.35)});A.stare=[-1.4,4];film.shot=shotFrom(high(-2.75,1.62,4.05),high(-2.2,1.55,4.02),high(-1.47,1.58,4),5);await pause(3.1)
 A.stare='me';film.face=towards(-3.1,3.7,...local(A));await say(actor,'c7_11',{shot:shotOn(actor,-.4,1.3)});await say(A,'c7_12',{shot:shotOn(A,.3,1.15)});film.shot=shotFrom(high(-2.1,1.45,4.02),high(-1.95,1.42,4.01),high(-1.47,1.37,4),4);await pause(1.9);chapterOver(j)
}]
// ================================================================ 8. An empty chair
function chair(x,z,a){let g=group(stage.props,x,terrainY(archX+x,archZ+z)-yard.position.y+.05,z);g.rotation.y=a;box(g,'#8a5f3a',0,.44,0,.40,.04,.38);for(let u of [-1,1])for(let v of [-1,1])box(g,'#7a5233',u*.17,.22,v*.16,.035,.44,.035);for(let u of [-1,1])box(g,'#7a5233',u*.17,.68,-.17,.035,.5,.035);for(let h of [.66,.82])box(g,'#8a5f3a',0,h,-.17,.36,.07,.02);for(let i=0;i<4;i++){let t=shape(g,new T.TorusGeometry(.12-.012*i,.012,6,22),'#a8402a',.01*i,.475+.02*i,0,1,1,1);t.rotation.x=PI/2}return g}
function rubbish(on){let h=actor.palms[0];for(let o of [...h.children])h.remove(o);if(on){let g=group(h,0,-.22,0);oval(g,'#2c3236',0,0,0,.12,.17,.11);oval(g,'#2c3236',0,.16,0,.03,.05,.03)}}
SCENES[8]=[async()=>{
 startAt(24.4,-11.3,PI/2,true);if(!stage.fresh){stand(24.4,-11.3,PI/2);dusk(true)}let M=bring('mum',14,36,...MUMDOOR,-PI/2);upstairs().visible=false;chair(-2.7,-1.3,-1.3);filmStart();squareUp(M,1.5);film.shot=bothOf(M);await pause(.3);await say(M,'c8_1',{shot:shotOn(M,-.4,1.45)});filmEnd();rubbish(true)
 for(let [x,c] of [[0,'#5a6a5e'],[.75,'#4e5c60']]){let g=group(stage.props,-18.2+x,terrainY(archX-18,archZ+11)-yard.position.y,11.2);shape(g,new T.CylinderGeometry(.30,.25,.85,16),c,0,.43,0,1,1,1);shape(g,new T.CylinderGeometry(.33,.33,.05,16),'#3b4442',0,.87,0,1,1,1)}
 let said=false;stage.tick=(dt,x,z)=>{if(!said&&x<-.4&&dist(x+2.7,z+1.3)<4.5){said=true;shout(null,'c8_2')}}
 await errand(-17.9,10.2,'Take the rubbish to the bins',{use:'Put it in the bin'});rubbish(false);sound('drop')
},async()=>{
 startAt(-17.9,9.6,-2.4,true);upstairs().visible=false;if(stage.fresh)chair(-2.7,-1.3,-1.3);let [sx,sz]=SANDPIT,K=bring('kirill',5,14,sx+1.62,sz+.3,PI/2,{stare:PI/2,move:true,squat:{down:.56,back:.10,lean:.38,knees:.3,feet:.14},arms:KNEES})
 await errand(sx+2.9,sz+.3,'Somebody’s sitting on his own',{use:'Go over',r:2.5});filmStart();stand(sx+3.3,sz+.35,-PI/2);let two=shotFrom(high(sx+3.6,1.35,sz+3.1),high(sx+3.2,1.3,sz+2.8),high(sx+2.1,.85,sz+.3),9);film.shot=two;await pause(.5)
 await say(K,'c8_3',{shot:shotOn(K,.4,1.35)});K.look=[0,-.1];await say(actor,'c8_4',{shot:shotOn(actor,-.4,1.35)});await say(K,'c8_5',{shot:shotOn(K,-.35,1.3)});await say(actor,'c8_6',{shot:two});await say(K,'c8_7',{shot:shotOn(K,.35,1.15)})
 if(choiceWas(4)){await say(actor,'c8_8',{shot:shotOn(actor,-.35,1.2)});await say(K,'c8_9',{shot:shotOn(K,.35,1.2)})}
 state.money=Math.max(1,state.money);film.shot=two;let poor=state.money<2,j=await reply([poor?'Give him what you’ve got':'Give him two rubles','Tell him the yard’s paid enough'])
 if(!j){state.money=Math.max(0,state.money-2);actor.arms=GIVE;sound('coin');await say(actor,poor?'c8_18':'c8_10',{shot:two});actor.arms=null;await say(K,'c8_11',{shot:shotOn(K,.35,1.2)});await say(actor,'c8_12',{shot:shotOn(actor,-.35,1.25)});await say(K,'c8_13',{shot:shotOn(K,-.35,1.15)})}
 else{await say(actor,'c8_14',{shot:shotOn(actor,-.35,1.25)});await say(K,'c8_15',{shot:shotOn(K,.35,1.2)})}
 await pause(.6);await say(K,'c8_16',{shot:shotOn(K,.4,1.3)});await say(K,'c8_17',{shot:shotOn(K,-.25,1.05)});film.shot=shotFrom(high(-7.4,1.15,1.3),high(-5.9,1.0,.5),high(-2.6,.72,-1.25),6);await pause(2.6);chapterOver(j)
}]
// ================================================================ 9. Two captains
// Everybody who's coming. It depends on who you've let in so far
function crowd(){let all=!choiceWas(6),kids=!choiceWas(3);return [['anya',1,10],['misha',2,10],['gran',8,70],['nina',8,30],...all?[['seventeen',13,38],['zoya',12,41],['ilya',9,30]]:[],...kids?[['boy',9,8],['tot',6,7]]:[]]}
const QUEUE=i=>[1.5+Math.floor(i/2)*1.05,i%2?.62:-.62]
function joinIn(key,x,z){let i=crowd().findIndex(q=>q[0]===key),[,id,age]=crowd()[i],p=bring(key,id,age,x,z,0);p.follow=QUEUE(i);return p}
function everyone(x,z,back){crowd().forEach(([key,id,age],i)=>{let p=bring(key,id,age,x-back*(1.3+Math.floor(i/2)*1.05),z+(i%2?.72:-.72),back>0?PI/2:-PI/2,{move:true});p.follow=QUEUE(i)})}
SCENES[9]=[async()=>{
 startAt(-21,-15.5,2.6);if(!stage.fresh){dusk(false);stand(-21,-15.5,2.6)}boys();upstairs().visible=false;let [A,M]=friends();await errand(-13.2,-20.3,'Meet Anya and Misha',{r:2.6});filmStart();stand(-13.5,-19.9,towards(-13.5,-19.9,-11.7,-20.9));film.shot=shotFrom(high(-15.4,1.6,-18.3),high(-15,1.5,-18.6),high(-12.2,1.1,-20.6),9);await pause(.3);await say(M,'c9_1',{shot:shotOn(M,-.4,1.3)});await say(A,'c9_2',{shot:shotOn(A,.4,1.3)});await say(actor,'c9_3',{shot:shotOn(actor,-.4,1.3)});filmEnd()
},async()=>{
 stage.far=6.9;startAt(-14.5,-19,2.6);pitch=.31;boys();upstairs().visible=false;friends();let all=!choiceWas(6),kids=!choiceWas(3),[sx,sz]=SANDPIT;for(let k of ['anya','misha'])joinIn(k)
 let come=[knockFor(...DOORSTEP,'Anya’s gran',['gran','nina'],'c9_4','gran')];if(all)come.push(knockFor(...SEVENTEEN,'Number seventeen',['seventeen','zoya','ilya'],'c9_5','seventeen'))
 if(kids){let b=bring('boy',9,8,sx+1.9,sz+2.1,1),t=bring('tot',6,7,sx+.6,sz+2.4,1);come.push(errand(sx+2.6,sz+2.4,'The little ones',{use:'Call them over'}).then(()=>{shout(b,'c9_6');joinIn('boy');joinIn('tot');return until(()=>!spoken)}))}
 await Promise.all(come);await until(()=>!spoken)
},async()=>{
 stage.far=6.9;startAt(-15,1.2,PI/2);pitch=.31;let [K,B]=boys();upstairs().visible=false;if(stage.fresh)everyone(-15,1.2,1);await errand(-8.2,.1,'Take everybody to the arch',{r:1.8});let M=stage.who.misha,C=crowd().map(q=>stage.who[q[0]]),helped=!choiceWas(8);filmStart()
 stand(-8.2,0,PI/2);M.follow=null;place(M,-8.1,1.35,PI);M.stare='me';film.face=0;await say(M,'c9_7',{shot:shotOn(M,.4,1.3)});let j=await reply(['You go first, Misha','I’ll go first']);await say(actor,j?'c9_10':'c9_8',{shot:shotOn(actor,-.4,1.3)});await say(M,j?'c9_11':'c9_9',{shot:shotOn(M,j?-.35:.35,1.15)})
 // Up to the rope
 film.face=PI/2;stand(j?-5.4:-6.3,j?0:-.5,PI/2);place(M,j?-6.3:-5.4,j?-.6:0,PI/2);let rows=C.filter(p=>p!==M);rows.forEach((p,i)=>{p.follow=null;p.stare=PI/2;place(p,-7.5-Math.floor(i/3)*1.05,[0,-.95,.95][i%3]+.12*Math.floor(i/3),PI/2)});let G=stage.who.gran;K.stare=B.stare=null
 film.shot=shotFrom(high(1.6,1.75,1.1),high(.9,1.7,.8),high(-6.5,1.05,0),6);walk(M,[[j?-4.5:-3.4,j?-.7:0]],1.1);film.walk=[j?-3.4:-4.4,j?0:-.6];film.speed=1.1;rows.forEach(p=>walk(p,[[local(p)[0]+2,local(p)[1]]],1.1));await pause(1.9);film.face=PI/2
 await say(K,'c9_12',{shot:shotOn(K,.45,1.5)});walk(G,[[-3.5,.95]],1);await pause(.9);G.stare=K;await say(G,'c9_13',{shot:shotOn(G,-.4,1.4)});K.holding=B.holding=false;film.shot=bothOf(K,B,{back:2.4,up:1.5,look:1.25});await pause(.9)
 if(helped)await say(K,'c9_14',{shot:shotOn(K,.5,1.2)});else await say(B,'c9_15',{shot:shotOn(B,-.5,1.2)})
 stage.rope.dropped=true;stage.rope.up=false;K.arms=B.arms=null;sound('drop');film.shot=shotFrom(high(-3.9,.55,2.0),high(-3.6,.5,1.6),high(-1.75,.25,0),3);await pause(1.2)
 // Through
 let first=j?null:M;film.shot=shotFrom(high(7.0,1.5,1.7),high(8.9,1.6,2.3),high(.3,1.2,0),6);place(M,j?-2.0:-.9,j?-.6:0,PI/2);px=archX+(j?-.9:-2.0);pz=archZ+(j?0:-.6);rows.forEach((p,i)=>place(p,-2.9-Math.floor(i/3)*.95,[0,-.8,.8][i%3],PI/2));place(K,-2.2,-2.6,0);place(B,-2.2,2.6,PI);K.stare=B.stare=[4,0];walk(M,[[0,j?-.5:0],[7.2,j?-1.1:.2]],1.55);film.walk=[j?7.4:6.2,j?.3:-.9];film.speed=1.5;rows.forEach((p,i)=>walk(p,[[1.6,[0,-.8,.8][i%3]],[5.4-Math.floor(i/3)*1.3,[.3,-1.9,2.1][i%3]]],1.5));await pause(3.8);await say(M,'c9_16',{shot:shotOn(M,.4,1.5)})
 let car=bringCar(...WHITE,20.5,4.6,-1.86),him=bring('gleb',16,23,18.7,3.0,-1.8,{stare:[3,0],visible:false});film.shot=shotFrom(high(12.2,1.6,-.9),high(13.0,1.55,-.3),high(20,.8,4.2),4);await pause(1.1);sound('car');him.visible=true;await pause(.9)
 place(B,1.9,2.2,1);B.stare=him;for(let p of [...rows,M,K])p.stare=him;film.walk=null;film.face=towards(7,0,18.7,3);await say(B,'c9_17',{shot:shotOn(B,.4,1.15)});film.shot=shotFrom(high(13.9,1.5,.9),high(15.0,1.5,1.4),high(18.7,1.3,3.0),5);await pause(2.3);chapterOver(j)
}]
function knockFor(x,z,text,keys,line,who){
 return inScene(done=>{let hits=[];errand(x,z,text,{r:2.2,use:()=>hits.length?'Knock · '+hits.length+' of 3':'Knock three times',on:g=>{
  if(spoken&&hits.length>2)return;if(hits.length&&clock-hits.at(-1)>1.6)hits=[];rap();hits.push(clock);if(hits.length<3)return prompt()
  goalDone(g);after(.7).then(()=>{keys.forEach((k,i)=>joinIn(k,x+.3+i*.5,z+.25*i));shout(stage.who[who],line);until(()=>!spoken).then(done)})
 }})})
}
// ================================================================ 10. Eleven minutes
function gathered(){ // everybody on the home side of the arch, and the white car
 let [K,B]=boys(false);stage.rope=null;K.arms=B.arms=null;place(K,2.1,-2.5,1);place(B,1.6,.2,1);let at=[[5.5,-1.3],[6.5,-1.9],[4.5,-.9],[3.7,-1.9],[2.6,-.9],[3.0,-3.0],[4.6,-2.8],[5.6,-2.9],[6.6,-3.2]];crowd().forEach(([k,id,age],i)=>{let p=bring(k,id,age,...at[i],.9,{move:true});p.stare='me'})
 bringCar(...WHITE,20.5,4.6,-1.86);let G=bring('gleb',16,23,18.7,3.0,-1.8,{move:true});for(let p of Object.values(stage.who))if(p!==G)p.stare=G;return G
}
SCENES[10]=[async()=>{
 stage.far=0;startAt(7,0,1.3);if(!stage.fresh)stand(7,0,1.3);dusk(false);upstairs().visible=false;let G=gathered(),K=stage.who.kirill,M=stage.who.misha,signed=!choiceWas(7),paid=paidUp();filmStart();film.face=towards(7,0,18.7,3);G.stare=null
 film.shot=shotFrom(high(3.5,1.7,2.0),high(4.1,1.62,1.9),high(14,1.05,1.9),7);walk(G,[[13,1.6],[8.6,.42]],1.3);await pause(4.6);film.shot=shotFrom(high(9.9,.35,-1.9),high(9.7,.4,-1.7),()=>new T.Vector3(G.position.x,G.position.y+.9,G.position.z),5);await until(()=>!G.path||film?.skip);G.stare='me';film.face=towards(7,0,...local(G));await pause(.7)
 await say(G,'c10_1',{shot:shotOn(G,.35,1.45)});film.shot=shotOn(actor,-.35,1.35);if(!await reply(['I am','Say nothing']))await say(actor,'c10_2',{shot:shotOn(actor,-.35,1.25)});else await pause(1)
 // Down to where a ten-year-old can see him
 G.squat={down:.0,back:.06,lean:.12,knees:.38};let d=0;stage.tick=dt=>{d+=(1-d)*(1-Math.exp(-3.5*dt));G.squat.down=.47*d;G.squat.lean=.24*d};G.arms=KNEES;let low=bothOf(G,actor,{back:2.3,up:1.05,look:.95});film.shot=low;await pause(1.3);await say(G,'c10_3',{shot:shotOn(G,.3,1.2)})
 await say(G,signed?'c10_4':'c10_5',{shot:shotOn(G,-.3,1.1)});G.arms=[[-.1,-.35,.95,.08,.12,1,1.4],KNEES[1]];let c=coin(G.palms[0],.011,.004,.012);c.rotation.z=PI/2;c.scale.setScalar(1.5);await pause(.75);let h=handOf(G,0);film.shot=shotFrom(h.clone().add(new T.Vector3(-.26,.30,-.24)),h.clone().add(new T.Vector3(-.19,.24,-.18)),()=>handOf(G,0),5);sound('coin');await pause(1.5)
 await say(G,paid?'c10_6':'c10_7',{shot:shotOn(G,.3,1.1)});film.shot=low;let j=await reply(['Take it','Tell him you don’t want it']);if(j){await say(actor,'c10_8',{shot:shotOn(actor,-.35,1.2)});await say(G,'c10_9',{shot:shotOn(G,-.3,1.05)})}else await say(G,'c10_10',{shot:shotOn(G,-.3,1.05)})
 c.parent.remove(c);sound('coin',.6);G.arms=KNEES;await say(G,'c10_11',{shot:shotOn(G,.3,1.05)});await pause(.5);await say(G,'c10_12',{shot:shotOn(G,.12,.86)});await pause(.7)
 stage.tick=dt=>{d*=Math.exp(-3*dt);G.squat.down=.47*d;G.squat.lean=.24*d};G.arms=null;film.shot=shotFrom(high(3.9,1.65,2.1),high(3.4,1.65,2.3),high(11,1.15,.9),6);await pause(1.2);G.squat=null;stage.tick=null;walk(G,[[13,1.6],[18.5,3.1]],1.3).then(()=>{G.visible=false;sound('car')});await pause(1.5);K.stare='me';await say(K,'c10_13',{shot:shotOn(K,.4,1.3)});filmEnd();state.kept=j
},async()=>{
 startAt(7,0,2.13);if(!stage.fresh)stand(7,0,2.13);dusk(false);if(stage.fresh){gathered().visible=false;upstairs().visible=false}for(let p of Object.values(stage.who))if(p.key!=='gleb')p.stare='me';let M=bring('mum',14,36,...MUMDOOR,-PI/2);M.arms=CUP;cupFor(M);let t=clock;stage.clock=()=>Math.max(3,11-Math.floor((clock-t)/5));document.body.classList.add('timed');await errand(MUMDOOR[0]-1.6,MUMDOOR[1]+.3,'Run home and tell Mum',{r:1.9})
},async()=>{
 startAt(MUMDOOR[0]-1.9,MUMDOOR[1]+.3,PI/2);dusk(false);document.body.classList.remove('timed');stage.clock=null;if(stage.fresh){gathered().visible=false;upstairs().visible=false}let M=bring('mum',14,36,...MUMDOOR,-PI/2),j=state.kept||0;M.arms=CUP;cupFor(M);filmStart();squareUp(M,1.5);film.shot=bothOf(M);await pause(.3)
 await say(M,'c10_14',{shot:shotOn(M,-.4,1.45)});await say(actor,'c10_15',{shot:shotOn(actor,-.5,1.3)});await say(M,'c10_16',{shot:shotOn(M,.35,1.35)});actor.arms=GIVE;let c=coin(actor.palms[0],.011,.004,.012);c.rotation.z=PI/2;c.scale.setScalar(1.3);await say(actor,'c10_17',{shot:shotOn(actor,-.35,1.2)});film.shot=shotOn(M,-.25,1.05);await pause(1.5)
 // She drops it
 let cup=M.cup,at=cup.getWorldPosition(new T.Vector3());M.cup=null;cup.parent.remove(cup);city.add(cup);cup.position.copy(at);cup.rotation.set(0,0,0);let v=0,floor=surfaceHeight(at.x,at.z)+.02,down=false;M.arms=null;film.shot=shotFrom(at.clone().add(new T.Vector3(-.62,-.1,-1.15)),at.clone().add(new T.Vector3(-.55,-.6,-1.05)),new T.Vector3(at.x,floor+.25,at.z),1.2)
 stage.tick=dt=>{if(down)return;v+=9.8*dt*.75;cup.position.y-=v*dt;cup.rotation.x+=dt*6;if(cup.position.y<=floor){down=true;city.remove(cup);sound('smash');let g=group(stage.g,at.x,floor,at.z);for(let i=0;i<13;i++){let a=i*2.4,r=.05+.03*i;box(g,i%3?'#e9e6dc':'#a8503a',Math.cos(a)*r,.008,Math.sin(a)*r,.05-.002*i,.008,.03).rotation.set(.2*Math.sin(i),a,.2)}let tea=shape(g,disc,new T.MeshStandardMaterial({color:0x2a1408,roughness:.15,transparent:true,opacity:.75}),.05,.003,.02,.3,.2,1);tea.rotation.x=-PI/2}}
 await until(()=>down||film?.skip);await pause(1.3);film.shot=shotOn(M,.2,.95);await pause(2.2);actor.arms=null;c.parent.remove(c);dark(true);await pause(1.1);await nextTime();chapterOver(j)
}]
const CUP=[[-.16,-.93,.22,.2,.42,.9],null]
function cupFor(M){if(M.cup)return;let g=M.cup=group(M.palms[0],-.015,.03,.05),t=new T.MeshStandardMaterial({color:new T.Color('#ece8dd').convertSRGBToLinear(),roughness:.35});g.rotation.x=PI/2;shape(g,new T.CylinderGeometry(.042,.034,.085,18),t,0,0,0,1,1,1);shape(g,new T.TorusGeometry(.026,.006,6,14),t,.05,0,0,1,1,1);shape(g,new T.CylinderGeometry(.037,.037,.004,18),'#3a1d0d',0,.041,0,1,1,1)}
// ---- Next time
async function nextTime(){
 await caption('Next time','',1.8);stageProps();let [x,z]=PITCH,M=bring('misha',2,10,x-1,z+4,0,{move:true}),B=bring('pasha',7,14,x+1,z+1,0,{move:true}),k=bring('boy',9,8,x-2.4,z+1.6,0,{move:true}),W=stage.who.mum,G=bring('gleb',16,23,x+11,z+4,-PI/2,{move:true});film.hide=true;px=archX+x-3;pz=archZ+z+9;for(let p of [M,B,k])p.stare=[x-1,z+12];G.stare=[x-8,z+2];G.visible=true;await pause(.35)
 film.shot=shotFrom(high(x-1.6,1.3,z+6.3),high(x-1.4,1.3,z+5.7),high(x-.9,1.2,z+4),5);dark(false);await say(M,'nx1');dark(true);await pause(.5);px=archX+MUMDOOR[0]-2;pz=archZ+MUMDOOR[1];W.stare=-PI/2;W.arms=FOLDED;await pause(.35);film.shot=shotOn(W,.3,1.15);dark(false);await say(W,'nx2');dark(true);await pause(.5);px=archX+x-3;pz=archZ+z+9;await pause(.35);film.shot=shotOn(G,.28,1.05);dark(false);await say(G,'nx3');await pause(.9);dark(true);await pause(1);film.hide=false
 stand(MUMDOOR[0]-2.2,MUMDOOR[1]+.6,PI/2)
}
function stageProps(){for(let k of Object.keys(stage.who))if(k!=='mum')sendOff(k);for(let g of stage.cars)fleet.remove(g);stage.cars=[]}
// ---- The end of an act
function actOver(a=1){
 let more=!!SCENES[a*10+1],said=['','Mytnik’s name is Gleb, and Mum knows him.','Your father was offered the same deal. Nobody will tell you what he did with it.','The kiosk’s gone, and so is the green tin. Kirill was there, and he was running.','There are no more tolls. But it was always your arch he wanted, and Mum knows why.','The first toll book was in the tin all along, and it’s in your father’s writing.','Your father says Gleb ruined him, and your mother says he ruined Gleb. They can’t both be telling the truth.','You’ve bought what the whole market owes, and you went to collect it at dawn. There was a boy watching.','Somebody you’ve known since you were nine opened all twelve doors. They told you why, and they used your own words.','The fund’s got a name after all. It’s your father. He’s been watching since you had one counter and a bell, and he owns a third of you.',''][a]
 if(!more)state.roam=true;stageStop();save();modal(header(actNames[a-1],'End of act '+a)+'<p>'+said+'</p>'+(more?'':'<p>Act '+(a+1)+', <i>'+actNames[a]+'</i>, is still being made. The chapters after this one are from the old version of the story, so they don’t know about any of this yet.</p>'))
 if(more){btn('Act '+(a+1)+': '+actNames[a],closePanel,'hot');btn('Wander round Orsha first',()=>{state.roam=true;closePanel()})}
 else{btn('Wander round Orsha',closePanel,'hot');btn('Carry on with the old chapters',()=>{state.roam=false;closePanel()})}
 btn('Play from the beginning',()=>{state=initial();state.seen=false;backToStreet()})
}
// What happened last, for when you come back after a break
const LAST=['','Kirill and Pasha’s toll isn’t for them. It’s for somebody called Mytnik.','Forty-one people paid this week. One name on Anya’s list is underlined, and it’s your mum’s.','You won the pitch back, and a man in a white car stood there clapping.','You followed Kirill to a garage. Whoever’s inside knows your name now.','Misha told the man in the white car that walking through together was your idea.','Three knocks means somebody needs help. And then somebody knocked on your door.','What you wrote down for the police turned up on the arch, with a red ring round it.','Mytnik only cares about your arch. Kirill doesn’t know why.','The whole yard walked through at once. Then the door of the white car opened.',
 'Mytnik’s name is Gleb. Mum dropped her cup when she heard it.','Somebody’s paid for a bus to every away match, and nobody knows who.','Eleven shirts turned up outside Grandma’s door. At the bottom of the box there was one ruble.','Pasha’s your keeper now. He says Gleb talks about you.','Tolik hadn’t eaten since yesterday. His dad’s still paying the man with the white car for a coat.','You made the arch your badge. Mum says your father used to draw it.','Men bet on your matches in the sports hall. The biggest bet’s against you, and it’s Gleb’s.','Kirill asked to join the team. It wasn’t his idea.','Somebody cut the net, and Kirill’s knife was lying next to it.','The jar for the trip’s empty, and there’s one ruble left at the bottom.',
 'Gleb offered you what he offered your dad. Nobody will say what your dad did.','There’s a sixth name on Grandma’s list. She doesn’t give him anything, and that’s why he’s on it.','Every stall on the market keeps a blue bag for somebody. Grandma hasn’t got one.','Nina’s bag ended up on your trolley, and Gleb came early. He asked where your grandmother’s was.','Lera’s worked out what Gleb takes in a week. It’s more than the whole factory pays in wages.','There’s a photograph on an old man’s wall: Gleb at nineteen, and your dad.','Grandma made the whole market laugh at Gleb. He left a ruble to pay for the soup.','Only Nina said she’d stand with you. By Monday her stall had gone.','Grandma locked an old book in the green tin. You can read it when you’re older than him.','Anya could smell smoke.',
 'Grandma’s kiosk burnt down. Kirill was running away from it, and he had a can in his hand.','The foreman once knew somebody who held a file the way you do. Kirill’s at the next bench, and his hands are burnt.','You saved the works half its petrol. The foreman’s put the money in a blue bag.','On the third morning there was a blue bag on your table, and it was empty.','You got the place. Somebody rang the night before and told the foreman which name to write down.','Your dad signed for a repair that nobody ever did. He did it every month, and it was always the light in the arch.','Kirill went back into the fire for your grandmother’s tin. Mum says to wait until you’re older.','The heating’s back on. Forty men looked at you to find out what happens on Friday.','Kirill said he’d be at the bus stop before you. His coat was there, and he wasn’t.','“Come on your own. You know the garage.”',
 'There are no more tolls. Gleb told you to ask your mother why it was your arch.','The Ice Arena’s got a new sponsor, and his name’s Gleb.','There was a Moscow phone number inside your dad’s old skates.','Every new skate was faulty, and every one of them came from Gleb’s shop.','You’re on the front page, shaking hands with Gleb.','Vanya never got home. And then you heard three knocks, from inside the arch.','Mum’s got the key to Grandma’s tin. You can have it after your exams.','There’s a place for you in Minsk, if you want it. You’ve got until June.','Gleb’s offered you a job. He lays two places for supper, and nobody ever comes.','The five of you signed it. Misha was last, and he was looking at the name on top.',
 'The first toll book was in the tin. It’s in your father’s writing.','You didn’t catch the train. You took the empty counter at Orsha Central instead, and one of the suitcases has been there since 1996.','Gleb’s been sending money through your counter, in parcels that say books.','A man in the queue had lost his ticket a long time ago. He looked at you for too long, and then he got back on the train.','The old suitcase opens on your birthday. There were three tickets to Moscow in it, and nobody ever used them.','The musician knows him. He comes through on Thursdays, and it stops for eleven minutes.','You all argued about whose idea it was. In the morning, somebody had torn the promise in half.','The train was an hour and ten minutes late. Then a door opened.','Your father got off. He gave you an envelope, for thirteen years.','Your first sign’s up. Mum wants to know where you got the money.',
 'Your mother says he ruined Gleb. He says it was the other way round. You’ve got twelve branches now, and a bank that likes you.','Forty thousand dollars. He said the ruble was fine.','There’s a thirteenth key, and it isn’t any of yours.','Everything cost twice as much by four o’clock, and so did the loan.','You paid your people in sugar and tyres. Gleb rang. He’s buying.','Three of them had to go, and one of them thanked you. Then Anya put her key on the desk.','All twelve branches, in one night, and every door locked behind them. It was somebody with a key.','Misha, Lera and Kirill. Not one of them was where they said they were.','Your mother signed her flat over to the bank. It was on page four.','Kirill wants to start again with one locker. Your father had another idea.',
 'You own what the whole market owes. Your grandmother’s old place is on the list.','Nobody’s going into Gleb’s shops. His own accountant rang you.','He’s been putting new dates on old stock. He signed for the stickers, and he didn’t read what he signed.','You made Kirill head of workshops, and he said no.','Gleb was nineteen. Your father told him it’d be a fine, and it was four years.','Every machine stopped on payday. Somebody cut the wires with the cutters from your own desk.','Anya’s come back. Her landlord doubled the rent, and it turned out to be you.','He’ll sign for the whole river bank. He asked you for a blue bag.','Fifty-one to forty-nine. Gleb gave you his keys, and one ruble.','A boy brought your supper up four flights. You told him a number, and he asked you if you’d said yes.',
 'You found out who opened the doors. They told you why, in your own words.','You won by one stone, and it was yours. You don’t know whose money it is.','The fund sent a lawyer. She asked if there was anything else, and nobody knows why.','The fridges failed. The fund had already written your apology, and it was dated the day before.','Page nine says nobody else can use the shelves. You’d signed it twice.','Lera mended the promise, and left her key on top of it.','Your mother got as far as the station door. She stayed behind to cook for Gleb’s father.','A hundred and ten shops said yes, and one of them said “No, thank you.” It’s Pasha.','Pasha wouldn’t sell. He asked if you’ve still got the ball.','Theirs break at ten thousand, exactly. Kirill’s is still going. They wanted you to vote on him.',
 'The whole fund belongs to your father. He says he’ll see you on Monday.','Your mother’s had her half of the ticket all along. She didn’t lose it. She changed her mind.','Your father’s got the whole town under glass. The arch is still on it, with a red line going through.','Gleb looks after the stairs in your mother’s building. He’s given you your father’s notebook.','You beat your father with his own rules, and there’s nobody above you now.','Eleven minutes, and then the door shut. “You did it better than me,” he said.','Two hundred and six people don’t want a road, and your mother’s the first of them.','You pushed the arch off the model with one finger. They’re starting on Friday, and there’s an old lady who won’t go.','Your mother isn’t angry. She wanted her washing line untangled, and she won’t say what it’s for.','They’ve started. Everybody you’ve got left is standing on a football pitch.']
