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
 else pin=closestArea()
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
 $('#keys').textContent=driving?'W accelerate · S reverse/brake · A/D steer · E exit when stopped':'WASD move · Shift run · Drag to look · E interact · F travel to objective';$('#hint').hidden=!msg;$('#hint').textContent=msg;$('#pin').textContent=pin;if(opening()&&indoors<0)onStreet()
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
let lastFrame=performance.now(),hudTime=0,storeTime=0
function frame(now){
 let dt=Math.min(.125,(now-lastFrame)/1000);lastFrame=now
 if(!shade.hidden){
 updateSound(0);if(mini){mini.t=.5+.48*Math.sin(now*.003+mini.offset);$('#needle').style.left=(mini.t*100)+'%'}
 requestAnimationFrame(frame);return
 }
 clock+=dt;season();let prevX=px,prevZ=pz
 let f=Number(!!(keys.w||keys.arrowup))-Number(!!(keys.s||keys.arrowdown)),r=Number(!!(keys.d||keys.arrowright))-Number(!!(keys.a||keys.arrowleft))
 if(!driving){if(keys.q)yaw-=dt*2;if(keys.c)yaw+=dt*2}
 let speed=(keys.shift?6.5+(state.items.includes(2)?2:0):3.3+(state.items.includes(1)?.85:0))*(indoors>=0?.72:1)
 let step=speed*dt/(dist(f,r)||1),dx=(f*Math.sin(yaw)+r*Math.cos(yaw))*step,dz=(-f*Math.cos(yaw)+r*Math.sin(yaw))*step
 if(driving)driveFrame(dt,f,r);else if(f||r){
 if(!yardSolid(px+dx,pz)&&!(opening()&&state.intro<3&&Math.abs(px+dx-archX)<2&&Math.abs(pz+dz-archZ)<5.2)&&free(px+dx,pz))px+=dx;if(!yardSolid(px,pz+dz)&&free(px,pz+dz))pz+=dz
 let angle=Math.atan2(dx,dz)-actor.rotation.y;actor.rotation.y+=Math.atan2(Math.sin(angle),Math.cos(angle))*(1-Math.exp(-15*dt));stride+=dt*speed*2.4
 }
 updateSound(dist(px-prevX,pz-prevZ));if(indoors<0){
 if(dist(px-last[0],pz-last[1])>83){stream(px,pz);last=[px,pz]}
 state.pos=[px,pz,yaw]
 animateStreet(clock);outsideLife(clock,dt);showCar();updatePractice(dt)
 }else shopkeeper.pose(clock,0)
 actor.position.set(px,.06,pz);shadowA.position.set(px,.078,pz);shadowA.visible=!driving;actor.pose(f||r?stride:clock,Number(!!(f||r)&&!driving));updateParcel()
 if(buddy){
 let x=px+1.13*Math.cos(yaw)-.72*Math.sin(yaw),z=pz+1.13*Math.sin(yaw)+.72*Math.cos(yaw)
 buddy.visible=shadowB.visible=!driving&&free(x,z);buddy.position.set(x,.06,z);buddy.rotation.y=actor.rotation.y;buddy.pose(stride+.4,Number(!!(f||r)));shadowB.position.set(x,.078,z)
 }
 let distance=driving?8.6:indoors>=0?3.15:5.6,h=driving?2.0:actor.scale.y*1.52
 for(let n=.35;n<=distance;n+=.21){
 let x=px-n*Math.sin(yaw),z=pz+n*Math.cos(yaw)
 if(indoors>=0?(Math.abs(x)>5.18||Math.abs(z)>5.61):blocked(x,z,h+n*pitch,true)){distance=n-.21;break}
 }
 actor.visible=!driving&&distance>1.25
 camera.position.set(px-distance*Math.sin(yaw),h+distance*pitch,pz+distance*Math.cos(yaw));camera.lookAt(px,h,pz)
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
document.querySelectorAll('[data-key]').forEach(b=>{b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys[b.dataset.key]=true};b.onlostpointercapture=()=>keys[b.dataset.key]=false})
let touch
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);touch=[e.clientX,e.clientY]}
canvas.onpointermove=e=>{if(!canvas.hasPointerCapture(e.pointerId)||!touch)return;yaw+=(e.clientX-touch[0])*.007;pitch=Math.max(.02,Math.min(.71,pitch+(e.clientY-touch[1])*.004));touch=[e.clientX,e.clientY]}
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
