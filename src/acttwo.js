// Act 2, Away games: chapters 11 to 20. It's 2001 and everybody's eleven.
const RANITSA=[P.courts[1][0]-archX,P.courts[1][1]-archZ],BUSSTOP=[-23.5,-6.5],SCHOOLDOOR=-9.5
const number=()=>state.chapter+1
// The shirts came out of a box nobody had asked for. If you turned them down, everybody wears a blue button instead
const ourKit=()=>number()<13||!choiceWas(12)?'':number()>15?'yard':'plain'
function pinOn(p){ // a button on the front of whatever they've got on, and later on a badge with the arch on it
 if(!p||number()<13||choiceWas(12)||p.pinned)return p;p.pinned=true;p.dressed.then(()=>{
  let body=p.children[0].children.find(o=>o.isSkinnedMesh),B=p.skeleton.bones.find(b=>b.name==='Spine2'),i=p.skeleton.bones.indexOf(B),A=body?.geometry.attributes.position;if(!A)return
  let neck=new T.Vector3().setFromMatrixPosition(p.skeleton.boneInverses[p.skeleton.bones.findIndex(b=>b.name==='Neck')].clone().invert()).y,x=.055,y=neck-.13,z=-1;for(let k=0;k<A.count;k++)if(Math.abs(A.getX(k)-x)<.03&&Math.abs(A.getY(k)-y)<.03)z=Math.max(z,A.getZ(k));if(z<0)return
  let g=new T.Group(),big=number()>15;g.matrixAutoUpdate=false;g.matrix.copy(p.skeleton.boneInverses[i]);B.add(g);let d=shape(g,new T.CylinderGeometry(big?.034:.021,big?.034:.021,.006,22),cloth('#2f6fc0',.35),x,y,z+.004,1,1,1);d.rotation.x=PI/2
  if(big)for(let [a,b,w,h] of [[-.012,-.004,.006,.024],[.012,-.004,.006,.024],[0,.011,.030,.006]])box(g,'#f1eee4',x+a,y+b,z+.0085,w,h,.003);else for(let a of [-.006,.006])for(let b of [-.006,.006])oval(g,'#17304f',x+a,y+b,z+.008,.0026,.0026,.002)
 });return p
}
const mate=(key,id,age,x,z,a=0,o={})=>pinOn(bring(key,id,age,x,z,a,{kit:ourKit(),...o}))
// Without a shirt he's got his school bag on, except when he's playing
function suit(playing=false){dress(ourKit()||(playing?'own':''));pinOn(actor)}
// Into a room, whether you've just walked in or the game's just been opened
function inRoom(name,x,z,a,o={}){startAt(MUMDOOR[0]-1.8,MUMDOOR[1]+.4,PI/2,!!o.night);enterRoom(name,o);stand(...inn(x,z),a);suit(true)}
const item=(x,y,z)=>group(stage.inn,x,y,z)
// ---- Rain, in lines round the camera
let wet=null
function raining(on){
 if(wet){wet.parent?.remove(wet);wet=null}if(!on)return;let n=mobileGraphics?420:900,a=new Float32Array(n*6),r=seeded(8);for(let i=0;i<n;i++){let x=r()*22-11,y=r()*11,z=r()*22-11;a.set([x,y,z,x+.03,y-.42,z+.02],i*6)}
 let g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(a,3));wet=new T.LineSegments(g,new T.LineBasicMaterial({color:0xb9c6d8,transparent:true,opacity:.34,depthWrite:false}));wet.frustumCulled=false;stage.g.add(wet)
 let b=wet;b.onBeforeRender=()=>{};b.fall=dt=>{let y=b.fell=((b.fell||0)+dt*9.5)%11,p=g.attributes.position;b.position.set(Math.round(camera.position.x),camera.position.y-5.5,Math.round(camera.position.z));for(let i=0;i<n;i++){let Y=((a[i*6+1]-y)%11+11)%11;p.array[i*6+1]=Y;p.array[i*6+4]=Y-.42}p.needsUpdate=true};b.base=a.slice();a=b.base
}
// ---- Somebody with a torch, going round. Don't let him see you
function endSneak(){if(!sneaking)return;sneaking=null;eyes(0);stage.say=''}
let sneaking=null
function sneak(key,loop,back,halfway,heard){
 let K=stage.who[key],s=sneaking={key,i:0,stop:0,notice:0,caught:0,loop};K.stare=null;K.arms=[null,[.12,-.55,.82,-.1,.05,1]]
 let beam=new T.Mesh(new T.ConeGeometry(1.5,8,24,1,true),new T.MeshBasicMaterial({color:0xffe2a0,transparent:true,opacity:.17,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending})),pool=new T.Mesh(new T.CircleGeometry(1.5,26),new T.MeshBasicMaterial({color:0xffe2a0,transparent:true,opacity:.36,depthWrite:false,blending:T.AdditiveBlending}));beam.geometry.translate(0,-4,0);beam.rotation.x=-PI/2+.10;beam.position.set(.18,1.02,.45);pool.rotation.x=-PI/2;pool.position.set(.1,.03,6.1);pool.scale.set(1,1.9,1);K.add(beam,pool)
 s.off=()=>K.remove(beam,pool)
 let again=()=>{s.i=s.notice=s.caught=s.stop=0;K.stare=null;place(K,...loop[0],loop[0][3]);K.path=null;s.arrived=0;s.stop=.9;s.turn=loop[0][3];stand(...(local(actor)[1]<halfway[1]-1.5?halfway:back));stage.trail=[];toast('Have another go. Watch which way the torch is pointing.')};s.again=again
 stage.tick=(dt,x,z)=>{
  if(film||sneaking!==s)return;let [a,b]=local(K),d=dist(x-a,z-b),pace=dist(velocityX,velocityZ)
  if(s.caught){s.caught+=dt;K.stare='me';eyes(1,K,true);stage.say='';if(s.caught>2.3)again();return}
  if(s.stop>0){s.stop-=dt;K.stare=s.turn+.8*Math.sin(s.stop*1.9)}else if(!K.path){let q=loop[s.i%loop.length];if(s.arrived===s.i){s.i++;q=loop[s.i%loop.length];K.stare=null;K.speed=1.15;K.path=routeTo(a,b,q[0],q[1]).slice(1);s.leg=s.i}else{s.arrived=s.i;if(q[2]){s.stop=q[2];s.turn=q[3]??K.rotation.y}}}
  let off=Math.atan2(x-a,z-b)-K.rotation.y;off=Math.abs(Math.atan2(Math.sin(off),Math.cos(off)));let see=off<.62&&d<15&&inSight(a,b,x,z)?(1.25-d/15)*1.7:d<5&&pace>1.9?.8:d<2.2?.7:0
  s.notice=Math.max(0,Math.min(1,s.notice+(see||-.4)*dt));if(s.notice>=1){s.caught=.01;K.path=null;shout(K,heard.seen);return}if(s.notice>.5&&!s.said){s.said=true;shout(K,heard.hm)}
  eyes(s.notice,K);stage.say=s.notice>.35?'Get behind something':''
 }
}
// ---- Things to do with your hands
const deal=(n,f)=>Array.from({length:n},(_,i)=>f(i))
const buttonTin=()=>new Promise(done=>{ // eleven the same
 let r=seeded(41),lot=[...deal(11,()=>['#2f6fc0',4,1]),...deal(6,()=>['#2f6fc0',2,0]),...deal(5,()=>['#28405f',4,0]),...deal(5,()=>['#b4472f',4,0]),...deal(5,()=>['#e6dfc8',4,0]),...deal(4,()=>['#4f7c52',2,0]),...deal(4,()=>['#8a5f3a',4,0])];for(let i=lot.length-1;i;i--){let j=Math.floor(r()*(i+1));[lot[i],lot[j]]=[lot[j],lot[i]]}
 modal('<small>Tin of buttons</small><h2>Find eleven the same: blue, with four holes</h2><div class=tin></div><p id=sum>0 of 11</p>');panel.classList.add('speech');let box_=panel.querySelector('.tin'),n=0
 for(let [c,h,ok] of lot){let b=btn('',()=>{if(ok){b.classList.add('got');b.disabled=true;sound('coin',.4);$('#sum').textContent=++n+' of 11';if(n===11)setTimeout(()=>{closePanel();done()},420)}else{b.classList.add('no');toast(c==='#2f6fc0'?'That one’s only got two holes':'Not that one')}},'bit',box_);b.style.setProperty('--c',c);b.dataset.ok=ok;b.setAttribute('aria-label',(c==='#2f6fc0'?'Blue':c==='#28405f'?'Navy':c==='#b4472f'?'Red':c==='#e6dfc8'?'White':c==='#4f7c52'?'Green':'Brown')+' button with '+h+' holes');b.innerHTML=deal(h,()=>'<i></i>').join('');b.classList.add('h'+h);b.style.transform='rotate('+Math.round(r()*90)+'deg)'}
})
const shareOut=A=>new Promise(done=>{ // three sandwiches, six people
 let ask=()=>{modal('<small>Half time</small><h2>Three sandwiches, six people. How many pieces do you cut each one into?</h2><div class=bread>'+deal(3,()=>'<span></span>').join('')+'</div>');panel.classList.add('speech');for(let n of [2,3,4])btn(['Two','Three','Four'][n-2],()=>{panel.querySelectorAll('.bread span').forEach(s=>s.className='cut'+n);sound('cloth');setTimeout(()=>{closePanel();if(n===2)done();else say(A,'c14_2',{shot:shotOn(A,.35,1.2)}).then(ask)},750)},n===2?'yes':'')};ask()
})
const ARCH=[[86,232],[86,186],[86,140],[92,104],[118,74],[160,62],[202,74],[228,104],[234,140],[234,186],[234,232]]
const traceArch=()=>new Promise(done=>{ // join the dots with a finger, the mouse, or one at a time
 modal('<small>A name for us</small><div class=paper><canvas width=320 height=270 id=trace></canvas></div><p>Draw it: start at the bottom and go over the top.</p>');panel.classList.add('speech');let c=$('#trace'),g=c.getContext('2d'),n=0
 let draw=()=>{g.clearRect(0,0,320,270);g.lineWidth=7;g.lineCap=g.lineJoin='round';g.strokeStyle='#1d3a7a';g.beginPath();ARCH.slice(0,n).forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();if(n===ARCH.length){g.strokeStyle='#1d3a7a';g.lineWidth=4;g.strokeRect(54,40,212,196);for(let x of [70,236]){g.strokeRect(x,54,14,20)}}ARCH.forEach(([x,y],i)=>{if(i>=n){g.fillStyle=i===n?'#c8501c':'#1d3a7a55';g.beginPath();g.arc(x,y,i===n?9:5,0,TAU);g.fill()}})}
 let at=e=>{let b=c.getBoundingClientRect(),x=(e.clientX-b.left)*320/b.width,y=(e.clientY-b.top)*270/b.height;if(n<ARCH.length&&dist(x-ARCH[n][0],y-ARCH[n][1])<24){n++;sound('paper',.5);draw();if(n===ARCH.length)setTimeout(()=>{closePanel();done()},900)}};c.onpointerdown=at;c.onpointermove=e=>{if(e.buttons||e.pointerType==='touch')at(e)};c.style.touchAction='none';draw()
})
// ================================================================ 11. Away fixture
const atBus=()=>{bringCar('bus','#2E5A8C',...BUSSTOP,1.354);return bring('driver',13,39,-17.3,-2.6,-.5)}
const littles=()=>[mate('boy',9,9,-12.2,-3.4,-1.6),mate('tot',6,8,-11.5,-2.4,-1.6)]
SCENES[11]=[async()=>{
 dusk(false);startAt(5.5,.1,-PI/2);suit();upstairs().visible=false;let N=atBus(),M=mate('misha',2,11,-12.9,-.6,1.5),A=mate('anya',1,11,-14.6,-.2,1.2);littles();after(1.1).then(()=>shout(M,'c11_1',7));await errand(-11.6,-.3,'See what Misha’s found',{r:2.2})
 filmStart();stand(-12.0,-.9,-2.0);place(M,-13.3,-1.7,1);film.shot=shotFrom(high(-9.0,1.6,1.1),high(-9.3,1.65,.9),high(-16,1.25,-3.2),7);await pause(1.5);await say(actor,'c11_2',{shot:shotOn(actor,-.4,1.35)});await say(M,'c11_3',{shot:shotOn(M,.4,1.3)})
 stand(-16.2,-1.6,towards(-16.2,-1.6,-17.3,-2.6));N.stare='me';film.shot=bothOf(N,actor,{back:2.4});await say(N,'c11_4',{shot:shotOn(N,.4,1.4)});await say(actor,'c11_5',{shot:shotOn(actor,-.4,1.35)});await say(N,'c11_6',{shot:shotOn(N,-.35,1.25)});place(A,-15.2,-.8,PI);A.stare='me';film.face=towards(-16.2,-1.6,-15.2,-.8);await say(A,'c11_7',{shot:shotOn(A,.4,1.3)})
 let j=state.kept=await reply(['Ask round the block first','Just get on the bus']);if(!j){dark(true);sound('car',.4);await pause(.7);await caption('Twenty minutes later','',1.7);await pause(.2);dark(false);await say(A,'c11_8',{shot:shotOn(A,-.35,1.2)})}
 film.shot=shotFrom(high(-11.5,1.9,2.4),high(-12.6,1.8,1.6),high(-21,1.3,-5.2),5);sound('car');await pause(1.8);dark(true);await pause(.5);await caption('Ranitsa','The other side of town',2.4);filmEnd()
},async()=>{
 let [X,Z]=RANITSA;dusk(false);stageProps();for(let k of Object.keys(stage.who))sendOff(k);if(stage.fresh)startAt(X,Z+8,PI);else{outside(...spot(X,Z+8),0)}suit(true);filmStart();let them=[19,20,19].map((id,i)=>bring('red'+i,id,13,X-2.2+i*2.2,Z-4.6,0,{stare:0})),M=mate('misha',2,11,X-1.2,Z+6.2,PI),A=mate('anya',1,11,X+1.3,Z+6.6,PI);mate('tot',6,8,X+2.6,Z+7.3,PI);mate('boy',9,9,X-2.8,Z+7.5,PI);for(let p of Object.values(stage.who))if(!p.key.startsWith('red'))p.stare=PI
 stand(X,Z+6.8,PI);film.shot=shotFrom(high(X+.9,.55,Z-1.5),high(X-.7,.5,Z-1.7),high(X,1.05,Z-4.6),5);dark(false);await pause(2.6);M.stare=[X,Z-4.6];await say(M,'c11_9',{shot:shotOn(M,.45,1.35)});filmEnd()
 toast('Run into the ball to take it. '+(touchy?'The button':'E or Space')+' shoots, passes and tackles.');stage.board=scoreBoard();let r=await kickOff({court:1,us:[['misha',2,11,'Misha'],['anya',1,11,'Anya'],['tot',6,8,'Dasha']],them:[['red0',19,13],['red1',20,13],['red2',19,13]],ours:['boy',9,9,'Tolik'],theirs:['red3',20,13],name:'Ranitsa',secs:95,level:0});stage.board=null;state.won=r.won?1:0
},async()=>{
 dusk(false);startAt(-13,-1,-1.7);if(!stage.fresh){dark(true);for(let k of Object.keys(stage.who))sendOff(k);outside(...spot(-13,-1),PI+1.7);dark(true)}suit();let j=state.kept||0;dusk(true);upstairs().visible=false;let N=atBus(),M=mate('misha',2,11,-14.2,-.2,1.2);filmStart();stand(-15.0,-1.3,towards(-15,-1.3,-14.2,-.2));M.stare='me';film.shot=bothOf(M);dark(false);await pause(.6)
 await say(M,state.won?'c11_10':'c11_11',{shot:shotOn(M,.4,1.25)});stand(-16.2,-1.6,towards(-16.2,-1.6,-17.3,-2.6));N.stare='me';film.shot=bothOf(N,actor,{back:2.5});await say(N,'c11_12',{shot:shotOn(N,.4,1.35)});await say(actor,'c11_13',{shot:shotOn(actor,-.4,1.3)});await say(N,'c11_14',{shot:shotOn(N,-.3,1.15)})
 film.shot=shotFrom(high(-10.6,1.5,.9),high(-9.8,1.5,1.3),high(-18,1.3,-3.4),5);await pause(2.2);chapterOver(j)
}]
// ================================================================ 12. Tin of buttons
function shirtBox(){
 let g=item(-.62,0,1.55),card=cloth('#b48a58',.95);g.rotation.y=.25;let b=(c,x,y,z,w,h,d,rx=0,rz=0)=>{let o=box(g,c,x,y,z,w,h,d);o.rotation.set(rx,0,rz);o.castShadow=o.receiveShadow=true;return o};b(card,0,.01,0,.60,.02,.44);for(let s of [-1,1]){b(card,0,.15,s*.215,.60,.30,.012);b(card,s*.295,.15,0,.012,.30,.43);b(card,0,.315,s*.30,.60,.012,.18,s*.35);b(card,s*.38,.315,0,.18,.012,.42,0,-s*.35)}
 g.shirts=group(g);for(let i=0;i<4;i++)for(let s of [-1,1]){let o=box(g.shirts,cloth(i%2?'#2c6db4':'#2a67ab',.95),s*.14,.05+i*.052,0,.25,.048,.37);o.rotation.y=.04*Math.sin(i*3+s);o.receiveShadow=true;box(g.shirts,cloth('#e9e6dc',.9),s*.14,.076+i*.052,.06,.09,.004,.05)}return g
}
SCENES[12]=[async()=>{
 dusk(false);inRoom('kitchen gran',.55,.15,PI);let R=stageRoom,G=bring('grandma',18,66,...inn(-.95,-.45),1.2,{move:true});R.jar=R.g.jar;R.g.jar.visible=false;filmStart();film.face=towards(.55,.15,-.95,-.45);await pause(.2);let both=shotFrom(up(.9,1.55,2.1),up(.6,1.5,1.9),up(-.35,1.1,-.4),9);film.shot=both;await pause(1.4)
 await say(G,'c12_1',{shot:shotOn(G,.35,1.3)});filmEnd();let [dx,dz]=inn(-1.35,-.55);R.solids;place(G,...inn(.55,-.45),0);G.stare='me';await errand(dx,dz,'Fetch the button tin',{use:'Look at the tins',r:1.1})
 filmStart();stand(...inn(-1.28,-1.45),-PI/2+.35);let tins=shotFrom(up(-.75,1.42,-.2),up(-.95,1.36,-.35),up(-2.0,.98,-.64),5);film.shot=tins;await pause(.6)
 for(let green=false;;){let t=await reply(['The red tin','The green tin','The blue tin']);if(t===0){sound('switch',.5);toast('Sugar. Not buttons.')}else if(t===1){if(!green){green=true;G.stare='me';await say(G,'c12_2',{shot:shotOn(G,.35,1.15)});film.face=PI/2;actor.rotation.y=PI/2;await say(actor,'c12_3',{shot:shotOn(actor,-.4,1.1)});await say(G,'c12_4',{shot:shotOn(G,-.3,1.0)});film.face=-PI/2+.35;film.shot=tins}else toast('It’s locked')}else break}
 R.g.tins[2].visible=false;stand(...inn(.35,-.55),towards(.35,-.55,-.1,-1.3));place(G,...inn(-.75,-.72),.9);G.stare=[...inn(-.1,-1.3)];let tin=item(-.1,.775,-1.3);shape(tin,new T.CylinderGeometry(.12,.12,.10,26,1,true),new T.MeshStandardMaterial({color:new T.Color('#31578c').convertSRGBToLinear(),side:T.DoubleSide,roughness:.35}),0,.05,0,1,1,1);let rr=seeded(6);for(let i=0;i<46;i++){let b=shape(tin,new T.CylinderGeometry(.011,.011,.004,12),cloth(['#2f6fc0','#b4472f','#e6dfc8','#4f7c52','#2f6fc0','#8a5f3a'][i%6],.4),.10*(rr()-.5)*1.7,.055+.02*rr(),.10*(rr()-.5)*1.7,1,1,1);b.rotation.set(rr()*.7,0,rr()*.7)}
 film.shot=shotFrom(up(.5,1.35,-.45),up(.35,1.28,-.62),up(-.1,.83,-1.3),4);await pause(.6);await say(G,'c12_5',{shot:shotOn(G,.35,1.15)});film.shot=shotFrom(up(.2,1.2,-.9),up(.15,1.15,-.95),up(-.1,.83,-1.3),4);await buttonTin();sound('cloth')
},async()=>{
 dusk(false);if(stage.fresh){inRoom('kitchen gran',.35,-.55,PI);stageRoom.g.jar.visible=false}let G=bring('grandma',18,66,...inn(-.75,-.72),.9);filmStart();G.stare='me';film.face=towards(.35,-.55,-.75,-.72);film.shot=shotFrom(up(.9,1.55,1.6),up(.7,1.5,1.5),up(-.2,1.05,-.6),6);await pause(.4);for(let i=0;i<3;i++){sound('knock');await pause(.4)}
 G.stare=[...inn(-.95,2.4)];film.face=0;await pause(.8);stand(...inn(-.35,1.9),-2.4);let B=shirtBox();film.face=towards(-.35,2.15,-.62,1.55);place(G,...inn(-1.15,.75),.6);G.stare=[...inn(-.62,1.55)];film.shot=shotFrom(up(1.2,1.5,-.1),up(1.0,1.4,.1),up(-.6,.7,1.4),6);await say(actor,'c12_6',{shot:shotOn(actor,.35,1.3)});film.shot=shotFrom(up(-.1,1.25,.75),up(-.2,1.1,.9),up(-.62,.18,1.55),5);sound('paper');await pause(1.3);await say(G,'c12_7',{shot:shotOn(G,.35,1.2)})
 await say(actor,'c12_8',{shot:shotOn(actor,-.35,1.1)});B.shirts.visible=false;let c=coin(B,.05,.026,.02);c.scale.setScalar(2);sound('coin');film.shot=shotFrom(up(-.42,.62,1.32),up(-.48,.48,1.40),up(-.57,.03,1.56),4);await pause(1.5);await say(actor,'c12_11')
 B.shirts.visible=true;c.visible=false;G.stare='me';film.shot=shotFrom(up(1.0,1.45,.2),up(.9,1.4,.3),up(-.7,.95,1.3),6);let j=await reply(['Sew on the buttons','Wear the shirts']);await say(G,j?'c12_9':'c12_10',{shot:shotOn(G,-.3,1.05)});film.shot=shotFrom(up(-.9,1.35,.2),up(-1.0,1.3,.0),up(-1.98,1.0,-.66),4);await pause(1.9);chapterOver(j)
}]
// ================================================================ 13. The keeper
function gloved(p){ // Pasha's gloves, once he's in goal
 if(p.gloved)return p;p.gloved=true;for(let i of [0,1]){let g=group(p.palms[i],0,-.012,-.005),a=cloth('#d9d4c4',.9),b=cloth('#c8622c',.9);oval(g,a,0,0,-.005,.030,.056,.055);for(let k=0;k<4;k++)oval(g,a,0,-.036+k*.024,.062,.018,.015,.044);let t=oval(g,a,.01,.058,.018,.017,.017,.036);t.rotation.x=-.7;box(g,b,0,0,-.062,.056,.096,.030);box(g,b,.022,0,.0,.012,.055,.055)}return p
}
SCENES[13]=[async()=>{
 let [x,z]=PITCH;dusk(false);startAt(x-9.5,z+4,2.2);suit();let B=gloved(bring('pasha',7,15,x-.4,z-8.6,-.6));await errand(x-1,z-7.6,'Pasha wants a word',{use:'Talk to Pasha',r:2.4});filmStart();squareUp(B,1.55);film.shot=bothOf(B);await pause(.3);await say(B,'c13_1',{shot:shotOn(B,.4,1.45)});await say(actor,'c13_2',{shot:shotOn(actor,-.4,1.35)})
 B.arms=[[-.15,-.55,.8,.25,.35,.95,.9],[.15,-.55,.8,-.25,.35,.95,-.9]];await say(B,'c13_3',{shot:shotOn(B,-.35,1.3)});let h=handOf(B,0).lerp(handOf(B,1),.5);film.shot=shotFrom(h.clone().add(new T.Vector3(.1,.28,.55)),h.clone().add(new T.Vector3(.05,.22,.45)),h,4)
 await pause(.4);await mend('Both palms have split. Push the needle through when it’s in the green.',0,'The keeper','Push the needle');sound('cloth');await pause(.4);await mend('Now the thumb.',1,'The keeper','Push the needle');sound('cloth');await pause(.3);await mend('One more stitch, and pull it tight.',2,'The keeper','Push the needle');sound('cloth');await pause(.4);B.arms=null;await say(B,'c13_4',{shot:shotOn(B,.35,1.25)});filmEnd()
},async()=>{
 let [x,z]=PITCH;dusk(false);startAt(x,z+5,PI);suit(true);let B=gloved(bring('pasha',7,15,x,z-10.4,0)),over=null,saves=0,goals=0,near=0;B.stare=null;stand(x,z+5,PI);toast('Three shots. See if you can get one past him.')
 practice={i:0,score:0,end:clock+120,x:0,z:2,vx:0,vz:0,reset:0,story:{at:0,fast:3.5,label:'Pasha',win:()=>over=true,lose:()=>over=true,saved:()=>{near=.5;saves++;if(saves+goals>2||saves>1)over=true;else after(.8).then(()=>{if(practice)resetKick()})},scored:()=>{goals++;if(saves+goals>2)over=true}}};courtViews[0].ball.visible=true
 B.act=dt=>{let s=practice?.story;if(!s)return;let u=archX+x+s.at-B.position.x;B.position.x+=u;B.position.z=archZ+z-10.45;B.rotation.y=0;B.stare=0;B.tread+=dt*6;B.moving=.3;near=Math.max(0,near-dt);B.arms=near?[[-.5,.1,.8,-.1,.7,.7],[.5,.1,.8,.1,.7,.7]]:[[-.55,-.6,.45,-.25,-.1,.95],[.55,-.6,.45,.25,-.1,.95]]}
 await until(()=>over||!practice);if(!over){state.beat=1;stageStart();return new Promise(()=>{})}await after(.9);endPractice();B.act=null;B.arms=null;state.won=saves?1:0
},async()=>{
 let [x,z]=PITCH;dusk(false);startAt(x+.4,z-7.6,PI);suit();let B=gloved(bring('pasha',7,15,x,z-9.2,0));filmStart();place(B,x,z-9.2,0);stand(x+.3,z-7.6,PI);B.stare='me';film.shot=bothOf(B);if(state.won!==0)await say(B,'c13_5',{shot:shotOn(B,.4,1.35)});let j=await reply(['You’re in the team','Won’t Gleb mind?']);await say(B,j?'c13_7':'c13_6',{shot:shotOn(B,-.35,1.25)});await pause(.5)
 await say(B,'c13_8',{shot:bothOf(B)});await say(actor,'c13_9',{shot:shotOn(actor,-.35,1.25)});await say(B,'c13_10',{shot:shotOn(B,.3,1.05)});film.shot=shotOn(actor,-.3,1.1);await pause(2);chapterOver(j)
}]
// ================================================================ 14. Half time
const SAT={down:.50,back:.06,lean:.16,knees:.28,feet:.20}
function longSeat(){let [x,z]=PITCH,g=group(stage.props,x-9.2,terrainY(archX+x-9.2,archZ+z+2)-yard.position.y,z+2);for(let i of [0,1])box(g,'#8a5f3a',-.10+i*.2,.40,0,.17,.05,4.6);for(let s of [-1,0,1])box(g,'#4b5558',0,.19,s*1.9,.36,.38,.07);return g}
function atHalfTime(){
 let [x,z]=PITCH;longSeat();let sit=(k,id,age,v)=>{let p=mate(k,id,age,x-9.15,z+v,PI/2,{move:true,stare:PI/2,squat:SAT,arms:KNEES});return p},A=mate('anya',1,11,x-7.6,z+2.2,-PI/2,{stare:[x-9.2,z+2]}),M=sit('misha',2,11,1.1),B=sit('pasha',7,15,2.2),D=sit('tot',6,8,3.3),K=mate('boy',9,9,x-10.6,z+9.3,-2.2,{move:true,stare:-2.2,squat:{...SAT,down:.60},arms:KNEES});return [A,M,B,D,K]
}
function bread(h){let g=group(h,0,.02,.04);box(g,'#c89858',0,0,0,.05,.10,.10);box(g,'#f0e6cc',.016,0,0,.012,.098,.098);box(g,'#c4564a',0,0,0,.012,.104,.104);return g}
SCENES[14]=[async()=>{
 let [x,z]=PITCH;dusk(false);startAt(x-1.5,z+5,-PI/2);suit();let [A]=atHalfTime();after(.6).then(()=>sound('whistle',.5));await errand(x-6.6,z+2.9,'Half time. Anya’s got the food',{r:2.1});filmStart();stand(x-7.3,z+3.5,towards(x-7.3,z+3.5,x-8.4,z+2));film.face=towards(x-7.3,z+3.5,...local(A));A.stare='me';film.shot=shotFrom(high(x-4.9,1.45,z+4.9),high(x-5.2,1.4,z+4.6),high(x-8.6,.85,z+2.3),8);await pause(1.1)
 await say(A,'c14_1',{shot:shotOn(A,.4,1.3)});await shareOut(A);film.shot=shotFrom(high(x-6.6,1.2,z+1.2),high(x-6.8,1.15,z+1.6),high(x-9.1,.8,z+2.4),5);for(let k of ['misha','pasha','tot']){let p=stage.who[k];p.arms=[[-.12,-.5,.8,.15,.75,.65],KNEES[1]];bread(p.palms[0])}await pause(1.5);A.stare=[x-10.6,z+9.3];film.face=towards(x-7.3,z+3.5,x-10.6,z+9.3);film.shot=shotFrom(high(x-7.6,1.3,z+4.6),high(x-8.0,1.25,z+5.3),high(x-10.6,.6,z+9.3),4);await pause(1.9);filmEnd()
},async()=>{
 let [x,z]=PITCH;dusk(false);startAt(x-8,z+4.4,0);suit();let K=atHalfTime()[4];await errand(x-9.9,z+8.0,'Tolik isn’t eating',{use:'Sit down with him',r:2.1});filmStart();stand(x-11.5,z+8.0,towards(x-11.5,z+8,x-10.6,z+9.3));actor.squat={down:.55,back:.08,lean:.2,knees:.4,feet:.1};actor.arms=KNEES;K.stare='me';let two=bothOf(K,actor,{back:2.1,up:.95,look:.7});film.shot=two;await pause(.5)
 await say(K,'c14_3',{shot:shotOn(K,.38,1.2)});await say(actor,'c14_4',{shot:shotOn(actor,-.38,1.2)});K.look=[0,.25];await say(K,'c14_5',{shot:shotOn(K,-.3,1.05)});film.shot=two;let j=await reply(['Give him your half','Tell everybody to share']);K.look=null
 if(!j){actor.arms=[GIVE[0],KNEES[1]];bread(actor.palms[0]);await say(actor,'c14_6',{shot:two});for(let o of [...actor.palms[0].children])actor.palms[0].remove(o);bread(K.palms[0]);K.arms=[[-.12,-.5,.8,.15,.75,.65],KNEES[1]];actor.arms=KNEES;await say(K,'c14_7',{shot:shotOn(K,.35,1.1)})}
 else{await say(actor,'c14_8',{shot:shotOn(actor,-.38,1.2)});for(let k of ['misha','pasha','tot'])stage.who[k].stare=K;film.shot=shotFrom(high(x-7.6,1.2,z+5.6),high(x-7.9,1.2,z+5.2),high(x-9.1,.8,z+2.2),4);await pause(1.5);K.look=[0,.3];await say(K,'c14_9',{shot:shotOn(K,.35,1.1)});K.look=null}
 await say(actor,'c14_10',{shot:shotOn(actor,-.35,1.15)});await say(K,'c14_11',{shot:shotOn(K,-.35,1.1)});await say(actor,'c14_12',{shot:shotOn(actor,-.3,1.1)});await say(K,'c14_13',{shot:shotOn(K,.25,.95)});film.shot=two;await pause(1.4);actor.squat=actor.arms=null;chapterOver(j)
}]
// ================================================================ 15. A name for us
function badgePicture(names){return texture(420,420,c=>{
 c.fillStyle='#efe9d8';c.fillRect(0,0,420,420);c.strokeStyle='#9fb2c6';c.lineWidth=1;for(let i=0;i<22;i++){c.beginPath();c.moveTo(0,i*20);c.lineTo(420,i*20);c.moveTo(i*20,0);c.lineTo(i*20,420);c.stroke()}
 c.strokeStyle='#1d3a7a';c.lineWidth=10;c.lineJoin=c.lineCap='round';c.beginPath();ARCH.forEach(([x,y],i)=>{let X=x*1.3,Y=y*1.25+16;i?c.lineTo(X,Y):c.moveTo(X,Y)});c.stroke();c.lineWidth=6;c.strokeRect(66,62,280,250);c.fillStyle='#1d3a7a';if(names){c.font='italic 21px "Segoe Print","Bradley Hand","Comic Sans MS",cursive';['Sasha','Anya','Misha','Pasha','Tolik','Dasha'].forEach((n,i)=>c.fillText(n,150+(i%2)*64,170+Math.floor(i/2)*36+(i%2)*9))}
})}
function sheet(pic,w=.20){let m=new T.Mesh(new T.PlaneGeometry(w,w),new T.MeshStandardMaterial({map:pic,roughness:.95,side:T.DoubleSide}));m.receiveShadow=true;return m}
SCENES[15]=[async()=>{
 dusk(false);startAt(-4,1.5,-1.2);suit();upstairs().visible=false;let M=mate('misha',2,11,-10.9,3.55,2.6,{squat:SAT,arms:KNEES,stare:'me'});let y=terrainY(archX-10.9,archZ+3.6)-yard.position.y;await errand(-9.4,2.4,'Misha’s drawing something',{r:2.1});filmStart();stand(-9.9,2.15,towards(-9.9,2.15,-10.9,3.55));film.shot=bothOf(M,actor,{back:2.3,up:1.2,look:.85});await pause(.4)
 await say(M,'c15_1',{shot:shotOn(M,.38,1.25)});await say(actor,'c15_2',{shot:shotOn(actor,-.38,1.25)});await say(M,'c15_3',{shot:shotOn(M,-.3,1.05)});film.face=PI/2;film.shot=shotFrom(high(-9.5,1.5,3.1),high(-8.9,1.55,2.7),high(-1.5,2.5,0),4);await pause(1.9);film.face=towards(-9.9,2.15,-10.9,3.55);await traceArch()
 film.shot=bothOf(M,actor,{back:2.2,up:1.2,look:.85});let j=state.kept=await reply(['Put every name inside','Just the arch']);await say(M,j?'c15_5':'c15_4',{shot:shotOn(M,.35,1.15)});filmEnd();await errand(MUMDOOR[0]-1.2,MUMDOOR[1]+.3,'Show Mum',{use:'Go in',r:2.2});filmStart();dark(true);sound('car',.3);await pause(.6)
},async()=>{
 dusk(false);inRoom('kitchen',.55,.55,-2.6);let j=state.kept||0,M=bring('mum',14,37,...inn(.95,-.75),-1.2,{move:true});M.arms=[[-.1,-.6,.7,.2,-.2,.95],[.1,-.6,.7,-.2,-.2,.95]];M.stare=[...inn(1.9,-1.0)];stageRoom.g.jar.visible=true;stageRoom.g.jar.fill.visible=true;filmStart();let both=shotFrom(up(-1.55,1.5,.95),up(-1.35,1.45,.8),up(.7,1.1,-.2),9);film.shot=both;film.face=towards(.55,.55,.95,-.75);dark(false);await pause(1.2)
 let P_=sheet(badgePicture(!j),.24),[hx,hz]=local(actor),ha=towards(.55,.55,.95,-.75);stage.inn.add(P_);P_.position.set(hx-INN[0]+.36*Math.sin(ha),.80,hz-INN[1]+.36*Math.cos(ha));P_.rotation.set(-.25,ha,0,'YXZ');actor.arms=[[-.05,-.72,.69,.10,-.05,.98],[.05,-.72,.69,-.10,-.05,.98]];M.stare='me';M.arms=null;await say(actor,'c15_6',{shot:both});let h=P_.getWorldPosition(new T.Vector3());film.shot=shotFrom(up(.90,1.28,-.35),up(.84,1.14,-.17),h,4);await pause(1.6)
 await say(M,'c15_7',{shot:shotOn(M,.35,1.15)});await say(actor,'c15_8',{shot:shotOn(actor,-.38,1.2)});stage.inn.remove(P_);actor.arms=null;film.shot=shotOn(M,-.28,.98);await pause(1.5);await say(M,'c15_9');await pause(.5);await say(actor,'c15_10',{shot:shotOn(actor,-.3,1.05)})
 M.stare=[...inn(.1,-3)];film.shot=shotFrom(up(-1.4,1.5,.7),up(-1.0,1.45,.3),up(.9,1.25,-.9),6);await pause(1.1);await say(M,'c15_11');await pause(1.3);chapterOver(j)
}]
// ================================================================ 16. Rain permit
// The school's real: two floors, a minute's walk from the arch. The door into the sports hall is ours
function wallNear(x,z){while(!blocked(archX+x,archZ+z)&&z<118)z+=.05;return z}
function schoolDoor(){
 let x=SCHOOLDOOR,z=wallNear(x,108),y=terrainY(archX+x,archZ+z-.4)-yard.position.y,g=group(stage.props,x,y,z);g.rotation.y=PI;box(g,'#5b5d58',0,1.15,.06,1.5,2.4,.16);box(g,'#39514b',0,1.08,.12,1.12,2.16,.10);box(g,new T.MeshBasicMaterial({color:0xffdc96}),0,1.60,.18,.74,.62,.03);for(let s of [-1,0,1])box(g,'#39514b',s*.24,1.60,.20,.025,.62,.02);box(g,'#39514b',0,1.60,.20,.74,.025,.02);box(g,'#c9c7b6',.42,1.05,.20,.04,.24,.06);box(g,'#77766d',0,2.45,.5,1.9,.12,1.1);box(g,'#8a887d',0,.03,.6,1.9,.12,1.1);label(g,'СПОРТЗАЛ',0,2.78,.9,'#33505a',1.5)
 let m=new T.MeshBasicMaterial({color:0xffdf9a});g.slit=box(g,m,-.57,1.08,.185,.02,2.1,.02);return [x,z]
}
function inTheRain(){dusk(true);raining(true);let [x,z]=schoolDoor(),A=mate('anya',1,11,x-3.2,z-5.0,.3),M=mate('misha',2,11,x-4.3,z-4.2,.6);for(let i=0;i<3;i++)bringCar(['shestisoty','omega','golf'][i],null,x+9+i*3.4,z-7.5,.12+PI*(i%2));return [x,z,A,M]}
const MEN=()=>{let S=stageRoom.g.seats,sit={down:.47,back:.03,lean:.14,knees:.26,feet:.26};return [['one',13,46],['two',9,41]].map(([k,id,age],i)=>bring(k,id,age,...inn(S[i][0],S[i][1]),S[i][2],{move:true,stare:S[i][2],squat:sit,arms:KNEES}))}
SCENES[16]=[async()=>{
 dusk(true);startAt(SCHOOLDOOR-9,98,.5,true);suit();let [x,z,A,M]=inTheRain();stage.tick=dt=>wet?.fall(dt);await errand(x-3.0,z-6.5,'Meet Anya and Misha by the school',{r:2.6});filmStart();stand(x-3.3,z-6.9,towards(x-3.3,z-6.9,x-3.7,z-4.8));A.stare=M.stare=[x,z];film.shot=shotFrom(high(x-7.6,1.5,z-8.3),high(x-7.0,1.5,z-8.2),high(x-.5,1.5,z-.5),6);await pause(1.5)
 A.stare=M.stare='me';await say(A,'c16_1',{shot:shotOn(A,.4,1.35)});await say(M,'c16_2',{shot:shotOn(M,-.4,1.3)});A.stare=M;await say(A,'c16_3',{shot:shotOn(A,-.4,1.25)});A.stare='me';await say(actor,'c16_4',{shot:shotOn(actor,-.4,1.3)});filmEnd();await errand(x,z-1.5,'Try the side door',{use:'Slip inside',r:2});filmStart();dark(true);sound('car',.4);await pause(.7)
},async()=>{
 dusk(true);let fresh=stage.fresh;raining(false);startAt(SCHOOLDOOR,106,0,true);suit();enterRoom('hall',{night:true});let [x0,z0]=inn(6.2,11.6);stand(x0,z0,PI);film&&filmEnd();dark(false);let [L1,L2]=MEN();bring('lookout',11,24,...inn(.5,3.3),0,{move:true,stare:null});stage.far=5.4;pitch=.36
 toast('Keep low and keep behind things. Get close enough to hear.');sneak('lookout',[[...inn(-2.4,5.6),.9,-PI/2],[...inn(3.1,2.7),3,.35],[...inn(-.9,1.2),2.2,-1.7],[...inn(-6.6,8.2),2.4,PI/2],[...inn(2.6,9.4),2.2,.9],[...inn(6.4,-1.6),1.8,-.2]],[x0,z0,PI],[...inn(5.6,6.9),PI],{seen:'c16_6',hm:'c16_5'});place(stage.who.lookout,...inn(-2.4,5.6),-PI/2)
 await errand(...inn(-2.2,-1.42),'Get behind the benches and listen',{r:1.15});sneaking?.off();endSneak();stage.tick=null;sendOff('lookout')
 filmStart();stand(...inn(-2.2,-1.45),PI);actor.squat={down:.52,back:.08,lean:.3,knees:.4};actor.arms=KNEES;let [tx,tz]=stageRoom.g.table,G=bring('gleb',16,24,...inn(tx-2.6,tz-2.9),.8,{move:true,stare:.9,visible:false}),over=shotFrom(up(-1.5,1.28,-.9),up(-1.7,1.26,-1.3),up(tx,.95,tz),9);film.shot=over;await pause(1.5)
 await say(L1,'c16_7',{shot:shotFrom(up(tx+.1,1.25,tz+1.9),up(tx-.1,1.2,tz+1.8),up(tx-1.3,.95,tz),5)});await say(L2,'c16_8',{shot:shotFrom(up(tx-.3,1.25,tz+1.9),up(tx-.1,1.2,tz+1.8),up(tx+1.3,.95,tz+.1),5)});await say(L1,'c16_9',{shot:shotOn(L1,.35,1.05)});film.shot=shotFrom(up(tx+.35,1.5,tz+.55),up(tx+.2,1.35,tz+.45),up(tx-.1,.77,tz+.1),4);sound('paper');await pause(1.6);await say(L2,'c16_10',{shot:shotOn(L2,-.35,1.1)})
 G.visible=true;G.stare=null;let dimly=shotFrom(up(tx+1.9,1.45,tz+1.3),up(tx+1.7,1.42,tz+1.1),up(tx-.9,1.35,tz-1.3),6);film.shot=dimly;L1.stare=L2.stare=null;let in_=walk(G,[[...inn(tx-.75,tz-1.15)]],.9);await pause(1.2);await say(G,'c16_11');await in_;G.stare=.35;film.shot=shotOn(G,.3,1.25);await pause(.9);await say(L2,'c16_12',{shot:shotOn(L2,.35,1.15)});await say(G,'c16_13',{shot:shotOn(G,-.22,.98)});film.shot=shotFrom(up(-1.75,1.30,-2.75),up(-1.85,1.27,-2.60),up(-2.2,.92,-1.45),4);await pause(1.9);actor.squat=actor.arms=null;dark(true);await pause(.9);stage.far=0
},async()=>{
 if(stageRoom)leaveRoom();dusk(true);for(let k of Object.keys(stage.who))sendOff(k);startAt(SCHOOLDOOR-3,104,2,true);if(!stage.fresh)outside(...spot(SCHOOLDOOR-3,104),0);suit();let [x,z,A,M]=inTheRain();stage.tick=dt=>wet?.fall(dt);filmStart();stand(x-3.3,z-6.9,towards(x-3.3,z-6.9,x-3.7,z-4.8));A.stare=M.stare='me';film.shot=shotFrom(high(x-7.2,1.5,z-6.6),high(x-6.9,1.45,z-6.5),high(x-3.6,1.1,z-5.3),7);dark(false);await pause(.5)
 await say(A,'c16_14',{shot:shotOn(A,.4,1.25)});let j=await reply(['Tell them what you heard','Say it was nothing']);if(!j){await say(actor,'c16_15',{shot:shotOn(actor,-.35,1.2)});film.shot=shotOn(A,-.3,1.1);await pause(1.1);await say(M,'c16_16',{shot:shotOn(M,.35,1.15)})}else{await say(actor,'c16_17',{shot:shotOn(actor,-.35,1.2)});film.shot=shotOn(M,.35,1.2);await pause(.8);await say(A,'c16_18',{shot:shotOn(A,-.3,1.1)})}
 film.shot=shotFrom(high(x-6,1.6,z-8.8),high(x-6.6,1.8,z-9.9),high(x-.8,1.3,z-.6),6);await pause(2.2);raining(false);chapterOver(j)
}]
// ================================================================ 17. Return leg
function teamAt(x,z){return [mate('misha',2,11,x-1.4,z,0),mate('anya',1,11,x+1.0,z+.4,0),mate('tot',6,8,x+2.3,z-.2,0),bring('pasha',7,15,x-2.9,z+.5,0)]}
SCENES[17]=[async()=>{
 let [x,z]=PITCH;dusk(false);startAt(x+4,z+4.5,-PI/2);suit();let [M,A,D,B]=teamAt(x-1,z+7.4),K=bring('kirill',5,15,x-6.9,z+2.6,PI/2,{arms:POCKETS});await errand(x-5.5,z+2.5,'Kirill’s waiting by the fence',{use:'Talk to Kirill',r:2.5});filmStart();squareUp(K,1.6);place(A,x-5.9,z+4.6,-2);A.stare=K;film.shot=bothOf(K);await pause(.4);await say(K,'c17_1',{shot:shotOn(K,.4,1.4)});await say(A,'c17_2',{shot:shotOn(A,-.4,1.3)});await say(K,'c17_3',{shot:shotOn(K,-.35,1.3)});await say(K,choiceWas(8)?'c17_5':'c17_4',{shot:shotOn(K,.3,1.1)})
 film.shot=bothOf(K);let j=state.kept=await reply(['Let him play','He can look after the coats']);await say(actor,j?'c17_7':'c17_6',{shot:shotOn(actor,-.38,1.3)});await pause(.6);filmEnd()
},async()=>{
 let [x,z]=PITCH,j=state.kept||0;dusk(false);startAt(x,z+5,PI);suit(true);let K=bring('kirill',5,15,x-9.2,z+4,PI/2,{arms:null,...j?{move:true}:{}});if(j)K.stare=[x,z];stage.board=scoreBoard()
 let r=await kickOff({court:0,kit:ourKit(),us:[j?['tot',6,8,'Dasha']:['kirill',5,15,'Kirill',,3.45],['misha',2,11,'Misha'],['anya',1,11,'Anya']],them:[['red0',19,13],['red1',20,13],['red2',19,13]],ours:['pasha',7,15,'Pasha',''],theirs:['red3',20,13],name:'Ranitsa',secs:95,level:1});stage.board=null;state.won=r.won?1:0;for(let p of Object.values(stage.who))pinOn(p)
},async()=>{
 let [x,z]=PITCH,j=state.kept||0;dusk(true);for(let k of Object.keys(stage.who))sendOff(k);startAt(x-4,z+4,-PI/2,true);suit();let M=mate('misha',2,11,x-5.4,z+5,1),K=bring('kirill',5,15,x-6.9,z-1.6,PI/2,{arms:POCKETS,stare:[x-5,z+3]});filmStart();stand(x-4.3,z+4,towards(x-4.3,z+4,x-5.4,z+5));M.stare='me';film.shot=bothOf(M);await pause(.4);await say(M,j?'c17_9':'c17_8',{shot:shotOn(M,.4,1.25)});M.stare=null;walk(M,[[x-3,z+10],[x+4,z+14]],1.7).then(()=>sendOff('misha'));await pause(1);filmEnd()
 K.stare='me';await errand(x-5.4,z-1.2,'Kirill hasn’t gone home',{r:1.9});filmStart();squareUp(K,1.5);film.shot=bothOf(K);await say(K,'c17_10',{shot:shotOn(K,.38,1.3)});await say(actor,'c17_11',{shot:shotOn(actor,-.38,1.25)});await pause(.4);await say(K,'c17_12',{shot:shotOn(K,-.25,1.05)});film.shot=shotOn(actor,-.3,1.05);await pause(1.9);chapterOver(j)
}]
// ================================================================ 18. Net result
// Cut from top to bottom, and hanging open
function cutNet(){
 let [x,z]=PITCH,g=group(stage.props,x,terrainY(archX+x,archZ+z)-yard.position.y,z),t=texture(512,256,c=>{c.clearRect(0,0,512,256);c.strokeStyle='#e9e7dd';c.lineWidth=2.4;for(let i=-16;i<34;i++){c.beginPath();c.moveTo(i*16,0);c.lineTo(i*16+256,256);c.moveTo(i*16+256,0);c.lineTo(i*16,256);c.stroke()}}),m=new T.MeshStandardMaterial({map:t,transparent:true,alphaTest:.3,side:T.DoubleSide,roughness:1})
 let half=(s)=>{let q=new T.PlaneGeometry(2.5,2.0,16,10),p=q.attributes.position;for(let i=0;i<p.count;i++){let u=p.getX(i)*s,v=(1-p.getY(i))/2,edge=Math.max(0,(1.25-u)/2.5);p.setZ(i,.10*Math.sin(u*9+v*4)*v+.62*edge**3*v);p.setX(i,(u+.35*edge**2*v)*s)}q.computeVertexNormals();let o=new T.Mesh(q,m);o.position.set(s*1.36,1.03,-12.55);g.add(o)};half(1);half(-1);return g
}
SCENES[18]=[async()=>{
 let [x,z]=PITCH;dusk(false);startAt(x+2,z-2,PI);suit();cutNet();let A=mate('anya',1,11,x+1.6,z-8.6,PI,{stare:[x,z-12]}),B=bring('pasha',7,15,x-1.4,z-9.1,PI,{stare:[x,z-12]}),gy=terrainY(archX+x,archZ+z)-yard.position.y;await errand(x+.2,z-7.4,'Something’s wrong with the goal',{r:2.2});filmStart();stand(x+.2,z-7.6,PI);film.shot=shotFrom(high(x-3.0,1.6,z-5.7),high(x-2.2,1.5,z-6.4),high(x+.1,1.05,z-12),6);await pause(1.5);B.stare=A.stare='me';await say(B,'c18_1',{shot:shotOn(B,.4,1.35)});await say(A,'c18_2',{shot:shotOn(A,-.4,1.3)});filmEnd()
 // Four things to find, in any order
 let P_=stage.props,prints=group(P_,x+2.9,gy+.062,z-10.3),sole=new T.MeshBasicMaterial({map:texture(64,160,c=>{c.clearRect(0,0,64,160);c.fillStyle='#2a2b25';c.beginPath();c.ellipse(33,50,24,46,0,0,TAU);c.ellipse(31,126,18,30,0,0,TAU);c.rect(18,70,28,40);c.fill();c.globalCompositeOperation='destination-out';for(let y=10;y<156;y+=11)c.fillRect(0,y,64,4)}),transparent:true,opacity:.78,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});for(let i=0;i<4;i++){let f=shape(prints,new T.PlaneGeometry(1,1),sole,.13*(i%2?1:-1)-.1*i,0,-.45+i*.42,.135,.34,1);f.rotation.set(-PI/2,0,.22)}
 let thread=group(P_,x-2.62,gy+.72,z-11.47);for(let i=0;i<6;i++){let b=box(thread,i%3===1?'#f1eee4':'#2c6db4',.03*Math.sin(i*2),-.012*i,.05+.015*i,.006,.006,.07);b.rotation.set(.5*Math.sin(i),i*.8,.3)}
 let knife=group(P_,x-4.2,gy+.07,z-9.7);knife.rotation.y=.7;box(knife,cloth('#6b2f26',.4),-.05,.01,0,.11,.018,.024);box(knife,new T.MeshStandardMaterial({color:0xcfd6d8,metalness:.8,roughness:.2}),.05,.010,0,.10,.004,.018);{let k=new T.Mesh(new T.PlaneGeometry(.10,.022),new T.MeshStandardMaterial({map:texture(200,44,c=>{c.fillStyle='#6b2f26';c.fillRect(0,0,200,44);c.fillStyle='#d9c9a6';for(let X of [14,186]){c.beginPath();c.arc(X,22,6,0,TAU);c.fill()}c.strokeStyle='#efe6cf';c.lineWidth=4;c.lineCap='round';c.beginPath();c.moveTo(92,8);c.lineTo(90,36);c.moveTo(112,9);c.lineTo(91,23);c.lineTo(113,37);c.stroke()}),roughness:.5}));k.rotation.x=-PI/2;k.position.set(-.05,.0196,0);knife.add(k)}let shine=Object.fromEntries(Object.entries({c18_4:[x+2.9,gy+.25,z-10.1],c18_5:[x-2.62,gy+.75,z-11.3],c18_6:[x-4.2,gy+.2,z-9.7],c18_3:[x+.05,gy+.9,z-12.2]}).map(([k,v])=>[k,glint(P_,...v)]))
 let down=()=>{actor.squat={down:.45,back:.08,lean:.34,knees:.4};actor.arms=KNEES},rise=()=>{actor.squat=actor.arms=null},look=async(id,at,from,stoop,px_,pz_)=>{shine[id].visible=false;filmStart();stand(px_,pz_,towards(px_,pz_,at[0],at[2]));if(stoop)down();let a=high(...at),b=high(...from);film.shot=shotFrom(b,b.clone().lerp(a,.25),a,5);await pause(.9);await say(actor,id);rise();filmEnd()}
 await Promise.all([errand(x+.05,z-11.2,'Look at the cut',{use:'Look at the net',r:1.5}).then(()=>look('c18_3',[x+.05,1.0,z-12.3],[x+.5,1.3,z-11.2],false,x+.3,z-10.9)),errand(x+2.9,z-9.6,'Marks in the dust',{use:'Look at the marks',r:1.4}).then(()=>look('c18_4',[x+2.8,.07,z-10.2],[x+2.3,.9,z-9.5],true,x+2.1,z-10.3)),errand(x-2.5,z-10.7,'Something on the post',{use:'Look at the post',r:1.3}).then(()=>look('c18_5',[x-2.6,.70,z-11.35],[x-2.35,.85,z-10.95],true,x-2.1,z-10.8)),errand(x-4.0,z-9.0,'Something in the corner',{use:'Pick it up',r:1.3}).then(()=>look('c18_6',[x-4.22,.08,z-9.68],[x-4.10,.36,z-9.52],true,x-4.0,z-9.0))])
},async()=>{
 let [x,z]=PITCH;dusk(false);startAt(x,z-7.4,0);suit();if(stage.fresh)cutNet();let A=mate('anya',1,11,x+1.2,z-7.6,-1,{move:true}),B=bring('pasha',7,15,x-1.6,z-8.2,.5,{move:true}),K=bring('kirill',5,15,x-3.5,z+2.5,PI,{move:true});filmStart();stand(x,z-7.0,towards(x,z-7,x+1.2,z-7.6));film.shot=bothOf(A);await pause(.3);await say(A,'c18_7',{shot:shotOn(A,.4,1.2)});film.face=0;A.stare=B.stare=K;film.shot=shotFrom(high(x+1.2,1.5,z-9.4),high(x+.9,1.5,z-9.1),()=>new T.Vector3(K.position.x,K.position.y+1.2,K.position.z),5);await walk(K,[[x-.5,z-5.3]],1.7);K.stare='me';film.face=towards(x,z-7,x-.5,z-5.3)
 await say(K,'c18_8',{shot:shotOn(K,.38,1.3)});await say(A,'c18_9',{shot:shotOn(A,-.38,1.2)});K.stare=A;await say(K,'c18_10',{shot:shotOn(K,-.35,1.2)});K.stare='me';film.shot=bothOf(K);let j=await reply(['I believe you','Stay away from the team']);if(!j){await say(actor,'c18_11',{shot:shotOn(actor,-.35,1.2)});film.shot=shotFrom(high(x+.9,1.5,z-5.4),high(x+.7,1.48,z-5.7),high(x-.2,1.15,z-7.8),4);await pause(.9);await say(K,'c18_12',{shot:shotOn(K,.3,1.05)})}else{await say(actor,'c18_13',{shot:shotOn(actor,-.35,1.2)});await say(K,'c18_14',{shot:shotOn(K,.3,1.05)});K.stare=null;walk(K,[[x-3,z+1],[x-9,z+7]],1.5)}
 film.shot=shotOn(B,.3,1.15);B.stare=[x-4,z-9.7];await pause(1.9);chapterOver(j)
}]
// ================================================================ 19. First collection
function theJar(full){let j=stageRoom.g.jar;j.visible=true;j.fill.visible=full;return j}
SCENES[19]=[async()=>{
 dusk(false);inRoom('kitchen',.3,-.15,PI);theJar(false);let M=bring('mum',14,37,...inn(-.95,-.55),1.2,{move:true});filmStart();film.face=towards(.3,-.15,-.95,-.55);M.stare=[...inn(-.43,-1.3)];film.shot=shotFrom(up(.45,1.25,-.5),up(.2,1.12,-.75),up(-.43,.87,-1.3),5);await pause(1.9);M.stare='me';await say(M,'c19_1',{shot:shotOn(M,.35,1.2)});await say(actor,'c19_2',{shot:shotOn(actor,-.38,1.2)});await say(M,'c19_3',{shot:shotOn(M,-.3,1.1)});dark(true);await pause(.7);leaveRoom();filmEnd();dark(false);outside(...spot(MUMDOOR[0]-2.6,MUMDOOR[1]+1.6),PI+2.7)
},async()=>{
 dusk(false);startAt(MUMDOOR[0]-2.6,MUMDOOR[1]+1.6,-2.7);suit();upstairs().visible=false;let who={misha:mate('misha',2,11,10.2,-3.4,.8),pasha:bring('pasha',7,15,5.2,3.6,1.2),anya:mate('anya',1,11,-5.3,1.9,1.4),man:bring('man',13,39,15.5,6.4,-1)},said={}
 let ask=(k,id,name)=>{let p=who[k],[a,b]=local(p);return errand(a+.9*Math.sin(p.rotation.y),b+.9*Math.cos(p.rotation.y),name,{use:'Ask about the jar',r:2.1}).then(async()=>{filmStart();squareUp(p,1.5);p.stare='me';film.shot=bothOf(p);await pause(.3);await say(p,id,{shot:shotOn(p,.38,1.2)});await pause(.3);filmEnd();said[k]=true})}
 await Promise.all([ask('misha','c19_4','Misha'),ask('pasha','c19_5','Pasha'),ask('anya','c19_6','Anya'),ask('man','c19_7','The man from number seventeen')])
 let A=who.anya,B=who.pasha;filmStart();let [ax,az]=local(A);stand(ax+.9,az+1.2,towards(ax+.9,az+1.2,ax,az));A.stare='me';film.shot=bothOf(A);toast('One of them’s lying. Who is it?')
 for(;;){let g=await reply(['Misha','Pasha','Anya','Number seventeen']);if(g===1)break;await say(A,'c19_8',{shot:shotOn(A,-.35,1.2)});film.shot=bothOf(A);toast('Misha: full to the top on Tuesday. Pasha: never been in, never seen the blue jar. Anya: 212 rubles on Wednesday. Seventeen: still there on Thursday.')}
 dark(true);await pause(.5);let [bx,bz]=local(B);stand(bx+1.1,bz+1.0,towards(bx+1.1,bz+1,bx,bz));B.stare='me';film.shot=bothOf(B);dark(false);await pause(.4);await say(actor,'c19_9',{shot:shotOn(actor,-.38,1.2)});film.shot=shotOn(B,.35,1.15);B.look=[0,.3];await pause(1.5);await say(B,'c19_10',{shot:shotOn(B,-.28,1.05)});await pause(.6);dark(true);await pause(.6)
},async()=>{
 dusk(true);if(!stage.fresh)for(let k of Object.keys(stage.who))sendOff(k);inRoom('kitchen',.3,-.15,PI,{night:true});let J=theJar(false),M=bring('mum',14,37,...inn(-.95,-.55),1.2,{move:true});filmStart();film.face=towards(.3,-.15,-.95,-.55);film.shot=shotFrom(up(1.0,1.5,1.5),up(.8,1.45,1.3),up(-.35,1.05,-.5),7);dark(false);await pause(.7);let j=await reply(['Tell her it was Pasha','Say you don’t know']);await say(M,j?'c19_12':'c19_11',{shot:shotOn(M,.35,1.15)});await pause(.4)
 let c=coin(stage.inn,-.43,.782,-1.3);c.scale.setScalar(1.9);c.traverse(o=>{if(o.isMesh){o.material.emissive.setHex(0x8f8a78)}});sound('coin');film.shot=shotFrom(up(-.05,1.12,-.92),up(-.18,1.0,-1.05),up(-.43,.80,-1.3),4);await pause(1.3);await say(actor,'c19_13');film.shot=shotOn(M,-.25,1.0);await pause(1.9);chapterOver(j)
}]
// ================================================================ 20. Extra time
function theFinal(){
 let [x,z]=PITCH,few=mobileGraphics?5:9,row=[['gran',8,71],['nina',8,31],['zoya',12,42],['man',13,39],['viktor',3,55],['ilya',9,31],['rita',4,24],['oleg',11,33],['anyaMum',10,35]];row.slice(0,few).forEach(([k,id,age],i)=>bring(k,id,age,x-9.3-.5*(i%2),z-7+i*1.75,PI/2,{move:true,stare:[x,z]}))
 bringCar(...WHITE,x+13.4,z-3,0);return bring('gleb',16,24,x+11.4,z-2.6,-PI/2,{move:true,stare:[x,z-2]})
}
SCENES[20]=[async()=>{
 let [x,z]=PITCH,hurt=choiceWas(18);dusk(true);startAt(x-3,z+9,PI,true);suit(true);let G=theFinal(),M=mate('misha',2,11,x-1.6,z+5.6,.6),A=mate('anya',1,11,x+1.0,z+5.0,0);mate('tot',6,8,x-3,z+5.0,0);bring('pasha',7,15,x+2.6,z+5.8,0);for(let i=0;i<4;i++)bring('red'+i,i%2?20:19,13,x-2.2+i*1.5,z-6.5,0,{stare:0});filmStart();stand(x-.5,z+6.9,PI);film.shot=shotFrom(high(x+5.5,2.3,z+9.5),high(x+3.5,2.0,z+9.2),high(x-4,1.1,z-.5),7);sound('cheer',.7);await pause(2.4)
 await say(M,'c20_1',{shot:shotOn(M,.4,1.3)});await say(A,'c20_2',{shot:shotOn(A,-.4,1.25)});filmEnd();await errand(x+10.2,z-1.9,'See what he wants',{use:'Talk to him',r:2.3});filmStart();squareUp(G,1.45);G.stare='me';film.shot=bothOf(G);await pause(.5);await say(G,'c20_3',{shot:shotOn(G,.35,1.35)});await say(actor,'c20_4',{shot:shotOn(actor,-.38,1.25)});await say(G,'c20_5',{shot:shotOn(G,-.3,1.2)});await say(actor,'c20_6',{shot:shotOn(actor,-.3,1.1)});await say(G,'c20_7',{shot:shotOn(G,.22,1.0)});film.shot=shotOn(actor,-.25,.98);await pause(1.5);filmEnd()
},async()=>{
 let [x,z]=PITCH,out=choiceWas(18);dusk(true);startAt(x+4,z+3,-PI/2,true);suit(true);theFinal();filmStart();let M=mate('misha',2,11,x+.4,z+3.4,1,{move:true});stand(x+1.7,z+3.2,towards(x+1.7,z+3.2,x+.4,z+3.4));M.stare='me';film.shot=bothOf(M);if(!out)sendOff('tot');await pause(.3);await say(M,'c20_8',{shot:shotOn(M,.38,1.2)});await say(actor,'c20_9',{shot:shotOn(actor,-.38,1.2)});filmEnd()
 for(;;){
  toast('Score and the cup’s yours. Let them score and Mum doesn’t owe him anything.');stage.board=scoreBoard();let r=await kickOff({court:0,kit:ourKit(),us:[out?['tot',6,8,'Dasha']:['kirill',5,15,'Kirill',,3.45],['misha',2,11,'Misha'],['anya',1,11,'Anya']],them:[['red0',19,13],['red1',20,13],['red2',19,13]],ours:['pasha',7,15,'Pasha',''],theirs:['red3',20,13],name:'Ranitsa',secs:150,from:300,golden:true,calm:32,level:choiceWas(16)?1.2:.8,score:[1,1]});stage.board=null;for(let p of Object.values(stage.who)){p.path=null;if(p.key!=='gleb')pinOn(p)}
  if(r.won){state.kept=0;break}filmStart();let m=stage.who.misha,[a,b]=local(m);stand(a+.9,b+1.2,towards(a+.9,b+1.2,a,b));m.stare='me';film.shot=shotOn(m,.35,1.25);await pause(1.1);let k=await reply(['I was trying. Play it again','I let them have it']);filmEnd();if(k){state.kept=1;break}
 }
},async()=>{
 let [x,z]=PITCH,j=state.kept||0;dusk(true);startAt(x,z,PI/2,true);suit(true);filmStart();dark(true);await pause(.5);for(let k of Object.keys(stage.who))sendOff(k);let G=theFinal(),M=mate('misha',2,11,x-1.1,z-.8,1,{move:true}),B=bring('pasha',7,15,x+.2,z-2.4,0,{move:true}),A=mate('anya',1,11,x-2.2,z+.3,1,{move:true});stand(x,z,towards(x,z,x-1.1,z-.8));M.stare=B.stare=A.stare='me';dark(false)
 if(!j){sound('cheer');let up_=[[-.35,.85,.25,-.1,.95,.15],[.35,.85,.25,.1,.95,.15]];for(let p of [M,B,A])p.arms=up_;film.shot=shotFrom(high(x+2.6,.9,z+2.4),high(x+2.2,1.0,z+2.2),high(x-.8,1.2,z-.7),5);await pause(1.2);await say(M,'c20_10',{shot:shotOn(M,.4,1.3)})
 }else{film.shot=bothOf(M);await pause(.6);await say(M,'c20_11',{shot:shotOn(M,.38,1.2)});film.face=towards(x,z,x+.2,z-2.4);await pause(.4);await say(B,'c20_12',{shot:shotOn(B,-.3,1.15)})}
 dark(true);await pause(.8);for(let p of [M,B,A])p.arms=null;for(let k of Object.keys(stage.who))if(k!=='gleb')sendOff(k);place(G,x+10.9,z-2.3,-PI/2);stand(x+9.3,z-1.9,PI/2);squareUp(G,1.45);G.stare='me';film.shot=bothOf(G);dark(false);await pause(.7);await say(G,j?'c20_14':'c20_13',{shot:shotOn(G,.35,1.3)});await pause(.6);await say(G,'c20_15',{shot:shotOn(G,-.3,1.15)});film.shot=shotOn(actor,-.28,1.05);await pause(1.3);await say(G,'c20_16',{shot:shotOn(G,.15,.86)});await pause(1.1);dark(true);await pause(1);await nextTime2();chapterOver(j)
}]
// ---- Next time
function stall(x,z,a){
 let g=group(stage.props,x,terrainY(archX+x,archZ+z)-yard.position.y,z),b=(c,...v)=>{let o=box(g,c,...v);o.castShadow=o.receiveShadow=true;return o},r=seeded(9);g.rotation.y=a;b('#8a6a45',0,.82,0,2.2,.06,.9);b('#5f7f6d',0,.42,.42,2.2,.78,.03);for(let s of [-1,1])for(let u of [-1,1])b('#6a6f70',s*1.05,1.1,u*.42,.05,2.2,.05);let m=papered(128,64,c=>{for(let i=0;i<8;i++){c.fillStyle=i%2?'#e8e2d0':'#3f7c62';c.fillRect(i*16,0,16,64)}},1,1);let roof=b(m,0,2.25,.1,2.5,.04,1.5);roof.rotation.x=.16
 for(let i=0;i<5;i++){let X=-.86+i*.43;b('#a98556',X,.90,0,.38,.10,.62);for(let k=0;k<16;k++){let u=X-.13+(k%4)*.087,v=-.2+Math.floor(k/4)*.13;if(i===0||i===3){let d=oval(g,k%2?'#4e7d3a':'#6a9a48',u,1.02+.02*r(),v,.028,.10,.03);d.rotation.set(.4*(r()-.5),0,.5*(r()-.5))}else oval(g,['','#c8452f','#c99a52','','#8fae5a'][i],u,.97+.02*r(),v,.042,.042,.042)}}
 b('#2f62a8',.95,.95,.30,.16,.20,.10);return g
}
async function nextTime2(){
 await caption('Next time','',1.8);for(let k of Object.keys(stage.who))sendOff(k);for(let g of stage.cars)fleet.remove(g);stage.cars=[];dusk(false);film.hide=true;let [x,z]=PITCH;stall(x-13.6,z+3.4,PI/2);let W=bring('grandma',18,68,x-14.5,z+3.4,PI/2,{stare:PI/2});px=archX+x-10;pz=archZ+z+3.4;await pause(.5);film.shot=shotFrom(high(x-12.1,1.72,z+4.1),high(x-12.5,1.66,z+3.9),high(x-14.5,1.22,z+3.4),5);dark(false);await pause(.5);await say(W,'ny1');dark(true);await pause(.5)
 bringCar(...WHITE,x-13,z+9.5,1.2);let G=bring('gleb',16,26,x-10.9,z+7.6,2.2,{stare:2.2});await pause(.4);film.shot=shotOn(G,.28,1.15);dark(false);await say(G,'ny2');dark(true);await pause(.5)
 dusk(true);let A=bring('anya',1,13,x-8.8,z+1.5,-1.3,{stare:-1.3});await pause(.4);film.shot=shotOn(A,.3,1.2);let glow=new T.Sprite(new T.SpriteMaterial({map:texture(64,64,c=>{let g=c.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#ff9a3acc');g.addColorStop(1,'#ff5a1a00');c.fillStyle=g;c.fillRect(0,0,64,64)}),transparent:true,depthWrite:false,blending:T.AdditiveBlending}));glow.position.copy(high(x+3,2.2,z-.5));stage.g.add(glow);glow.scale.setScalar(9);glow.onBeforeRender=()=>glow.material.opacity=.55+.25*Math.sin(clock*11)*Math.sin(clock*4.3);dark(false);await say(A,'ny3');await pause(.8);dark(true);await pause(1);film.hide=false;sendOff('gleb');sendOff('grandma');sendOff('anya')
}
