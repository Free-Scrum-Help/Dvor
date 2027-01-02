// The old arch. Local east runs along x. The player approaches from the west.
const [homeE,homeZ,normalE,normalZ]=P.venues[0]
const archX=homeE+4*normalE-25,archZ=homeZ+4*normalZ+13
const yard=group(city,archX,terrainY(archX,archZ),archZ),iron='#435059',brick='#956655',stone='#b4ac9c',cream='#e7debd'
let lamps=[],lit=[]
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
 }
 box(yard,brick,0,4.66,0,2.55,.78,4.2)
 box(yard,stone,0,5.04,0,2.78,.15,4.4)
 box(yard,'#cdc3ac',0,4.25,0,2.63,.16,4.18)
 box(yard,'#324b53',-1.32,4.68,0,.09,.59,3.36)
 let sign=texture(512,96,c=>{c.fillStyle='#1e3943';c.fillRect(0,0,512,96);c.strokeStyle='#c0ccc2';c.strokeRect(6,6,500,84);c.fillStyle='#f5edd8';c.textAlign='center';c.font='bold 45px Arial';c.fillText('О Р Ш А   •   1',256,64)})
 shape(yard,new T.PlaneGeometry(3.32,.56),new T.MeshBasicMaterial({map:sign}),-1.38,4.68,0,1,1,1).rotation.y=-PI/2
 let board=group(yard,-1.36,1.59,4);box(board,'#403f3a',0,0,0,.09,1.25,1.54)
 for(let i=0;i<8;i++){let a=box(board,i%3?cream:'#edbd54',-.055,(i%2)*.45-.19,Math.floor(i/2)*.33-.48,.012,.36,.28);a.rotation.x=i*.28-.6}
 for(let [x,z] of [[-9,-3.9],[5,3.7],[18,-4.5],[-18,4]]){
 let g=group(yard,x,0,z);box(g,iron,0,2.25,0,.109,4.5,.109);box(g,iron,0,4.5,0,.69,.125,.51)
 let lamp=box(g,new T.MeshBasicMaterial({color:0xffdaa0}),0,4.38,0,.59,.11,.45)
 lamps.push(lamp)
 let glow=new T.PointLight(0xffb964,1.75,10,1.25);glow.position.set(0,4.06,0);g.add(glow);lit.push(glow)
 }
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
function goal(){return [archX+HOME[0],archZ+HOME[1],'Get home before Mum leaves']}
function conversation(speaker,text,actions){
 modal('<small>ЧЕРЁМУШКИ &nbsp; / &nbsp; '+speaker+'</small><h2>“'+text+'”</h2>')
 panel.classList.add('speech')
 actions.forEach(([t,next],i)=>btn(t,next,i?'':'hot'))
}
// Where chapter 1 is standing while the title's up. The scene in rope.js starts by itself after that.
function backToStreet(){rope.on=false;outside(archX-17,archZ-3,1.78);pitch=.168}
function season(){
 const night=indoors<0&&state.evening!==false,deep=night&&!!stage.night
 yard.visible=indoors<0&&dist(px-archX,pz-archZ)<210
 if(rope.people)rope.people.visible=opening()&&indoors<0
 for(let l of lit)l.intensity=night?2.9:0
 if(season.last===(deep?2:night))return
 season.last=deep?2:night;lightLamps()
 sun.color.setHex(night?0xffb17c:0xffedd1);sun.intensity=night?.83:1.28
 sky.color.setHex(night?0xacc0e3:0xfffaff);sky.groundColor.setHex(night?0x665f68:0xb5aa9c);sky.intensity=night?.77:.71
 scene.background.setHex(night?0x596b90:0xc2d8e5);scene.fog.color.copy(scene.background);scene.fog.density=night?.0041:.0036
 for(let i=0;i<6;i++)mats[i].emissiveIntensity=night?1:.03;for(let i of Object.values(wallMat)){mats[i].emissiveIntensity=night?.9:0;mats[i].emissive.set(0xff9d45)}
 // The middle of the night: no sun to speak of, and the lamps and windows are all there is
 if(deep){let k=stage.night===true?1:1.9;sun.color.setHex(0x8ea4d6);sun.intensity=.20*k;sky.color.setHex(k>1?0xa6b0d0:0x7f92c0);sky.groundColor.setHex(k>1?0x6a6258:0x3a3a4a);sky.intensity=.42*k;scene.background.setHex(0x0d1424);scene.fog.color.copy(scene.background);scene.fog.density=.010}
 // Raining: no sun, and everything the same grey
 if(stage.wet){sun.intensity*=.42;sun.color.setHex(0xd6dde4);sky.color.setHex(0xc9d2da);sky.groundColor.setHex(0x8b8d8c);sky.intensity*=.98;scene.background.setHex(night?0x4a5668:0x9aa6b0);scene.fog.color.copy(scene.background);scene.fog.density=.0085}
 renderer.shadowMap.needsUpdate=true
}
