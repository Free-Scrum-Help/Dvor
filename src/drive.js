// An original compact hatchback with continuous steering and road collisions.
const carGroup=group(city),wheels=[]
let driving=false,carSpeed=0,carAngle=0,carPos=null
function carShell(g){
 let coords=[],faces=[]
 let rings=[[-2.12,.32, .82,.70],[-1.84,.35,.88,.82],[-1.14,.35,.9,.88],[.95,.35,.9,.87],[1.82,.37,.86,.74],[2.12,.43,.76,.65]]
 for(let [z,low,w,high] of rings)coords.push(-w,low,z,w,low,z,w,high,z,-w,high,z)
 for(let i=0;i<rings.length-1;i++)for(let j=0;j<4;j++){let a=i*4+j,b=i*4+(j+1)%4,c=b+4,d=a+4;faces.push(a,b,c,a,c,d)}
 faces.push(0,3,2,0,2,1,20,21,22,20,22,23)
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(coords,3));geo.setIndex(faces);geo.computeVertexNormals()
 let shell=new T.Mesh(geo,new T.MeshStandardMaterial({color:0x58777f,metalness:.28,roughness:.39,side:T.DoubleSide}));g.add(shell)
 // Tapered greenhouse with sloping front and back.
 let cabin=new T.BufferGeometry();cabin.setAttribute('position',new T.Float32BufferAttribute([-.78,.83,-1.1,.78,.83,-1.1,.78,.83,1.22,-.78,.83,1.22,-.67,1.47,-.78,.67,1.47,-.78,.65,1.47,.50,-.65,1.47,.50],3));cabin.setIndex([0,1,5,0,5,4,1,2,6,1,6,5,2,3,7,2,7,6,3,0,4,3,4,7,4,5,6,4,6,7]);cabin.computeVertexNormals()
 let cg=new T.Mesh(cabin,new T.MeshStandardMaterial({color:0x283c4b,metalness:.32,roughness:.3,side:T.DoubleSide}));g.add(cg)
 box(g,'#5a7c83',0,1.48,-.14,1.36,.08,1.35)
 for(let side of [-1,1]){
 box(g,'#39474e',side*.73,1.14,-.12,.035,.54,.11)
 box(g,'#b4b5a6',side*.896,.79,-.17,.042,.055,.24)
 box(g,'#4a696f',side*.97,1.0,.61,.23,.14,.23)
 for(let j of [-1,1]){
 let wheel=group(g,side*.845,.33,j*1.32)
 shape(wheel,new T.CylinderGeometry(.328,.328,.235,18),'#202126',0,0,0,1,1,1).rotation.z=PI/2
 shape(wheel,new T.CylinderGeometry(.206,.206,.248,14),'#858b8d',0,0,0,1,1,1).rotation.z=PI/2
 wheels.push(wheel)
 box(g,j===1?'#fff2c8':'#d83f35',side*.56,.67,j*2.045,.43,.19,.071)
 }
 }
 box(g,'#252c31',0,.47,2.1,1.52,.115,.095);box(g,'#e3e1d4',0,.575,-2.125,.52,.112,.045)
 shadow(g,0,0,1).scale.set(1.38,2.5,1)
 g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}})
}
carShell(carGroup);carGroup.visible=false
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
 return !fleet.children.some(g=>{let dx=g.position.x-x,dz=g.position.z-z;return dx*dx+dz*dz<11&&Math.abs(dx*Math.cos(a)-dz*Math.sin(a))<1.7&&Math.abs(dx*Math.sin(a)+dz*Math.cos(a))<4})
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
 driving=true;carSpeed=0;px=x;pz=z;carAngle=a;yaw=PI-a;actor.visible=false
 if(buddy)buddy.visible=false;shadowA.visible=shadowB.visible=false
 toast('W/S accelerate and brake · A/D steer · E exit when stopped');hud();save()
}
function exitCar(){
 if(!driving)return true
 if(Math.abs(carSpeed)>1.2){toast('Stop the car first');return false}
 let p=safeWalkNear(px,pz,carAngle)
 if(!p){toast('No safe place to get out');return false}
 driving=false;carSpeed=0;px=p[0];pz=p[1];state.pos=[px,pz,yaw];actor.visible=true;shadowA.visible=true;showCar();save();return true
}
function stopDriving(){
 if(!driving)return
 driving=false;carSpeed=0;actor.visible=true;shadowA.visible=true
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
 for(let w of wheels)w.rotation.x+=carSpeed*dt/.328
}
function carPrompt(){
 if(driving)return ['Driving · '+Math.round(Math.abs(carSpeed)*3.6)+' km/h'+(Math.abs(carSpeed)<=1.2?' · E exit':' · S brake'),exitCar]
 if(!delivery&&state.car&&state.ownsCar&&current().age>=19&&dist(px-state.car[0],pz-state.car[1])<3.25)return ['E · Drive hatchback',enterCar]
 return null
}
