// Real blades of grass and fallen leaves round whoever's walking, planted a patch at a time and kept where they grew
const PATCH=8,patches=new Map(),turf=group(city)
let turfAt=null,blades=null,strewn=null,turfFade={value:26}
const REACH=mobileGraphics?15:27,THICK=mobileGraphics?5:14,LEAFY=mobileGraphics?.5:1.1
// One tuft: narrow blades leaning away from the middle. Darker at the root, where they meet the ground
function tuftShape(){
 let R=seeded(4),p=[],c=[],n=[],i=[]
 for(let b=0;b<8;b++){
  let a=b*2.4+R(),r=.015+R()*.075,x=Math.cos(a)*r,z=Math.sin(a)*r,h=.55+R()*.5,lean=.10+R()*.30,w=.0085+R()*.006,t=a+PI/2+(R()-.5),X=Math.cos(t)*w,Z=Math.sin(t)*w,dx=Math.cos(a)*lean,dz=Math.sin(a)*lean,k=p.length/3,tone=.86+R()*.28
  p.push(x-X,0,z-Z, x+X,0,z+Z, x+dx*.36-X*.75,h*.6,z+dz*.36-Z*.75, x+dx*.36+X*.75,h*.6,z+dz*.36+Z*.75, x+dx,h,z+dz)
  for(let q of [.50,.50,.88,.88,1.18])c.push(q*tone,q*tone,q*tone*.96);for(let q=0;q<5;q++)n.push(dx*.5,1,dz*.5);i.push(k,k+1,k+2,k+1,k+3,k+2,k+2,k+3,k+4)
 }
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setIndex(i);return g
}
function leafShape(){
 let edge=[[0,-.5],[.10,-.34],[.40,-.36],[.30,-.12],[.50,.06],[.24,.12],[.20,.36],[0,.56],[-.20,.36],[-.24,.12],[-.50,.06],[-.30,-.12],[-.40,-.36],[-.10,-.34]],p=[0,.03,0],i=[]
 for(let [x,z] of edge)p.push(x,.16*Math.abs(x)+.10*z*z,z);for(let k=0;k<edge.length;k++)i.push(0,(k+1)%edge.length+1,k+1)
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(i);g.computeVertexNormals();return g
}
// Shrinks to nothing at the edge of what's planted, so no line shows where the grass stops
function fading(m){m.onBeforeCompile=s=>{s.uniforms.reach=turfFade;s.uniforms.me=turfFade.me??={value:new T.Vector3()};s.vertexShader='uniform float reach;uniform vec3 me;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n float gone=distance(instanceMatrix[3].xz,me.xz)/reach;transformed*=smoothstep(1.,.72,gone);')};return m}
function plantPatch(i,j){
 let R=seeded(Math.abs(i*7349+j*9151)%99991+3),grass=[],leaves=[],m=tmpObj,x0=i*PATCH,z0=j*PATCH,colour=new T.Color()
 const free=(x,z)=>!blocked(x,z)&&!inCourt(x,z)&&!inStationIsland(x,z)&&!(Math.abs(x-(archX-3))<19.7&&Math.abs(z-archZ)<1.8)
 for(let n=0;n<PATCH*PATCH*THICK;n++){
  let x=x0+R()*PATCH,z=z0+R()*PATCH,k=underfoot(x,z),kind=k.k,y=k.y,wild=R()
  if(kind&&kind!=='bank'&&kind!=='verge'||kind==='verge'&&wild<.72||!free(x,z))continue
  let base=kind?terrainY(x,z)+y-.02:renderedTerrainY(x,z)-.006,thick=.5+.5*Math.sin(x*.55+z*.31)*Math.sin(z*.47-x*.22)
  if(!kind&&thick<.22&&wild<.6)continue
  let h=(kind==='bank'?.085:.060)+.075*thick*R()+(wild>.965?.10:0)
  m.position.set(x,base,z);m.rotation.set(0,R()*TAU,0,'YXZ');m.scale.set(.85+h*2.6,h,.85+h*2.6);m.updateMatrix()
  let t=.5+.5*Math.sin(x*.21+z*.17+R()*1.6);colour.setRGB(.355+t*.125,.375+t*.05,.18+t*.045).convertSRGBToLinear();grass.push([...m.matrix.elements],[colour.r,colour.g,colour.b])
 }
 for(let n=0;n<PATCH*PATCH*LEAFY;n++){
  let x=x0+R()*PATCH,z=z0+R()*PATCH,k=underfoot(x,z);if(k.k==='road'&&R()<.8||k.k==='kerb')continue
  let y=k.k?terrainY(x,z)+k.y:renderedTerrainY(x,z),up=k.k==='road'||k.k==='path'||k.k==='pave'?.008:.035;if(!free(x,z))continue
  let s=.055+R()*.055;m.position.set(x,y+up,z);m.rotation.set((R()-.5)*.7,R()*TAU,(R()-.5)*.7,'YXZ');m.scale.set(s,s,s);m.updateMatrix();colour.set(['#a8632a','#c48a34','#8a5427','#b9742c','#93713a','#7a4a2a'][Math.floor(R()*6)]).convertSRGBToLinear();leaves.push([...m.matrix.elements],[colour.r,colour.g,colour.b])
 }
 const pack=a=>({n:a.length/2,m:new Float32Array(a.filter((_,i)=>i%2===0).flat()),c:new Float32Array(a.filter((_,i)=>i%2).flat())})
 return {i,j,grass:pack(grass),leaves:pack(leaves)}
}
function grassNear(x,z,all=false){
 if(indoors>=0||!streetTiles.size)return
 if(!blades){
  let G=fading(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})),L=fading(new T.MeshLambertMaterial({side:T.DoubleSide})),room=Math.ceil((REACH+PATCH)**2*PI),make=(g,m,n)=>{let o=new T.InstancedMesh(g,m,n);o.instanceColor=new T.InstancedBufferAttribute(new Float32Array(n*3),3);o.frustumCulled=false;o.receiveShadow=true;o.count=0;turf.add(o);return o}
  turfFade.value=REACH;blades=make(tuftShape(),G,Math.ceil(room*THICK*.72));strewn=make(leafShape(),L,Math.ceil(room*LEAFY))
 }
 turfFade.me??={value:new T.Vector3()};turfFade.me.value.set(x,0,z)
 let i0=Math.floor((x-REACH)/PATCH),i1=Math.floor((x+REACH)/PATCH),j0=Math.floor((z-REACH)/PATCH),j1=Math.floor((z+REACH)/PATCH),want=[]
 for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){let d=dist((i+.5)*PATCH-x,(j+.5)*PATCH-z);if(d<REACH+PATCH*.7)want.push([d,i*100000+j,i,j])}
 want.sort((a,b)=>a[0]-b[0]);let fresh=0,limit=all?999:want.reduce((n,w)=>n+!patches.has(w[1]),0)>18?3:1
 for(let [,key,i,j] of want)if(!patches.has(key)&&fresh<limit){patches.set(key,plantPatch(i,j));fresh++}
 let shown=want.filter(w=>patches.has(w[1])).map(w=>[w[1],w[0]<REACH*.52?1:.36]),here=shown.map(w=>w[0]),stamp=shown.join();if(stamp===turfAt)return;turfAt=stamp
 for(let [mesh,k] of [[blades,'grass'],[strewn,'leaves']]){let n=0,cap=mesh.instanceMatrix.count;for(let [key,share] of shown){let q=patches.get(key)[k],c=k==='grass'?Math.floor(q.n*share):q.n;if(n+c>cap)break;mesh.instanceMatrix.array.set(q.m.subarray(0,c*16),n*16);mesh.instanceColor.array.set(q.c.subarray(0,c*3),n*3);n+=c}
  mesh.count=n;mesh.instanceMatrix.updateRange={offset:0,count:n*16};mesh.instanceColor.updateRange={offset:0,count:n*3};mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true}
 for(let key of patches.keys()){if(patches.size<160)break;if(!here.includes(key))patches.delete(key)}
}
