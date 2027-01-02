const arrow=a=>['↑','↗','→','↘','↓','↙','←','↖'][(Math.round(a/TAU*8)%8+8)%8],metres=m=>m>=950?(m/1000).toFixed(1)+' km':Math.round(m)+' m'
// On a phone there's no E to press, so the button says what it does and only shows when it does something.
function showHint(msg){
 let hint=$('#hint'),use=$('#use'),verb=/^E · (.+)/.exec(msg)||/ · E (.+)/.exec(msg);hint.hidden=!msg||touchy&&!!/^E · /.exec(msg);hint.textContent=touchy?msg.replace(/ · E .+/,''):msg
 use.hidden=!action;if(action)use.textContent=verb?verb[1][0].toUpperCase()+verb[1].slice(1):'Use'
}
// How far it really is: along the dots you're following, not in a straight line to the next one.
function wayLeft(x,z){
 let p=travelPath;if(!p||!aim)return dist(x-px,z-pz)
 let f=field(),last=f?p.indexOf(f.pt):p.length-1,near=Infinity;for(let i=0;i<=last;i++)near=Math.min(near,dist(px-p[i][0],pz-p[i][1]))
 if(near>35)return dist(x-px,z-pz)
 let L=near;for(let i=navIndex;i<last;i++)L+=dist(p[i+1][0]-p[i][0],p[i+1][1]-p[i][1]);return L+(f?0:dist(p[last][0]-x,p[last][1]-z))
}
function prompt(){
 if(opening()&&indoors<0)return ropePrompt();if(acting()&&indoors<0)return stagePrompt()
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
 if(w&&spoken?.who!==w.g){msg='E · Say hello';action=()=>{w.stop=clock+1;bark(w.g,isHer(w.g.who)?'her':'him')}}
 }
 if(v>=0){let [x,z]=aim||P.venues[v],angle=Math.atan2(x-px,pz-z)-yaw
 let to=finale()?field().pt:P.venues[v];pin=arrow(angle)+'  '+metres(wayLeft(to[0],to[1]))+' · '+(finale()?field().title:venueNames[v])}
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
 let by=neighbourPrompt();if(by&&!driving)[msg,action]=by;let ask=askerPrompt();if(ask&&!driving&&!seated)[msg,action]=ask
 let pp=practicePrompt();if(pp){[msg,action]=pp}
 let cp=carPrompt();if(cp&&!finale()){[msg,action]=cp}
 if(delivery){msg='Delivery · '+Math.ceil(delivery.end-clock)+' s · '+venueNames[delivery.v]+(near===delivery.v?' · E to deliver':'');if(clock>delivery.end){delivery=null;toast('Time up · Try again from City life');hud()}}
 }
 if(driving&&indoors<0){[msg,action]=carPrompt()}
 $('#keys').textContent=driving?'W accelerate · S reverse/brake · A/D steer · E exit when stopped':'WASD move · Shift run · Drag to look · E interact · F travel to objective';$('#keys').hidden=false;showHint(msg);$('#pin').textContent=pin;$('#pin').hidden=!pin
}
function meet(id){
 let lines=['','I always count the lit windows.','We still need a keeper.','Every door has a story.','Two tickets. One stays with you.','A good hinge should last a lifetime.','Meet me after practice.','Got a spare pair of gloves?','Look for striped awnings. Those doors open.','Try the workshop for faster shoes.','Office shifts pay six rubles.','The map lets you travel across town.','There’s always tea at the café.','Every club has room for one more.','Check the requests in your journal.']
 modal(header(cast[id],closestArea())+'<p>'+lines[id]+'</p>')
 if(!state.met.includes(id)){state.met.push(id);state.trust++}
 if(id>=8||state.team.includes(id))btn('Walk together',()=>{if(!state.team.includes(id))state.team.push(id);state.buddy=id;recast();closePanel()},'hot')
 btn('See you later',closePanel)
}
function interact(){if(film)return filmKey('e');if(bell||!shade.hidden)return;prompt();if(action)action();else if(indoors<0)toast('Approach a striped entrance or a pedestrian')}
function yardSolid(x,z){return indoors<0&&!stageRoom&&(Math.abs(x-archX)<1.47&&Math.abs(z-archZ)>1.71&&Math.abs(z-archZ)<5.32||fenceSolid(x,z))}
function free(x,z){
 if(stageRoom)return !roomSolid(x,z)
 if(indoors>=0)return Math.abs(x)<5.05&&Math.abs(z)<5.48&&!roomObstacles.some(([a,b,w,d])=>Math.abs(x-a)<w&&Math.abs(z-b)<d)&&dist(x,z+3.27)>.6
 return Math.abs(x)<36000&&Math.abs(z)<13500&&!blocked(x,z)&&!blocked(x+.21,z)&&!blocked(x-.21,z)&&!blocked(x,z+.21)&&!blocked(x,z-.21)&&!postNear(x,z,.32)&&(!townSolid(x,z)||townSolid(px,pz))&&(!carAt(x,z)||carAt(px,pz))
}
const stick={x:0,y:0,on:false}
let lastFrame=performance.now(),hudTime=0,storeTime=0,mobileRun=false,buddyStride=0,runBlend=0,moveBlend=0,velocityX=0,velocityZ=0,lastMotionActor=null
function isRunning(){return !driving&&!!(keys.shift||game||mobileRun||stick.on&&dist(stick.x,stick.y)>.9)}
function playerSpeed(running){
 let base=running?3.45+(state.items.includes(2)?.55:0):1.62+(state.items.includes(1)?.25:0)
 return base*Math.min(1.04,actor.scale.x)*(indoors>=0?.78:1)
}
function surfaceHeight(x,z){
 if(indoors>=0)return Math.abs(x)<=1.88&&z>=.46&&z<=3.9?.0445:0
 let y=stationPlatformY(x,z)
 if(Math.abs(x-(archX-3))<=19.5&&Math.abs(z-archZ)<=1.74)y=Math.abs(z-archZ)<=1.65?YARD:YARD+EDGE
 for(let [a,b] of P.courts||[]){
 if(Math.abs(x-a)<=8.5&&Math.abs(z-b)<=13)y=Math.max(y,.035)
 if(Math.abs(x-a)<=7.8&&Math.abs(z-b)<=12)y=Math.max(y,.048)
 }
 let on=underfoot(x,z);if(y<0&&(!on.k||on.k==='bank'||on.k==='verge'))return Math.max(renderedTerrainY(x,z),on.k?on.y+terrainY(x,z):-1e9)
 if(on.y>y)y=on.y;if(on.k&&on.k!=='bank'&&on.k!=='verge'&&y<=on.y)return y+terrainY(x,z)
 let cx=x-Math.floor(x/cell)*cell,cz=z-Math.floor(z/cell)*cell,ax0=cx<6?-1:0,ax1=cx>cell-6?1:0,az0=cz<6?-1:0,az1=cz>cell-6?1:0
 for(let ax=ax0;ax<=ax1;ax++)for(let az=az0;az<=az1;az++)for(let [k,w,p,b,l,t,r,d] of grid.get(cellId(x,z)+ax*10000+az)||[]){
 if(k==='r'){
 if(x<l-w/2||x>r+w/2||z<t-w/2||z>d+w/2)continue
 if(nearLine(x,z,p,w/2))y=Math.max(y,.048)
 }else if(k==='g'&&y<.004&&x>=l&&x<=r&&z>=t&&z<=d&&inside(x,z,p)&&!b.some(o=>inside(x,z,o)))y=.004
 }
 return y+terrainY(x,z)
}
function groundPerson(person,x,z,blob){
 let y=floorAt(x,z),was=person.rise,base=indoors<0?baseAt(x,z):0,lift=y-base
 // Up a kerb over a step, not in one go
 if(was&&Math.abs(was.x-x)+Math.abs(was.z-z)<1.2&&clock>=was.t)lift=was.y+(lift-was.y)*(1-Math.exp(-15*Math.min(.1,clock-was.t)))
 person.rise={x,z,y:lift,t:clock};person.position.set(x,base+lift-.012*person.scale.y,z)
 if(blob)blob.position.set(x,y+.004,z)
}
function footGround(person){
 let angle=person.rotation.y,s=Math.sin(angle),c=Math.cos(angle),sc=person.scale.y,x=person.position.x,z=person.position.z,h=person.position.y+.012*person.scale.y
 return (i,d,lateral=(i*2-1)*.103)=>{let a=lateral*sc,b=d*sc;return (floorAt(x+c*a+s*b,z-s*a+c*b)-h)/sc}
}
// One bad frame shouldn't be the end of it. If they're all bad, say so, and offer the way back
let stumbles=0;const told=new Set
function report(e){let t=String(e?.stack||e);if(told.has(t))return;told.add(t);window.reportError?reportError(e):console.error(e)}
function sorry(){
 modal('<small>Sorry</small><h2>Something’s gone wrong</h2><p>Your game’s saved. Load it again, and you’ll be back at the start of this part.</p>');panel.classList.add('ending');btn('Load it again',()=>location.reload(),'hot')
}
function frame(now){
 requestAnimationFrame(frame)
 try{frame_(now);stumbles=0}catch(e){report(e);if(++stumbles===90)sorry()}
}
function frame_(now){
 let dt=Math.min(.125,(now-lastFrame)/1000);lastFrame=now
 if(!shade.hidden&&!panel.classList.contains('live')){ // a card with the scene still going on behind it is a live one
 updateSound(0);if(mini){mini.t=.5+.48*Math.sin(now*.003+mini.offset);$('#needle').style.left=(mini.t*100)+'%'}
 return
 }
 clock+=dt;if(stage.on&&(!acting()||stage.n!==sceneKey())){/* you've gone somewhere else, so nobody finishes what they were saying */stageStop()}if(!stageRoom)season();talkFrame();attend(dt);if(opening()&&indoors<0&&window.started){if(!rope.on)ropeStart();ropeFrame(dt)}else if(rope.on){rope.on=rope.future=false;closeBell();if(film)filmCancel();ropeFrame(0)}
 if(window.started&&indoors<0&&acting()){if(!stage.on||stage.n!==sceneKey())stageStart();stageFrame(dt);rainFrame(dt)}else if(stage.on)stageStop()
 askers(dt);tradersFrame(dt);neighbours(dt);picturesNow();yardMood()
 let prevX=px,prevZ=pz
 let f=Number(!!(keys.w||keys.arrowup))-Number(!!(keys.s||keys.arrowdown)),r=Number(!!(keys.d||keys.arrowright))-Number(!!(keys.a||keys.arrowleft))
 if(stick.on){f=Math.abs(stick.y)>.14?-stick.y:0;r=Math.abs(stick.x)>.14?stick.x:0}
 if(film||bell)f=r=0;if(seated){seated.t+=dt;if((f||r)&&seated.t>.4)getUp();else if(film||acting()||driving)seated=null,actor.base=actor.seat=null;f=r=0}
 if(!driving){if(keys.q)yaw-=dt*2;if(keys.c)yaw+=dt*2}
 if(actor!==lastMotionActor){lastMotionActor=actor;velocityX=velocityZ=moveBlend=runBlend=0}
 let running=isRunning()
 runBlend+=((running?1:0)-runBlend)*(1-Math.exp(-11*dt))
 if(runBlend<.001)runBlend=0;if(runBlend>.999)runBlend=1
 // Ice: you get going slowly, you stop slowly, and you bounce off the sides
 let slip=!!stageRoom&&onIce(px,pz),blades=slip&&actor.bladed
 let speed=(blades?1.42:slip?1.12:1)*(playerSpeed(false)+(playerSpeed(true)-playerSpeed(false))*runBlend),mag=dist(f,r)||1
 let vx=(f*Math.sin(yaw)+r*Math.cos(yaw))*speed/mag,vz=(-f*Math.cos(yaw)+r*Math.sin(yaw))*speed/mag
 let response=1-Math.exp(-(blades?f||r?2.7:.55:slip?f||r?1.7:.62:f||r?12:19)*dt)
 velocityX+=(vx-velocityX)*response;velocityZ+=(vz-velocityZ)*response
 if(!f&&!r&&dist(velocityX,velocityZ)<.035)velocityX=velocityZ=0
 let dx=velocityX*dt,dz=velocityZ*dt
 if(driving){velocityX=velocityZ=0;driveFrame(dt,f,r)}
 else if(dx||dz){
  if(!yardSolid(px+dx,pz)&&!ropeSolid(px+dx,pz)&&!stageSolid(px+dx,pz)&&free(px+dx,pz))px+=dx;else if(slip){if(Math.abs(velocityX)>1.6)sound('drop',.6);velocityX*=-.4}
  if(!yardSolid(px,pz+dz)&&!ropeSolid(px,pz+dz)&&!stageSolid(px,pz+dz)&&free(px,pz+dz))pz+=dz;else if(slip){if(Math.abs(velocityZ)>1.6)sound('drop',.6);velocityZ*=-.4}
  let X=px-prevX,Z=pz-prevZ,moved=dist(X,Z)
  if(moved>1e-6){
   let angle=Math.atan2(X,Z)-actor.rotation.y;actor.rotation.y+=Math.atan2(Math.sin(angle),Math.cos(angle))*(1-Math.exp(-19*dt))
   stride+=(slip?f||r?blades?.42:.8:0:1)*moved/(actor.scale.x*actor.gaitLength(runBlend))*TAU
  }
 }
 updateSound(dist(px-prevX,pz-prevZ));if(stageRoom);else if(indoors<0){
 if(dist(px-last[0],pz-last[1])>83){stream(px,pz);last=[px,pz]}grassNear(px,pz);if(indoors<0)layAhead(px,pz)
 state.pos=[px,pz,yaw]
 updateCityShadow(px,pz);animateStreet(clock);outsideLife(clock,dt);showCar();updatePractice(dt)
 }else shopkeeper.pose(clock,0)
 let moved=driving?0:dist(px-prevX,pz-prevZ);if(film?.pace)moved=speed*dt;if(slip&&!film)moved=f||r?speed*dt:0;let want=moved>1e-5?Math.min(1,moved/(dt*speed||1)*1.12):0
 moveBlend+=(want-moveBlend)*(1-Math.exp(-18*dt));if(moveBlend>.985)moveBlend=1;if(moveBlend<.015)moveBlend=0
 groundPerson(actor,px,pz,shadowA);if(actor.lift)actor.position.y+=actor.lift;shadowA.visible=!driving;{let [go,w]=shuffle(actor,dt);if(moveBlend<.05&&!stageRoom?.ice&&w){stride+=go;actor.pose(stride,Math.max(w,moveBlend),false,footGround(actor),0,clock)}else actor.pose(stride,moveBlend,running,footGround(actor),runBlend,clock)}updateParcel()
 if(buddy){
 let x=px+1.13*Math.cos(yaw)-.72*Math.sin(yaw),z=pz+1.13*Math.sin(yaw)+.72*Math.cos(yaw)
 buddy.visible=shadowB.visible=!driving&&free(x,z);groundPerson(buddy,x,z,shadowB);buddy.rotation.y=actor.rotation.y;if(moved>1e-5)buddyStride+=moved/(buddy.scale.x*buddy.gaitLength(runBlend))*TAU;buddy.pose(buddyStride,moveBlend,running,footGround(buddy),runBlend,clock)
 }
 let distance=driving?8.6:indoors>=0?3.15:(stageRoom?stage.far||3.3:stage.far&&acting()&&!film?stage.far:innerWidth<700?4.25:5.1),h=floorAt(px,pz)+(driving?2.0:actor.scale.y*1.02)+Math.max(0,-pitch)*distance*1.4
 if(!stageRoom)for(let n=.35;n<=distance;n+=.21){
 let x=px-n*Math.sin(yaw),z=pz+n*Math.cos(yaw)
 if(indoors>=0?(Math.abs(x)>5.18||Math.abs(z)>5.61):(blocked(x,z,h+n*pitch,true)||yardSolid(x,z)&&h+n*pitch<terrainY(x,z)+2.5||townTall(x,z,h+n*pitch,false)||terrainY(x,z)>h+n*pitch-.15)){distance=n-.21;break}
 }
 if(indoors<0&&!stageRoom)while(distance>1.6&&townTall(px-distance*Math.sin(yaw),pz+distance*Math.cos(yaw),h+distance*pitch,true))distance-=.21
 actor.visible=!driving&&distance>1.25
 let cx=px-distance*Math.sin(yaw),cz=pz+distance*Math.cos(yaw);camera.position.set(cx,Math.max(h+distance*pitch,indoors>=0?.22:baseAt(cx,cz)+.22),cz);camera.lookAt(px,h,pz)
 if(film&&film.shot){let v=lensNow===59&&film?.shot.fov||lensNow;if(camera.fov!==v){camera.fov=v;camera.updateProjectionMatrix()}film.shot(dt);actor.visible=!film.hide}else if(camera.fov!==lensNow){camera.fov=lensNow;camera.updateProjectionMatrix()}
 if(clock>hudTime){prompt();if(driving)hud();if(!stageRoom)radar();hudTime=clock+.18}
 if(clock>storeTime){save();storeTime=clock+6}
 if(stageRoom?.g.door){let b=camera.position.z<archZ+INN[1]+stageRoom.d/2-.12;for(let o of stageRoom.g.door)o.visible=b} // you're stood in the doorway
 if(!stageRoom){runTrain(dt);drawSleepers(px,pz);drawAutos();drawRolling();drawTown(px,pz)}renderer.render(scene,camera)
}
// The map, the journal and so on are yours to shut. A puzzle or a card belongs to the story, so Escape puts the whole chapter down till later
const browse=f=>()=>{f();browsing=!shade.hidden}
$('#life').onclick=browse(roamPanel);$('#mapBtn').onclick=$('#radar').onclick=browse(mapMenu);$('#journalBtn').onclick=browse(()=>journal());$('#modeBtn').onclick=toggle;$('#helpBtn').onclick=browse(help);$('#use').onclick=interact
addEventListener('keydown',e=>{
 let k=(e.key||'').toLowerCase();if(e.repeat||e.ctrlKey||e.metaKey||e.altKey)return // Ctrl and R is the browser's, not ours
 if(film&&shade.hidden){if(!/^(f\d+|tab)$/.test(k))e.preventDefault();return filmKey(k)}
 if(bell&&(k==='escape'||/^[0-9]$/.test(k)))return bellKey(k)
 if(k=='escape'){if(!shade.hidden&&acting()&&!browsing){if(!panel.classList.contains('ending'))toggle()}else closePanel();return}
 if(!shade.hidden){if(k==' '&&mini){e.preventDefault();mini.hit()}return}
 keys[k]=true
 if(k=='e'||k===' '&&game)interact();if((opening()||acting()&&film)&&'mjrf'.includes(k))return travel();if(k=='m')browse(mapMenu)();if(k=='j')browse(()=>journal())();if(k=='r')toggle();if(k=='f')travel();if(k=='?')browse(help)()
})
addEventListener('keyup',e=>keys[(e.key||'').toLowerCase()]=false);addEventListener('blur',()=>keys={})
// Left thumb walks: the stick comes to wherever you put it, and pushed all the way it runs.
// Everywhere else, a finger or the mouse looks round.
let looking=null,walking=null
const pad=$('#pad'),nub=pad.firstElementChild
canvas.onpointerdown=e=>{
 if(film)return filmKey('tap')
 // A third finger must not steal the active look or move pointer.
 const move=e.pointerType==='touch'&&e.clientX<innerWidth*.45&&!walking;
 if((!move&&looking)||(e.pointerType==='mouse'&&e.button!==0))return
 canvas.setPointerCapture(e.pointerId)
 if(move){walking={id:e.pointerId,x:e.clientX,y:e.clientY};stick.on=true;stick.x=stick.y=0;pad.style.left=e.clientX+'px';pad.style.top=e.clientY+'px';pad.classList.add('held')}
 else looking={id:e.pointerId,x:e.clientX,y:e.clientY}
}
canvas.onpointermove=e=>{
 if(walking&&e.pointerId===walking.id){
 let R=50,dx=e.clientX-walking.x,dy=e.clientY-walking.y,l=dist(dx,dy);if(l>R+16){let k=(l-R-16)/l;walking.x+=dx*k;walking.y+=dy*k;pad.style.left=walking.x+'px';pad.style.top=walking.y+'px';dx=e.clientX-walking.x;dy=e.clientY-walking.y;l=dist(dx,dy)}
 let k=1/Math.max(R,l);stick.x=dx*k;stick.y=dy*k;nub.style.transform=`translate(${stick.x*32}px,${stick.y*32}px)`
 }
 if(looking&&e.pointerId===looking.id){yaw+=(e.clientX-looking.x)*.007;pitch=Math.max(-.56,Math.min(.71,pitch+(e.clientY-looking.y)*.004));looking.x=e.clientX;looking.y=e.clientY}
}
function letGo(e){
 if(walking&&(!e||e.pointerId===walking.id)){walking=null;stick.on=false;stick.x=stick.y=0;pad.classList.remove('held');pad.style.left=pad.style.top=nub.style.transform=''}
 if(looking&&(!e||e.pointerId===looking.id))looking=null
}
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=letGo;addEventListener('blur',()=>letGo());document.addEventListener('visibilitychange',()=>{if(document.hidden){keys={};letGo()}})
sayBox.onclick=e=>{if(e.target===sayBox||!e.target.closest('button'))filmKey('tap')}
window.addEventListener('pagehide',()=>{if(window.started)save()})
async function boot(){
 let kept=null;try{kept=localStorage.getItem(saveKey());state=validate(JSON.parse(kept))}catch(e){if(kept&&kept!=='null')try{localStorage.setItem(saveKey()+'-old',kept);console.warn('That save wouldn’t load:',e.message)}catch{}}
 let people=loadPeople(['sasha_kid','anya_kid','kirill','pasha','viktor','gran','mum']);people.catch(()=>{})
 let bytes=rawData?Uint8Array.from(atob(rawData),c=>c.charCodeAt(0)):new Uint8Array(await (await fetch('assets/world.json.gz?v=beta2')).arrayBuffer())
 let streamData=new Blob([bytes]).stream();indexWorld(await new Response(bytes[0]===31?streamData.pipeThrough(new DecompressionStream('gzip')):streamData).json())
 await Promise.all([loadSurfaces().then(loadGround),loadWalls(),loadStreets(),loadRails()]);await layTown();await people;setupCourts();buildMarket();buildRopeYard();buildRopeCast()
 let resume=!!state.pos;if(resume)restore(state);else backToStreet()
 $('#load').hidden=true;frame(performance.now())
 renderer.render(scene,camera);titleScreen(resume);window.started=true;furnishTown();moreMoves();paintYard();fetchPictures();loadAutos().then(loadRolling).then(dressAhead)
}
boot().catch(e=>{console.error(e);if(location.protocol==='file:'&&!rawData)cannot('This one needs a web server','To play without one, open Dvor.html instead. It’s in the same folder.');else cannot('Some of Orsha didn’t arrive','Check your connection and try again.',e.message)})
