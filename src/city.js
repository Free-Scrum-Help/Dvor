function seeded(n){return ()=>((n=(1664525*n+1013904223)>>>0)/4294967296)}
const canvas=document.querySelector('#world'),renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})
const mobileGraphics=matchMedia('(pointer:coarse)').matches||innerWidth<700
renderer.setPixelRatio(Math.min(devicePixelRatio,mobileGraphics?1.15:1.45));renderer.outputEncoding=T.sRGBEncoding;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12
let scene=new T.Scene(),camera=new T.PerspectiveCamera(59,1,.045,540)
let city=group(scene),room=group(scene),actors=group(scene),sun=new T.DirectionalLight(0xffedd1,.82),sky=new T.HemisphereLight(0xfffaff,0xb5aa9c,.84)
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;sun.castShadow=true;sun.shadow.mapSize.set(mobileGraphics?1024:2048,mobileGraphics?1024:2048);Object.assign(sun.shadow.camera,{left:-60,right:60,top:60,bottom:-60,near:1,far:300});sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.00035;sun.shadow.normalBias=.035;sun.shadow.radius=2;scene.add(sun.target);sun.position.set(85,130,47);scene.add(sun,sky)
const roomLights=group(scene);roomLights.visible=false;for(let x of [-3,0,3]){let l=new T.PointLight(0xffe7c2,.64,8,1.3);l.position.set(x,3.2,-.6);roomLights.add(l)}
scene.background=new T.Color('#c2d8e5');scene.fog=new T.FogExp2('#c2d8e5',.0049)
function resize(){let w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}
resize();addEventListener('resize',resize)
const ground=new T.Mesh(new T.BufferGeometry(),mat('#7c8352'));city.add(ground)
function texture(w,h,fn){let c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'));let t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t}
function facade(i){
 let color=['#e6dcc4','#c7c7bc','#deb393','#a8b9bc','#c1b9ac','#d1ad98'][i]
 let t=texture(512,512,c=>{
 c.fillStyle=color;c.fillRect(0,0,512,512)
 for(let k=0;k<4;k++){
 let x=k%2*256,y=(k>>1)*256,bal=(i+k)%4==0
 c.strokeStyle='#0002';c.lineWidth=3;c.strokeRect(x,y,256,256)
 c.fillStyle='#0003';c.fillRect(x+54,y+48,152,140)
 c.fillStyle='#edeae0';c.fillRect(x+51,y+42,152,139)
 c.fillStyle=['#517080','#738c96','#526978','#405461'][(k+i)%4];c.fillRect(x+59,y+49,136,125)
 c.fillStyle='#273b4955';c.fillRect(x+59,y+49,136,17)
 c.fillStyle='#e1e6df';c.fillRect(x+110,y+46,6,132);c.fillRect(x+58,y+85,138,4)
 c.fillStyle='#fff4';c.fillRect(x+62,y+51,17+k*4,121)
 c.fillStyle='#faf5ea';c.fillRect(x+46,y+179,162,7)
 if(bal){c.fillStyle='#0003';c.fillRect(x+19,y+192,222,50);c.fillStyle=i==0?'#688e90':'#a97359';c.fillRect(x+14,y+155,223,60);c.fillStyle='#ede4ce';c.fillRect(x+12,y+150,228,7);for(let u=0;u<7;u++)c.fillRect(x+18+u*35,y+155,2,61)}
 }
 })
 let emission=texture(512,512,c=>{
 c.fillStyle='black';c.fillRect(0,0,512,512)
 for(let k=0;k<4;k++){if((k+i*3)%3!==0)continue
 let x=k%2*256,y=(k>>1)*256
 c.fillStyle=k%2?'#ffbb68':'#e0994d';c.fillRect(x+59,y+49,136,125)
 c.fillStyle='#311e17';c.fillRect(x+110,y+46,6,132);c.fillRect(x+58,y+85,138,4)
 if((i+k)%4===0){c.fillStyle='black';c.fillRect(x+10,y+152,230,70)}
 }
 })
 return new T.MeshLambertMaterial({map:t,emissiveMap:emission,emissive:0xffffff,side:T.DoubleSide})
}
let mats=Array.from({length:6},(_,j)=>facade(j))
for(let c of ['#6c7273','#606568','#bfb9ac','#84a469','#5794a7','#514d48','#dcd8bf','#5c8349','#786049','#9db86d','#b2bd83'])mats.push(new T.MeshLambertMaterial({color:new T.Color(c).convertSRGBToLinear(),side:T.DoubleSide}))

// Materials are keyed by actual OSM use, with inferred types only where tags
// are absent. Each type has its own scale and fenestration.
const styleIds={}
function styleFacade(style,color,windowColor='#59717b'){
 let tex=texture(256,256,c=>{
  c.fillStyle=color;c.fillRect(0,0,256,256)
  let r=seeded(323+style.length)
  for(let i=0;i<2200;i++){c.fillStyle=i%2?'#00000009':'#ffffff09';c.fillRect(r()*256,r()*256,2+r()*13,1+r()*5)}
  if(['house','religious','college','station','public','church'].includes(style)){
   const brick=['house','college'].includes(style)
   if(brick)for(let y=0;y<256;y+=16){c.fillStyle='#efe4ca22';c.fillRect(0,y,256,1);for(let x=(y%32?16:0);x<256;x+=32)c.fillRect(x,y,1,16)}
   let arched=['religious','church','college','station'].includes(style)
   for(let x of [68,188]){
    c.fillStyle='#4b433b33';c.fillRect(x-35,65,70,122);c.fillStyle='#e7e2d2';c.fillRect(x-33,61,66,119)
    c.fillStyle=windowColor;if(arched){c.beginPath();c.arc(x,78,27,PI,TAU);c.fill();c.fillRect(x-27,78,54,94)}else c.fillRect(x-27,68,54,104)
    c.fillStyle='#e2ded1';c.fillRect(x-2,66,4,107);c.fillRect(x-27,118,54,4);c.fillRect(x-38,178,76,6)
    if(style==='house'){c.fillStyle='#bec6b2';c.fillRect(x-29,66,5,111)}
   }
   c.fillStyle='#716c62';c.fillRect(0,230,256,26)
  }else if(style==='garage'){
   c.fillStyle='#777b75';c.fillRect(20,34,216,216);for(let y=41;y<250;y+=17){c.fillStyle='#535b59';c.fillRect(20,y,216,2)}c.fillStyle='#343b3c';c.fillRect(120,34,3,216);c.fillRect(105,144,12,4);c.fillRect(140,144,12,4)
  }else if(style==='industrial'){
   c.fillStyle='#777b79';c.fillRect(0,6,256,14);c.fillRect(0,219,256,37)
   for(let x=10;x<250;x+=48){c.fillStyle='#a1b0ae';c.fillRect(x,57,38,86);c.fillStyle='#536471';c.fillRect(x+4,62,30,74);c.fillStyle='#d3d4c7';c.fillRect(x+18,60,2,78);c.fillRect(x+4,103,30,2)}
  }else{
   c.fillStyle='#384d5a';c.fillRect(9,43,238,167);for(let x=15;x<250;x+=58){c.fillStyle='#728e99';c.fillRect(x,47,51,158);c.fillStyle='#d5dad3';c.fillRect(x,43,4,167);c.fillRect(x,132,51,3)}
   c.fillStyle='#deded2';c.fillRect(0,11,256,23);c.fillRect(0,216,256,30)
  }
 })
 styleIds[style]=mats.length;mats.push(new T.MeshLambertMaterial({map:tex,side:T.DoubleSide}))
}
for(let [s,c,w] of [['house','#bda489','#536e80'],['garage','#ada698'],['industrial','#c2c6be'],['public','#e1d8c6'],['shop','#d4d0c3'],['religious','#ede5cd'],['church','#e2cfad'],['college','#eee0b9'],['station','#e8d9b4'],['bus','#b7c3ca'],['arena','#a6b8bf']])styleFacade(s,c,w)
const houseVariants=[styleIds.house];for(let i=0;i<2;i++){houseVariants.push(mats.length);mats.push(mats[styleIds.house].clone())}
function styleMaterial(style,id){return style==='apartment'?Math.abs(id)%6:style==='house'?houseVariants[Math.abs(id)%3]:styleIds[style]??styleIds.public}
function styleRoof(style){return style==='house'?14:style==='garage'||style==='industrial'?11:6}
const foundationMat=mats.length;mats.push(new T.MeshLambertMaterial({color:0x9a968b,side:T.DoubleSide}))
const blankWallMat=mats.length;mats.push(new T.MeshLambertMaterial({color:0xb8b3a5,side:T.DoubleSide}))
const roofMetalMat=mats.length;mats.push(new T.MeshLambertMaterial({color:0x65686a,side:T.DoubleSide}))
const roofTileMat=mats.length;mats.push(new T.MeshLambertMaterial({color:0x84634e,side:T.DoubleSide}))
const dirtMat=mats.length;mats.push(new T.MeshLambertMaterial({color:0x7c6e5a,side:T.DoubleSide}))
const sleeperMat=mats.length;mats.push(new T.MeshLambertMaterial({color:new T.Color('#5f4f41').convertSRGBToLinear(),side:T.DoubleSide}))
const contactMat=mats.length;mats.push(new T.MeshBasicMaterial({map:texture(8,64,c=>{let g=c.createLinearGradient(0,0,0,64);g.addColorStop(0,'#1b242500');g.addColorStop(.32,'#1b242510');g.addColorStop(1,'#1b24258f');c.fillStyle=g;c.fillRect(0,0,8,64)}),transparent:true,opacity:.75,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,toneMapped:false}))
function roofMaterial(style,id){return style==='house'?(Math.abs(id)%4===0?roofTileMat:roofMetalMat):roofMetalMat}
function facadeBays(style,L){return Math.max(1,Math.round(L/(style==='garage'?3.2:style==='industrial'?3.1:style==='apartment'?3.2:2.8)))}
function facadeRepeat(style,bays,levels){
 if(style==='apartment')return [bays/2,levels/2]
 if(style==='garage')return [bays,levels]
 if(['industrial','shop','bus','arena'].includes(style))return [bays/3,levels]
 return [bays/2,levels]
}
let shadowCentre=[Infinity,Infinity]
function updateCityShadow(x,z,force=false){
 if(!force&&dist(x-shadowCentre[0],z-shadowCentre[1])<21)return
 shadowCentre=[x,z];let y=terrainY(x,z),span=mobileGraphics?49:66
 sun.target.position.set(x,y,z);sun.position.set(x+65,y+105,z+38)
 Object.assign(sun.shadow.camera,{left:-span,right:span,top:span,bottom:-span});sun.shadow.camera.updateProjectionMatrix();renderer.shadowMap.needsUpdate=true
}
const grid=new Map(),loaded=new Map(),cell=100,cellId=(x,z)=>Math.floor(x/cell)*10000+Math.floor(z/cell)
// Heights the map doesn't know, or gives with the steeple on
const TALL={62116482:9.3,62116447:4.2,96989156:8.4,96989169:3.7,99725785:7.4,102853426:9,101366042:8.2,100792351:9.2,96989150:7.4,96618154:6.2,62297519:9.3}
let worldRows,major=[],footpaths=[],buildingsById=new Map()
function indexWorld(rows){
 worldRows=rows
 for(let [ri,row] of rows.entries()){
  if(row[0]==='b'){buildingsById.set(row[3],row);row.style=cityDetail.styles[row[3]]||'public';row.realName=cityDetail.names[row[3]]||'';row[1]=TALL[row[3]]??cityDetail.heights[row[3]]??row[1]}else if(cityDetail.roads[ri]) [row.realName,row.roadType]=cityDetail.roads[ri]
  let [k,h,p,b]=row,x=Infinity,y=Infinity,X=-Infinity,Y=-Infinity
  for(let a of p){x=Math.min(x,a[0]);X=Math.max(X,a[0]);y=Math.min(y,a[1]);Y=Math.max(Y,a[1])}
  row.push(x,y,X,Y)
  if(k=='r'&&h>=7)major.push(row)
  for(let i=Math.floor(x/cell);i<=Math.floor(X/cell);i++)for(let j=Math.floor(y/cell);j<=Math.floor(Y/cell);j++){
   let key=i*10000+j;if(!grid.has(key))grid.set(key,[]);grid.get(key).push(row)
  }
 }
}
function inside(x,z,p){let inPoly=false;for(let i=0,j=p.length-1;i<p.length;j=i++){let a=p[i],b=p[j];if((a[1]>z)!=(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])inPoly=!inPoly}return inPoly}
function nearLine(x,z,p,d){for(let j=1;j<p.length;j++){let [a,b]=p[j-1],u=p[j][0]-a,v=p[j][1]-b,f=Math.min(1,Math.max(0,((x-a)*u+(z-b)*v)/(u*u+v*v||1)));if((x-a-u*f)**2+(z-b-v*f)**2<d*d)return true}return false}
function blocked(x,z,height=0,buildOnly=false){
 if(stationTrainObstacle(x,z)&&(!buildOnly||height<terrainY(x,z)+3.95))return true
 let rows=grid.get(cellId(x,z))||[],wet=false
 for(let row of rows){let [k,h,p,b,l,t,r,d]=row
 if(x<l||z<t||x>r||z>d)continue
 if(k=='b'&&(!buildOnly||h+foundation(row)>height)&&inside(x,z,p))return true
 if(!buildOnly&&k=='w'&&inside(x,z,p)&&!b.some(q=>inside(x,z,q)))wet=true
 }
 if(wet)return !rows.some(([k,h,p])=>(k=='r'||k=='p')&&nearLine(x,z,p,h/2+.5))
 return false
}
// The station draws its own rails in more detail (src/station.js)
function nearStation(x,z){let [a,b]=stationLocal(x,z);return a>-190&&a<190&&Math.abs(b)<62}
function stream(x,z){
 let wanted=new Set(),parts=Array.from(mats,()=>[[],[]])
 for(let a=Math.floor(x/100)-3;a<=Math.floor(x/100)+3;a++)for(let b=Math.floor(z/100)-3;b<=Math.floor(z/100)+3;b++)for(let q of grid.get(a*10000+b)||[])wanted.add(q)
 function tri(m,a,b,c){parts[m][0].push(...a,...b,...c);if(m===roofMetalMat||m===roofTileMat||seamed.has(m))for(let p of [a,b,c])parts[m][1].push(p[0]/3,p[2]/3);else if(m!==dirtMat&&(m<6||m>=17))parts[m][1].push(0,0,1,0,1,1)}
 function quad(m,a,b,c,d,u=1,v=1,U=0,V=0){parts[m][0].push(...a,...b,...c,...a,...c,...d);if(m===roofMetalMat||m===roofTileMat||seamed.has(m)){for(let p of [a,b,c,a,c,d])parts[m][1].push(p[0]/3,p[2]/3)}else if(m!==dirtMat&&(m<6||m>=17))parts[m][1].push(U,V,U+u,V,U+u,V+v,U,V,U+u,V+v,U,V+v)}
 let trees=[]
 function tree(a,b,s){trees.push([a,b,s])}
 footpaths=[]
 for(let row of wanted){
 let [k,h,p,b,l,t,r,d]=row,style=row.style,base=k==='b'?foundation(row):0
 if(k=='r'||k=='p'||k=='t'){
  // The two sides of a strip meet at every bend. tools/streets.py does the same sum to find the gaps that are left
  if(k!=='p'){let q=[p[0]];for(let i=1;i<p.length;i++)if(dist(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1])>.05)q.push(p[i]);p=q}
  let way=[];if(k!=='p')for(let i=1;i<p.length;i++){let u=p[i][0]-p[i-1][0],v=p[i][1]-p[i-1][1],L=Math.hypot(u,v);way.push([-v/L,u/L])}
  let meet=p.map((_,i)=>{let a=way[i-1]||way[0],b=way[i]||way[i-1];if(!a)return;let x=a[0]+b[0],z=a[1]+b[1],L=x*x+z*z;return L>.9?[x*2/L,z*2/L]:null})
  for(let i=1;i<p.length;i++){
   let [a,c]=p[i-1],[e,f]=p[i],u=e-a,v=f-c,L=Math.hypot(u,v);if(L<.05)continue
   if(k==='p'){if(L>7&&Math.hypot(a-x,c-z)<92)footpaths.push([a,c,e,f,L]);continue}
   let y=k=='r'?.048:.053,from=meet[i-1]||way[i-1],to=meet[i]||way[i-1],half=h/2
   let count=Math.max(1,Math.ceil(L/7)),m=k==='r'?(row.roadType==='track'?dirtMat:7):11
   const pt=(q,n,Y)=>{let X=a+u*q+(from[0]+(to[0]-from[0])*q)*n*half,Z=c+v*q+(from[1]+(to[1]-from[1])*q)*n*half;return [X,terrainY(X,Z)+Y,Z]}
   for(let j=0;j<count;j++){
    let q=j/count,Q=(j+1)/count
    if(k==='r')quad(m,pt(q,1,y),pt(Q,1,y),pt(Q,-1,y),pt(q,-1,y))
    if(k==='r'&&h>=7&&row.roadType!=='residential'&&row.roadType!=='unclassified')quad(12,pt(q,0,.063),pt(q+(Q-q)*.44,0,.063),pt(q+(Q-q)*.44,.032,.063),pt(q,.032,.063))
    if(k==='t'&&Math.hypot(a+u*(q+Q)/2-x,c+v*(q+Q)/2-z)<(mobileGraphics?80:170)&&!nearStation(a+u*q,c+v*q)){
     // Close to: a bank of stones, sleepers lying in it and rails standing on them. Over a road, only the rails show
     let X=a+u*(q+Q)/2,Z=c+v*(q+Q)/2,over=(grid.get(cellId(X,Z))||[]).some(o=>o[0]==='r'&&nearLine(X,Z,o[2],o[1]/2+1)),R=over?.075:.17,D=1/half
     if(!over){quad(m,pt(q,1,.075),pt(Q,1,.075),pt(Q,-1,.075),pt(q,-1,.075));for(let s of [-1,1])quad(m,pt(q,s,.075),pt(Q,s,.075),pt(Q,s*1.5,-.06),pt(q,s*1.5,-.06))
      for(let r=Math.ceil(q*L/.62)*.62/L;r<Q-.2/L;r+=.62/L){let e=r+.22/L;quad(sleeperMat,pt(r,-.98,.118),pt(e,-.98,.118),pt(e,.98,.118),pt(r,.98,.118));for(let t of [r,e])quad(sleeperMat,pt(t,-.98,.05),pt(t,-.98,.118),pt(t,.98,.118),pt(t,.98,.05))}}
     for(let s of [-.76,.76]){let A=(s-.036)*D,B=(s+.036)*D;quad(6,pt(q,A,R),pt(Q,A,R),pt(Q,B,R),pt(q,B,R));for(let o of [A,B])quad(6,pt(q,o,.03),pt(Q,o,.03),pt(Q,o,R),pt(q,o,R))}
     continue
    }
    if(k==='t'){
     quad(m,pt(q,1,y),pt(Q,1,y),pt(Q,-1,y),pt(q,-1,y))
     for(let side of [-.56,.56])quad(6,pt(q,side,.119),pt(Q,side,.119),pt(Q,side+.065,.119),pt(q,side+.065,.119))
     for(let j2=0;j2<Math.ceil(L/count/1.1);j2++){let r=q+j2*1.1/L;if(r>=Q)break;quad(14,pt(r,-.94,.085),pt(Math.min(Q,r+.2/L),-.94,.085),pt(Math.min(Q,r+.2/L),.94,.085),pt(r,.94,.085))}
    }
    if(b===1&&k==='r')for(let side of [-1,1])quad(6,pt(q,side,.36),pt(Q,side,.36),pt(Q,side,.05),pt(q,side,.05))
   }
  }continue
 }
 if(k==='b'&&(style==='station'||stationKiosk(b)))continue
 let hole=k=='b'?[]:b,coords=p.flat(),indices=[]
 for(let ring of hole){indices.push(coords.length/2);for(let q of ring)coords.push(...q)}
 let e=k==='g'||k==='b'&&raiseRoof(tri,quad,row,base+h)?[]:earcut(coords,indices),top=k==='b'?base+h:.16
 function waterTri(a,b,c,depth=0){
  if(Math.min(a[0],b[0],c[0])>x+480||Math.max(a[0],b[0],c[0])<x-480||Math.min(a[1],b[1],c[1])>z+480||Math.max(a[1],b[1],c[1])<z-480)return
  let d=[dist(a[0]-b[0],a[1]-b[1]),dist(b[0]-c[0],b[1]-c[1]),dist(c[0]-a[0],c[1]-a[1])],i=d.indexOf(Math.max(...d))
  if(d[i]>14&&depth<22){let v=[a,b,c],p=v[i],q=v[(i+1)%3],r=v[(i+2)%3],mid=[(p[0]+q[0])/2,(p[1]+q[1])/2];waterTri(p,mid,r,depth+1);waterTri(mid,q,r,depth+1);return}
  tri(10,...[a,b,c].map(([X,Z])=>[X,terrainY(X,Z)+.024,Z]))
 }
 for(let i=0;i<e.length;i+=3){let a=e[i]*2,c=e[i+1]*2,f=e[i+2]*2;
  if(k==='b')tri(roofMaterial(style,b),[coords[a],top,coords[a+1]],[coords[c],top,coords[c+1]],[coords[f],top,coords[f+1]])
  else waterTri([coords[a],coords[a+1]],[coords[c],coords[c+1]],[coords[f],coords[f+1]])
 }
 if(k=='b'){
 // Gabled roofs for compact rectangular low-rise residential buildings.
 if(p.length===5&&style==='house'){
 let pts=p.slice(0,4),E=pts.map((a,i)=>dist(a[0]-pts[(i+1)%4][0],a[1]-pts[(i+1)%4][1]))
 if(Math.min(...E)>3&&Math.max(...E)<24&&Math.min(...E)*Math.max(...E)>38){
 let j=E[0]>=E[1]?0:1,A=pts[j],B=pts[(j+1)%4],C=pts[(j+2)%4],D=pts[(j+3)%4]
 let r1=[(A[0]+D[0])/2,top+Math.min(E[(j+1)%4]*.28,2.4),(A[1]+D[1])/2],r2=[(B[0]+C[0])/2,r1[1],(B[1]+C[1])/2]
 let a=[A[0],top,A[1]],b=[B[0],top,B[1]],c=[C[0],top,C[1]],d=[D[0],top,D[1]]
 quad(roofMaterial(style,row[3]),a,b,r2,r1);quad(roofMaterial(style,row[3]),d,c,r2,r1);tri(blankWallMat,a,d,r1);tri(blankWallMat,b,c,r2)
 }}
 for(let j=1;j<p.length;j++){
   let [a,c]=p[j-1],[u,v]=p[j],L=Math.hypot(a-u,c-v)
   if(L<.02)continue
   const first=base+plinthHeight(row),bottom=row.groundLow-.32,levels=buildingLevels(row),bays=facadeBays(style,L)
   const [U,V]=facadeRepeat(style,bays,levels)
   // Windowless foundation down to below the lowest terrace; every window
   // sits on a horizontal storey band above the highest sampled ground.
   quad(foundationMat,[a,bottom,c],[u,bottom,v],[u,first,v],[a,first,c],L/3,Math.max(.3,(first-bottom)/2.3))
   if(wallsOf(row).kind)raiseWall(quad,row,a,c,u,v,L,first,top)
   else quad(L<1.6||h<1.8?blankWallMat:styleMaterial(style,b),[a,first,c],[u,first,v],[u,top,v],[a,top,c],U,V)
   // Real-time ambient grounding along the wall even away from sun shadows.
   if(dist((a+u)/2-x,(c+v)/2-z)<145){
    let nx=-(v-c)/L,nz=(u-a)/L
    if(inside((a+u)/2+nx*.12,(c+v)/2+nz*.12,p)){nx=-nx;nz=-nz}
    let n=Math.max(1,Math.ceil(L/4))
    const pt=(q,o)=>{let X=a+(u-a)*q+nx*o,Z=c+(v-c)*q+nz*o;return [X,Math.max(terrainY(X,Z),renderedTerrainY(X,Z))+.077,Z]}
    if(style!=='house'&&style!=='garage'){let e=.86/L,lip=(q,o,t)=>{let X=a+(u-a)*q+nx*o,Z=c+(v-c)*q+nz*o,Y=Math.max(terrainY(X,Z),renderedTerrainY(X,Z));return [X,Y+t,Z]}
     for(let i=0;i<n;i++){let A=i?i/n:-e,B=i<n-1?(i+1)/n:1+e;quad(8,lip(A,0,.062),lip(B,0,.062),lip(B,.86,.030),lip(A,.86,.030));quad(8,lip(A,.86,.030),lip(B,.86,.030),lip(B,.87,-.05),lip(A,.87,-.05))}}
    for(let i=0;i<n;i++)quad(contactMat,pt(i/n,.015),pt((i+1)/n,.015),pt((i+1)/n,.84),pt(i/n,.84))
   }
  }
 }else if(k=='g'){
 let seed=Math.abs(Math.round(l*91+t*73)),rand=()=>((seed=seed*16807%2147483647)/2147483647)
 for(let j=0;j<Math.min(80,Math.ceil((r-l)*(d-t)/90));j++){let a=l+(r-l)*rand(),c=t+(d-t)*rand();if(Math.abs(a-x)<320&&Math.abs(c-z)<320&&inside(a,c,p)&&!hole.some(q=>inside(a,c,q))&&!blocked(a,c)&&!P.venues.some(q=>Math.hypot(q[0]-a,q[1]-c)<8))tree(a,c,1.5+rand()*1.45)}
 }
 }
 for(let m of loaded.values()){city.remove(m);m.geometry.dispose()}loaded.clear()
 parts.forEach(([p,u],j)=>{if(!p.length)return;let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));if([7,8,9,10,11,dirtMat].includes(j)){
 let tile=j===10?18:j===9?7:j===8||j===11||j===dirtMat?3:6
 for(let i=0;i<p.length;i+=3)u.push(p[i]/tile,p[i+2]/tile)
 }
 if(u.length)g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.computeVertexNormals();let mesh=new T.Mesh(g,mats[j]);mesh.castShadow=(j<7||j>=13)&&j!==contactMat;mesh.receiveShadow=j!==contactMat;mesh.renderOrder=j===contactMat?2:0;city.add(mesh);loaded.set(j,mesh)})
 raiseStreets(x,z);landscape(wanted,x,z,trees);refreshLandmarks(wanted,x,z);rebuildGround(x,z);refreshStreet(x,z);addStreetLife(x,z);ground.receiveShadow=true;updateCityShadow(x,z,true);roomLights.visible=false;renderer.shadowMap.needsUpdate=true
}
