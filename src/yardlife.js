// The yard when nobody needs it for a scene: two on the bench, somebody sweeping, dominoes, washing, children, pigeons. They've got something to
// say about what you did, and they stop talking when you come near, the way people on a bench do. What they say is in lines.js, under g_.
const ageNow=()=>current().age,chose=(c,j)=>state.decisions[c-1]===j
// Who says it, from which chapter to which, and only if
const GOSSIP={
 gran:[['g_g1',1,9],['g_g2',1,9,()=>state.arch==='gran'],['g_g3',9,20],['g_g4',20,30,()=>chose(20,0)],['g_g5',20,30,()=>chose(20,1)],['g_g6',30,40],['g_g7',40,58],['g_g8',59,75,()=>chose(59,0)],['g_g9',59,75,()=>chose(59,1)],['g_g10',76,90],['g_g11',91,100]],
 zoya:[['g_z1',1,19],['g_z2',11,20],['g_z3',20,39],['g_z4',40,60]],
 klava:[['g_k0',1,60],['g_k1',61,90],['g_k2',70,90,()=>chose(70,0)],['g_k3',78,91],['g_k4',92,100]],
 viktor:[['g_v1',1,12],['g_v2',8,35],['g_v3',35,60],['g_v4',61,85]],
 gleb:[['g_m1',91,100],['g_m2',93,100]],
 yana:[['g_y1',1,100],['g_y2',40,100]],
 chaser:[['g_b1',1,100],['g_b2',60,100],['g_b3',70,100]],
 player1:[['g_d1',1,100]],player2:[['g_d2',1,100]],
 her:[['g_p3',1,100],['g_p5',20,45],['g_p1',30,100],['g_p7',70,100]],
 him:[['g_p2',1,100],['g_p4',1,100],['g_p8',20,60],['g_p6',61,100]]}
const saidTo=key=>(GOSSIP[key]||[]).filter(([,a,b,when])=>state.chapter>=a&&state.chapter<=b&&(!when||when())).map(q=>q[0])
const SEATS=[[-13.72,3.66,PI],[-12.62,3.66,PI],[6.62,3.66,PI],[7.74,3.66,PI]],SEAT_=.47
// Key, who they are in cast.js, how old, where, which way, from which chapter to which, and what they're doing
const HOUSE=[
 ['gran',8,()=>60+ageNow(),...SEATS[0],1,100,'bench'],['zoya',12,()=>34+ageNow(),...SEATS[1],1,60,'bench'],['klava',26,()=>70,...SEATS[1],1,100,'bench'], // whichever two aren't wanted for something else
 ['viktor',3,()=>45+ageNow(),-5.6,7.2,-2.2,1,85,'sweep'],['gleb',16,()=>52,-5.6,7.2,-2.2,91,100,'sweep'],
 ['yana',10,()=>30,-38.22,-1.5,-1.75,1,100,'washing'],
 ['player1',25,()=>50,-41.02,-9.53,-.183,1,100,'table'],['player2',11,()=>45,-41.30,-8.05,2.959,1,100,'table'],
 ['chaser',9,()=>9,-31,5,0,1,100,'chase'],['runner',10,()=>8,-36,5,PI,1,100,'chase']]
// A game that's been going since lunch
const tiles=(()=>{let g=group(city,archX-41.16,0,archZ-8.79),r=seeded(3),ivory=cloth('#e9e3d0',.4),ink=cloth('#1c1c1c',.6);g.rotation.y=-.183;let x=-.34,z=.02;for(let i=0;i<9;i++){let up=i%4===2,t=group(g,x,.772,z);t.rotation.y=up?PI/2:0;box(t,ivory,0,0,0,.050,.010,.025);box(t,ink,0,.0055,0,.0015,.001,.022);for(let s of [-1,1])for(let k=0;k<1+Math.floor(r()*3);k++)box(t,ink,s*.013+(r()-.5)*.012,.0055,(r()-.5)*.014,.003,.001,.003);x+=up?.040:.053}for(let s of [-1,1])for(let i=0;i<4;i++){let t=box(g,ivory,-.12+i*.032,.785,s*.27,.025,.050,.010);t.rotation.x=s*.25}g.visible=false;return g})()
const RING=[-33.5,5.2,3.1],residents=[]
function residentsGo(){for(let w of residents.splice(0)){w.p.blob.parent.remove(w.p.blob);dismiss(w.p)}flock.away()}
function neighbours(dt){
 if(!tiles.set&&window.started){tiles.set=1;tiles.position.y=surfaceHeight(archX-41.16,archZ-8.79)}
 let on=(profile==='sandbox'||state.chapter>0&&state.roam)&&!questing()&&indoors<0&&!stageRoom&&!film&&!driving&&!practice&&!delivery&&window.started&&dist(px-archX+16,pz-archZ)<95;if(!on){if(residents.length)residentsGo();return}
 if(!residents.length||clock>neighbours.next){neighbours.next=clock+1.3
  let want=HOUSE.filter(([key,,,,,,a,b])=>state.chapter>=a&&state.chapter<=b&&!waiting.some(w=>w.p.key===key)&&!openQuests().some(i=>QUESTS[i].who[0]===key&&dist(px-archX-placeOf(QUESTS[i])[0],pz-archZ-placeOf(QUESTS[i])[1])<85))
  {let n=0;want=want.filter(h=>h[8]!=='bench'||n++<2)}
  for(let w of residents.filter(w=>!want.includes(w.h))){residents.splice(residents.indexOf(w),1);w.p.blob.parent.remove(w.p.blob);dismiss(w.p)}
  for(let h of want)if(!residents.some(w=>w.h===h)){let [key,id,age,x,z,a,,,does]=h,p=character(id,age());if(does==='bench'){let taken=residents.filter(w=>w.does==='bench').map(w=>w.seat);h.at=taken.includes(0)?1:0;[x,z,a]=SEATS[h.at]}Object.assign(p,{open:0,tread:0,key,easy:true,stare:a,own:a});p.blob=shadow(city,0,0);city.add(p);place(p,x,z,a);residents.push({h,p,does,seat:h.at,n:0,t:Math.random()*9});if(does==='sweep')sweeping(p)}}
 let talking=spoken&&residents.some(w=>w.p===spoken.who);for(let w of residents){let p=w.p,d=dist(px-p.position.x,pz-p.position.z);w.t+=dt;w.near=d;p.blob.visible=p.visible=true;LIVES[w.does](w,p,d,dt,talking);p.fast=null}
 flock(dt);tiles.visible=residents.some(w=>w.does==='table')
}
const LIVES={
 // They take turns, and stop when you're close enough to hear
 bench(w,p,d,dt,talking){
  p.base='sit';p.seat=SEAT_;let mine=p===spoken?.who,turn=Math.floor(clock/4.3)%5,me=w.seat;
  if(!mine)p.open=d>4.6&&!talking&&(turn===me||turn===me+2)?Math.max(0,.5*Math.sin(clock*15+me)*Math.sin(clock*4.1+1)):0
  let other=residents.find(q=>q!==w&&q.does==='bench');p.gaze=d<7?actor:other?.p||null;p.rotation.y=p.own;sitStill(p,dt)},
 sweep(w,p,d,dt){let mine=p===spoken?.who;if(d<3.2||mine){p.act=null;p.arms=null;if(p.broom)p.broom.visible=false;p.stare='me'}else if(!p.act){sweeping(p)}else if(p.broom)p.broom.visible=true;p.gaze=d<7?actor:null;movePerson(p,dt)},
 washing(w,p,d,dt){p.base=d<3?null:'work';p.stare=d<3?'me':p.own;p.gaze=d<4?actor:null;movePerson(p,dt)},
 table(w,p,d,dt){p.base='sit';p.seat=SEAT_;let other=residents.find(q=>q!==w&&q.does==='table')?.p;p.gaze=d<3.4?actor:Math.sin(clock*.5+w.h[1])>.4?other:null;if(!w.slam)w.slam=4+Math.random()*9;if((w.slam-=dt)<0){w.slam=7+Math.random()*12;p.play('take',{upper:true,rate:1.4});if(d<22)sound('knock',Math.max(.08,.5-d*.022))}p.rotation.y=p.own;sitStill(p,dt)},
 // One's after the other, round and round, till they've both had enough. Then it's the other way about
 chase(w,p,d,dt){
  let T=clock%23,rest=T>15,I=w.h[0]==='chaser'?0:1,turn=Math.floor(clock/23)%2?-1:1,[x,z,r]=RING;
  if(rest||d<2.6||p===spoken?.who){if(p.path)p.path=null;p.moving=p.gone=0;p.stare=d<5?'me':I?[x+2,z]:[x-2,z];if(rest&&!w.laughed&&T>15.4){w.laughed=1;p.play(I?'laugh':'cheer',{secs:I?0:3})}p.gaze=d<5?actor:residents.find(q=>q!==w&&q.does==='chase')?.p}
  else{w.laughed=0;p.gaze=null;if(!p.path){let [a,b]=local(p),at=Math.atan2(b-z,a-x);p.speed=3.05+(I?.12:0)+.25*Math.sin(clock+I);p.path=[1,2,3].map(k=>{let q=at+turn*k*.42,R=r+.7*Math.sin(q*3+clock*.1);return [x+R*Math.cos(q),z+R*Math.sin(q)]})}}
  movePerson(p,dt)}}
function sitStill(p,dt){groundPerson(p,p.position.x,p.position.z,p.blob);p.pose(p.tread,0,false,null,0,clock)}
// What they've got to say to you, and not the same thing twice running
function bark(p,key){let L=saidTo(key);if(!L.length)return;bark.n??={};let i=bark.n[key]=((bark.n[key]??-1)+1)%L.length;if(spoken)said();say(p,L[i]);p.gaze=actor}
function neighbourPrompt(){
 if(seated)return ['E · Get up',getUp];let w=residents.filter(w=>w.near<(w.does==='chase'?2.9:2.5)&&saidTo(w.h[0]).length).sort((a,b)=>a.near-b.near)[0];if(w)return spoken?.who===w.p?['',null]:['E · Talk to '+lowly(LINES[saidTo(w.h[0])[0]][0]),()=>bark(w.p,w.h[0])]
 let s=freeSeat();return s?['E · Sit down',()=>haveASeat(s)]:null
}
// ---- Sitting down yourself
let seated=null
function freeSeat(){if(film||driving||indoors>=0||stageRoom||running_())return null;return SEATS.filter(([x,z])=>dist(px-archX-x,pz-archZ-z)<1.35&&!residents.some(w=>dist(w.p.position.x-archX-x,w.p.position.z-archZ-z)<.5)).sort((a,b)=>dist(px-archX-a[0],pz-archZ-a[1])-dist(px-archX-b[0],pz-archZ-b[1]))[0]}
const running_=()=>dist(velocityX,velocityZ)>2.2
function haveASeat([x,z,a]){seated={x,z,a,from:[px,pz],t:0};[px,pz]=spot(x,z);actor.rotation.y=a;actor.base='sit';actor.seat=SEAT_;velocityX=velocityZ=0;sound('cloth',.5);toast('There’s no hurry')}
function getUp(){if(!seated)return;let {x,z,a}=seated;[px,pz]=spot(x+Math.sin(a)*.85,z+Math.cos(a)*.85);if(!free(px,pz)||townSolid(px,pz))[px,pz]=seated.from;seated=null;if(actor){actor.base=null;actor.seat=null}}
// ---- Pigeons. They're walking about till you're nearly on them
const flock=(()=>{
 let birds=null,home=[-17.5,.9],up=0;const make=()=>{let r=seeded(5),g=['#7d858c','#8f979c','#6c747b','#a39a92'];return Array.from({length:9},(_,i)=>{let b=group(city),c=cloth(g[i%4],.7),d=cloth('#4b5258',.7);ovalS(b,c,0,.085,0,.045,.045,.085);let h=b.head=group(b,0,.115,.06);ovalS(h,cloth('#4f6a63',.5),0,.028,.012,.024,.030,.026);box(h,cloth('#b9a79a',.6),0,.024,.045,.008,.008,.022);box(b,d,0,.088,-.10,.045,.010,.07);b.wings=[-1,1].map(s=>{let w=group(b,s*.030,.10,0);box(w,c,s*.055,0,-.01,.11,.008,.085);box(w,d,s*.13,0,-.018,.05,.006,.07);w.s=s;w.visible=false;return w});b.tucked=[-1,1].map(s=>{let o=ovalS(b,d,s*.036,.090,-.022,.014,.030,.078);o.rotation.x=.12;for(let k=0;k<2;k++){let q=box(b,cloth('#33393f',.7),s*.046,.088-k*.010,-.035-k*.018,.004,.006,.040);q.rotation.x=.12}return o});for(let s of [-1,1])box(b,cloth('#b5604a',.7),s*.016,.022,0,.006,.045,.006);Object.assign(b,{x:home[0]+(r()-.5)*5,z:home[1]+(r()-.5)*3.2,a:r()*TAU,go:0,t:r()*4,fly:0,k:r()});return b})}
 const f=dt=>{
  birds??=make();let d=dist(px-archX-home[0],pz-archZ-home[1]),scare=birds.some(b=>!b.fly&&dist(px-archX-b.x,pz-archZ-b.z)<(running_()?3.6:1.9));if(scare&&!up){up=clock+14+Math.random()*8;if(!muted)sound('flap',.5)}
  for(let b of birds){b.visible=d<60;if(!b.visible)continue;b.t-=dt
   if(up&&!b.fly&&clock<up-4&&clock>up-21+b.k*.5){b.fly=.001;b.a=Math.atan2(archX+b.x-px,archZ+b.z-pz)+(b.k-.5)*1.3}
   if(b.fly){b.fly+=dt;let back=clock>up;if(back&&b.fly>6){b.fly=0;b.x=home[0]+(Math.random()-.5)*5;b.z=home[1]+(Math.random()-.5)*3.2;b.t=Math.random()*2}b.wings.forEach(w=>w.visible=true);let h=Math.min(9,b.fly*b.fly*1.7+b.fly*1.2);b.x+=Math.sin(b.a)*dt*Math.min(7,2+b.fly*4);b.z+=Math.cos(b.a)*dt*Math.min(7,2+b.fly*4);b.visible=b.fly<4.5;b.position.set(archX+b.x,surfaceHeight(archX+b.x,archZ+b.z)+h,archZ+b.z);b.wings.forEach(w=>w.rotation.z=w.s*(.2+1.0*Math.sin(clock*34+b.k*9)));b.rotation.set(-.35,b.a,0);b.head.position.z=.06;continue}
   if(b.t<0){b.go=b.go?0:1;b.t=b.go?.5+Math.random()*1.3:.8+Math.random()*2.6;if(b.go){let hx=home[0]-b.x,hz=home[1]-b.z;b.a=dist(hx,hz)>2.6?Math.atan2(hx,hz):b.a+(Math.random()-.5)*2.4}}
   if(b.go){b.x+=Math.sin(b.a)*dt*.42;b.z+=Math.cos(b.a)*dt*.42}b.wings.forEach(w=>w.visible=false)
   let step=(clock*3.2+b.k*3)%1;b.head.position.z=.06+(b.go?.018*Math.sin(step*TAU):0);b.head.position.y=b.go?.115:.115-.085*Math.max(0,Math.sin(clock*5+b.k*20))**2;b.rotation.set(0,b.a,0);b.position.set(archX+b.x,surfaceHeight(archX+b.x,archZ+b.z),archZ+b.z)}
  if(up&&clock>up&&birds.every(b=>!b.fly))up=0}
 f.away=()=>{birds?.forEach(b=>b.visible=false)};return f
})()
