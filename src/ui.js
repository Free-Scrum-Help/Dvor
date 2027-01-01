function journal(side=false){if(delivery){toast("Finish or cancel the timed run in City life");return}
 modal(header(side?'Neighbourhood requests':'Your story','ДВОР  /  '+state.chapter+' chapters · '+state.done.length+(state.done.length===1?' request':' requests')),true)
 btn('Campaign',()=>journal(),side?'':'hot');btn('Side quests',()=>journal(true),side?'hot':'');btn('Close',closePanel)
 if(state.active>=0)btn('Untrack current request',()=>{parkJob();closePanel()})
 panel.append(document.createElement('hr'))
 if(!side){
 if(profile==='sandbox'){panel.insertAdjacentHTML('beforeend','<h2>Adult free roam</h2><p>Your campaign is stored separately. Explore the city, drive, complete neighbourhood requests and manage the company.</p>');btn('Return to campaign',()=>switchProfile('story'),'hot');btn('Company accounts',companyMenu);btn('Garage',garageMenu);return}
 let q=current()
 panel.insertAdjacentHTML('beforeend','<small>Age '+q.age+'</small><h2>'+q.title+'</h2><p>'+q.brief+'</p>'+(acting()?'':'<p>'+q.task+' · '+venue(q.v)+'</p>'));let notes=pages();if(notes.length)panel.insertAdjacentHTML('beforeend','<div class=paper><h2>My notebook</h2>'+notes.map(pageOf).join('')+'</div>')
 if(state.chapter<100)btn('Track chapter',()=>{state.roam=false;parkJob();closePanel()},'hot')
 else btn('Review ending',ending)
 if(!acting())btn('Travel to objective',travel);panel.insertAdjacentHTML('beforeend','<hr><small>Your circle</small>')
 state.team.forEach(id=>btn(cast[id],()=>{state.buddy=id;recast();closePanel()},id==state.buddy?'hot':''))
 btn('Walk alone',()=>{state.buddy=-1;recast();closePanel()})
 for(let a=0;a<10;a++)panel.insertAdjacentHTML('beforeend','<details><summary style="padding:9px;cursor:pointer">'+(a+1)+' · '+actNames[a]+'</summary>'+chap.slice(10*a,10*a+10).map((q,j)=>'<p>'+q.id+' · '+q.title+(10*a+j<state.chapter?' ✓ '+q.choices[state.decisions[10*a+j]]:'')+'</p>').join('')+'</details>')
 }else{
 let open_=openQuests(),helped=QUESTS.filter(q=>state.done.includes(q.was)&&(state.chapter<21||q.to));if(state.chapter<40){panel.insertAdjacentHTML('beforeend','<h2>People who could do with a hand</h2>');let g=document.createElement('div');g.className='grid';panel.append(g);for(let i of open_){let q=QUESTS[i],t=document.createElement('div');t.className='tile';g.append(t);t.innerHTML='<h2>'+q.title+'</h2><p>'+q.what+'.</p>';btn('Go there',()=>{let [x,z,a]=placeOf(q);if(questing())leaveQuest();state.roam=true;outside(...spot(x+4*Math.sin(a),z+4*Math.cos(a)),-a)},'hot',t)}if(!open_.length)g.insertAdjacentHTML('beforeend','<p>Nobody just now. Try again after another chapter.</p>');for(let q of helped){let t=document.createElement('div');t.className='tile';g.append(t);t.innerHTML='<h2>'+q.title+'</h2><p>✓ Done</p>'}panel.insertAdjacentHTML('beforeend','<details><summary style="padding:9px;cursor:pointer">Requests from the old version of the game</summary></details>')}
 let old=state.chapter<40?panel.querySelector('details'):panel,grid=document.createElement('div');grid.className='grid';old.append(grid)
 extra.forEach((q,j)=>{if(state.chapter<40&&QUESTS.some(k=>k.was===j))return
 let tile=document.createElement('div');tile.className='tile';grid.append(tile)
 tile.innerHTML='<small>'+q.id+' / '+P.areas[Math.floor(q.start/6)][0]+'</small><h2>'+q.title+'</h2><p>'+q.task+'</p>'
 if(state.done.includes(j)){tile.insertAdjacentHTML('beforeend','✓ '+q.result);return}
 btn(j==state.active?'Tracking':state.accepted.includes(j)?'Resume':'Track',()=>{trackJob(j);closePanel()},'',tile)
 btn('Travel',()=>{trackJob(j);travel()},'hot',tile)
 })
 }
}
function mapMenu(){
 if(delivery)return toast('Finish or cancel the timed run first');if(driving&&!exitCar())return
 modal(header('Orsha','66 interiors / '+P.stations.length+' transport stops / 11 areas')+'<div class=row><select id=areas></select><button id=target>Objective</button><button id=back>Close</button></div><canvas id=atlas></canvas><small>Click the map to travel to open ground · Gold = objective · White = you</small><div id=choices></div><hr><select id=station></select> <button id=rail>Travel to stop</button>',true)
 let a=$('#areas'),st=$('#station'),cv=$('#atlas'),opts=$('#choices')
 a.innerHTML='<option>Urban core</option><option>Full extent</option>'+P.areas.map(q=>'<option>'+q[0]+'</option>').join('')
 st.innerHTML=P.stations.map(q=>'<option>'+q[0]+'</option>').join('')
 $('#rail').onclick=()=>{let [n,x,z]=P.stations[st.selectedIndex];outside(x,z,n==='Орша-Центральная'?Math.atan2(stationCos,stationSin):0);toast(n)}
 $('#back').onclick=closePanel;$('#target').onclick=()=>destination()>=0?travel():toast('Track a chapter or request first')
 function draw(){
 let W=cv.width=cv.clientWidth*1.5,H=cv.height=cv.clientHeight*1.5,c=cv.getContext('2d'),j=a.selectedIndex-2,A=P.areas[j],x=j>=0?A[2]:j==-2?-550:-920,z=j>=0?A[3]:-200,s=Math.min(W/(j>=0?1800:j==-2?7400:9400),H/(j>=0?1450:j==-2?6800:11800))
 let X=u=>W/2+(u-x)*s,Z=v=>H/2+(v-z)*s
 function path(p,color,fill=false){c.beginPath();p.forEach(([u,v],i)=>i?c.lineTo(X(u),Z(v)):c.moveTo(X(u),Z(v)));c.strokeStyle=color;c.fillStyle=color;fill?c.fill():c.stroke()}
 function dot(u,v,r,color,name){c.fillStyle=color;c.beginPath();c.arc(X(u),Z(v),r,0,TAU);c.fill();if(name){c.font='bold 16px system-ui';c.lineWidth=4;c.strokeStyle='#10252a';c.strokeText(name,X(u)+8,Z(v));c.fillText(name,X(u)+8,Z(v))}}
 for(let ps of P.districts)for(let p of ps)path(p,'#437371')
 if(j>=0){
 for(let [k,h,p,b,l,t,r,d] of worldRows){if(l>x+1900||t>z+1700||r<x-1900||d<z-1700)continue;path(p,({b:'#64777b',w:'#3883a2',g:'#345f4a',r:'#c0b390',t:'#b48165',p:'#6b8982'})[k],['b','w','g'].includes(k))}
 }else {for(let row of worldRows)if(row[0]==='w')path(row[2],'#34738c',true)
 for(let row of major)path(row[2],'#5f807e')}
 for(let [n,u,v,h,a,b] of P.landmarks||[])dot(u,v,4,'#d9b594',j>=0?n:'')
 for(let [u,v,k] of P.courts||[])dot(u,v,4,'#8ee6ae',j>=0?'Court':'')
 for(let [n,u,v] of P.stations)dot(u,v,j>=0?3:1.7,'#80c4cf',j>=0?n:'')
 opts.replaceChildren()
 if(j<0)P.areas.forEach(([n,d,u,v],i)=>{dot(u,v,5,'#ffce7c',n);btn(n,()=>{a.selectedIndex=i+2;draw()},'',opts)})
 else for(let v=6*j;v<6*j+6;v++){let [u,r]=P.venues[v];dot(u,r,7,'#abf1cc',String(v%6+1));btn((v%6+1)+' · '+venueNames[v]+' / '+types[v%6],()=>go(v),v==destination()?'hot':'',opts)}
 if(j<0){opts.append(document.createElement('hr'));for(let [n,u,v,h,x,z] of P.landmarks||[])btn(n,()=>outside(x,z,Math.atan2(u-x,z-v)),'',opts)}
 let v=destination();if(v>=0)dot(...(opening()?goal():P.venues[v]).slice(0,2),8,'#ffad2d','◆')
 dot(state.pos[0],state.pos[1],5,'#ffffff','You')
 cv.onclick=e=>{
 let u=x+(e.offsetX*1.5-W/2)/s,r=z+(e.offsetY*1.5-H/2)/s
 let near=P.venues.findIndex(q=>dist(u-q[0],r-q[1])*s<14)
 if(j>=0&&near>=0)return go(near)
 if(!P.districts.some(ps=>ps.some(p=>inside(u,r,p))))return toast('Select a point inside Orsha')
 for(let rad=0;rad<90;rad+=2)for(let n=0;n<14;n++){let xx=u+rad*Math.sin(n),zz=r+rad*Math.cos(n);if(!blocked(xx,zz))return outside(xx,zz)}
 toast('Choose open ground')
 }
 }
 a.onchange=draw;draw()
}
function help(){
 modal(header('The Courtyard','ДВОР  /  Orsha')+'<p>Approach the boys under the arch and press E. Drag to turn or use Q and C. F returns you to the current objective. Walk home through Cheryomushki. Build a circle of friends. Grow a neighbourhood service into a holding company.</p><p>Move with WASD or the arrows. Hold Shift to run. On touchscreens, tap Run to toggle running and hold an arrow to move. Drag to look around. Walk to a striped entrance and press E. Approach the desk inside and press E again.</p><p>J opens your journal. M opens the map. F travels to the tracked door. R switches between story and free roam. Esc closes a menu. Click a person’s name in the journal to bring them along.</p><p>Progress saves locally after actions. Opening a different copy can start a new save. Accepted errands can be resumed in the journal. Gold dots mark local walking routes. The final chapter of each act starts outdoors. Tasks use labelled objects you collect in the actual rooms. At age 19, buy a vehicle in the Garage and manage the business in Company accounts.</p>')
 btn('Return',closePanel,'hot');btn(profile==='sandbox'?'Return to campaign':'Adult free roam',()=>switchProfile(profile==='sandbox'?'story':'sandbox'));btn('Garage',garageMenu);btn('Company accounts',companyMenu);btn('Export save',()=>{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(state)],{type:'application/json'}));a.download='Dvor-save.json';a.click()})
 btn('Import save',importGame)
 btn('Reduced graphics',()=>{turf.visible=false;renderer.setPixelRatio(.68);renderer.shadowMap.enabled=false;resize();closePanel()});btn(state.evening?'Daylight':'Dusk',()=>{state.evening=!state.evening;closePanel()});btn('Save checkpoint',snapshot)
 btn('Restore checkpoint',()=>{try{let v=validate(JSON.parse(localStorage.getItem(saveKey()+'.backup')));modal(header('Restore checkpoint?')+'<p>This replaces the current game with chapter '+Math.min(v.chapter+1,100)+'.</p>');btn('Restore',()=>restore(v),'hot');btn('Cancel',closePanel)}catch{toast('No valid checkpoint found')}})
 btn(muted?'Sound on':'Sound off',()=>{muted=!muted;help()})
 btn('Return to objective',()=>{if(delivery)return toast('Finish the run first');if(opening()){closePanel();return ropeStart(true)}if(acting()){closePanel();return stageStart()}go(destination()>=0?destination():current().v)})
 btn('Start over',()=>{modal(header('Reset this save?')+'<p>Your existing local progress will be replaced.</p>');btn('Cancel',closePanel);btn('Reset and restart',()=>{delivery=null;state=initial();if(profile==='sandbox'){state.roam=true;state.intro=4;state.money=4500;state.ownsCar=true;go(0);locateCar()}else backToStreet()},'hot')})
}
function radar(){
 let c=$('#radar').getContext('2d'),s=state.items.includes(4)?.91:1.75
 c.clearRect(0,0,348,348)
 function dot(x,z,r,color){c.beginPath();c.arc(x,z,r,0,TAU);c.fillStyle=color;c.fill()}
 if(indoors>=0){
 c.fillStyle='#517473';c.fillRect(63,54,222,240);for(let [x,z,w,d] of roomObstacles){c.fillStyle='#a19679';c.fillRect(174+20*(x-w),174+20*(z-d),40*w,40*d)}
 dot(174,149,8,'#ffc970');dot(174,278,7,'#9af5e4');dot(174+px*20,174+pz*20,7,'#fff')
 }else{
 let set=new Set()
 for(let x=-2;x<=2;x++)for(let z=-2;z<=2;z++)for(let row of grid.get(cellId(px,pz)+10000*x+z)||[])set.add(row)
 for(let [k,h,p,b,l,t,r,d] of set){
 if(l>px+190||r<px-190||t>pz+190||d<pz-190)continue
 c.beginPath();for(let [a,b] of p)c.lineTo(174+(a-px)*s,174+(b-pz)*s)
 if(k=='b'||k=='w'){c.fillStyle=k=='b'?'#52696a':'#2c6988';c.fill()}else if(k=='p'||k=='r'){c.lineWidth=h*s;c.strokeStyle=k=='p'?'#76918e':'#aea28d';c.stroke()}
 }
 P.venues.forEach(([x,z],i)=>{if(opening()&&i===0)[x,z]=goal();let u=x-px,v=z-pz,is=i==destination(),scale=is?Math.min(s,150/Math.max(1,dist(u,v))):s;dot(174+u*scale,174+v*scale,is?10:6,is?'#ffc042':'#7ce2c5')})
 if(trail.visible)for(let b of beads)if(b.visible)dot(174+(b.position.x-px)*s,174+(b.position.z-pz)*s,3,'#ffc24a')
 if(guide.visible)dot(174+(guide.position.x-px)*s,174+(guide.position.z-pz)*s,9,'#ff7e51')
 c.save();c.translate(174,174);c.rotate(yaw);c.fillStyle='white';c.beginPath();c.moveTo(0,-15);c.lineTo(10,10);c.lineTo(0,6);c.lineTo(-10,10);c.fill();c.restore()
 }
 c.fillStyle='white';c.font='bold 21px system-ui';c.fillText('N',166,28)
}
