// Small fictional recreation courts fitted into clear areas of the real map.
const courts=group(city),landmarkGroup=group(city),courtViews=[]
let practice=null
const pitchBallGeo=new T.IcosahedronGeometry(.224,2)
function makeBall(parent){
 let g=group(parent);oval(g,'#ede8db',0,0,0,.224,.224,.224)
 for(let i=0;i<12;i++){
 let a=i*2.39996,b=2*i/11-1,r=Math.sqrt(1-b*b)
 let o=oval(g,'#39434a',.215*r*Math.cos(a),.215*b,.215*r*Math.sin(a),.072,.072,.072);o.scale.multiplyScalar(.97)
 }
 return g
}
function inCourt(x,z){return (P.courts||[]).some(([a,b])=>Math.abs(x-a)<10&&Math.abs(z-b)<15)}
function setupCourts(){
 for(let [i,[x,z,area]] of (P.courts||[]).entries()){
 let g=group(courts,x,terrainY(x,z),z)
 box(g,tiled('concrete_pavement',4,6,'#b9b9ab'),0,.01,0,17,.05,26)
 box(g,'#526f60',0,.039,0,15.6,.018,24)
 for(let s of [-1,1]){
 box(g,'#eee6d2',s*7.4,.057,0,.085,.022,23)
 box(g,'#eee6d2',0,.057,s*11.5,14.8,.022,.085)
 box(g,'#eee6d2',0,.057,0,14.8,.022,.085)
 for(let k=0;k<7;k++){
 let p=k*3.7-11.1;box(g,'#54656a',s*8.15,1.35,p,.085,2.7,.085)
 if(k<6){box(g,'#657777',s*8.15,2.6,p+1.85,.055,.055,3.7)
 for(let y=1;y<=7;y++)box(g,'#788582',s*8.15,.35*y,p+1.85,.022,.023,3.7)
 for(let j=1;j<=9;j++)box(g,'#788582',s*8.15,1.35,p+j*.37,.022,2.65,.022)}
 }
 for(let u of [-1,1]){
 box(g,'#f3efe3',u*2.7,1.05,s*11.55,.13,2.1,.13)
 box(g,'#f3efe3',u*2.7,.12,s*12.15,.13,.14,1.3)
 box(g,'#f3efe3',u*2.7,1.05,s*12.75,.095,2.1,.095)
 }
 box(g,'#f3efe3',0,2.05,s*11.55,5.4,.13,.13)
 for(let n=0;n<=10;n++){box(g,'#aeafa0',-2.6+n*.52,1.02,s*12.72,.035,2.03,.035);box(g,'#aeafa0',0,.2+n*.18,s*12.72,5.3,.023,.023)}
 }
 let ring=new T.Mesh(new T.RingGeometry(2,2.06,48),new T.MeshBasicMaterial({color:0xe8e5ce,side:T.DoubleSide}));ring.rotation.x=-PI/2;ring.position.y=.063;g.add(ring)
 label(g,'ПЛОЩАДКА  /  '+P.areas[area][0],0,2.95,12.65,'#23423f',4.5)
 let stand=group(g,-5.7,0,10.4);box(stand,'#454e51',0,.65,0,.08,1.3,.08);box(stand,'#c79651',0,1.32,0,1.35,.44,.1);label(stand,'TRAINING',0,1.6,.08,'#915729',1.7)
 let ball=makeBall(g),keeper=character(2,18);g.add(keeper);ball.visible=keeper.visible=false
 courtViews.push({g,ball,keeper,x,z,area})
 }
 for(let [name,x,z,h] of P.landmarks||[]){let g=group(landmarkGroup,x,terrainY(x,z),z);label(g,name,0,h+2.4,0,'#43565d',Math.max(5,name.length*.27))}
}
function practiceMenu(){
 modal(header('Courtyard football','Free roam')+'<p>Score three goals in 90 seconds. Approach the ball, turn to aim, then press E to kick. Avoid the moving keeper.</p>')
 courtViews.forEach((c,i)=>btn(P.areas[c.area][0]+' · '+((state.scores||[]).includes(i)?'Completed':'Training'),()=>startPractice(i),'full'))
 btn('Return',closePanel)
}
function startPractice(i){
 if(delivery)return toast('Finish or cancel your delivery first')
 let c=courtViews[i];if(!c)return
 endPractice();parkJob();state.roam=true;outside(c.x,c.z+5,0)
 practice={i,score:0,end:clock+90,x:0,z:2,vx:0,vz:0,reset:0};c.ball.visible=c.keeper.visible=true;updatePractice(0);toast('Approach the ball · E to kick')
}
function endPractice(){
 if(!practice)return
 let c=courtViews[practice.i];if(c)c.ball.visible=c.keeper.visible=false
 practice=null
}
function resetKick(){let p=practice;p.x=0;p.z=2;p.vx=p.vz=0;p.reset=clock+1}
function kickBall(){
 let p=practice;if(!p||p.reset>clock)return
 let c=courtViews[p.i],dx=c.x+p.x-px,dz=c.z+p.z-pz
 if(dist(dx,dz)>1.7)return toast('Move closer to the ball')
 p.vx=Math.sin(yaw)*14;p.vz=-Math.cos(yaw)*14;soundBurst('kick',.10)
}
function updatePractice(dt){
 for(let c of courtViews)c.g.visible=indoors<0&&dist(px-c.x,pz-c.z)<180
 for(let g of landmarkGroup.children)g.visible=indoors<0&&dist(px-g.position.x,pz-g.position.z)<320
 if(!practice)return
 let p=practice,c=courtViews[p.i]
 if(clock>p.end||dist(px-c.x,pz-c.z)>55){let q=p.story;endPractice();if(q)q.lose();else toast('Training finished');return}
 let k=Math.sin(clock*1.65)*2.4
 if(p.story){let s=p.story,to=p.vz<-2?p.x+p.vx*Math.min(1.4,(p.z+10.5)/-p.vz):Math.sin(clock*1.3)*1.35,far=to-s.at;s.at=Math.max(-2.3,Math.min(2.3,s.at+Math.sign(far)*Math.min(Math.abs(far),dt*(p.vz<-2?s.fast||1.75:1.9))));k=s.at}
 if(!p.story){c.keeper.position.set(k,.05,-10.5);c.keeper.pose(clock*7,.35,false,null,0,clock);c.keeper.rotation.y=0}
 let n= Math.max(1,Math.ceil(dt/.024))
 for(let j=0;j<n;j++){
 let d=dt/n,ox=p.x,oz=p.z;p.x+=p.vx*d;p.z+=p.vz*d;p.vx*=Math.exp(-.68*d);p.vz*=Math.exp(-.68*d)
 if(Math.abs(p.x)>7.15){p.x=Math.sign(p.x)*7.15;p.vx*=-.68}
 if(p.z<-10.1&&p.z>-11.1&&Math.abs(p.x-k)<.56&&p.vz<0){p.z=-10.05;p.vz*=-.63;p.vx+=p.x>k?2:-2;p.story?p.story.saved():toast('Saved by the keeper')}
 if(p.z<=-11.55){
 if(Math.abs(p.x)<2.55&&p.reset<=clock){
 p.score++;signal(780,.15);if(p.story){let q=p.story;if(p.score>=3){endPractice();return q.win()}q.scored()}
 else if(p.score>=3){
 let first=!(state.scores||[]).includes(p.i);if(first){(state.scores??=[]).push(p.i);state.trust++}state.money+=first?18:4;endPractice();save();hud();toast('Three goals! · +'+(first?18:4)+' BYN');return
 }if(!p.story)toast('Goal! '+p.score+' / 3');resetKick()
 }else{p.z=-11.35;p.vz*=-.72}
 }
 if(p.z>11.35){p.z=11.35;p.vz*=-.72}
 }
 c.ball.position.set(p.x,.27,p.z);c.ball.rotation.x+=p.vz*dt*3;c.ball.rotation.z-=p.vx*dt*3
}
function practicePrompt(){
 if(indoors>=0||delivery||driving||opening()||!state.roam&&!practice?.story)return null
 if(practice){let p=practice,c=courtViews[p.i],near=dist(px-c.x-p.x,pz-c.z-p.z)<1.7
 return [(p.story?'Past '+(p.story.label||'Pasha')+' · ':'Training · ')+p.score+'/3 · '+Math.ceil(p.end-clock)+'s'+(near?' · E kick':' · Approach the ball'),near?kickBall:null]}
 let index=courtViews.findIndex(c=>dist(px-c.x+5.7,pz-c.z-10.4)<2.6)
 return index>=0?['E · Start training',()=>startPractice(index)]:null
}
