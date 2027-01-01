// All world-space texture scales are in metres.
const photos={},surfaces={},streetDetail=group(city),fleet=group(city)
let skyDome,traffic=[],rain,elapsed=0
function tiled(name,u,v,col='#ffffff'){
 let key=[name,u,v,col].join()
 if(!surfaces[key]){
 let map=photos[name].clone();map.repeat.set(u,v);map.needsUpdate=true
 surfaces[key]=new T.MeshLambertMaterial({map,color:new T.Color(col).convertSRGBToLinear(),side:T.DoubleSide})
 }
 return surfaces[key]
}
async function loadSurfaces(){
 let loader=new T.TextureLoader()
 await Promise.all(Object.entries(photoURLs).map(async([name,url])=>{
 let a=await loader.loadAsync(url);a.encoding=T.sRGBEncoding;a.anisotropy=4;a.wrapS=a.wrapT=T.RepeatWrapping;photos[name]=a
 }))
 ground.material=tiled('grass_ground',1,1,'#c7ccae');ground.material.vertexColors=true;ground.material.needsUpdate=true
 mats[foundationMat]=tiled('concrete_wall_004',1,1,'#e1ded4')
 mats[blankWallMat]=tiled('plastered_wall_02',1,1,'#d7cdb5')
 function roofTexture(tile){
  return texture(512,512,c=>{
   let R=seeded(tile?487:610),base=tile?'#795949':'#626c71'
   c.fillStyle=base;c.fillRect(0,0,512,512)
   for(let i=0;i<9000;i++){c.fillStyle=i%3?'#131a2210':'#e9dfcf16';c.fillRect(R()*512,R()*512,1+R()*7,1+R()*3)}
   if(tile){for(let y=0;y<512;y+=32){c.fillStyle='#25242a6c';c.fillRect(0,y,512,3);c.fillStyle='#c3977355';c.fillRect(0,y+3,512,2);for(let x=(y%64?16:-16);x<512;x+=32){c.fillStyle='#28232b44';c.fillRect(x,y+3,2,29)}}}
   else for(let x=0;x<512;x+=32){c.fillStyle='#2d343b77';c.fillRect(x,0,3,512);c.fillStyle='#bfccd040';c.fillRect(x+3,0,2,512)}
  })
 }
 mats[roofMetalMat]=new T.MeshLambertMaterial({map:roofTexture(false),side:T.DoubleSide})
 mats[roofTileMat]=new T.MeshLambertMaterial({map:roofTexture(true),side:T.DoubleSide})
 leafMat.map=photos.autumn_foliage;leafMat.alphaTest=.42;leafMat.needsUpdate=true
 barkMat.map=photos.bark_brown_01;barkMat.color.set(0xffffff);barkMat.needsUpdate=true
 mats[7]=tiled('asphalt_02',1,1,'#c4c3c5')
 mats[8]=tiled('concrete_pavement',1,1,'#eee9da')
 mats[9]=tiled('grass_ground',1,1,'#dfd6af')
 for(let i=0;i<6;i++){
 let c=mats[i].map.image.getContext('2d'),im=photos.orsha_facades.image,quad=[0,3,1,3,0,2][i],w=im.width/2,h=im.height/2
 c.drawImage(im,(quad%2)*w,Math.floor(quad/2)*h,w,h,0,0,512,512)
 if(i===1||i===4){c.fillStyle=i===1?'#bed5dc26':'#e3cc9d20';c.fillRect(0,0,512,512)}
 mats[i].map.needsUpdate=true
 }
 function photoPanel(index,atlas,quad,half=null,tint=null){
  let im=photos[atlas].image,w=im.width/2,h=im.height/2
  mats[index].map=texture(512,512,c=>{
   c.drawImage(im,(quad%2)*w,Math.floor(quad/2)*h+(half===null?0:half*h/2),w,half===null?h:h/2,0,0,512,512)
   if(tint){c.fillStyle=tint;c.fillRect(0,0,512,512)}
  });mats[index].needsUpdate=true
 }
 for(let [style,q] of [['house',0],['garage',1],['industrial',2],['shop',3],['bus',3],['arena',3]])photoPanel(styleIds[style],'orsha_street_facades',q)
 photoPanel(houseVariants[1],'orsha_facades',2,1,'#88603c16')
 photoPanel(houseVariants[2],'orsha_facades',1,0,'#e4d7b01c')
 photoPanel(styleIds.public,'orsha_facades',1,1)
 const atmosphere=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{dusk:{value:1}},
 vertexShader:`varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
 fragmentShader:`varying vec3 dir; uniform float dusk;
 float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float noise(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x),u.y);}
 void main(){vec3 d=normalize(dir);float h=max(d.y,0.);vec3 horizon=mix(vec3(.76,.80,.83),vec3(.56,.58,.64),dusk), zenith=mix(vec3(.26,.49,.70),vec3(.12,.22,.40),dusk);vec3 col=mix(horizon,zenith,pow(h,.52));float sun=pow(max(dot(d,normalize(vec3(.74,.14,-.65))),0.),11.);col=mix(col,mix(vec3(1.,.88,.67),vec3(.97,.60,.32),dusk),sun*.75);vec2 uv=d.xz/(h+.18)*2.6;float f=noise(uv)*.52+noise(uv*2.1)*.26+noise(uv*4.5)*.13+noise(uv*8.8)*.065;float cloud=smoothstep(.53,.74,f)*smoothstep(.03,.26,h)*.71;col=mix(col,mix(vec3(.88,.91,.94),vec3(.88,.72,.66),dusk),cloud);gl_FragColor=vec4(col,1.);}`})
 skyDome=shape(city,new T.SphereGeometry(423,52,26),atmosphere,0,0,0,1,1,1)
 skyDome.renderOrder=-5;skyDome.rotation.y=-1.2
 let water=texture(256,256,c=>{let r=seeded(592);c.fillStyle='#597e91';c.fillRect(0,0,256,256)
 for(let j=0;j<1700;j++){let x=r()*256,y=r()*256;c.strokeStyle=j%3?'#c1d8d31a':'#253a4c26';c.lineWidth=.5+r()*1.6;c.beginPath();c.moveTo(x,y);c.lineTo(x+3+r()*22,y+r()*1.8);c.stroke()}})
 mats[10]=new T.MeshLambertMaterial({map:water,color:0xffffff,side:T.DoubleSide})
 yard.traverse(m=>{if(!m.isMesh)return
 if(m.material===mat(brick))m.material=tiled('red_brick',1.8,2.1)
 else if(m.material===mat(stone))m.material=tiled('concrete_wall_004',1,.5)
 })
}
const grove=group(city),branches=new T.CylinderGeometry(.5,1,1,7),twig=new T.PlaneGeometry(1,1)
function leafAtlas(){
 return texture(512,512,c=>{
 let rand=seeded(204)
 function sprig(x,y,angle,len,w,n){
 let X=x+Math.cos(angle)*len,Y=y+Math.sin(angle)*len
 c.strokeStyle='#635742';c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
 if(n>0)for(let i=-1;i<=1;i++)sprig(X,Y,angle+i*.64+.35*(rand()-.5),len*(.57+rand()*.2),w*.59,n-1)
 if(n<=2)for(let j=0;j<22;j++){
 let a=X+rand()*48-24,b=Y+rand()*48-24
 c.fillStyle=['#fff1ba','#e5be7c','#fff5d4','#af9364','#9d813e'][Math.floor(rand()*5)]
 c.beginPath();c.ellipse(a,b,2+rand()*4,5+rand()*5,rand()*PI,0,TAU);c.fill()
 }
 }
 for(let i=-2;i<=2;i++)sprig(256,471,-PI/2+i*.297,132,7,4)
 c.globalCompositeOperation='destination-in';let fade=c.createRadialGradient(256,240,155,256,240,250);fade.addColorStop(0,'#fff');fade.addColorStop(1,'#fff0');c.fillStyle=fade;c.fillRect(0,0,512,512)
 })
}
const leafMat=new T.MeshLambertMaterial({map:leafAtlas(),side:T.DoubleSide,alphaTest:.51})
const barkMat=new T.MeshLambertMaterial({color:0x695543})
const solidMat=new T.MeshLambertMaterial({color:0xffffff})
const tmpObj=new T.Object3D()
function instance(set,x,y,z,w,h,d,ry,rx,rz,color){
 tmpObj.position.set(x,y,z);tmpObj.scale.set(w,h,d);tmpObj.rotation.set(rx,ry,rz,'YXZ');tmpObj.updateMatrix()
 set.push([tmpObj.matrix.clone(),color])
}
function batch(parent,geo,material,rows,cast=true){
 if(!rows.length)return
 let obj=new T.InstancedMesh(geo,material,rows.length)
 rows.forEach(([mx,col],i)=>{obj.setMatrixAt(i,mx);obj.setColorAt(i,new T.Color(col).convertSRGBToLinear())})
 obj.receiveShadow=true;obj.castShadow=cast;obj.frustumCulled=false;parent.add(obj)
}
function release(g){g.children.forEach(o=>{if(o.isInstancedMesh)o.dispose()});g.clear()}
function landscape(wanted,x,z,trees){
 release(grove);release(streetDetail)
 let wood=[],leaves=[],facades=[],poles=[],cars=[]
 function grow(a,b,h,seed){
 if(inCourt(a,b)||inStationIsland(a,b)||dist(a-x,b-z)>330||onPaving(a,b,.45))return
 let R=seeded(seed),tone=['#f1e4c3','#b7c8a9','#e9d8b8','#d8b089','#c6bd92','#e9e0ca'][Math.floor(R()*6)]
 let base=terrainY(a,b);instance(wood,a,base+h*.39,b,.029*h,h*.78,.031*h,0,.024,.025,'#e7ded2')
 let near=dist(a-x,b-z)<75
 for(let j=0;j<(near?12:5);j++){
 let angle=j*2.4+R()*.47,r=h*(.055+R()*.20),u=Math.sin(angle),v=Math.cos(angle),top=h*(.53+R()*.37)
 if(near&&j%2===0)instance(wood,a+u*r*.46,base+top-h*.12,b+v*r*.46,.007*h,Math.hypot(r,h*.24),.007*h,angle,Math.atan2(r,h*.24),0,'#c7b9a2')
 for(let k=0;k<2;k++)instance(leaves,a+r*u,base+top,b+r*v,h*.46,h*.48,1,angle+k*1.88,R()*.7-.35,(R()-.5)*1.3,tone)
 }
 }
 for(let [a,b,s] of trees.slice(0,260))grow(a,b,4.3+s*1.45,Math.abs(Math.floor(a*12+b*53)))
 let R=seeded(206)
 for(let j=0;j<19;j++)grow(yard.position.x+j*2.75-23,yard.position.z+(j%2?1:-1)*(6+R()*3),6+R()*5,j*1934)
 let count=0
 for(let [a,b,c,d,L] of footpaths){
 if(count>50)break
 let u=(a+c)/2+(d-b)*2.5/L,v=(b+d)/2-(c-a)*2.5/L
 if(blocked(u,v)||dist(u-yard.position.x,v-yard.position.z)<25||P.venues.some(p=>dist(p[0]-u,p[1]-v)<9))continue
 if(R()<.61){grow(u,v,5+R()*4,Math.abs(Math.round(u*53+v)));count++}
 }
 for(let row of wanted){
 let [kind,h,p,id,l,t,r,d]=row
 if(kind==='r'&&h>=7&&id===0){
 for(let i=1;i<p.length&&cars.length<60;i++){
 let [a,b]=p[i-1],[u,v]=p[i],L=dist(u-a,v-b)
 if(L<18||dist((a+u)/2-x,(b+v)/2-z)>160)continue
 cars.push([a,b,u,v,L,h])
 }
 }
 if(kind!='b'||row.style==='station'||stationKiosk(id)||r<x-120||l>x+120||d<z-120||t>z+120)continue
 let base=foundation(row),plinth=plinthHeight(row),levels=buildingLevels(row),dy=(h-plinth)/levels
 for(let i=1;i<p.length;i++){
 let [a,b]=p[i-1],[u,v]=p[i],L=dist(u-a,v-b)
 if(L<3.4)continue
 let dx=(u-a)/L,dz=(v-b)/L,nx=-dz,nz=dx,angle=-Math.atan2(dz,dx)
 if(inside((a+u)/2+nx*.1,(b+v)/2+nz*.1,p)){nx=-nx;nz=-nz}
 function block(s,y,n,w,H,D,col){instance(facades,a+dx*s+nx*n,base+y,b+dz*s+nz*n,w,H,D,angle,0,0,col)}
 block(L/2,plinth+.02,.035,L,.085,.12,'#b3a99b')
 // Tall exposed retaining plinths receive small ventilation grilles, never
 // below ground; sample the entire width independently for each opening.
 if(row.style==='apartment'&&dist((a+u)/2-x,(b+v)/2-z)<85){
  let n=Math.max(1,Math.floor(L/4.5))
  for(let j=0;j<n;j++){
   let m=(j+.5)*L/n,max=-Infinity
   for(let delta of [-.65,-.325,0,.325,.65]){let X=a+dx*(m+delta)+nx*.09,Z=b+dz*(m+delta)+nz*.09;max=Math.max(max,terrainY(X,Z),renderedTerrainY(X,Z))}
   let y=max-base+1.23
   if(y+.34>plinth-.24)continue
   block(m,y,.035,1.22,.57,.11,'#767a78')
   block(m,y,.096,1.04,.43,.042,'#3b4548')
   for(let k=-2;k<=2;k++)block(m+k*.18,y,.128,.045,.43,.035,'#8e9491')
  }
 }

 if(row.style!=='house')block(L/2,h+.055,.05,L+.13,.16,.24,'#aaa9a1')
 if(L<4.2||dist((a+u)/2-x,(b+v)/2-z)>88)continue
 if(h>4.5&&row.style!=='garage')block(.22,(plinth+h)/2,.095,.082,h-plinth,.095,'#767a78')
 wallDetail(block,row,L,plinth,levels,dy,h,m=>dist(a+dx*m-x,b+dz*m-z)<76)
 }
 // Chimneys along the ridge, and the lift's engine room on a tall block
 let mx=(l+r)/2,mz=(t+d)/2,q=wallsOf(row);if(row.ridge&&q.kind!=='house'){let c=row.hip.ring,e=0;for(let i=1;i<c.length;i++)if(dist(c[i][0]-c[i-1][0],c[i][1]-c[i-1][1])>dist(c[e+1<c.length?e+1:0][0]-c[e][0],c[e+1<c.length?e+1:0][1]-c[e][1]))e=i-1
 let A=c[e],B=c[(e+1)%c.length],L=dist(A[0]-B[0],A[1]-B[1]),n=Math.min(6,Math.floor(L/9));for(let i=0;i<n;i++){let f=(i+.5)/n;instance(facades,A[0]+(B[0]-A[0])*f,row.ridge+.35,A[1]+(B[1]-A[1])*f,1.5,1.3,.62,-Math.atan2(B[1]-A[1],B[0]-A[0]),0,0,q.roof==='green'?'#8f8c86':'#8d5546')}}
 else if(levels>=8){let e=0;for(let i=1;i<p.length;i++)if(dist(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1])>dist(p[e+1][0]-p[e][0],p[e+1][1]-p[e][1]))e=i-1
 let A=p[e],B=p[e+1],L=dist(A[0]-B[0],A[1]-B[1]),dx=(B[0]-A[0])/L,dz=(B[1]-A[1])/L,s=inside((A[0]+B[0])/2-dz*3,(A[1]+B[1])/2+dx*3,p)?1:-1;for(let m=12;m<L-4;m+=25)instance(facades,A[0]+dx*m-dz*6*s,base+h+1.25,A[1]+dz*m+dx*6*s,5.4,2.5,3.6,-Math.atan2(dz,dx),0,0,'#b5b2aa')}
 }
 batch(grove,branches,barkMat,wood);batch(grove,twig,leafMat,leaves);batch(streetDetail,cube,solidMat,facades)
 streetCars(cars);renderer.shadowMap.needsUpdate=true
}
let lanes=[]
function streetCars(segments){
 fleet.clear();traffic=[];lanes=segments
 let R=seeded(837)
 for(let i=0;i<Math.min(segments.length,21);i++){
 let [a,b,u,v,L,wide]=segments[i],dx=(u-a)/L,dz=(v-b)/L,g=group(fleet),col=['#526173','#424246','#983d30','#aea999','#e2dfd4','#29383c','#37544e'][i%7]
 let moving=i%3===0&&L>35,offset=moving?1.54:Math.max(3.02,wide/2-1.08)
 g.rotation.y=Math.atan2(dx,dz)
 box(g,col,0,.56,0,1.78,.5,4.23)
 box(g,col,0,.82,0,1.75,.18,4.08)
 box(g,'#202d35',0,1.145,-.24,1.57,.53,2.44)
 box(g,col,0,1.423,-.24,1.55,.087,2.39)
 for(let s of [-1,1]){
 box(g,col,s*.79,1.13,-.24,.051,.52,.09)
 box(g,'#202329',0,.4,s*2.098,1.76,.155,.105)
 for(let k of [-1,1]){
 shape(g,new T.CylinderGeometry(.32,.32,.21,12),'#212126',s*.838,.36,k*1.35,1,1,1).rotation.z=PI/2
 shape(g,new T.CylinderGeometry(.188,.188,.224,12),'#898e90',s*.844,.36,k*1.35,1,1,1).rotation.z=PI/2
 box(g,k>0?'#fff3d2':'#b81c10',s*.613,.707,k*2.12,.42,.17,.05)
 }
 }
 box(g,'#ccccbc',0,.625,2.119,.51,.116,.036)
 shadow(g,0,0,1.38).scale.set(1.35,2.56,1)
 // Parked against the kerb, or with two wheels up on it where the street is narrow; never across a turning or a crossing
 let distance,X,Z,fits=false;for(let n=0;n<8&&!fits;n++){distance=3+R()*(L-6);X=a+dx*distance-dz*offset;Z=b+dz*distance+dx*offset;fits=moving||[-3.4,0,3.4].every(s=>{let x=X+dx*s-dz*1.5,z=Z+dz*s+dx*1.5,k=underfoot(x,z);return k.k!=='road'&&k.y<.22&&!postNear(X+dx*s*.7-dz*.6,Z+dz*s*.7+dx*.6,1)&&!zebraNear(x,z,5.5)})}
 if(!fits){fleet.remove(g);continue}
 settle(g,X,Z,g.rotation.y)
 if(moving)traffic.push({g,a,b,dx,dz,L,distance})
 }
}
function outsideLife(t,dt){
 if(indoors>=0)return
 skyDome.position.set(px,terrainY(px,pz)-19,pz);skyDome.material.uniforms.dusk.value=state.evening?1:0
 for(let q of traffic){
 let ahead=(x,z)=>{let u=x-q.g.position.x,v=z-q.g.position.z,f=u*q.dx+v*q.dz;return f>0&&f<9&&Math.abs(u*q.dz-v*q.dx)<2.2}
 let stop=ahead(px,pz)||fleet.children.some(g=>g!==q.g&&ahead(g.position.x,g.position.z));q.pace=(q.pace??7.5)+((stop?0:7.5)-(q.pace??7.5))*(1-Math.exp(-(stop?5:1.4)*dt));q.distance+=dt*q.pace
 if(q.distance>q.L){
 let ex=q.a+q.dx*q.L,ez=q.b+q.dz*q.L,next=[]
 for(let [a,b,u,v,L] of lanes){if(L<4)continue;for(let [x,z,X,Z] of [[a,b,u,v],[u,v,a,b]])if((x-ex)**2+(z-ez)**2<1){let dx=(X-x)/L,dz=(Z-z)/L,c=dx*q.dx+dz*q.dz;if(c>-.5)next.push([c,x,z,dx,dz,L])}}
 next.sort((a,b)=>b[0]-a[0]);let n=next[Math.floor(Math.random()*Math.min(2,next.length))]
 if(n)[,q.a,q.b,q.dx,q.dz,q.L]=n;else{q.a=ex;q.b=ez;q.dx=-q.dx;q.dz=-q.dz}
 q.distance=0
 }
 let X=q.a+q.dx*q.distance-q.dz*1.54,Z=q.b+q.dz*q.distance+q.dx*1.54,k=1-Math.exp(-5*dt),p=q.g.position,d=Math.atan2(q.dx,q.dz)-q.g.rotation.y;settle(q.g,p.x+(X-p.x)*Math.min(1,k*2),p.z+(Z-p.z)*Math.min(1,k*2),q.g.rotation.y+Math.atan2(Math.sin(d),Math.cos(d))*k,dt)
 }
}
function furnishRoom(v){
 const k=v%6,n=Math.floor(v/6),m=colors[k],plank=tiled('wood_floor',3,4),wall=tiled('plastered_wall_02',3,1.2),metal='#43505a'
 for(let o of furniture.children){
 if(!o.isMesh)continue
 if(o.scale.x===11&&o.position.y<0)o.material=k==2?tiled('concrete_wall_004',4,4):plank
 if(o.scale.y===4)o.material=k==2?tiled('red_brick',3,1.4):wall
 if(o.scale.x===11&&o.scale.y===.006)o.visible=false
 }
 function piece(c,x,y,z,w,h,d){return box(furniture,c,x,y,z,w,h,d)}
 for(let s of [-1,1]){
 for(let i=0;i<3;i++){
 let x=(i-1)*3
 piece('#e2d9c5',x+s*1.05,2.27,-5.55,.21,2.19,.149)
 piece('#473f38',x+s*.54,2.31,-5.702,.036,1.78,.038)
 piece('#d2c9b7',x,1.32,-5.57,2.39,.084,.56)
 }
 for(let i=0;i<5;i++){
 let z=i*2.12-4.1
 piece('#685442',5.376*s,2.3,z,.09,1.17,1.39)
 piece('#f5e5c6',5.315*s,2.3,z,.04,1.06,1.28)
 piece(colors[(i+n+k)%6],5.28*s,2.3,z,.044,.89,1.13)
 for(let j=0;j<5;j++)piece(palette[(j+v+i)%16],5.25*s,2.17+.085*j,z-.38+.18*j,.049,.19+.07*j,.125)
 }
 }
 for(let i=0;i<4;i++){
 let x=-4.35+i*2.9
 piece(metal,x,3.67,-1,.033,.71,.033)
 shape(furniture,new T.CylinderGeometry(.103,.308,.216,12),metal,x,3.33,-1,1,1,1)
 oval(furniture,'#ffdf9a',x,3.23,-1,.12,.12,.12)
 }
 for(let x of [-4.8,4.8]){
 shape(furniture,new T.CylinderGeometry(.297,.193,.45,12),'#b67d59',x,.23,4.78,1,1,1)
 for(let i=0;i<10;i++)oval(furniture,i%2?'#49714b':'#658f58',x+Math.cos(i)*.15,.78+i*.041,4.78+Math.sin(i)*.15,.098,.45,.07).rotation.z=Math.cos(i)*.76
 }
 if(k===1||k===4){
 for(let i=0;i<5;i++)piece(i%2?'#8b6749':'#ab7f53',-1+i*.48,1.035,-2.34,.4,.09,.22)
 }else if(k===2){
 for(let i=0;i<4;i++)shape(furniture,new T.TorusGeometry(.39,.125,7,19),'#26272a',-4.5,.19+i*.27,2.86,1,1,1).rotation.x=PI/2
 }else if(k===5||k===0){
 piece('#d5ae69',.72,1.26,-2.11,.034,.62,.034);piece(m,.72,1.6,-2.11,.43,.204,.35)
 }
}
