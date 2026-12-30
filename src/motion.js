function prompt(){
 navigation();let msg='',v=destination(),pin=''
 action=null
 if(indoors>=0){
 let d=dist(px,pz-5.55)
 if(d<1.95){msg='E · Exit to street';action=leave}
 else if(dist(px,pz+1.3)<2.45){
 msg=indoors==v&&!finale()?'E · '+(state.active>=0?extra[state.active]:current()).title:'E · Talk to '+shopkeeper.name;action=indoors===v&&!finale()?quest:service
 }else msg='Walk to the desk · Exit behind you'
 let w=workPrompt();if(w&&d>=1.95){[msg,action]=w}
 pin=venueNames[indoors]
 }else{
 let near=P.venues.findIndex(([x,z])=>dist(x-px,z-pz)<4.6)
 if(near>=0){msg='E · Enter '+venueNames[near];action=()=>enter(near)}
 else{
 let w=walkers.find(a=>dist(a.g.position.x-px,a.g.position.z-pz)<2.8)
 if(w){msg='E · Meet '+cast[w.id];action=()=>meet(w.id)}
 }
 if(v>=0){let [x,z]=aim||P.venues[v],angle=Math.atan2(x-px,pz-z)-yaw
 pin=['↑','↗','→','↘','↓','↙','←','↖'][(Math.round(angle/TAU*8)%8+8)%8]+'  '+Math.round(dist(x-px,z-pz))+' m · '+(finale()?field().title:venueNames[v])}
 else pin=inStationIsland(px,pz)?'':closestArea()
 if(courtyard)courtyard.visible=state.chapter===0&&!state.roam&&state.active<0
 for(let s of special){
 s.g.visible=!(state.cards||[]).includes(s.j)
 if(s.g.visible&&dist(px-s.X,pz-s.Z)<1.95&&near<0&&!delivery){
 msg='E · Collect postcard';action=()=>{(state.cards??=[]).push(s.j);state.money+=8;toast(postcards[s.j]+' · +8 BYN');hud();save()}
 }}
 if(finale()){
 let f=field()
 if(dist(px-f.pt[0],pz-f.pt[1])<2.85){msg='E · '+f.title;action=fieldAction}
 else if(near==v){msg='Follow the gold markers · '+f.title;action=null}
 }
 let pp=practicePrompt();if(pp){[msg,action]=pp}
 let cp=carPrompt();if(cp&&!opening()&&!finale()){[msg,action]=cp}
 if(delivery){msg='Delivery · '+Math.ceil(delivery.end-clock)+' s · '+venueNames[delivery.v]+(near===delivery.v?' · E to deliver':'');if(clock>delivery.end){delivery=null;toast('Time up · Try again from City life');hud()}}
 }
 if(driving&&indoors<0){[msg,action]=carPrompt()}
 $('#keys').textContent=driving?'W accelerate · S reverse/brake · A/D steer · E exit when stopped':'WASD move · Shift run · Drag to look · E interact · F travel to objective';$('#hint').hidden=!msg;$('#hint').textContent=msg;$('#pin').textContent=pin;$('#pin').hidden=!pin;if(opening()&&indoors<0)onStreet()
}
function meet(id){
 let lines=['','I always count the lit windows.','We still need a keeper.','Every door has a story.','Two tickets. One stays with you.','A good hinge should last a lifetime.','Meet me after practice.','Got a spare pair of gloves?','Look for striped awnings. Those doors open.','Try the workshop for faster shoes.','Office shifts pay six rubles.','The map lets you travel across town.','There’s always tea at the café.','Every club has room for one more.','Check the requests in your journal.']
 modal(header(cast[id],closestArea())+'<p>'+lines[id]+'</p>')
 if(!state.met.includes(id)){state.met.push(id);state.trust++}
 if(id>=8||state.team.includes(id))btn('Walk together',()=>{if(!state.team.includes(id))state.team.push(id);state.buddy=id;recast();closePanel()},'hot')
 btn('See you later',closePanel)
}
function interact(){if(!shade.hidden)return;prompt();if(action)action();else if(indoors<0)toast('Approach a striped entrance or a pedestrian')}
function yardSolid(x,z){return indoors<0&&Math.abs(x-archX)<1.47&&Math.abs(z-archZ)>1.71&&Math.abs(z-archZ)<5.32}
function free(x,z){
 if(indoors>=0)return Math.abs(x)<5.05&&Math.abs(z)<5.48&&!roomObstacles.some(([a,b,w,d])=>Math.abs(x-a)<w&&Math.abs(z-b)<d)&&dist(x,z+3.27)>.6
 return Math.abs(x)<36000&&Math.abs(z)<13500&&!blocked(x,z)&&!blocked(x+.21,z)&&!blocked(x-.21,z)&&!blocked(x,z+.21)&&!blocked(x,z-.21)
}
let lastFrame=performance.now(),hudTime=0,storeTime=0,mobileRun=false,buddyStride=0,runBlend=0,moveBlend=0,velocityX=0,velocityZ=0,lastMotionActor=null
function isRunning(){return !driving&&!!(keys.shift||mobileRun)}
function playerSpeed(running){
 let base=running?3.45+(state.items.includes(2)?.55:0):1.62+(state.items.includes(1)?.25:0)
 return base*Math.min(1.04,actor.scale.x)*(indoors>=0?.78:1)
}
function surfaceHeight(x,z){
 if(indoors>=0)return Math.abs(x)<=1.88&&z>=.46&&z<=3.9?.0445:0
 let y=stationPlatformY(x,z)
 if(Math.abs(x-(archX-3))<=19.5&&Math.abs(z-archZ)<=1.625)y=.033
 for(let [a,b] of P.courts||[]){
 if(Math.abs(x-a)<=8.5&&Math.abs(z-b)<=13)y=Math.max(y,.035)
 if(Math.abs(x-a)<=7.8&&Math.abs(z-b)<=12)y=Math.max(y,.048)
 }
 let cx=x-Math.floor(x/cell)*cell,cz=z-Math.floor(z/cell)*cell,ax0=cx<6?-1:0,ax1=cx>cell-6?1:0,az0=cz<6?-1:0,az1=cz>cell-6?1:0
 for(let ax=ax0;ax<=ax1;ax++)for(let az=az0;az<=az1;az++)for(let [k,w,p,b,l,t,r,d] of grid.get(cellId(x,z)+ax*10000+az)||[]){
 if(k==='r'||k==='p'||k==='t'){
 if(x<l-w/2||x>r+w/2||z<t-w/2||z>d+w/2)continue
 if(nearLine(x,z,p,w/2))y=Math.max(y,k==='r'?.048:k==='p'?.029:.053)
 }else if(k==='g'&&y<.004&&x>=l&&x<=r&&z>=t&&z<=d&&inside(x,z,p)&&!b.some(o=>inside(x,z,o)))y=.004
 }
 return y+terrainY(x,z)
}
function groundPerson(person,x,z,blob){
 let y=surfaceHeight(x,z)
 person.position.set(x,y-.012*person.scale.y,z)
 if(blob)blob.position.set(x,y+.004,z)
}
function footGround(person){
 let angle=person.rotation.y,s=Math.sin(angle),c=Math.cos(angle),sc=person.scale.y,x=person.position.x,z=person.position.z,h=surfaceHeight(x,z)
 return (i,d,lateral=(i*2-1)*.103)=>{let a=lateral*sc,b=d*sc;return (surfaceHeight(x+c*a+s*b,z-s*a+c*b)-h)/sc}
}
function frame(now){
 let dt=Math.min(.125,(now-lastFrame)/1000);lastFrame=now
 if(!shade.hidden){
 updateSound(0);if(mini){mini.t=.5+.48*Math.sin(now*.003+mini.offset);$('#needle').style.left=(mini.t*100)+'%'}
 requestAnimationFrame(frame);return
 }
 clock+=dt;season();let prevX=px,prevZ=pz
 let f=Number(!!(keys.w||keys.arrowup))-Number(!!(keys.s||keys.arrowdown)),r=Number(!!(keys.d||keys.arrowright))-Number(!!(keys.a||keys.arrowleft))
 if(!driving){if(keys.q)yaw-=dt*2;if(keys.c)yaw+=dt*2}
 if(actor!==lastMotionActor){lastMotionActor=actor;velocityX=velocityZ=moveBlend=runBlend=0}
 let running=isRunning()
 runBlend+=((running?1:0)-runBlend)*(1-Math.exp(-11*dt))
 if(runBlend<.001)runBlend=0;if(runBlend>.999)runBlend=1
 let speed=playerSpeed(false)+(playerSpeed(true)-playerSpeed(false))*runBlend,mag=dist(f,r)||1
 let vx=(f*Math.sin(yaw)+r*Math.cos(yaw))*speed/mag,vz=(-f*Math.cos(yaw)+r*Math.sin(yaw))*speed/mag
 let response=1-Math.exp(-(f||r?12:19)*dt)
 velocityX+=(vx-velocityX)*response;velocityZ+=(vz-velocityZ)*response
 if(!f&&!r&&dist(velocityX,velocityZ)<.035)velocityX=velocityZ=0
 let dx=velocityX*dt,dz=velocityZ*dt
 if(driving){velocityX=velocityZ=0;driveFrame(dt,f,r)}
 else if(dx||dz){
  if(!yardSolid(px+dx,pz)&&!(opening()&&state.intro<3&&Math.abs(px+dx-archX)<2&&Math.abs(pz+dz-archZ)<5.2)&&free(px+dx,pz))px+=dx
  if(!yardSolid(px,pz+dz)&&free(px,pz+dz))pz+=dz
  let X=px-prevX,Z=pz-prevZ,moved=dist(X,Z)
  if(moved>1e-6){
   let angle=Math.atan2(X,Z)-actor.rotation.y;actor.rotation.y+=Math.atan2(Math.sin(angle),Math.cos(angle))*(1-Math.exp(-19*dt))
   stride+=moved/(actor.scale.x*actor.gaitLength(runBlend))*TAU
  }
 }
 updateSound(dist(px-prevX,pz-prevZ));if(indoors<0){
 if(dist(px-last[0],pz-last[1])>83){stream(px,pz);last=[px,pz]}
 state.pos=[px,pz,yaw]
 updateCityShadow(px,pz);animateStreet(clock);outsideLife(clock,dt);showCar();updatePractice(dt)
 }else shopkeeper.pose(clock,0)
 let moved=driving?0:dist(px-prevX,pz-prevZ),want=moved>1e-5?Math.min(1,moved/(dt*speed||1)*1.12):0
 moveBlend+=(want-moveBlend)*(1-Math.exp(-18*dt));if(moveBlend>.985)moveBlend=1;if(moveBlend<.015)moveBlend=0
 groundPerson(actor,px,pz,shadowA);shadowA.visible=!driving;actor.pose(stride,moveBlend,running,footGround(actor),runBlend,clock);updateParcel()
 if(buddy){
 let x=px+1.13*Math.cos(yaw)-.72*Math.sin(yaw),z=pz+1.13*Math.sin(yaw)+.72*Math.cos(yaw)
 buddy.visible=shadowB.visible=!driving&&free(x,z);groundPerson(buddy,x,z,shadowB);buddy.rotation.y=actor.rotation.y;if(moved>1e-5)buddyStride+=moved/(buddy.scale.x*buddy.gaitLength(runBlend))*TAU;buddy.pose(buddyStride,moveBlend,running,footGround(buddy),runBlend,clock)
 }
 let distance=driving?8.6:indoors>=0?3.15:(innerWidth<700?4.25:5.1),h=surfaceHeight(px,pz)+(driving?2.0:actor.scale.y*1.02)+Math.max(0,-pitch)*distance*1.4
 for(let n=.35;n<=distance;n+=.21){
 let x=px-n*Math.sin(yaw),z=pz+n*Math.cos(yaw)
 if(indoors>=0?(Math.abs(x)>5.18||Math.abs(z)>5.61):(blocked(x,z,h+n*pitch,true)||terrainY(x,z)>h+n*pitch-.15)){distance=n-.21;break}
 }
 actor.visible=!driving&&distance>1.25
 let cx=px-distance*Math.sin(yaw),cz=pz+distance*Math.cos(yaw);camera.position.set(cx,Math.max(h+distance*pitch,indoors>=0?.22:terrainY(cx,cz)+.22),cz);camera.lookAt(px,h,pz)
 if(clock>hudTime){prompt();if(driving)hud();radar();hudTime=clock+.18}
 if(clock>storeTime){save();storeTime=clock+6}
 renderer.render(scene,camera);requestAnimationFrame(frame)
}
$('#life').onclick=roamPanel;$('#mapBtn').onclick=mapMenu;$('#radar').onclick=mapMenu;$('#journalBtn').onclick=()=>journal();$('#modeBtn').onclick=toggle;$('#helpBtn').onclick=help;$('#use').onclick=interact
addEventListener('keydown',e=>{
 let k=e.key.toLowerCase();if(e.repeat)return
 if(k=='escape'){closePanel();return}
 if(!shade.hidden){if(k==' '&&mini){e.preventDefault();mini.hit()}return}
 keys[k]=true
 if(k=='e')interact();if(k=='m')mapMenu();if(k=='j')journal();if(k=='r')toggle();if(k=='f')travel();if(k=='?')help()
})
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);addEventListener('blur',()=>keys={})
document.querySelectorAll('[data-key]').forEach(b=>{
 let pointers=new Set(),k=b.dataset.key
 b.onpointerdown=e=>{e.preventDefault();pointers.add(e.pointerId);b.setPointerCapture(e.pointerId);keys[k]=true;b.classList.add('held')}
 let release=e=>{pointers.delete(e.pointerId);if(!pointers.size){keys[k]=false;b.classList.remove('held')}}
 b.onpointerup=release;b.onpointercancel=release;b.onlostpointercapture=release
})
$('#run').onclick=()=>{mobileRun=!mobileRun;$('#run').setAttribute('aria-pressed',String(mobileRun));$('#run').textContent=mobileRun?'Running':'Run'}
addEventListener('blur',()=>document.querySelectorAll('[data-key]').forEach(b=>b.classList.remove('held')))
let touch
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);touch=[e.clientX,e.clientY]}
canvas.onpointermove=e=>{if(!canvas.hasPointerCapture(e.pointerId)||!touch)return;yaw+=(e.clientX-touch[0])*.007;pitch=Math.max(-.56,Math.min(.71,pitch+(e.clientY-touch[1])*.004));touch=[e.clientX,e.clientY]}
window.addEventListener('pagehide',()=>{if(window.started)save()})
async function boot(){
 try{state=validate(JSON.parse(localStorage.getItem(saveKey())))}catch{}
 let bytes=rawData?Uint8Array.from(atob(rawData),c=>c.charCodeAt(0)):new Uint8Array(await (await fetch('assets/world.json.gz?v=beta2')).arrayBuffer())
 let streamData=new Blob([bytes]).stream();indexWorld(await new Response(bytes[0]===31?streamData.pipeThrough(new DecompressionStream('gzip')):streamData).json())
 await loadSurfaces();setupCourts()
 let resume=!!state.pos;if(resume)restore(state);else backToStreet()
 $('#load').hidden=true;frame(performance.now())
 renderer.render(scene,camera);titleScreen(resume);window.started=true
}
boot().catch(e=>{$('#load').textContent=e.message;console.error(e)})
