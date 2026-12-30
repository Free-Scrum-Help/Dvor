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
 ground.material=tiled('grass_ground',1,1,'#b9ad89')
 box(yard,tiled('concrete_pavement',11,1),-3,.013,0,39,.04,3.25).receiveShadow=true
 for(let side of [-1,1])box(yard,'#928778',-3,.026,side*1.69,39,.06,.13)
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
 if(inCourt(a,b))return
 let R=seeded(seed),tone=['#b68b40','#8a762e','#f4ac43','#c26721','#967347','#bba554'][Math.floor(R()*6)]
 let base=terrainY(a,b);instance(wood,a,base+h*.39,b,.032*h,h*.78,.034*h,0,.024,.025,'#f4ece1')
 let near=dist(a-x,b-z)<65
 for(let j=0;j<(near?10:4);j++){
 let angle=j*2.4+R()*.47,r=h*(.08+R()*.24),u=Math.sin(angle),v=Math.cos(angle),top=h*(.51+R()*.36)
 if(near)instance(wood,a+u*r*.46,base+top-h*.12,b+v*r*.46,.009*h,Math.hypot(r,h*.24),.008*h,angle,Math.atan2(r,h*.24),0,'#ab987b')
 for(let k=0;k<2;k++)instance(leaves,a+r*u,base+top,b+r*v,h*.52,h*.56,1,angle+k*1.88,R()*.94-.47,(R()-.5)*1.93,tone)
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
 cars.push([a,b,u,v,L])
 }
 }
 if(kind!='b'||r<x-120||l>x+120||d<z-120||t>z+120)continue
 let base=foundation(row),levels=Math.max(1,Math.round(h/3.1)),dy=h/levels
 for(let i=1;i<p.length;i++){
 let [a,b]=p[i-1],[u,v]=p[i],L=dist(u-a,v-b)
 if(L<3.4)continue
 let dx=(u-a)/L,dz=(v-b)/L,nx=-dz,nz=dx,angle=-Math.atan2(dz,dx)
 if(inside((a+u)/2+nx*.1,(b+v)/2+nz*.1,p)){nx=-nx;nz=-nz}
 function block(s,y,n,w,H,D,col){instance(facades,a+dx*s+nx*n,base+y,b+dz*s+nz*n,w,H,D,angle,0,0,col)}
 block(L/2,.34,.04,L,.69,.12,'#746e64')
 block(L/2,h+.11,.05,L+.13,.28,.26,'#b2aba1')
 if(h<7||row.style!=='apartment'){
 continue
 }
 if(L<7)continue
 block(.22,h/2,.13,.105,h,.139,'#696969')
 let bays=Math.max(1,Math.round(L/7))
 for(let j=0;j<bays;j++){
 let m=(j+.5)*L/bays,shade=['#819291','#a38c77','#8d8274','#c7b696','#75848c'][id%5]
 if(dist(a+dx*m-x,b+dz*m-z)>100)continue
 for(let level=1;level<levels;level++){
 let y=level*dy
 if((j+id)%3==0){
 block(m,y,.41,3.47,.18,1.13,'#aea699')
 block(m,y+.61,.93,3.38,1.05,.085,shade)
 block(m,y+1.16,.93,3.45,.074,.121,'#454b4d')
 for(let sign of [-1,1])block(m+sign*1.65,y+.58,.45,.09,1.06,.95,shade)
 if((level+j+id)%4!==0){
 block(m,y+1.9,.876,3.25,1.44,.046,'#526271')
 for(let q=-2;q<=2;q++)block(m+q*.812,y+1.9,.931,.056,1.54,.06,'#ded8ca')
 block(m,y+2.68,.9,3.45,.12,.14,'#c8c4b8')
 }
 }else if((j*level+id)%5===0){
 block(m,y+.83,.21,.81,.55,.39,'#bbb8af');block(m,y+.83,.42,.43,.38,.034,'#676b68')
 }
 }
 }
 }
 }
 batch(grove,branches,barkMat,wood);batch(grove,twig,leafMat,leaves);batch(streetDetail,cube,solidMat,facades)
 streetCars(cars);renderer.shadowMap.needsUpdate=true
}
function streetCars(segments){
 fleet.clear();traffic=[]
 let R=seeded(837)
 for(let i=0;i<Math.min(segments.length,21);i++){
 let [a,b,u,v,L]=segments[i],dx=(u-a)/L,dz=(v-b)/L,g=group(fleet),col=['#526173','#424246','#983d30','#aea999','#e2dfd4','#29383c','#37544e'][i%7]
 let moving=i%3===0&&L>35,offset=moving?1.54:3.02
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
 let distance=3+R()*(L-6)
 let X=a+dx*distance-dz*offset,Z=b+dz*distance+dx*offset;g.position.set(X,terrainY(X,Z)+.048,Z)
 if(moving)traffic.push({g,a,b,dx,dz,L,distance})
 }
}
function outsideLife(t,dt){
 if(indoors>=0)return
 skyDome.position.set(px,terrainY(px,pz)-19,pz);skyDome.material.uniforms.dusk.value=state.evening?1:0
 for(let q of traffic){
 q.distance+=dt*7.5;if(q.distance>q.L-2)q.distance=2
 let X=q.a+q.dx*q.distance-q.dz*1.54,Z=q.b+q.dz*q.distance+q.dx*1.54;q.g.position.set(X,terrainY(X,Z)+.048,Z)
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
