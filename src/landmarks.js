// Original low-poly landmark models, informed by exterior photographs.
// Their foundations, orientation and extent are taken from the OSM footprints.
const civicModels=group(city),signModels=group(city),roofGeo=new T.BufferGeometry()
roofGeo.setAttribute('position',new T.Float32BufferAttribute([-1,0,-1,1,0,-1,1,1,0,-1,0,-1,1,1,0,-1,1,0,-1,1,0,1,1,0,1,0,1,-1,1,0,1,0,1,-1,0,1,-1,0,-1,-1,1,0,-1,0,1,1,0,-1,1,0,1,1,1,0],3));roofGeo.computeVertexNormals()
const civicMat={},signGeo=new T.PlaneGeometry(1,1)
function signPlane(g,words,x,y,z,w,h,color='#eadbb8',ink='#213e68',angle=0){
 let key=words+color+ink
 if(!civicMat[key])civicMat[key]=new T.MeshBasicMaterial({map:texture(512,128,c=>{c.fillStyle=color;c.fillRect(0,0,512,128);c.fillStyle=ink;c.font='bold 82px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(words,256,66,485)}),side:T.DoubleSide})
 let a=shape(g,signGeo,civicMat[key],x,y,z,w,h,1);a.rotation.y=angle;return a
}
function roof(g,color,x,y,z,w,h,d){
 const a=shape(g,roofGeo,color,x,y,z,w/2,h,d/2);a.material.side=T.DoubleSide;a.castShadow=true;return a
}
function cylinder(g,c,x,y,z,r,h,r2=r,n=12){return shape(g,new T.CylinderGeometry(r2,r,h,n),c,x,y,z,1,1,1)}
function localFootprint(row){
 let p=row[2].slice(0,-1),best=0,a,b
 for(let i=0;i<p.length;i++){
  let u=p[i],v=p[(i+1)%p.length],d=dist(v[0]-u[0],v[1]-u[1]);if(d>best){best=d;a=u;b=v}
 }
 let angle=Math.atan2(b[1]-a[1],b[0]-a[0]),c=Math.cos(angle),s=Math.sin(angle)
 let q=p.map(([x,z])=>[x*c+z*s,-x*s+z*c]),X=q.map(p=>p[0]),Z=q.map(p=>p[1]),l=Math.min(...X),r=Math.max(...X),t=Math.min(...Z),d=Math.max(...Z)
 let x=(r+l)/2,z=(t+d)/2
 return {x:x*c-z*s,z:x*s+z*c,w:r-l,d:d-t,angle:-angle}
}
function facing(row,target){
 let p=row[2],best=Infinity,face
 for(let i=1;i<p.length;i++){
  let [x,z]=p[i-1],[u,v]=p[i],d=dist(u-x,v-z);if(d<4)continue
  let a=(x+u)/2,b=(z+v)/2,score=dist(a-target[0],b-target[1])
  if(score<best){best=score;let nx=(z-v)/d,nz=(u-x)/d;if(inside(a+nx*.4,b+nz*.4,p)){nx=-nx;nz=-nz}face={x:a,z:b,w:d,angle:Math.atan2(nx,nz)}}
 }
 return face
}
function pave(parent,x,z,w,d,angle,color='#c6beb0'){
 let c=Math.cos(angle),s=Math.sin(angle),pos=[],uv=[],ix=[],N=Math.ceil(w/4),M=Math.ceil(d/4)
 for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){
  let a=(i/N-.5)*w,b=(j/M-.5)*d,X=x+a*c+b*s,Z=z-a*s+b*c
  pos.push(X,terrainY(X,Z)+.015,Z);uv.push(X/3,Z/3)
  if(i<N&&j<M){let k=j*(N+1)+i;ix.push(k,k+N+1,k+1,k+1,k+N+1,k+N+2)}
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(ix);geo.computeVertexNormals()
 let a=new T.Mesh(geo,tiled('concrete_pavement',1,1,color));a.receiveShadow=true;parent.add(a)
}
function station(row,parent){
 let f=localFootprint(row),h=row[1],g=group(parent,f.x,foundation(row),f.z);g.rotation.y=f.angle
 const ivory='#e9e3ce',red='#aa5946',roofC='#8d999a'
 for(let s of [-1,1]){let off=s*(f.d/2+3);pave(parent,f.x+Math.sin(f.angle)*off,f.z+Math.cos(f.angle)*off,f.w+6,6,f.angle)}
 box(g,roofC,0,h+.25,0,f.w-.3,.5,f.d*.86)
 for(let s of [-1,1]){
  let Z=s*f.d*.51
  // Projecting white entrance and red recessed wings.
  box(g,ivory,0,h*.53,Z,25,h*1.05,1.3)
  box(g,red,0,h*.46,Z+s*.73,15,h*.83,.14)
  box(g,'#34414a',0,2.1,Z+s*.85,8.2,4.2,.22);for(let n=-2;n<=2;n++)box(g,'#88765c',n*1.65,2.1,Z+s*1.01,.12,4.2,.12);box(g,'#88765c',0,2.5,Z+s*1.01,8.2,.11,.11)
  box(g,'#233c52',0,5.1,Z+s*.85,8.2,1.45,.16)
  for(let x of [-10.1,-7.7,7.7,10.1]){
   cylinder(g,ivory,x,h*.45,Z+s*1.3,.55,h*.87,.47)
   box(g,ivory,x,.31,Z+s*1.3,1.25,.62,1.25)
   box(g,ivory,x,h*.89,Z+s*1.3,1.27,.39,1.27)
  }
  box(g,ivory,0,h*1.02,Z+s*.8,29,1.25,1.9)
  signPlane(g,'ОРША',0,h*1.07,Z+s*1.8,11,1.5,ivory,'#a27a2a',s<0?PI:0)
  for(let a of [-1,1]){
   for(let j=0;j<7;j++){
    let X=a*(16+j*(f.w/2-19)/7)
    box(g,red,X,h*.5,Z+s*.13,3.8,h*.82,.19)
    box(g,ivory,X-1.9,h*.5,Z+s*.24,.34,h*.95,.37)
    box(g,'#c7c7b5',X,h*.54,Z+s*.26,2.64,3.18,.16);box(g,'#526976',X,h*.54,Z+s*.38,2.3,2.9,.12);box(g,'#dcd5c3',X,h*.54,Z+s*.47,.11,2.9,.07);box(g,'#dcd5c3',X,h*.54,Z+s*.47,2.3,.11,.07)
   }
  }
 }
 for(let s of [-1,1]){
  let x=s*(f.w*.43)
  box(g,ivory,x,h+1.35,0,10.5,2.9,f.d*.83)
  box(g,roofC,x,h+3.01,0,11.1,.42,f.d*.88)
  for(let j=-2;j<=2;j++)for(let k of [-1,1])box(g,ivory,x+j*2,h+3.4,k*f.d*.39,1.05,1.0,1)
 }
}
function clockFace(g,x,y,z,angle){
 let key='clock'
 if(!civicMat[key])civicMat[key]=new T.MeshBasicMaterial({map:texture(128,128,c=>{c.fillStyle='#eee6c5';c.fillRect(0,0,128,128);c.fillStyle='#504c3d';c.strokeStyle='#504c3d';c.lineWidth=4;c.beginPath();c.arc(64,64,59,0,TAU);c.stroke();for(let i=0;i<12;i++){let a=i*TAU/12;c.beginPath();c.moveTo(64+49*Math.sin(a),64-49*Math.cos(a));c.lineTo(64+55*Math.sin(a),64-55*Math.cos(a));c.stroke()}c.lineWidth=5;c.beginPath();c.moveTo(64,64);c.lineTo(37,49);c.moveTo(64,64);c.lineTo(94,90);c.stroke()})})
 let a=shape(g,new T.CircleGeometry(1,32),civicMat[key],x,y,z,1.24,1.24,1);a.rotation.y=angle
}
function college(row,parent){
 const ivory='#f2e7d0',red='#963f33',dark='#4c473d',base=foundation(row),h=row[1]
 // Two wings following the long axes of the mapped L-shaped building.
 let f=localFootprint(row),g=group(parent,f.x,base,f.z);g.rotation.y=f.angle
 roof(g,red,0,h+.25,0,f.w*.76,5.6,13.4)
 let front=facing(row,P.landmarks[1].slice(4,6));if(front){let n=13;pave(parent,front.x+Math.sin(front.angle)*n,front.z+Math.cos(front.angle)*n,Math.min(38,front.w+14),26,front.angle,'#d4c7b3')}
 // Reference photos show a tower at the main wing's end, pale pilasters
 // and a dark tiered cap. Locate the tower inside the actual footprint.
 let p=row[2],a=[169,303];if(!inside(...a,p))a=[160,306]
 let tower=group(parent,a[0],base,a[1]);tower.rotation.y=f.angle
 box(tower,ivory,0,h+3.1,0,7.8,6.2,7.8)
 for(let s of [-1,1])for(let t of [-1,1])box(tower,'#fff2dc',s*3.65,h+3,t*3.65,.43,6.1,.43)
 for(let s of [-1,1]){
  box(tower,'#717975',0,h+3.8,s*3.97,1.4,2.8,.12)
  box(tower,'#717975',s*3.97,h+3.8,0,.12,2.8,1.4)
 }
 box(tower,'#e1d3b6',0,h+6.35,0,8.35,.6,8.35)
 box(tower,ivory,0,h+8.8,0,5.7,4.4,5.7)
 for(let s of [-1,1]){clockFace(tower,0,h+9,s*2.88,s>0?0:PI);clockFace(tower,s*2.88,h+9,0,s*PI/2)}
 cylinder(tower,dark,0,h+11.6,0,3.25,.8,2.7,8)
 cylinder(tower,dark,0,h+12.65,0,2.7,1.35,1.62,8)
 cylinder(tower,dark,0,h+13.8,0,1.62,.95,.62,8)
 cylinder(tower,'#80705b',0,h+15,0,.25,1.8,.075,8)
 box(tower,'#867447',0,h+16.05,0,.96,.08,.08);box(tower,'#867447',0,h+16.05,0,.08,.08,.96)
}
function church(row,parent){
 let lm=P.landmarks.find(r=>r[0]==='Church of St Joseph'),f=facing(row,lm.slice(4,6));if(!f)return
 let g=group(parent,f.x,foundation(row),f.z);g.rotation.y=f.angle
 const wall='#d7bda0',cream='#eee0c8',h=row[1],w=f.w
 box(g,wall,0,h*.5,.18,w,h,.38);box(g,cream,0,.23,.49,w+.2,.46,.54);box(g,'#654738',0,2.05,.46,2.65,4.1,.18);for(let i=-1;i<=1;i++)box(g,'#96784d',i*.66,2.05,.60,.075,4.06,.08);box(g,cream,0,4.45,.54,3.35,.35,.4)
 for(let x of [-.4,-.17,.17,.4])box(g,cream,x*w,h*.47,.49,.42,h*.79,.42)
 for(let x of [-.28,.28]){box(g,cream,x*w,h*.57,.48,2.16,3.61,.21);box(g,'#555d5d',x*w,h*.57,.6,1.9,3.35,.19);for(let y of [-.7,0,.7])box(g,'#b7b09c',x*w,h*.57+y,.72,1.9,.065,.07);box(g,'#b7b09c',x*w,h*.57,.72,.07,3.35,.07)}
 pave(parent,f.x+Math.sin(f.angle)*5,f.z+Math.cos(f.angle)*5,w+5,10,f.angle,'#a9a69b')
 box(g,cream,0,h*.78,.41,w+.3,.56,.63);box(g,cream,0,h+.23,.42,w+.5,.4,.81)
 roof(g,wall,0,h+.41,.18,w,2.6,.9)
 box(g,'#715e48',0,h+3.4,.15,.14,1.45,.14);box(g,'#715e48',0,h+3.56,.15,.94,.13,.14)
}
function arena(row,parent){
 let f=localFootprint(row),h=row[1],g=group(parent,f.x,foundation(row),f.z);g.rotation.y=f.angle
 let pan=civicMat.arena??(civicMat.arena=new T.MeshLambertMaterial({color:new T.Color('#d7dde0').convertSRGBToLinear()}))
 let a=shape(g,new T.CylinderGeometry(1,1,1,60),pan,0,h+4.0,0,f.w*.38,8,f.d*.37)
 a.receiveShadow=true
 const capMat=civicMat.arenaCap??(civicMat.arenaCap=new T.MeshLambertMaterial({map:texture(256,256,c=>{for(let i=0;i<8;i++)for(let j=0;j<8;j++){c.fillStyle=(i+j)%2?'#e7e8e4':'#3e5b90';c.fillRect(i*32,j*32,32,32)}}),side:T.DoubleSide}))
 let cap=shape(g,new T.CircleGeometry(1,64),capMat,0,h+8.04,0,f.w*.38,f.d*.37,1);cap.rotation.x=-PI/2
 for(let s of [-1,1]){
  let offset=s*(f.d/2+6);pave(parent,f.x+Math.sin(f.angle)*offset,f.z+Math.cos(f.angle)*offset,f.w*.84,12,f.angle,'#c3c0b9')
  box(g,'#23477d',0,h+.65,s*f.d*.371,f.w*.71,1.15,.22)
  signPlane(g,'Ледовая Арена',0,h+4.7,s*f.d*.373,21,3.0,'#d7dde0','#23477d',s<0?PI:0)
 }
}
function refreshLandmarks(wanted,x,z){
 // No persistent giant models or collision changes: stream local detail.
 for(let group of [civicModels,signModels]){group.traverse(o=>{if(o.isMesh&&![cube,ball,roofGeo,signGeo].includes(o.geometry))o.geometry.dispose()});group.clear()}
 for(let row of wanted){
  if(row[0]!=='b'||dist((row[4]+row[6])/2-x,(row[5]+row[7])/2-z)>420)continue
  const style=row.style
  if(style==='station')station(row,civicModels)
  else if(style==='college')college(row,civicModels)
  else if(style==='church')church(row,civicModels)
  else if(style==='arena')arena(row,civicModels)
  else if(style==='bus'){let f=localFootprint(row),g=group(civicModels,f.x,foundation(row),f.z);g.rotation.y=f.angle;signPlane(g,'АВТОВОКЗАЛ',0,row[1]+.5,f.d*.5,12,1.6,'#dbe1de','#314c64')}
  else if(row.realName&&dist((row[4]+row[6])/2-x,(row[5]+row[7])/2-z)<95){
   let f=localFootprint(row),g=group(signModels,f.x,foundation(row),f.z);g.rotation.y=f.angle
   signPlane(g,row.realName,0,Math.min(row[1]-.3,3.05),f.d*.51,Math.min(f.w*.8,Math.max(3,row.realName.length*.24)),.58,'#e3dfd1','#334955')
  }
 }
 // Genuine street names on signs near walkable named roads.
 const used=new Set()
 for(let row of wanted){
  if(row[0]!=='r'||!row.realName||used.has(row.realName)||used.size>=12)continue
  let [k,w,p]=row
  for(let i=1;i<p.length;i++){
   let [a,b]=p[i-1],[c,d]=p[i],L=dist(a-c,b-d);if(L<10)continue
   let u=(a+c)/2+(d-b)/L*(w/2+.6),v=(b+d)/2-(c-a)/L*(w/2+.6)
   if(dist(u-x,v-z)>140||blocked(u,v)||inCourt(u,v))continue
   let g=group(signModels,u,terrainY(u,v),v);g.rotation.y=Math.atan2(d-b,c-a)*-1
   box(g,'#65716f',0,1.09,0,.08,2.18,.08)
   signPlane(g,row.realName,0,2.1,.05,Math.max(1.7,Math.min(3.2,row.realName.length*.14)),.32,'#31577a','#ffffff')
   used.add(row.realName);break
  }
 }
 civicModels.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}})
}
