// Your hatchback: where it is, how it drives, and where it fits
const carGroup=makeAuto('golf','#8E2A22',3,group(city))
let driving=false,carSpeed=0,carAngle=0,carPos=null
carGroup.visible=false
function roadNear(x,z,limit=24){
 let best=limit,answer=null
 const set=new Set()
 for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(let row of grid.get(cellId(x,z)+a*10000+b)||[])if(row[0]==='r')set.add(row)
 for(let [k,w,path,id] of set){if(w<3.8)continue
 for(let i=1;i<path.length;i++){
 let [a,b]=path[i-1],[c,d]=path[i],dx=c-a,dz=d-b,L=dist(dx,dz)
 if(L<1)continue
 let t=Math.max(.04,Math.min(.96,((x-a)*dx+(z-b)*dz)/(L*L))),u=a+dx*t,v=b+dz*t,dd=dist(x-u,z-v)
 if(dd<best&&!blocked(u,v)){best=dd;answer={x:u,z:v,yaw:Math.atan2(dx,dz),d:dd,w}}
 }}
 return answer
}
function allowedCar(x,z,a){
 let road=roadNear(x,z,6.5);if(!road||road.d>road.w*.54+.65)return false
 for(let f of [-1.65,1.65])for(let s of [-.72,.72]){
 let u=x+Math.sin(a)*f+Math.cos(a)*s,v=z+Math.cos(a)*f-Math.sin(a)*s
 if(blocked(u,v)||yardSolid(u,v))return false
 }
 return true
}
// A car sits on its four wheels: nose up a hill, and leaning when one side is on the kerb. With dt it takes its springs a moment
function settle(g,x,z,a,dt=0){
 let s=Math.sin(a),c=Math.cos(a),h=(u,f)=>surfaceHeight(x+c*u+s*f,z-s*u+c*f),A=h(.82,1.35),B=h(-.82,1.35),C=h(.82,-1.35),D=h(-.82,-1.35),y=(A+B+C+D)/4,p=Math.atan((C+D-A-B)/5.4),r=Math.atan((A+C-B-D)/3.28),k=dt&&Math.abs(g.position.y-y)<1?1-Math.exp(-13*dt):1
 g.rotation.order='YXZ';g.position.set(x,g.position.y+(y-g.position.y)*k,z);g.rotation.set(g.rotation.x+(p-g.rotation.x)*k,a,g.rotation.z+(r-g.rotation.z)*k)
}
// Room for the car: nothing solid under any corner, and no other car in the way
function roomFor(x,z,a){
 for(let f of [-1.95,0,1.95])for(let s of [-.8,.8]){let u=x+Math.sin(a)*f+Math.cos(a)*s,v=z+Math.cos(a)*f-Math.sin(a)*s;if(blocked(u,v)||yardSolid(u,v)||postNear(u,v,.45))return false}
 return !fleet.children.some(g=>{let dx=g.position.x-x,dz=g.position.z-z,q=g.auto;return dx*dx+dz*dz<(2.3+q.half)**2&&Math.abs(dx*Math.cos(a)-dz*Math.sin(a))<.9+q.wide&&Math.abs(dx*Math.sin(a)+dz*Math.cos(a))<2+q.half})
}
function onRoad(x,z){let r=roadNear(x,z,9);return !!r&&r.d<r.w*.5+.9}
function showCar(){
 carGroup.visible=!!state.car&&indoors<0&&dist(px-state.car[0],pz-state.car[1])<190
 if(state.car){settle(carGroup,...state.car,driving?1/60:0)}
}
function locateCar(){
 if(driving)return toast('You are already driving')
 if(delivery)return toast('This delivery is on foot')
 if(indoors>=0)return toast('Exit to the street first')
 let p=roadNear(px,pz,130)
 if(!p)return toast('Move nearer to a street')
 if(!allowedCar(p.x,p.z,p.yaw))return toast('Find a wider road')
 state.car=[p.x,p.z,p.yaw];showCar();save();toast('Your car is parked '+Math.round(p.d)+' m away')
}
function garageMenu(){
 let adult=current().age>=19
 modal(header('Garage','Private transport')+'<p>'+(adult?'Purchase a compact hatchback for 460 BYN. Bring it to a nearby road from this menu. Approach the driver’s door and press E.':'Driving unlocks at age 19.')+'</p>')
 if(adult&&!state.ownsCar)btn('Buy hatchback · 460 BYN',()=>{if(state.money<460)return toast('Insufficient funds');state.ownsCar=true;state.money-=460;save();garageMenu()},'hot')
 if(state.ownsCar){btn('Bring car to nearby road',()=>{closePanel();locateCar()},'hot');if(state.car)btn('Travel to parked car',()=>{if(delivery)return toast('Finish or cancel the delivery');closePanel();let [x,z,a]=state.car;let p=safeWalkNear(x,z,a);if(p)outside(p[0],p[1],a)})}
 btn('Return',closePanel)
}
function safeWalkNear(x,z,a){
 for(let r of [2,3,4,6,8])for(let s of [-1,1]){let u=x+s*r*Math.cos(a),v=z-s*r*Math.sin(a);if(!blocked(u,v)&&!yardSolid(u,v)&&free(u,v))return [u,v]}
 return null
}
function enterCar(){
 if(driving||delivery||!state.ownsCar||!state.car||indoors>=0||current().age<19)return
 let [x,z,a]=state.car;if(dist(px-x,pz-z)>3.5)return
 driving=true;carGroup.auto.driver=[15,current().age];carSpeed=0;px=x;pz=z;carAngle=a;yaw=PI-a;actor.visible=false
 if(buddy)buddy.visible=false;shadowA.visible=shadowB.visible=false
 toast('W/S accelerate and brake · A/D steer · E exit when stopped');hud();save()
}
function exitCar(){
 if(!driving)return true
 if(Math.abs(carSpeed)>1.2){toast('Stop the car first');return false}
 let p=safeWalkNear(px,pz,carAngle)
 if(!p){toast('No safe place to get out');return false}
 driving=false;parkedUp();carSpeed=0;px=p[0];pz=p[1];state.pos=[px,pz,yaw];actor.visible=true;shadowA.visible=true;showCar();save();return true
}
function parkedUp(){let c=carGroup.auto;c.driver=null;c.lit=c.brake=false}
function stopDriving(){
 if(!driving)return
 driving=false;parkedUp();carSpeed=0;actor.visible=true;shadowA.visible=true
}
function driveFrame(dt,f,r){
 let road=onRoad(px,pz),target=(f>0?13:f<0?-4:0)*(road?1:.42),rate=f&&Math.sign(target)===Math.sign(carSpeed)?4.1:7.2
 carSpeed+=Math.max(-rate*dt,Math.min(rate*dt,target-carSpeed))
 if(Math.abs(carSpeed)<.04)carSpeed=0
 let angle=carAngle+r*dt*Math.min(1.65,Math.abs(carSpeed)*.2)*Math.sign(carSpeed||1)
 let u=px+Math.sin(angle)*carSpeed*dt,v=pz+Math.cos(angle)*carSpeed*dt
 if(roomFor(u,v,angle)||!roomFor(px,pz,carAngle)&&!blocked(u,v)){px=u;pz=v;carAngle=angle}
 else{ // slide along whatever it is if you've only clipped it, and bounce off it if you haven't
 let slid=false;for(let t of [.12,-.12,.28,-.28]){let a=carAngle+t,x=px+Math.sin(a)*carSpeed*dt*.6,z=pz+Math.cos(a)*carSpeed*dt*.6;if(roomFor(x,z,a)){px=x;pz=z;carAngle=a;carSpeed*=Math.exp(-2.5*dt);slid=true;break}}
 if(!slid){if(Math.abs(carSpeed)>2)soundBurst('kick',.12);carSpeed*=-.22}
 }
 state.car=[px,pz,carAngle];state.pos=[px,pz,yaw];showCar()
 yaw=Math.atan2(Math.sin(PI-carAngle),Math.cos(PI-carAngle))
 let c=carGroup.auto;c.spin+=carSpeed*dt/.287;c.turn+=(r*(.5-.3*Math.min(1,Math.abs(carSpeed)/13))-c.turn)*(1-Math.exp(-9*dt));c.brake=f<0&&carSpeed>.3||!f&&Math.abs(carSpeed)<.2
}
function carPrompt(){
 if(driving)return ['Driving · '+Math.round(Math.abs(carSpeed)*3.6)+' km/h'+(Math.abs(carSpeed)<=1.2?' · E exit':' · S brake'),exitCar]
 if(!delivery&&state.car&&state.ownsCar&&current().age>=19&&dist(px-state.car[0],pz-state.car[1])<3.25)return ['E · Drive hatchback',enterCar]
 return null
}
