// Chapter 1. Mum leaves for work in eleven minutes and Sasha has her keys. Two older boys have a
// rope across the arch. There are five ways past them, and you can be caught, and you can be late.
const MINUTE=7 // seconds of play to a minute on Mum's clock
const WAYS={paid:'Paid the toll',gran:'Rang flat 32 for the washing line',ball:'Gave Pasha a ball to save',hole:'Through the hole in the fence',long:'The long way round',dash:'Ran straight through'}
const rope={on:false,run:false,left:0,mode:'guard',toll:1,way:'',down:0,notice:0,chase:0,since:0,cast:null,ball:null,sweep:0}
const spot=(x,z)=>[archX+x,archZ+z],high=(x,h,z)=>new T.Vector3(archX+x,baseAt(archX+x,archZ+z)+h,archZ+z)
const HOME=[27.1,-12.6],DOOR=[-14,-24.3],BALCONY=[-7.4,-23.13],WALL=-.175,HOLE=17.8
function fenceSolid(x,z){
 let u=x-archX,v=z-archZ
 return Math.abs(u)<.3&&(v>-21.9&&v<-18||v>-11&&v<-5||v>5&&v<17.1||v>18.5&&v<29.6)
}
function gateShut(x,z){let v=z-archZ;return Math.abs(x-archX)<.35&&v>-18.1&&v<-10.9}
// What only stops you during this chapter: the gate, and the rope while both ends are held.
function ropeSolid(x,z){return opening()&&(gateShut(x,z)||rope.down<.5&&x-archX>-2.35&&x-archX<-1.1&&Math.abs(z-archZ)<1.75)}

let yardSet,gate,ropeBits=[],marks={},yardCap=null,yardWear=-1
// ---- The yard. Concrete panels with the diamonds on, a gate over the lane, a carpet frame, a sandpit.
function panel2(parent,z0,z1){
 let L=z1-z0,H=2.25,nx=Math.max(1,Math.round(L/.44)),ny=5,p=[],uv=[],mid=(z0+z1)/2,y0=terrainY(archX,archZ+mid)-yard.position.y+.06
 let put=(...v)=>{for(let q of v){p.push(...q);uv.push(q[2]/2.6,q[1]/2.6)}},quad=(a,b,c,d)=>put(a,b,c,a,c,d)
 for(let s of [-1,1]){
 let X=s*.075,m=.13,w=(L-2*m)/nx,h=(H-2*m)/ny,f=(z,y,x=X)=>[x,y0+y,z0+z],face=(a,b,c,d)=>s>0?quad(a,b,c,d):quad(d,c,b,a)
 for(let [a,b,c,d] of [[0,0,L,m],[0,H-m,L,H],[0,m,m,H-m],[L-m,m,L,H-m]])face(f(c,b),f(a,b),f(a,d),f(c,d))
 for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){
 let a=m+i*w,b=m+j*h,c=f(a+w/2,b+h/2,X+s*.075),q=[f(a+w,b),f(a,b),f(a,b+h),f(a+w,b+h)]
 for(let k=0;k<4;k++)s>0?put(q[k],q[(k+1)%4],c):put(q[(k+1)%4],q[k],c)
 }
 }
 let v=(x,y,z)=>[x*.075,y0+y,z];quad(v(-1,H,z0),v(-1,H,z1),v(1,H,z1),v(1,H,z0))
 for(let [z,o] of [[z0,1],[z1,-1]]){let a=v(-1,0,z),b=v(1,0,z),c=v(1,H,z),d=v(-1,H,z);o>0?quad(d,c,b,a):quad(a,b,c,d)}
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals()
 let mesh=new T.Mesh(g,panel2.mat??=new T.MeshStandardMaterial({map:photos.concrete_wall_004||null,color:new T.Color('#d2cfc2').convertSRGBToLinear(),roughness:.95}));mesh.castShadow=mesh.receiveShadow=true;parent.add(mesh);return mesh
}
function post(z){let y=terrainY(archX,archZ+z)-yard.position.y;box(yardSet,'#8d8b80',0,y+1.2,z,.24,2.5,.2)}
function buildRopeYard(){
 yardSet=group(yard)
 for(let [a,b] of [[-21.7,-18.2],[-10.8,-7.95],[-7.95,-5.1],[5.1,8.1],[8.1,11.1],[11.1,14.1],[14.1,17.1],[18.5,21.3],[21.3,24.1],[24.1,26.8],[26.8,29.5]]){panel2(yardSet,a+.04,b-.04);post(a);post(b)}
 // The hole: a panel that came down years ago, and what's left of the wire in it
 let gone=group(yardSet,.95,.02,HOLE+.1);panel2(gone,-.62,.62);gone.children[0].position.y=yard.position.y-terrainY(archX,archZ);gone.rotation.set(0,.2,-1.55)
 gone.updateWorldMatrix(true,true);{let b=new T.Box3().setFromObject(gone);gone.position.y-=b.min.y-terrainY((b.min.x+b.max.x)/2,(b.min.z+b.max.z)/2)+.05}
 for(let [z,h,t] of [[17.2,1.9,.35],[17.3,1.35,-.2],[18.4,2.05,-.3],[18.35,.9,.25]]){let r=box(yardSet,'#6f4a35',.02,h,z,.022,.022,.55);r.rotation.x=t}
 // The gate: open for the rest of the game, shut today
 gate=[-1,1].map(s=>{
 let g=group(yardSet,0,terrainY(archX,archZ-14.5)-yard.position.y+.1,-14.5+s*3.6)
 box(g,'#41636a',0,1.05,-s*1.76,.06,1.9,3.46);for(let i=0;i<6;i++)box(g,'#365559',.05,1.05,-s*(.3+i*.58),.05,1.9,.06)
 for(let h of [.2,1.05,1.92])box(g,'#2f4a4e',-.05,h,-s*1.76,.05,.09,3.46);box(g,'#596a66',0,1.1,0,.16,2.3,.16);return g
 })
 let lock=group(yardSet,-.12,terrainY(archX,archZ-14.5)-yard.position.y+1.15,-14.5);box(lock,'#b9a25a',0,-.08,0,.05,.13,.12);box(lock,'#8c8f8d',0,.03,0,.03,.1,.08);gate.lock=lock
 // A frame for beating carpets, with one on it
 let c=group(yardSet,-24,terrainY(archX-24,archZ+8)-yard.position.y,8);c.rotation.y=.5
 for(let s of [-1,1]){box(c,'#5e7f83',s*1.5,.95,0,.08,1.9,.08);box(c,'#5e7f83',s*1.5,.05,0,.09,.1,1)}for(let z of [-.28,.28])box(c,'#5e7f83',0,1.86,z,3.06,.07,.07);for(let s of [-1,1])box(c,'#5e7f83',s*1.5,1.86,0,.07,.07,.62)
 let rug=texture(128,256,g=>{g.fillStyle='#7d2428';g.fillRect(0,0,128,256);g.strokeStyle='#d8b878';g.lineWidth=5;g.strokeRect(9,9,110,238);g.lineWidth=2;g.strokeRect(18,18,92,220);for(let i=0;i<4;i++){g.fillStyle=i%2?'#23384f':'#d8b878';g.beginPath();g.moveTo(64,28+i*52);g.lineTo(100,54+i*52);g.lineTo(64,80+i*52);g.lineTo(28,54+i*52);g.fill();g.fillStyle='#7d2428';g.beginPath();g.arc(64,54+i*52,9,0,TAU);g.fill()}})
 let rm=new T.MeshStandardMaterial({map:rug,roughness:.95,side:T.DoubleSide});shape(c,new T.PlaneGeometry(1.7,1.5),rm,-.2,1.15,.33,1,1,1);shape(c,new T.PlaneGeometry(1.7,1.1),rm,-.2,1.35,-.33,1,1,1);box(c,'#6b2226',-.2,1.905,0,1.7,.02,.68)
 // The sandpit with the mushroom every yard had
 let m=group(yardSet,-27,terrainY(archX-27,archZ-1)-yard.position.y,-1)
 for(let s of [-1,1]){box(m,'#a5673c',s*1.5,.13,0,.14,.26,3.1);box(m,'#a5673c',0,.13,s*1.5,3.1,.26,.14)}box(m,'#c9b181',0,.07,0,2.9,.12,2.9);shape(m,new T.CylinderGeometry(.09,.13,2.1,10),'#e8e2d0',0,1.1,0,1,1,1)
 let cap=yardCap=shape(m,new T.SphereGeometry(1.15,20,8,0,TAU,0,PI/2),new T.MeshStandardMaterial({color:new T.Color('#b63a2e').convertSRGBToLinear(),roughness:.7,side:T.DoubleSide}),0,1.95,0,1,.55,1)
 for(let i=0;i<9;i++){let a=i*2.4,r=i<3?.45:.88,y=Math.sqrt(1-(r/1.15)**2)*1.15*.55;shape(m,ball,'#f1ead9',r*Math.cos(a),1.955+y,r*Math.sin(a),.12,.05,.12)}
 // Entrance 2, with the buttons, and Anya's balcony three floors up
 let [dx,dz]=DOOR,e=group(yardSet,dx,terrainY(archX+dx,archZ+dz+1)-yard.position.y,dz);e.rotation.y=WALL
 box(e,'#5c5d58',0,1.2,.08,2,2.45,.2);box(e,'#4c6a70',-.1,1.12,.2,1.3,2.2,.08);box(e,'#3a5358',-.1,1.55,.25,.9,.7,.03);box(e,'#c9cbbb',.44,1.05,.27,.05,.3,.06);box(e,'#8a887d',0,.05,.75,2.6,.12,1.4);box(e,'#77766d',0,2.58,.7,2.9,.16,1.5)
 label(e,'ПОДЪЕЗД 2',0,2.86,1.35,'#33505a',2.1)
 let keys=group(e,.84,1.35,.21);box(keys,'#aeb0aa',0,0,0,.26,.44,.05);box(keys,'#1f2b2a',0,.14,.03,.2,.09,.01)
 for(let i=0;i<12;i++)box(keys,'#5a5f5e',-.065+i%3*.065,.05-Math.floor(i/3)*.065,.03,.042,.042,.02)
 marks.bell=label(e,'32',.84,1.85,.3,'#b4552c',.62)
 let [bx,bz]=BALCONY,b=group(yardSet,bx,8.05+terrainY(archX+bx,archZ+bz)-yard.position.y,bz);b.rotation.y=WALL;rope.balcony=b
 box(b,'#8f8d83',0,-.08,.62,3.5,.16,1.3);box(b,'#7fa0a3',0,.5,1.22,3.5,1.02,.05);for(let i=0;i<14;i++)box(b,'#6f9194',-1.62+i*.25,.5,1.255,.04,1.02,.03);for(let s of [-1,1])box(b,'#7fa0a3',s*1.72,.5,.62,.05,1.02,1.2)
 box(b,'#e4dfcf',0,1.04,1.22,3.6,.07,.13);box(b,'#383d3c',.75,1.05,.02,.95,2.1,.06);box(b,'#e4dfcf',-.65,1.35,.02,1.5,1.3,.05);box(b,'#a9c0c4',-1,1.35,.05,.6,1.12,.03);box(b,'#8fa9ae',-.3,1.35,.05,.6,1.12,.03);for(let u of [-1.2,-.52])box(b,'#ece7da',u,1.35,.07,.16,1.1,.012)
 for(let s of [-1,1]){box(b,'#6b7371',s*1.68,1.35,1.35,.04,.65,.04);box(b,'#6b7371',s*1.68,1.66,1.6,.04,.04,.6)}
 for(let [x,c1,w,h] of [[-1.35,'#d9d4c4',.5,.62],[-.78,'#5d7fa0',.4,.5],[1.25,'#c98f53',.45,.42]])box(b,c1,x,1.09-h/2,1.29,w,h,.02)
 rope.gear=group(yardSet);for(let i=0;i<16;i++)ropeBits.push(box(rope.gear,'#a8402a',0,0,0,.026,.026,1))
 rope.ball=makeBall(yardSet);rope.ball.scale.setScalar(.62)
 yardSet.traverse(o=>{if(o.isMesh&&!o.material.transparent){o.castShadow=true;o.receiveShadow=true}})
}
// Faded paint on the same concrete panels and playground canopy, without changing the paths.
function yardMood(){
 if(!yardCap||!panel2.mat)return;let era=state.chapter>=80?2:state.chapter>=40?1:0;if(era===yardWear)return;yardWear=era
 panel2.mat.color.set(['#d2cfc2','#bdb8a9','#aaa899'][era]).convertSRGBToLinear()
 yardCap.material.color.set(['#b63a2e','#ae5848','#a67262'][era]).convertSRGBToLinear()
}
// ---- The people
function buildRopeCast(){
 let g=rope.people=group(city),C=rope.cast={kirill:character(5,14),pasha:character(7,14),anya:character(1,10),gran:character(8,70),viktor:character(3,54),mum:character(14,36)}
 for(let [n,p] of Object.entries(C)){
 p.open=0;p.tread=0;p.key=n;p.easy=true
 if(n==='anya'||n==='gran'){rope.balcony.add(p);p.position.set(n==='anya'?-.45:.55,.0,.86);p.scale.multiplyScalar(n==='anya'?1.12:.94)}
 else{g.add(p);p.blob=shadow(g,0,0)}
 }
 let b=rope.broom=group(C.viktor);b.position.set(0,.95,.42);let st=box(b,'#a98559',0,-.1,0,.03,1.7,.03);for(let i=0;i<7;i++)box(b,'#7c5b2e',-.12+i*.04,-1.02,.02,.022,.34,.05).rotation.z=(i-3)*-.09
 // Mum's phone, in her hand while she rings
 rope.phone=group(C.mum.palms[1]);box(rope.phone,'#1b1f22',-.012,.012,-.01,.011,.148,.07)
 marks.eye=sightMark('?','#f4c873');marks.seen=sightMark('!','#e0502c');g.add(marks.eye,marks.seen)
}
function sightMark(t,c){let s=new T.Sprite(new T.SpriteMaterial({map:texture(64,64,g=>{g.fillStyle=c;g.beginPath();g.arc(32,32,30,0,TAU);g.fill();g.fillStyle='#1c2427';g.font='900 46px system-ui';g.textAlign='center';g.fillText(t,32,49)}),transparent:true,depthTest:false}));s.scale.setScalar(.36);s.visible=false;return s}
function turnTo(p,a,dt,k=9){let d=a-p.rotation.y;p.rotation.y+=Math.atan2(Math.sin(d),Math.cos(d))*(1-Math.exp(-k*dt))}
function faceTo(p,x,z,dt,k){turnTo(p,Math.atan2(archX+x-p.position.x,archZ+z-p.position.z),dt,k)}
function step(p,x,z,speed,dt){ // one stride towards a spot in the yard; true once they're there
 let dx=archX+x-p.position.x,dz=archZ+z-p.position.z,d=dist(dx,dz),n=Math.min(d,speed*dt),run=speed>2?1:0
 if(d>.04){turnTo(p,Math.atan2(dx,dz),dt,12);p.position.x+=dx/d*n;p.position.z+=dz/d*n}
 p.tread+=n/(p.scale.x*p.gaitLength(run))*TAU;p.gone=run;p.moving=d>.08?1:0;return d<=.08
}
function local(p){return [p.position.x-archX,p.position.z-archZ]}
function place(p,x,z,a){p.position.set(archX+x,0,archZ+z);p.rotation.y=a;p.moving=0}
function handOf(p,i){p.palms[i].updateWorldMatrix(true,false);return new T.Vector3().setFromMatrixPosition(p.palms[i].matrixWorld)}
function lineOfRope(a,b,sag){
 let n=ropeBits.length,at=t=>new T.Vector3().copy(a).lerp(b,t).setY(a.y+(b.y-a.y)*t-sag*4*t*(1-t)),o=new T.Vector3(archX,yard.position.y,archZ)
 for(let i=0;i<n;i++){let p=at(i/n),q=at((i+1)/n),m=ropeBits[i];for(let v of [p,q])v.y=Math.max(v.y,terrainY(v.x,v.z)+.09);m.position.copy(p).add(q).multiplyScalar(.5).sub(o);m.scale.z=p.distanceTo(q)+.01;m.lookAt(q)}
}
// ---- Starting, and starting again
function ropeReset(){
 let C=rope.cast;Object.assign(rope,{on:true,run:false,left:11*MINUTE,both:true,kicked:false,safe:false,granOut:false,mode:'guard',toll:rope.keep?.toll||1,way:'',down:0,notice:0,since:0,helpAt:null,called:false,warned:false,told:false,asked:false,side:-1,crossed:'',bark:0,late:false})
 place(C.kirill,-1.75,-1.36,-PI/2);place(C.pasha,-1.75,1.36,-PI/2);place(C.viktor,16.5,8.5,-2.2);place(C.mum,HOME[0]-.1,HOME[1]+.1,-PI/2)
 Object.assign(rope.ball,{X:-17.5,Z:3.4,u:0,v:0});C.pasha.has=0
}
function ropeStart(again){
 filmCancel();closeBell();ropeReset();state.buddy=-1;state.intro=0
 outside(...spot(-34,-11),1.35);pitch=.17;ropeFrame(0);
 (async()=>{
 if(!again&&!state.seen){await openingFilm();await ropeFilm()}
 state.seen=true;filmEnd();rope.run=true;rope.helpAt=clock;yaw=1.35;pitch=.17;hud()
 toast(touchy?'Left thumb walks. Push it all the way to run.':'W walks, Shift runs, drag to look round')
 })()
}
async function ropeFilm(){
 let C=rope.cast,me=actor;filmStart()
 let M=C.mum;film.walk=[-29,-9];film.phone=true
 film.shot=shotFrom(high(HOME[0]-4.6,1.75,HOME[1]+3.1),high(HOME[0]-2.5,1.5,HOME[1]+1.5),()=>high(HOME[0]-.1,1.5,HOME[1]+.05),5.5);await pause(.6);await say(M,'o1');film.phone=false
 film.shot=shotOf(me,{side:.55,back:1.7});await say(me,'o2')
 film.shot=shotFrom(high(-5.4,1.5,2.3),high(-4.5,1.45,1.7),high(-1.7,1.18,-.25),7);await say(C.kirill,'k0')
 await say(C.pasha,'p0',{shot:shotOf(C.pasha,{side:.5})});await say(C.kirill,'k01',{shot:shotOf(C.kirill,{side:-.5})});await pause(.45)
}
// ---- Kirill at the rope
async function askKirill(){
 let K=rope.cast.kirill,P=rope.cast.pasha,two=shotFrom(high(-5.6,1.55,1.5),high(-5.2,1.5,1.2),high(-1.7,1.12,0),8)
 filmStart();film.shot=two;[px,pz]=spot(-3.35,0);yaw=PI/2;film.face=PI/2
 await say(K,'k1',{shot:shotOf(K,{side:.45,back:1.35})})
 for(;;){
 film.shot=two;let n=rope.toll,list=[['pay',state.money>=n?`Pay ${n} ruble${n>1?'s':''}`:null],['ask',rope.asked?null:'Since when?'],['go','I’ll find another way']].filter(a=>a[1])
 let a=list[await pick(list.map(q=>q[1]))][0]
 if(a==='ask'){
 rope.asked=true;await say(actor,'s1',{shot:shotOf(actor,{side:-.45,back:1.35})});await say(K,'k2',{shot:shotOf(K,{side:.45,back:1.35})});await say(P,'p1',{shot:shotOf(P,{side:.4,back:1.3})});await say(K,'k3',{shot:shotOf(K,{side:-.3,back:1.1})});rope.told=true;continue
 }
 if(a==='pay'){state.money-=n;rope.way='paid';rope.mode='open';await say(K,'k4',{shot:shotOf(K,{side:.45,back:1.35})})}
 else [px,pz]=spot(-4.4,-.3)
 break
 }
 filmEnd();yaw=PI/2;hud()
}
// ---- The buttons by the door. Anya shouted the number; you have to press it.
let bell=null
function openBell(){
 keys={};bell={text:''};let d=$('#bell');d.hidden=false;d.replaceChildren();let v=document.createElement('strong');v.textContent='– –';d.append(v);let g=document.createElement('div');d.append(g)
 for(let k of ['1','2','3','4','5','6','7','8','9','×','0'])btn(k,()=>bellKey(k),'',g)
}
function closeBell(){bell=null;$('#bell').hidden=true}
function bellKey(k){
 if(!bell||bell.busy)return
 if(k==='×'||k==='escape')return closeBell()
 if(!/^[0-9]$/.test(k))return
 bell.text+=k;signal(420+40*k,.07,.04);$('#bell strong').textContent=bell.text.padEnd(2,'–').split('').join(' ')
 if(bell.text.length<2)return
 bell.busy=true;let right=bell.text==='32';for(let i=0;i<3;i++)setTimeout(()=>signal(760,.35,.03),i*420)
 pause(1.35).then(()=>{closeBell();if(right)return askGran();say(null,'n1')})
}
async function askGran(){
 let {kirill:K,gran:G}=rope.cast,[bx,bz]=BALCONY
 filmStart();[px,pz]=spot(DOOR[0]+.95,DOOR[1]+1.5);film.face=WALL+PI;yaw=PI-film.face
 film.shot=shotFrom(high(DOOR[0]+2.6,1.35,DOOR[1]+2.6),high(DOOR[0]+2.2,1.35,DOOR[1]+2.3),high(DOOR[0]+.9,1.2,DOOR[1]+1),6);await say(null,'g1');await say(actor,'s2')
 rope.granOut=true;film.shot=shotFrom(high(bx+2.6,9.3,bz+5.4),high(bx+2,9.4,bz+4.6),high(bx,9.25,bz+.9),4);await pause(.5);await say(G,'g2',{far:4})
 rope.mode='sorry';film.shot=shotFrom(high(-5.3,1.6,1.6),high(-4.9,1.5,1.2),high(-1.7,1.2,0),5);await say(K,'k5');rope.mode='gone';rope.way='gran';await pause(1.1)
 filmEnd();hud()
}
// ---- Every frame
function ropeFrame(dt){
 let C=rope.cast,{kirill:K,pasha:P,viktor:V,mum:M}=C,x=px-archX,z=pz-archZ;rope.since+=dt
 let playing=rope.run&&!film,B=rope.ball,near=dist(x-B.X,z-B.Z)
 filmActor(dt)
 // Mum's clock
 if(playing&&!bell?.busy){
 rope.left-=dt
 if(rope.left<3*MINUTE&&!rope.warned){rope.warned=true;say(null,'m0')}
 if(rope.left<=0)return tooLate()
 if(!rope.called&&(rope.since>7||rope.asked)&&!spoken&&dist(x-BALCONY[0],z-BALCONY[1])<34&&x<0){rope.called=rope.told=true;say(C.anya,'a1',{far:dist(x-BALCONY[0],z-BALCONY[1])*.6})}
 }
 // Which way you got through
 if(playing){let s=Math.sign(x);if(s!==rope.side&&Math.abs(x)>.5){rope.side=s;if(s>0)rope.crossed=z>29?'long':z>12?'hole':rope.mode==='ball'||rope.kicked?'ball':'dash'}}
 ballFrame(dt);if(rope.mode==='guard')guard(dt,x,z,playing);else if(rope.mode==='ball')ballSave(dt,x,z,playing);else if(rope.mode==='chase')chase(dt,x,z,playing)
 else if(rope.mode==='open'){hold(K,dt);hold(P,dt);K.moving=P.moving=0}
 else if(rope.mode==='talk'){faceTo(K,...local(P),dt);faceTo(P,...local(K),dt);K.arms=null;P.arms=[[-.2,-.75,.6,.35,.05,.9],[.2,-.75,.6,-.35,.05,.9]];K.moving=P.moving=0}
 else if(rope.mode==='sorry'){faceTo(K,...BALCONY,dt);faceTo(P,...BALCONY,dt);K.moving=P.moving=0}
 else if(rope.mode==='gone'){let a=step(K,DOOR[0]+.4,DOOR[1]+1.2,1.5,dt),b=step(P,DOOR[0]+1.4,DOOR[1]+1.6,1.4,dt);if(a)K.visible=K.blob.visible=false;if(b)P.visible=P.blob.visible=false}
 if(rope.mode!=='gone')for(let p of [K,P])p.visible=p.blob.visible=true
 let held=rope.mode==='guard'&&rope.both;rope.down+=((held?0:1)-rope.down)*(1-Math.exp(-(held?4:7)*dt))
 // Viktor sweeps until there's something to look at
 rope.sweep+=dt;if(rope.mode==='chase'&&x>0)faceTo(V,x,z,dt);else turnTo(V,-2.2+.35*Math.sin(rope.sweep*.4),dt,2);let sw=Math.sin(rope.sweep*2.3);rope.broom.rotation.set(-.55,0,.32*sw);V.arms=[[-.12,-.8,.5+.1*sw,.3,-.35,.8],[.12,-.75,.55-.1*sw,-.3,-.1,.9]]
 if(film?.phone)turnTo(M,-1.25,dt);else faceTo(M,x,z,dt,3);M.arms=film?.phone?[null,[.42,-.84,.30,-.36,.92,-.05]]:rope.run&&rope.left<5*MINUTE&&Math.floor(rope.since/5)%2?[null,[.1,-.6,.7,-.55,.35,.6]]:null
 for(let p of [K,P,V,M]){groundPerson(p,p.position.x,p.position.z,p.blob);p.pose(p.tread,p.moving||0,!!p.gone,footGround(p),p.gone||0,clock)}
 let G=C.gran;G.visible=!!rope.granOut&&rope.way==='gran'||rope.mode==='sorry'||!!(film&&rope.granOut);C.anya.arms=!rope.called&&rope.since>3||spoken?.id==='a1'?[null,[.35,.7,.3,.2*Math.sin(clock*9),.98,.1]]:null
 for(let p of [C.anya,G]){let w=p.parent.rotation.y,a=Math.atan2(px-archX-BALCONY[0],pz-archZ-BALCONY[1])-w;if(p===G&&rope.mode!=='guard')a=Math.atan2(-1.7-BALCONY[0],-BALCONY[1])-w;p.rotation.y=Math.max(-1.1,Math.min(1.1,a));p.pose(0,0,false,null,0,clock)}
 rope.phone.visible=!!film?.phone
 // The rope itself: held, or on the ground
 let a=handOf(K,1),b=handOf(P,0),k=rope.mode==='gone'?0:Math.min(1,rope.down)
 rope.gear.visible=!['gone','talk'].includes(rope.mode);if(rope.gear.visible){let g1=high(-1.9,.08,-1.1),g2=high(-1.6,.08,1.25);lineOfRope(rope.mode==='open'||rope.mode==='sorry'?a:a.lerp(g1,rope.mode==='chase'?k:0),b.lerp(g2,k),.1+.5*k)}
 setGate()
 marks.bell.visible=rope.told&&!rope.way&&playing
 let on=playing&&rope.notice>.04&&rope.mode==='guard';marks.eye.visible=on;marks.seen.visible=rope.mode==='chase'&&rope.chase<1.2
 if(on){marks.eye.position.copy(P.position).y+=1.95;marks.eye.material.opacity=Math.min(1,.35+rope.notice);marks.eye.scale.setScalar(.26+.2*rope.notice)}if(marks.seen.visible)marks.seen.position.copy(K.position).y+=1.95
 if(rope.future)futureFrame(dt)
 else if(playing&&dist(x-HOME[0],z-HOME[1])<2.7)gotHome()
}
function hold(p,dt){faceTo(p,p.position.x-archX-3,p.position.z-archZ+(p.key==='kirill'?.5:-.5),dt,6);p.arms=p.key==='kirill'?[null,[.2,-.72,.55,-.35,-.1,.9]]:[[-.2,-.72,.55,.35,-.1,.9],null]}
function guard(dt,x,z,playing){
 let {kirill:K,pasha:P}=rope.cast,look=Math.sin(rope.since*.55)>.15;rope.both=true
 for(let p of [K,P]){let i=p===K?0:1;let [a,b]=local(p),there=dist(a+1.75,b-(i?1.36:-1.36))<.1;if(!there){rope.both=false;p.arms=null;let out=a>.5&&Math.abs(b)>.9;step(p,...(out?[1.8,0]:a>-1&&Math.abs(b)<1.3?[-2.1,b]:[-1.75,i?1.36:-1.36]),1.7,dt)}else{p.moving=0;p.gone=0;hold(p,dt)}}
 // Pasha keeps an eye on the hole in the fence, half the time
 if(look)turnTo(P,rope.both?-.25:P.rotation.y,dt,5)
 let seen=0
 if(playing){
 let atHole=dist(x,z-HOLE)<4.4,behind=x>.6&&x<16&&Math.abs(z)<9&&!['paid','gran'].includes(rope.way),pace=dist(velocityX,velocityZ),run=pace>1.9
 if(atHole)seen=(look?.85:.16)*(run?1.7:pace>.3?.6:.12) // keep still and he won't notice; run and he will;if(behind)seen=Math.max(seen,run?.5:.16)
 }
 rope.notice=Math.max(0,Math.min(1,rope.notice+(seen||-.35)*dt))
 if(rope.notice>=1)startChase()
}
function startChase(){rope.mode='chase';rope.chase=0;rope.notice=0;say(rope.cast.kirill,'k7',{far:6})}
function chase(dt,x,z,playing){
 let {kirill:K,pasha:P,viktor:V}=rope.cast,[a,b]=local(K);K.arms=null;rope.chase+=dt
 faceTo(P,x,z,dt);P.moving=0;P.arms=rope.chase<3?[null,[.25,-.1,.95,.05,.1,.99]]:null
 if(!playing){K.moving=0;return}
 let speed=rope.chase<.45?0:rope.chase<6.5?3.05:2.05,to=[x,z]
 if(Math.sign(x||1)!==Math.sign(a||1)&&Math.abs(b)>.6||a<-.9&&x>0&&Math.abs(b)>.5)to=[-1.9,0];else if(a<1.6&&x>0&&Math.abs(b)<1.4)to=[2.2,0]
 if(speed)step(K,...to,speed,dt);else faceTo(K,x,z,dt)
 let d=dist(x-a,z-b)
 if(dist(x-(V.position.x-archX),z-(V.position.z-archZ))<3.6&&d<14){rope.safe=true;say(V,'v1',{far:3});rope.mode='sulk';return backOff()}
 if(d<.95)return caught()
 if(rope.chase>13||d>30){say(K,'k9',{far:d});backOff()}
}
function backOff(){rope.mode='open';rope.left0=0;let K=rope.cast.kirill;K.arms=null;rope.way||=rope.crossed||'dash'}
async function caught(){
 let K=rope.cast.kirill;filmStart();rope.toll=Math.min(3,rope.toll+1);rope.left=Math.max(.5,rope.left-MINUTE);film.shot=shotOf(K,{side:.5,back:1.5});await say(K,'k8')
 rope.mode='guard';rope.notice=0;rope.side=-1;rope.kicked=false;place(K,-1.75,-1.36,-PI/2);[px,pz]=spot(-5.2,0);yaw=PI/2;pitch=.17;filmEnd();toast('Back where you started. The toll’s '+rope.toll+' now, and that cost you a minute.')
}
// ---- The ball. Pasha can't leave one alone.
function kickIt(){let B=rope.ball;B.u=Math.sin(yaw)*10.5;B.v=-Math.cos(yaw)*10.5;soundBurst('kick',.12);if(rope.mode==='guard'){rope.watch=1.6}}
function ballFrame(dt){
 let B=rope.ball,P=rope.cast.pasha
 for(let i=0;i<4;i++){
 let d=dt/4,x=B.X+B.u*d,z=B.Z+B.v*d,no=(a,b)=>yardSolid(archX+a,archZ+b)||opening()&&gateShut(archX+a,archZ+b)||blocked(archX+a,archZ+b)
 if(no(x,B.Z)){B.u*=-.55;x=B.X}if(no(B.X,z)){B.v*=-.55;z=B.Z}B.X=x;B.Z=z;let k=Math.exp(-.62*d);B.u*=k;B.v*=k
 }
 if(P.has>0){let h=handOf(P,1);B.position.set(h.x-archX+Math.sin(P.rotation.y)*.12,h.y-yard.position.y,h.z-archZ+Math.cos(P.rotation.y)*.12);return}
 let v=dist(B.u,B.v);if(v<.12)B.u=B.v=0;B.position.set(B.X,terrainY(archX+B.X,archZ+B.Z)-yard.position.y+.16,B.Z);B.rotation.x+=B.v*dt*6;B.rotation.z-=B.u*dt*6
 let [a,b]=local(P);if(rope.mode==='guard'&&rope.run&&v>2.2&&dist(B.X-a,B.Z-b)<17){rope.mode='ball';rope.kicked=true;rope.notice=0;rope.saveAt=0;P.arms=null;say(P,'p2',{far:7}).then(()=>rope.mode==='ball'&&say(rope.cast.kirill,'k6',{far:7}))}
}
function ballSave(dt,x,z,playing){
 let {kirill:K,pasha:P}=rope.cast,B=rope.ball,[a,b]=local(P)
 faceTo(K,a,b,dt);K.moving=0;K.arms=[null,[.3,-.05,.95,.05,.25,.96]]
 if(!P.has){
 let t=.35,gx=B.X+B.u*t,gz=B.Z+B.v*t;if(a>0!==gx>0&&Math.abs(b)>.8){gx=-2.2;gz=0}
 step(P,gx,gz,3.6,dt);P.arms=dist(gx-a,gz-b)<2.5?[[-.3,-.3,.9,.1,.2,.97],[.3,-.3,.9,-.1,.2,.97]]:null
 if(dist(B.X-a,B.Z-b)<.75){P.has=1;B.u=B.v=0;soundBurst('kick',.08)}
 }else{
 P.has+=dt;P.moving=0;P.gone=0;P.arms=[[-.35,.1,.8,.45,.8,.3],[.35,.1,.8,-.45,.8,.3]];faceTo(P,-1.7,0,dt,4)
 if(P.has>6){P.has=0;B.X=a+.5*Math.sin(P.rotation.y);B.Z=b+.5*Math.cos(P.rotation.y);P.arms=null;rope.mode='guard'}
 }
 // Once you're through, it takes Kirill a moment to look round
 if(playing&&x>.9&&x<24&&Math.abs(z)<14){rope.notice+=dt*.75;if(rope.notice>1)startChase()}
}
// ---- Home
async function gotHome(){
 let M=rope.cast.mum,left=Math.ceil(rope.left/MINUTE),way=rope.way==='paid'||rope.way==='gran'?rope.way:rope.crossed||'dash';rope.run=false;rope.way=way
 rope.mode=rope.mode==='gone'?'gone':'open';filmStart();[px,pz]=spot(HOME[0]-1.7,HOME[1]+.25);film.face=PI/2-.1
 if(!rope.late)await say(M,'m1',{shot:shotOf(M,{side:-.45,back:1.45})})
 let line=rope.late?'m7':{paid:'m2',gran:'m3',ball:'m4',hole:'m5',long:'m6'}[way];if(line)await say(M,line,{shot:shotOf(M,{side:rope.late?-.45:.4,back:1.35})})
 await say(M,'m8',{shot:shotFrom(high(HOME[0]-2.6,1.5,HOME[1]+2.6),high(HOME[0]-2.3,1.45,HOME[1]+2.2),high(HOME[0]-.9,1.15,HOME[1]+.1),5)})
 let j=await pick(chap[0].choices);await say(M,j?'m10':'m9',{shot:shotOf(M,{side:-.4,back:1.3})})
 // And meanwhile, back at the arch
 let K=rope.cast.kirill,P=rope.cast.pasha;rope.mode='talk';place(K,-2.3,-.62,0);place(P,-2.3,.62,PI);K.rise=P.rise=null
 film.shot=bothOf(K,P,{back:2.1,up:1.5,look:1.3});await pause(.7);await say(P,'p3',{shot:shotOn(P,.5,1.3)});await say(K,'k10',{shot:shotOn(K,-.45,1.2)});await pause(.6);filmEnd()
 state.ways=[...new Set([...(state.ways||[]),way])];state.arch=rope.late?'late':way;save();ropeDone(j,left,way)
}
function ropeDone(j,left,way){
 modal('<small>Chapter 1</small><h1>The rope</h1><p>'+(rope.late?'You got there after Mum’s bus did.':'Home with '+left+' minute'+(left===1?'':'s')+' to spare.')+'</p><h2>Ways past the boys</h2>'+['paid','gran','ball','hole','long'].map(w=>'<p>'+((state.ways||[]).includes(w)?'✓ '+WAYS[w]:'○ <i>Not found yet</i>')+'</p>').join(''))
 btn('On to chapter 2',()=>{if(state.chapter)return;if(rope.late)state.trust--;rope.on=false;finishChoice(j)},'hot');btn('Play it again',()=>{closePanel();ropeStart(true)})
}
function tooLate(){
 rope.run=false;rope.left=0;rope.late=true;keys={};hush();closeBell()
 modal('<small>Chapter 1</small><h1>Too late</h1><p>Eleven minutes have gone. Mum’s still standing at the door, waiting for her keys, and her bus is round the corner.</p>')
 btn('Try again',()=>{closePanel();ropeStart(true)},'hot')
 btn('Go home anyway',()=>{closePanel();outside(...spot(HOME[0]-4,HOME[1]+1),PI/2);rope.on=true;rope.late=true;rope.crossed||='long';gotHome()})
}
// ---- What it says on the screen
function ropePrompt(){
 let x=px-archX,z=pz-archZ,B=rope.ball,msg='';action=null;trail.visible=guide.visible=false
 $('#clock').innerHTML='<b>'+Math.max(0,Math.ceil(rope.left/MINUTE))+'</b> min<small>until Mum leaves</small>';$('#clock').classList.toggle('late',rope.left<3*MINUTE)
 let d=dist(HOME[0]-x,HOME[1]-z),a=Math.atan2(HOME[0]-x,z-HOME[1])-yaw;$('#pin').hidden=false;$('#pin').textContent=arrow(a)+' '+Math.round(d)+' m · Home'
 if(rope.run&&!film&&!bell){
 if(rope.mode==='guard'&&dist(x+1.9,z)<2.7)msg='E · Talk to Kirill',action=askKirill
 else if(!rope.way&&rope.mode!=='gone'&&dist(x-DOOR[0]-.9,z-DOOR[1]-1.2)<2.2)msg='E · Use the buttons',action=openBell
 else if(!rope.cast.pasha.has&&dist(x-B.X,z-B.Z)<1.5)msg='E · Kick the ball',action=kickIt
 }
 showHint(msg)
 let teach=rope.run&&!film&&!bell&&rope.helpAt!==null&&clock-rope.helpAt<14
 $('#keys').textContent=teach?(touchy?'Left thumb: move · Push further: run · Right thumb: look · Tap the action button when it appears':'WASD move · Shift run · Drag to look · E talk or use'):'';$('#keys').hidden=!teach
}
