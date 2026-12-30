// Orsha-Central: reference-built original model. All coordinates in metres
// relative to the mapped 134.6 × 23.6 m passenger-building footprint.
// The west entrance and east headhouse are intentionally different.
// Sources: see docs/orsha-central.md. No photograph is baked onto the mesh.
const stationRound=new T.CylinderGeometry(1,1,1,16),stationTreePlane=new T.PlaneGeometry(1,1),stationWheel=new T.CylinderGeometry(1,1,1,16)
let stationMaterials
function stationMats(){
 if(stationMaterials)return stationMaterials
 function mapped(draw){return new T.MeshLambertMaterial({map:texture(512,512,draw),side:T.DoubleSide})}
 function stucco(c,color,seed){
  const R=seeded(seed);c.fillStyle=color;c.fillRect(0,0,512,512);c.save();c.globalAlpha=.42;c.globalCompositeOperation='multiply';c.drawImage(photos.plastered_wall_02.image,0,0,512,512);c.restore()
  for(let i=0;i<13000;i++){c.fillStyle=i%2?'#1a26320b':'#ffffff12';c.fillRect(R()*512,R()*512,1+R()*5,1+R()*5)}
 }
 const ivory=mapped(c=>{stucco(c,'#cfc7b8',82);for(let y=0;y<512;y+=64){c.fillStyle='#827f713b';c.fillRect(0,y,512,2);c.fillStyle='#ffffff48';c.fillRect(0,y+2,512,2);for(let x=(y%128?128:0);x<512;x+=256)c.fillRect(x,y+3,1,61)}})
 const red=mapped(c=>stucco(c,'#9e3f36',112))
 const column=mapped(c=>{stucco(c,'#c5beb0',727);for(let j=0;j<12;j++){let y=j*512/12;c.fillStyle='#766e60b0';c.fillRect(0,y,512,3);c.fillStyle='#fffef12f';c.fillRect(0,y+3,512,4);for(let n=0;n<16;n++){let x=n*32+(j%2?16:0);c.fillStyle='#d3cbbb5c';c.fillRect(x,y+8,3,28)}}})
 const steel=mapped(c=>{stucco(c,'#a1a7aa',417);for(let x=0;x<512;x+=32){c.fillStyle='#54656d60';c.fillRect(x,0,3,512);c.fillStyle='#f1f3eb52';c.fillRect(x+3,0,2,512)}})
 const glazing=mapped(c=>{let g=c.createLinearGradient(0,0,512,512);g.addColorStop(0,'#203541');g.addColorStop(.31,'#58717c');g.addColorStop(.48,'#384a52');g.addColorStop(1,'#172a32');c.fillStyle=g;c.fillRect(0,0,512,512);c.fillStyle='#bdd2df25';c.beginPath();c.moveTo(20,0);c.lineTo(115,0);c.lineTo(440,512);c.lineTo(333,512);c.fill();c.fillStyle='#e7e8d30c';c.fillRect(0,340,512,55)})
 const frieze=mapped(c=>{stucco(c,'#cec4af',625);for(let i=0;i<8;i++){let x=32+i*64;c.strokeStyle='#9e968080';c.lineWidth=7;c.beginPath();c.arc(x,153,25,.1,PI-.1);c.stroke();c.strokeStyle='#fffbed';c.lineWidth=4;c.beginPath();c.arc(x,149,25,.1,PI-.1);c.stroke();for(let j=0;j<5;j++){let a=j*.57+.44;c.fillStyle='#d5ccba';c.beginPath();c.ellipse(x+Math.cos(a)*24,152+Math.sin(a)*24,6,13,-a,0,TAU);c.fill()}c.fillStyle='#b9af9988';c.beginPath();c.arc(x,188,4,0,TAU);c.fill()}})
 const ballast=mapped(c=>{stucco(c,'#746963',913);let R=seeded(912);for(let i=0;i<8500;i++){let x=R()*512,y=R()*512;let k=1+R()*4;c.fillStyle=['#a39787','#4c4946','#877d71','#b4a694','#615c56'][i%5];c.beginPath();c.moveTo(x,y);c.lineTo(x+k,y-k*.4);c.lineTo(x+k*1.3,y+k*.5);c.lineTo(x,y+k);c.fill()}})
 let paving=mapped(c=>{stucco(c,'#807772',712);let R=seeded(835);for(let y=0;y<512;y+=32){for(let x=(y%64?16:-16);x<512;x+=64){c.fillStyle=['#94857c','#988e88','#a0968f','#877d78'][Math.floor(R()*4)];c.fillRect(x+1,y+1,62,30);c.fillStyle='#e1d9cb40';c.fillRect(x+1,y+1,62,1);c.fillStyle='#716c6533';c.fillRect(x+1,y+30,62,1)}}})
 const gold=new T.MeshStandardMaterial({color:new T.Color('#d7b04d').convertSRGBToLinear(),metalness:.48,roughness:.48})
 const thuja=new T.MeshLambertMaterial({map:photos.station_thuja,side:T.DoubleSide,alphaTest:.47,color:new T.Color('#d7dbc5').convertSRGBToLinear()});stationMaterials={ivory,red,column,steel,glazing,frieze,ballast,paving,gold,thuja}
 return stationMaterials
}
function stationWord(text){
 let k='station-label-'+text
 if(!civicMat[k])civicMat[k]=new T.MeshBasicMaterial({map:texture(1024,256,c=>{
  c.textAlign='center';c.textBaseline='middle';c.font='bold 191px Georgia, serif';c.lineJoin='round'
  c.strokeStyle='#51401f';c.lineWidth=7;c.strokeText(text,515,137,987)
  let gr=c.createLinearGradient(0,35,0,216);gr.addColorStop(0,'#ffe776');gr.addColorStop(.43,'#e4bc3e');gr.addColorStop(1,'#a87924');c.fillStyle=gr;c.fillText(text,512,132,987)
 }),transparent:true,side:T.DoubleSide,toneMapped:false})
 return civicMat[k]
}
function stationPlaza(parent,f){
 const m=stationMats(),c=Math.cos(f.angle),s=Math.sin(f.angle)
 const pos=[],uv=[],ix=[],N=128,M=19,west=-149,east=182
 function bound(a){return [-19.45+Math.max(0,a)*.015,25.25]}
 for(let i=0;i<=N;i++)for(let j=0;j<=M;j++){
  const a=west+(east-west)*i/N,[lo,hi]=bound(a),b=lo+(hi-lo)*j/M,X=f.x+a*c+b*s,Z=f.z-a*s+b*c
  pos.push(X,Math.max(terrainY(X,Z),renderedTerrainY(X,Z))+.072,Z);uv.push(a/2.5,b/2.5)
  if(i<N&&j<M){let k=i*(M+1)+j;ix.push(k,k+1,k+M+1,k+1,k+M+2,k+M+1)}
 }
 let geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(pos,3));geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geom.setIndex(ix);geom.computeVertexNormals()
 let a=new T.Mesh(geom,m.paving);a.name='Orsha paved station island';a.receiveShadow=true;parent.add(a)
}
function buildOrshaStation(row,parent,wanted){
 const f=localFootprint(row),m=stationMats(),g=group(parent,f.x,foundation(row),f.z,'Orsha-Central authentic model');g.rotation.y=f.angle
 const base=g.position.y,halfW=f.w/2,halfD=f.d/2,c=Math.cos(f.angle),s=Math.sin(f.angle)
 const batches=new Map(),tmp=new T.Object3D()
 function emit(geo,col,x,y,z,w,h,d,ry=0,rx=0,rz=0){
  let material=typeof col==='string'?mat(col):col,key=geo.uuid+material.uuid,q=batches.get(key)
  if(!q)batches.set(key,q={geo,material,instances:[]})
  tmp.position.set(x,y,z);tmp.rotation.set(rx,ry,rz,'YXZ');tmp.scale.set(w,h,d);tmp.updateMatrix();q.instances.push(tmp.matrix.clone())
 }
 const B=(col,x,y,z,w,h,d,ry=0)=>emit(cube,col,x,y,z,w,h,d,ry)
 const C=(col,x,y,z,r,h,ry=0)=>emit(stationRound,col,x,y,z,r,h,r,ry)
 const local=(x,z)=>[(x-f.x)*c-(z-f.z)*s,(x-f.x)*s+(z-f.z)*c]
 const world=(a,b)=>[f.x+a*c+b*s,f.z-a*s+b*c]
 const ground=(a,b)=>{let [x,z]=world(a,b);return Math.max(terrainY(x,z),renderedTerrainY(x,z))+.072-base}
 const stone='#c6bcaa',darkStone='#958b7e',rail='#aeb5b6',iron='#3e4547',frame='#55483e',cream='#ded7ca',red='#aa483c'
 // Continuous plinth to below the railway island's deck.
 B(darkStone,0,(row.groundLow-base-.36)/2,0,f.w,base-row.groundLow+.36,f.d)
 // The western two-storey wing is lower than the eastern three-level headhouse.
 const split=22,lowH=7.25,highH=10.35,westX=(-halfW+split)/2,eastX=(split+halfW)/2
 B(m.red,westX,lowH/2,0,split+halfW,lowH,f.d-.22)
 B(m.ivory,eastX,highH/2,0,halfW-split,highH,f.d-.22)
 // Wide shallow pitched metal roofs, with ridges stepping to the east.
 roof(g,m.steel,westX,lowH,0,split+halfW+.30,2.1,f.d+.28)
 roof(g,m.steel,eastX,highH,0,halfW-split+.30,1.5,f.d+.28)
 for(let x of [-26,12,43,59])B(m.ivory,x,x<22?9.5:12.0,2.8,1.05,1.4,1.22)
 // Cornice and window helpers use local façade coordinates (u, height, depth)
 // with separate geometry rather than a stretched repeating window image.
 function face(ax,az,angle){
  let co=Math.cos(angle),si=Math.sin(angle)
  const b=(col,u,y,n,w,h,d)=>B(col,ax+u*co+n*si,y,az-u*si+n*co,w,h,d,angle)
  const col=(color,u,y,n,r,h)=>C(color,ax+u*co+n*si,y,az-u*si+n*co,r,h)
  function window(u,y,w,h,n=.13,cols=2,rows=2){
   b(cream,u,y,n,w+.28,h+.24,.19)
   b(frame,u,y,n+.104,w+.06,h+.07,.11)
   b(m.glazing,u,y,n+.172,w-.09,h-.08,.048)
   for(let j=1;j<cols;j++)b(frame,u-w/2+j*w/cols,y,n+.204,.065,h,.075)
   for(let j=1;j<rows;j++)b(frame,u,y-h/2+j*h/rows,n+.204,w,.065,.075)
   b(stone,u,y-h/2-.14,n+.11,w+.42,.13,.36)
  }
  function door(u,y,w,h,n=.18){
   b(stone,u,y,n,w+.26,h+.25,.22)
   b(frame,u,y,n+.14,w,h,.14)
   b(m.glazing,u,y+.21,n+.23,w-.20,h-.66,.048)
   b(frame,u,y,n+.26,.12,h,.06)
   b(frame,u,y-.29,n+.26,w,.095,.07)
   for(let j of [-1,1])b('#c7a969',u+j*.18,y-.18,n+.32,.048,.29,.12)
  }
  function pier(u,n,y0,h,r){
   b(darkStone,u,y0+.17,n,r*2.7,.34,r*2.7)
   b(stone,u,y0+.42,n,r*2.55,.18,r*2.55)
   let shaft=h-.96
   col(m.column,u,y0+.51+shaft/2,n,r,shaft)
   for(let j=0;j<Math.floor(shaft/.57);j++)col(stone,u,y0+.6+(j+.1)*.57,n,r*1.03,.055)
   col(stone,u,y0+h-.35,n,r*1.1,.19);col(cream,u,y0+h-.55,n,r*1.12,.14)
   b(stone,u,y0+h-.20,n,r*2.6,.24,r*2.65)
   for(let j of [-1,1]){b(cream,u+j*r*.72,y0+h-.43,n+r*.62,r*.40,.29,r*.48);emit(ball,cream,ax+(u+j*r*.74)*co+(n+r*.72)*si,y0+h-.36,az-(u+j*r*.74)*si+(n+r*.72)*co,r*.24,r*.23,r*.22)}
  }
  function band(u,y,n,w,h=.30,d=.36){b(stone,u,y,n,w,h,d);b(cream,u,y+h*.37,n+d*.14,w+.07,h*.23,d*.85)}
  function entablature(u,y,n,w){band(u,y-.19,n,w,.25,.6);b(m.frieze,u,y+.18,n,w,.48,.54);band(u,y+.51,n+.08,w+.24,.27,.68)
   for(let j=0;j<Math.floor(w/.44);j++)b(stone,u-w/2+.22+j*.44,y+.47,n+.42,.16,.17,.19)}
  function goldWord(u,y,n,w,h){let a=shape(g,signGeo,stationWord('ОРША'),ax+u*co+n*si,y,az-u*si+n*co,w,h,1);a.rotation.y=angle;a.name='ОРША gold station lettering'}
  return {b,window,door,pier,band,entablature,goldWord}
 }
 // West entrance: wide cream rusticated portal, four decorated columns,
 // tall central maroon recess, gold name and real-looking departures board.
 {
  const F=face(-halfW,0,-PI/2),{b,window,door,pier,band,entablature,goldWord}=F
  b(m.red,0,lowH/2,.045,f.d,lowH,.18)
  b(m.ivory,0,5.6,.24,16.9,11.2,.53)
  b(m.red,0,4.87,.545,8.85,9.28,.08);b('#78362f',0,7.64,.602,4.9,.7,.04)
  // Outer solid white panels and the two small side service doors.
  for(let k of [-1,1]){
   b(m.ivory,k*6.38,4.63,.40,4.05,9.25,.78)
   door(k*6.55,1.37,.90,2.49,.88)
   b('#383b3c',k*5.31,2.47,.85,.66,1.02,.08)
   b(m.red,k*10.15,3.55,.18,2.98,7.10,.28)
   pier(k*11.05,.37,.11,6.65,.27)
   for(let q of [2.67,4.05])pier(k*q,.99,.14,8.57,.48)
  }
  // Real entrance glazing and transom, with the board over the doors.
  door(0,2.01,4.0,3.62,.65)
  window(0,4.39,4.0,1.16,.65,4,1)
  b('#303b42',0,6.39,.66,4.98,2.15,.095)
  const mk='station-board'
  if(!civicMat[mk])civicMat[mk]=new T.MeshBasicMaterial({map:texture(768,320,c=>{
   c.fillStyle='#162638';c.fillRect(0,0,768,320);c.font='bold 24px Arial';c.fillStyle='#dbd9a1';c.fillText('ОТПРАВЛЕНИЕ  /  DEPARTURES',23,30)
   c.strokeStyle='#576e7e';for(let j=0;j<7;j++){let y=53+j*38;c.beginPath();c.moveTo(20,y);c.lineTo(748,y);c.stroke();c.fillStyle='#c2d6e0';c.font='20px Arial';c.fillText(['МИНСК','ВИТЕБСК','МОГИЛЁВ','БОРИСОВ','МИНСК','ПОЕЗД','ПРИБЫТИЕ'][j],34,y+24);c.fillText('—  —  —',530,y+24)}
  }),toneMapped:false})
  let a=shape(g,signGeo,civicMat[mk],-halfW-.728,6.39,0,4.81,2.0,1);a.rotation.y=-PI/2
  band(0,.27,.29,f.d+.12,.52,.65);band(0,7.0,.38,f.d+.15,.38,.9)
  entablature(0,8.91,.73,16.87)
  b(m.ivory,0,10.36,.40,17.1,1.89,.64)
  b(m.ivory,0,11.14,.36,10.6,.96,.72)
  band(0,10.77,.49,17.50,.24,.85);band(0,11.64,.42,10.9,.18,.84)
  goldWord(0,10.07,.765,7.62,1.90)
 }
 // East headhouse: three rows of rectangular windows and two vertical
 // clerestory openings, rather than a copy of the west portal.
 {
  const F=face(halfW,0,PI/2),{b,window,door,pier,band,entablature,goldWord}=F
  b(m.ivory,0,highH/2,.07,f.d,highH,.31)
  b(m.red,0,4.97,.27,14.55,9.94,.18)
  for(let sign of [-1,1]){
   let u=sign*9.52
   for(let y of [2.08,5.16,8.25])window(u,y,1.93,2.02,.29,3,3)
   for(let y of [5.26,8.38])window(sign*2.16,y,2.86,1.90,.43,3,2)
   window(sign*5.56,6.28,1.75,5.67,.43,2,5)
   door(sign*5.62,1.42,1.2,2.55,.49)
   for(let x of [3.95,6.83])pier(sign*x,.77,.13,9.51,.49)
  }
  door(-2.16,1.48,2.68,2.64,.48);window(2.16,2.12,2.86,1.90,.45,3,2)
  band(0,.27,.24,f.d+.20,.53,.73);entablature(0,9.84,.59,15.46)
  band(0,10.53,.39,f.d+.18,.35,.76)
  b(m.ivory,0,11.42,.27,16.0,1.54,.56);b(m.ivory,0,12.12,.25,9.3,.73,.60);band(0,12.48,.29,9.6,.16,.70)
  goldWord(0,11.34,.62,8.10,1.84)
 }
 // Platform-facing long elevations, individual pilasters, divided windows,
 // stone plinths, continuous cornices and genuine height differences.
 for(let sign of [-1,1]){
  const F=face(0,sign*halfD,sign<0?PI:0),{b,window,door,pier,band,entablature}=F
  const factor=sign
  for(let j=0;j<18;j++){
   let x=-halfW+2.10+j*(split+halfW-4.2)/17,u=x*factor
   b(m.red,u,3.55,.08,4.9,7.1,.22)
   if(Math.abs(x)<2.6&&sign<0){door(0,1.64,2.72,2.94,.29);window(0,4.65,2.5,1.34,.28,3,2)}
   else {window(u,3.83,2.28,3.77,.23,3,4);if(j%7===4)door(u,1.23,1.5,2.15,.28)}
   const p=u+factor*2.15
   b(m.ivory,p,3.46,.21,.56,6.92,.45);pier(p,.37,.13,6.60,.215)
  }
  for(let j=0;j<9;j++){
   let x=split+2.52+j*(halfW-split-5.04)/8,u=x*factor
   b(m.red,u,3.54,.085,4.26,6.88,.21)
   for(let y of [2.10,5.16,8.40])window(u,y,2.36,1.95,.25,3,2)
   if(j===2||j===6)door(u,1.28,1.48,2.31,.37)
   b(m.ivory,u+factor*2.31,3.42,.27,.49,6.85,.54)
  }
  band(westX*factor,.26,.23,split+halfW+.14,.51,.63);band(eastX*factor,.26,.23,halfW-split+.14,.51,.63)
  entablature(westX*factor,6.86,.24,split+halfW+.10);band(eastX*factor,7.01,.22,halfW-split+.1,.33,.68);band(eastX*factor,10.38,.22,halfW-split+.10,.37,.73)
  for(let x of [-65,-34,22,45,65])b('#858680',factor*x,3.57,.43,.105,6.95,.115)
 }
 stationPlaza(parent,f)
 // Raised edge stones, textured island paving and modest white safety stripe.
 for(let a=-146;a<178;a+=3){
  for(let sign of [-1,1]){
   let z=sign<0?-19.25+Math.max(0,a)*.015:25.04
   B('#d4cfc3',a,ground(a,z)+.02,z,3.04,.10,.35)
   B('#f1eddb',a,ground(a,z+.27* -sign)+.008,z-.38*sign,3.04,.027,.13)
  }
 }
 // Mapped flower beds: exact polygon outlines and low brick retaining walls.
 for(let r of wanted){
  if(r[0]!=='g')continue
  let p=r[2].map(q=>local(...q)),X=p.reduce((a,b)=>a+b[0],0)/p.length,Z=p.reduce((a,b)=>a+b[1],0)/p.length
  if(X< -151||X>179||Math.abs(Z)>23)continue
  let flat=p.flat(),holes=r[3].map(q=>q.map(v=>local(...v))),hi=[]
  for(let h of holes){hi.push(flat.length/2);flat.push(...h.flat())}
  let idx=earcut(flat,hi),pos=[],uv=[]
  for(let i=0;i<flat.length;i+=2){let a=flat[i],b=flat[i+1];pos.push(a,ground(a,b)+.20,b);uv.push(a/2.3,b/2.3)}
  let ge=new T.BufferGeometry();ge.setAttribute('position',new T.Float32BufferAttribute(pos,3));ge.setAttribute('uv',new T.Float32BufferAttribute(uv,2));ge.setIndex(idx);ge.computeVertexNormals()
  let grass=new T.Mesh(ge,tiled('grass_ground',1,1,'#a5c78b'));grass.receiveShadow=true;g.add(grass)
  for(let i=1;i<p.length;i++){
   let [a,b]=p[i-1],[u,v]=p[i],d=dist(u-a,v-b),xx=(a+u)/2,zz=(b+v)/2
   if(d<.05)continue
   B('#92574a',xx,ground(xx,zz)+.10,zz,d,.27,.27,-Math.atan2(v-b,u-a))
   B('#ad9786',xx,ground(xx,zz)+.245,zz,d,.075,.34,-Math.atan2(v-b,u-a))
  }
  let R=seeded(Math.abs(Math.round(X*91+Z*19))),xmin=Math.min(...p.map(v=>v[0])),xmax=Math.max(...p.map(v=>v[0])),zmin=Math.min(...p.map(v=>v[1])),zmax=Math.max(...p.map(v=>v[1])),count=0,accepted=[]
  for(let j=0;j<90&&count<Math.min(8,Math.max(2,Math.floor((xmax-xmin)*(zmax-zmin)/36)));j++){
   let a=xmin+R()*(xmax-xmin),b=zmin+R()*(zmax-zmin)
   if(!inside(a,b,p)||holes.some(h=>inside(a,b,h))||accepted.some(v=>dist(v[0]-a,v[1]-b)<4.0)||nearLine(a,b,p,1.15))continue
   let y=ground(a,b)+.22,h=2.1+R()*2.2;accepted.push([a,b]);count++
   C('#695b42',a,y+.43,b,.13,.84)
   for(let k=0;k<3;k++)emit(stationTreePlane,m.thuja,a,y+h*.50,b,h*.71,h,1,k*PI/3+R()*.16)
  }
 }
 // Exact OSM kiosk footprints, modest white/red pavilion cladding.
 for(let k of wanted){
  if(k[0]!=='b'||!stationKiosk(k[3]))continue
  const fp=localFootprint(k),[a,b]=local(fp.x,fp.z),ry=fp.angle-f.angle,y=ground(a,b),w=fp.w,d=fp.d
  B('#e5dfd1',a,y+1.43,b,w,2.86,d,ry);B('#a84d42',a,y+.21,b,w+.06,.42,d+.06,ry)
  B('#aaa7a0',a,y+2.95,b,w+.36,.24,d+.36,ry)
  for(let sign of [-1,1])for(let n=-1;n<=1;n++){
   let X=a+Math.cos(ry)*n*w*.24+Math.sin(ry)*sign*(d/2+.035),Z=b-Math.sin(ry)*n*w*.24+Math.cos(ry)*sign*(d/2+.035)
   B('#554b43',X,y+1.62,Z,w*.22,1.56,.075,ry);B(m.glazing,X,y+1.62,Z+Math.cos(ry)*sign*.045,w*.20,1.44,.035,ry)
  }
  signPlane(g,k.realName||'КИОСК',a,y+2.65,b+d*.50+.12,Math.min(w*.8,4),.37,'#ece8df','#754238',ry)
 }
 // Lamps, benches and platform noticeboards according to the photographed
 // visual language; exact placements outside mapped foliage are estimates.
 function lamp(a,b){let y=ground(a,b);C('#697b7c',a,y+2.25,b,.065,4.5);C('#626e70',a,y+.14,b,.23,.28);for(let sign of [-1,1]){B('#626e70',a+sign*.25,y+4.05,b,.55,.08,.08);emit(ball,'#eee9d9',a+sign*.55,y+4.28,b,.215,.255,.215)}}
 function bench(a,b,ry=0){let y=ground(a,b);for(let j=0;j<4;j++)B('#b8b2a1',a,y+.57,b-.22+j*.13,2.06,.08,.11,ry);for(let j=0;j<3;j++)B('#bdbaae',a,y+.81+j*.12,b-.25,2.06,.095,.06,ry);for(let sign of [-1,1])B('#606768',a+sign*.77,y+.31,b,.11,.62,.48,ry)}
 for(let a of [-133,-112,-88,-57,-25,15,51,83,115,157]){lamp(a,22.0);lamp(a,-16.3)}
 for(let a of [-131,-98,-85,91,126,153]){bench(a,19.5);bench(a,-13.6)}
 for(let a of [-98,12,105]){
  let y=ground(a,22);C('#667476',a,y+1.55,22,.065,3.1)
  signPlane(g,'ОРША-ЦЕНТРАЛЬНАЯ',a,y+2.78,22.09,3.65,.53,'#284e77','#f0f3f5')
 }
 // Detailed rail bed and metal rails follow the centre lines from the map.
 // Only the immediate platform tracks get 3D sleepers; the city retains
 // its normal streamed railway mesh beyond the station.
 let seen=new Set()
 for(let r of wanted){
  if(r[0]!=='t')continue
  let pp=r[2].map(q=>local(...q))
  for(let i=1;i<pp.length;i++){
   let [a,b]=pp[i-1],[u,v]=pp[i],L=dist(a-u,b-v);if(L<.1||Math.max(a,u)<-174||Math.min(a,u)>178||Math.min(Math.abs(b),Math.abs(v))>58)continue
   let N=Math.ceil(L/2.2),dx=(u-a)/L,dz=(v-b)/L,angle=-Math.atan2(dz,dx)
   for(let j=0;j<N;j++){
    let q=(j+.5)/N,x=a+(u-a)*q,z=b+(v-b)*q
    if(x<-174||x>178||Math.abs(z)<18.5||Math.abs(z)>57)continue
    let key=Math.round(x*1.5)+','+Math.round(z*1.5);if(seen.has(key))continue;seen.add(key)
    let yy=ground(x,z)-.06,ell=L/N
    B(m.ballast,x,yy+.018,z,ell+.06,.12,2.59,angle)
    for(let k of [-1,1])B('#a8afb1',x-k*dz*.76,yy+.135,z+k*dx*.76,ell+.07,.117,.075,angle)
    for(let k of [-.32,0,.32])B('#82776b',x+dx*ell*k,yy+.07,z+dz*ell*k,.22,.11,2.19,angle)
   }
  }
 }
 // Sparse overhead electric line structures provide the railway silhouette.
 // Their exact engineering layout is not reproduced.
 for(let a of [-128,-74,-22,35,92,151]){
  for(let b of [-24.3,36.8]){
   let y=ground(a,b);C('#6e787a',a,y+4.0,b,.14,8.0);B('#777f80',a,y+7.82,b,1.88,.085,.11)
   let reach=b<0?-1:1;B('#737c7c',a,y+7.41,b+reach*1.35,.10,.10,2.77)
  }
  for(let b of [-26.65,33.13]){
   let xx=Math.min(170,a+55),mid=(a+xx)/2,y=ground(mid,b)
   B('#535d60',mid,y+6.85,b,xx-a,.035,.035)
  }
 }
 // The documented western pedestrian crossing. Deck and ramps are kept
 // traversable using the same simplified height profile as the player.
 const bridge='#868c8c',railC='#71645b',deck='#aaa69e'
 function deckSpan(a,b,w,d){let y=ground(a,b)+stationBridgeOffset(...world(a,b));B(deck,a,y-.14,b,w,.28,d);return y}
 for(let b=-58;b<=67;b+=2){
  let y=deckSpan(-146,b,3.55,2.05)
  for(let sign of [-1,1]){
   let a=-146+sign*1.73
   B(railC,a,y+.96,b,.08,.105,2.06);B(railC,a,y+.50,b,.065,.075,2.06);B(railC,a,y+.51,b,.095,1.02,.087)
  }
  if(Math.round((b+58)/2)%8===0)for(let sign of [-1,1]){let a=-146+sign*1.19,y0=ground(a,b);B(bridge,a,(y+y0)/2-.17,b,.44,y-y0-.32,.49)}
 }
 // Segmented tread ramps at the city ends and down to the station island.
 function stair(x,z,dir,alongX,L){
  for(let i=0;i<Math.ceil(L/.60);i++){
   let f=Math.min(L,(i+.5)*.60),a=x+(alongX?f*dir:0),b=z+(alongX?0:f*dir),w=alongX?.61:3.05,d=alongX?3.05:.61
   let y=deckSpan(a,b,w,d)
   for(let sign of [-1,1]){
    let A=a+(alongX?0:sign*1.49),Z=b+(alongX?sign*1.49:0)
    B(railC,A,y+.96,Z,alongX?.65:.075,.09,alongX?.075:.65)
    if(i%3===0)B(railC,A,y+.5,Z,.08,1.0,.08)
   }
  }
 }
 stair(-146,-58,-1,false,29);stair(-146,67,1,false,29);stair(-144.4,1.6,1,true,27)
 // Stationary original Belarusian-style passenger rolling stock on the two
 // mapped platform tracks. No schedule or train identity is represented.
 function train(a,b,count,dir){
  for(let i=0;i<count;i++){
   let x=a+dir*i*24.1,z=b,yy=ground(x,z)
   B('#303b42',x,yy+.59,z,23.1,.72,2.78)
   B('#396c9b',x,yy+2.10,z,23.55,2.73,3.02)
   B('#ccd4d5',x,yy+2.73,z,23.42,1.05,3.05)
   B('#2e4e6d',x,yy+1.36,z,23.42,.29,3.07)
   // Original coach roof with bevel-like shallow curved silhouette.
   B('#a1a7a9',x,yy+3.55,z,23.55,.24,2.91);B('#b4b8b8',x,yy+3.75,z,23.45,.19,2.43)
   for(let sign of [-1,1]){
    for(let n=-5;n<=5;n++){
     let X=x+n*1.69
     B('#273b4b',X,yy+2.71,z+sign*1.545,1.38,.79,.07)
     B(m.glazing,X,yy+2.71,z+sign*1.59,1.25,.68,.025)
     B('#dce2e0',X,yy+2.71,z+sign*1.606,.065,.70,.028)
    }
    for(let q of [-1,1]){
     let X=x+q*10.74
     B('#285477',X,yy+1.92,z+sign*1.55,.87,2.32,.08)
     B(m.glazing,X,yy+2.58,z+sign*1.60,.59,.63,.03)
     B('#c2cacc',X+q*.25,yy+1.66,z+sign*1.62,.045,.30,.055)
    }
   }
   for(let q of [-1,1]){
    B('#383f42',x+q*9,yy+.51,z,3.18,.54,2.52)
    for(let n of [-1,1])for(let side of [-1,1])emit(stationWheel,'#30373b',x+q*9+n*.82,yy+.4,z+side*.78,.41,.13,.41,0,PI/2)
   }
   B('#353e43',x+dir*11.88,yy+2.06,z,.27,2.52,1.98)
   if(i===0)for(let k of [-1,1])B('#c4493d',x-dir*11.81,yy+1.51,z+k*1.01,.09,.19,.26)
  }
 }
 train(-63,-26.65,2,1);train(-38,33.13,3,1)
 // Render the assembled model in a few dozen instanced draw calls.
 for(let {geo,material,instances} of batches.values()){
  let a=new T.InstancedMesh(geo,material,instances.length);instances.forEach((v,i)=>a.setMatrixAt(i,v));a.castShadow=true;a.receiveShadow=true;a.frustumCulled=false;g.add(a)
 }
 return g
}

// Playable station room is a compact interpretation of the documented
// waiting hall, scaled to the existing 11 × 12 m indoor gameplay footprint.
function buildStationRoom(){
 const m=stationMats(),wood='#b18b5f',metal='#929a9c',cream='#e6d9cd',pink='#c39a91'
 const put=(col,x,y,z,w,h,d)=>box(furniture,col,x,y,z,w,h,d)
 put(tiled('concrete_pavement',4,4,'#aaa7a1'),0,-.08,0,11,.16,12)
 for(let sign of [-1,1]){
  put(cream,sign*5.55,2.2,0,.15,4.4,12);put(pink,sign*5.44,.58,0,.08,1.16,12)
  put(cream,0,2.2,sign*6.05,11,4.4,.15);put(pink,0,.58,sign*5.93,11,1.16,.08)
 }
 put('#555a5b',0,4.44,0,11,.11,12)
 for(let j=0;j<20;j++)put('#646b6b',0,4.36,-5.7+j*.60,11,.055,.036)
 for(let j=0;j<18;j++)put('#646b6b',-5.3+j*.62,4.36,0,.036,.055,12)
 for(let a of [-3.35,0,3.35])for(let b of [-3.8,0,3.8])put('#f0efdd',a,4.31,b,.55,.075,.63)
 // Columns and side glazing; the centre aisle remains open.
 for(let sign of [-1,1])for(let z of [-4.25,.25,4.45]){
  put(cream,sign*4.86,2.18,z,.57,4.35,.57);put('#d9cbbd',sign*4.86,4.17,z,.79,.27,.79);put(pink,sign*4.86,.52,z,.63,1.04,.63)
  roomObstacles.push([sign*4.86,z,.46,.46])
 }
 for(let sign of [-1,1])for(let z of [-2,2.35]){
  put('#eee8dd',sign*5.37,2.68,z,.07,2.72,2.56)
  put(m.glazing,sign*5.325,2.68,z,.055,2.55,2.39)
  for(let n of [-.79,0,.79])put('#6b6d6c',sign*5.285,2.68,z+n,.055,2.55,.055)
  put('#858a89',sign*5.28,2.68,z,.055,.06,2.39)
 }
 // Station seats with real-looking wooden backs and metal underframes.
 for(let sign of [-1,1])for(let z of [-2.4,-.92,1.85,3.42]){
  roomObstacles.push([sign*3.12,z,.95,.50])
  for(let j=0;j<2;j++){
   let x=sign*3.12+(j-.5)*.88
   put(wood,x,.52,z,.76,.10,.68);put(wood,x,.97,z-.29,.76,.65,.075)
   for(let s of [-1,1]){
    put(metal,x+s*.35,.27,z-.19,.06,.55,.064);put(metal,x+s*.35,.27,z+.21,.06,.55,.06)
    put(metal,x+s*.39,.86,z-.29,.05,.79,.057);put(metal,x+s*.39,.77,z,.055,.06,.64)
   }
  }
 }
 // Keep the generic gameplay interaction position and walk-back path.
 put('#9b8270',0,.46,-2,2.4,.92,1.0);put('#d1bdab',0,.96,-2,2.52,.085,1.10)
 roomObstacles.push([0,-2,1.48,.78]);interactPos=[0,-1.15]
 put('#b7c1bd',-.57,1.34,-2.16,.68,.56,.10);put('#5e7380',-.57,1.34,-2.09,.61,.49,.032)
 put('#f4e9cd',.46,1.04,-1.79,.45,.045,.30)
 signPlane(furniture,'КАССЫ  /  БИЛЕТЫ',0,2.11,-5.82,3.88,.58,'#dfddd2','#334e62')
 signPlane(furniture,'ОТПРАВЛЕНИЕ  ·  ПРИБЫТИЕ',0,3.52,-5.84,7.96,.97,'#233447','#e8d596')
 for(let j=0;j<6;j++)signPlane(furniture,['МИНСК','ВИТЕБСК','БОРИСОВ','МОГИЛЁВ','ОРША','ИНФОРМАЦИЯ'][j],-3.1+(j%3)*3.1,2.75-Math.floor(j/3)*.40,-5.82,2.62,.31,'#263847','#ced6d8')
 put('#61564c',0,1.26,5.87,1.81,2.52,.13);put(m.glazing,0,1.55,5.78,1.53,1.72,.10)
 label(furniture,'ВЫХОД',0,2.9,5.7,'#3f6b51',1.72)
 shopkeeper=character(5,30);shopkeeper.position.set(0,.04,-3.27);furniture.add(shopkeeper)
 label(furniture,cast[5]+' · Station clerk',0,2.28,-3.15,'#2b4e65',2.52)
}
