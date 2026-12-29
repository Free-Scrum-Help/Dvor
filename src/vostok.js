// The old arch. Local east runs along x. The player approaches from the west.
const yard=group(city,5463,0,-3936),iron='#435059',brick='#956655',stone='#b4ac9c',cream='#e7debd'
let ropes=group(yard),watch=group(yard),lamps=[],lit=[],friendsAtArch=[]
function arch(){
 for(let s of [-1,1]){
  box(yard,brick,0,2.48,s*3.6,2.55,4.96,3)
  box(yard,stone,0,.32,s*3.6,2.65,.64,3.08)
  for(let j=0;j<14;j++)box(yard,'#805648',-1.283,.78+j*.29,s*3.6,.02,.024,3)
  box(yard,stone,0,4.98,s*3.6,2.78,.22,3.15)
  for(let j=0;j<3;j++){
   let g=group(yard,0,3.56+j*.27,s*(2.08-.10*j))
   box(g,stone,0,0,0,2.71,.285,.25)
  }
  box(yard,iron,-1.43,1.78,s*2.72,.16,.56,.31)
  box(yard,new T.MeshBasicMaterial({color:0xffdda3}),-1.53,1.78,s*2.72,.075,.44,.24)
  for(let x=-12;x<=14;x+=3.2){
   if(Math.abs(x)<2)continue
   box(yard,iron,x,.36,s*4.9,.08,.72,.08)
   for(let h of [.34,.65])box(yard,'#617b72',x+1.58,h,s*4.9,3.2,.055,.06)
  }
  let m=character(s<0?5:7,14)
  m.position.set(-1.55,.07,s*1.37);m.rotation.y=-1.57+s*.32;ropes.add(m);shadow(ropes,-1.55,s*1.37)
 }
 box(yard,brick,0,4.66,0,2.55,.78,4.2)
 box(yard,stone,0,5.04,0,2.78,.15,4.4)
 box(yard,'#cdc3ac',0,4.25,0,2.63,.16,4.18)
 box(yard,'#324b53',-1.32,4.68,0,.09,.59,3.36)
 let sign=texture(512,96,c=>{c.fillStyle='#1e3943';c.fillRect(0,0,512,96);c.strokeStyle='#c0ccc2';c.strokeRect(6,6,500,84);c.fillStyle='#f5edd8';c.textAlign='center';c.font='bold 45px Arial';c.fillText('У С Х О Д   •   1',256,64)})
 shape(yard,new T.PlaneGeometry(3.32,.56),new T.MeshBasicMaterial({map:sign}),-1.38,4.68,0,1,1,1).rotation.y=-PI/2
 for(let i=0;i<12;i++){let z=-1.32+i*.24;let r=box(ropes,'#c74629',-1.82,.71+z*z*.115,z,.049,.049,.253);r.rotation.x=-.23*z}
 let board=group(yard,-1.36,1.59,4);box(board,'#403f3a',0,0,0,.09,1.25,1.54)
 for(let i=0;i<8;i++){let a=box(board,i%3?cream:'#edbd54',-.055,(i%2)*.45-.19,Math.floor(i/2)*.33-.48,.012,.36,.28);a.rotation.x=i*.28-.6}
 for(let [id,x,z] of [[1,-10,1],[3,10,1]]){
 let m=character(id,id==1?10:54);m.position.set(x,.06,z);watch.add(m);shadow(watch,x,z);friendsAtArch.push(m)
 }
 for(let [x,z] of [[-9,-3.9],[5,3.7],[18,-4.5],[-18,4]]){
 let g=group(yard,x,0,z);box(g,iron,0,2.25,0,.109,4.5,.109);box(g,iron,0,4.5,0,.69,.125,.51)
 let lamp=box(g,new T.MeshBasicMaterial({color:0xffdaa0}),0,4.38,0,.59,.11,.45)
 lamps.push(lamp)
 let glow=new T.PointLight(0xffb964,1.75,10,1.25);glow.position.set(0,4.06,0);g.add(glow);lit.push(glow)
 }
 // Staggered silver birches along both sides of the path.
 for(let j=0;j<14;j++){
 let x=j*3.1-20,z=(j%2?1:-1)*(6.4+j%3),g=group(yard,x,0,z)
 let trunk=shape(g,new T.CylinderGeometry(.081,.18,6.5,7),'#d4d1c1',0,3.25,0,1,1,1)
 for(let q=0;q<7;q++)box(g,'#565454',-.145+q*.011,.35+q*.56,.04,.054,.085,.124)
 for(let q=0;q<4;q++){
 let b=group(g,0,2.6+.39*q,0);b.rotation.z=(q%2?1:-1)*.48;b.rotation.y=q*1.75
 box(b,'#605c52',0,1.3,0,.071,2.62,.071)
 oval(b,['#8f792e','#bd933a','#c1772d','#a9903d'][q],0,2.64,0,1.23,1.78,1.1)
 }}
 for(let j=0;j<150;j++){
 let a=j*97.7,x=18*Math.cos(a),z=4.5*Math.sin(a*.158)
 let leaf=box(yard,['#9e622e','#b48b4c','#7a5537'][j%3],x,.072,z,.135,.006,.075);leaf.rotation.y=a
 }
 for(let x of [-13,7]){
 let b=group(yard,x,0,3.65)
 for(let j=0;j<5;j++)box(b,'#945233',0,.51,j*.115,2.7,.07,.1)
 for(let h of [.77,.95])box(b,'#ad6846',0,h,.42,2.7,.14,.06)
 for(let u of [-1,1]){box(b,iron,u,.26,.23,.1,.51,.51);box(b,iron,u,.69,.46,.085,.75,.09)}
 }
 yard.traverse(m=>{if(m.isMesh&&!m.material.transparent){m.castShadow=true;m.receiveShadow=true}})
}
arch()
function opening(){return state.chapter===0&&!state.roam&&state.active<0&&!delivery}
function goal(){
 let n=state.intro||0
 return [[5460,-3936,'Approach the arch'],[5453,-3935,'Speak to Anya'],[5461.5,-3933.28,'Ring the intercom'],[5473,-3935,'Find Viktor'],[5488,-3949,'Walk home']][n]
}
function moveIntro(n){
 state.intro=n;navKey='';closePanel();signal(540)
 if(n===1)yaw=Math.atan2(5453-px,pz+3935)
 if(n===2||n===3){let [x,z]=goal();yaw=Math.atan2(x-px,pz-z)}
 if(n===4)yaw=Math.atan2(5488-px,pz+3949)
}
function conversation(speaker,text,actions){
 modal('<small>ВОСТОК &nbsp; / &nbsp; '+speaker+'</small><h2>“'+text+'”</h2>')
 panel.classList.add('speech')
 actions.forEach(([t,next],i)=>btn(t,next,i?'':'hot'))
}
function encounter(){
 let n=state.intro||0
 if(!n)conversation('Kirill','Toll road. One ruble.',[
 ['Since when?',()=>conversation('Kirill','Since we started standing here. You in a hurry?',[
 ['Call Anya over',()=>moveIntro(1)],['Ask for the caretaker',()=>conversation('Pasha','Viktor? He’s just past the arch. Go on then. I’ll bet you won’t tell him.',[['Go find him',()=>moveIntro(3)]])]])],
 ['Look back for Anya',()=>moveIntro(1)]])
 else if(n===1)conversation('Anya','Third floor. See that little window? Ring thirty-two. Gran always looks out before she answers.',[['I’ll ring. Stay with me.',()=>{if(!state.team.includes(1))state.team.push(1);state.buddy=1;recast();moveIntro(2)}]])
 else if(n===2)conversation('Voice from upstairs','Kirill! That’s my washing line. Bring it straight back up here.',[['Walk home with Anya',()=>moveIntro(4)]])
 else if(n===3)conversation('Viktor','I know who they are. Walk with me. Tomorrow, if they come back, give me three knocks.',[['Walk home together',()=>{if(!state.team.includes(3))state.team.push(3);state.buddy=3;recast();moveIntro(4)}]])
}
function backToStreet(){
 let n=state.intro||0;let [x,z]=goal();outside(n===0?5446:x-1.4,n===0?-3939:z,1.78);pitch=.168
}
function onStreet(){
 let [x,z,title]=goal(),d=dist(x-px,z-pz),angle=Math.atan2(x-px,pz-z)-yaw
 $('#pin').textContent=['↑','↗','→','↘','↓','↙','←','↖'][(Math.round(angle/TAU*8)%8+8)%8]+' '+Math.round(d)+' m · '+title
 if(d>5&&d<180){
 let nx=(x-px)/d,nz=(z-pz)/d
 trail.visible=true
 beads.forEach((b,i)=>{b.visible=i*1.75+2<d;if(b.visible)b.position.set(px+nx*(2+i*1.75),.126,pz+nz*(2+i*1.75))})
 }
 if(state.intro===4)return
 action=d<3.25?encounter:null
 $('#hint').hidden=false;$('#hint').textContent=action?'E · '+title:title+'  /  '+Math.round(d)+' m'
}
function season(){
 const night=indoors<0&&state.evening!==false
 yard.visible=indoors<0&&dist(px-5463,pz+3936)<210
 ropes.visible=opening()&&![3,4].includes(state.intro)
 friendsAtArch.forEach((m,j)=>{m.visible=opening()&&m.name!=cast[state.buddy];m.rotation.y=Math.atan2(px-5463-m.position.x,pz+3936-m.position.z);m.pose(clock,0)})
 for(let l of lit)l.intensity=night?2.9:0
 if(season.last===night)return
 season.last=night
 sun.color.setHex(night?0xffb17c:0xffedd1);sun.intensity=night?.48:.83
 sky.color.setHex(night?0x829bd7:0xfffaff);sky.groundColor.setHex(night?0x665f68:0xb5aa9c);sky.intensity=night?.72:.84
 scene.background.setHex(night?0x596b90:0xc2d8e5);scene.fog.color.copy(scene.background)
 for(let i=0;i<6;i++)mats[i].emissiveIntensity=night?1:.03
 renderer.shadowMap.needsUpdate=true
}
