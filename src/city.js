const canvas=document.querySelector('#world'),renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})
renderer.setPixelRatio(Math.min(devicePixelRatio,1.15));renderer.outputEncoding=T.sRGBEncoding
let scene=new T.Scene(),camera=new T.PerspectiveCamera(59,1,.045,540)
let city=group(scene),room=group(scene),actors=group(scene),sun=new T.DirectionalLight(0xffedd1,.82),sky=new T.HemisphereLight(0xfffaff,0xb5aa9c,.84)
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-82,right:82,top:82,bottom:-82,near:1,far:350});sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.0007;scene.add(sun.target);sun.position.set(85,130,47);scene.add(sun,sky)
const roomLights=group(scene);roomLights.visible=false;for(let x of [-3,0,3]){let l=new T.PointLight(0xffe7c2,.64,8,1.3);l.position.set(x,3.2,-.6);roomLights.add(l)}
scene.background=new T.Color('#c2d8e5');scene.fog=new T.FogExp2('#c2d8e5',.0049)
function resize(){let w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}
resize();addEventListener('resize',resize)
const ground=box(city,'#7c8352',0,-.11,0,930,.18,930)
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
const grid=new Map(),loaded=new Map(),cell=100,cellId=(x,z)=>Math.floor(x/cell)*10000+Math.floor(z/cell)
let worldRows,major=[],footpaths=[]
function indexWorld(rows){
 worldRows=rows
 for(let row of rows){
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
 let rows=grid.get(cellId(x,z))||[],wet=false
 for(let [k,h,p,b,l,t,r,d] of rows){
 if(x<l||z<t||x>r||z>d)continue
 if(k=='b'&&h>height&&inside(x,z,p))return true
 if(!buildOnly&&k=='w'&&inside(x,z,p)&&!b.some(q=>inside(x,z,q)))wet=true
 }
 if(wet)return !rows.some(([k,h,p])=>(k=='r'||k=='p')&&nearLine(x,z,p,h/2+.5))
 return false
}
function stream(x,z){
 let wanted=new Set(),parts=Array.from(mats,()=>[[],[]])
 for(let a=Math.floor(x/100)-3;a<=Math.floor(x/100)+3;a++)for(let b=Math.floor(z/100)-3;b<=Math.floor(z/100)+3;b++)for(let q of grid.get(a*10000+b)||[])wanted.add(q)
 function tri(m,a,b,c){parts[m][0].push(...a,...b,...c);if(m<6)parts[m][1].push(0,0,1,0,1,1)}
 function quad(m,a,b,c,d,u=1,v=1){parts[m][0].push(...a,...b,...c,...a,...c,...d);if(m<6)parts[m][1].push(0,0,u,0,u,v,0,0,u,v,0,v)}
 let trees=[]
 function tree(a,b,s){trees.push([a,b,s])}
 footpaths=[]
 for(let [k,h,p,b,l,t,r,d] of wanted){
 if(k=='r'||k=='p'||k=='t'){
  for(let i=1;i<p.length;i++){
   let [a,c]=p[i-1],[e,f]=p[i],u=e-a,v=f-c,L=Math.hypot(u,v);if(L<.05)continue
   let A=-v*h*.5/L,B=u*h*.5/L,y=k=='r'?.048:k=='t'?.053:.029
   quad(k=='r'?7:k=='p'?8:11,[a+A,y,c+B],[e+A,y,f+B],[e-A,y,f-B],[a-A,y,c-B])
   if(k=='p'&&L>7&&Math.hypot(a-x,c-z)<92)footpaths.push([a,c,e,f,L])
   if(k=='r'&&h>=7)for(let j=0;j<L-3;j+=7){
    let X=a+u*j/L,Z=c+v*j/L
    quad(12,[X,.057,Z],[X+u*3/L,.057,Z+v*3/L],[X+u*3/L+.035*A,.057,Z+v*3/L+.035*B],[X+.035*A,.057,Z+.035*B])
   }
  }continue
 }
 let hole=k=='b'?[]:b,coords=p.flat(),indices=[]
 for(let ring of hole){indices.push(coords.length/2);for(let q of ring)coords.push(...q)}
 let e=earcut(coords,indices),top=k=='b'?h:k=='w'?.021:.004
 for(let i=0;i<e.length;i+=3){let a=e[i]*2,c=e[i+1]*2,f=e[i+2]*2;tri(k=='b'?6:k=='w'?10:9,[coords[a],top,coords[a+1]],[coords[c],top,coords[c+1]],[coords[f],top,coords[f+1]])}
 if(k=='b'){
 // Gabled roofs for compact rectangular low-rise residential buildings.
 if(p.length===5&&h>=2.7&&h<4.8){
 let pts=p.slice(0,4),E=pts.map((a,i)=>dist(a[0]-pts[(i+1)%4][0],a[1]-pts[(i+1)%4][1]))
 if(Math.min(...E)>3&&Math.max(...E)<24&&Math.min(...E)*Math.max(...E)>38){
 let j=E[0]>=E[1]?0:1,A=pts[j],B=pts[(j+1)%4],C=pts[(j+2)%4],D=pts[(j+3)%4]
 let r1=[(A[0]+D[0])/2,h+Math.min(E[(j+1)%4]*.28,2.4),(A[1]+D[1])/2],r2=[(B[0]+C[0])/2,r1[1],(B[1]+C[1])/2]
 let a=[A[0],h,A[1]],b=[B[0],h,B[1]],c=[C[0],h,C[1]],d=[D[0],h,D[1]]
 quad(14,a,b,r2,r1);quad(14,d,c,r2,r1);tri(6,a,d,r1);tri(6,b,c,r2)
 }}
 for(let j=1;j<p.length;j++){
   let [a,c]=p[j-1],[u,v]=p[j],L=Math.hypot(a-u,c-v)
   quad(h<2.2?6:b%6,[a,0,c],[u,0,v],[u,h,v],[a,h,c],Math.max(.5,Math.round(L/1.75)/4),Math.max(.5,Math.round(h/3.1)/2))
  }
 }else if(k=='g'){
 let seed=Math.abs(Math.round(l*91+t*73)),rand=()=>((seed=seed*16807%2147483647)/2147483647)
 for(let j=0;j<Math.min(80,Math.ceil((r-l)*(d-t)/90));j++){let a=l+(r-l)*rand(),c=t+(d-t)*rand();if(Math.abs(a-x)<320&&Math.abs(c-z)<320&&inside(a,c,p)&&!hole.some(q=>inside(a,c,q))&&!blocked(a,c)&&!P.venues.some(q=>Math.hypot(q[0]-a,q[1]-c)<8))tree(a,c,1.5+rand()*1.45)}
 }
 }
 for(let m of loaded.values()){city.remove(m);m.geometry.dispose()}loaded.clear()
 parts.forEach(([p,u],j)=>{if(!p.length)return;let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));if([7,8,9,10].includes(j)){
 let tile=j===10?18:j===9?7:j===8?3:6
 for(let i=0;i<p.length;i+=3)u.push(p[i]/tile,p[i+2]/tile)
 }
 if(u.length)g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.computeVertexNormals();let mesh=new T.Mesh(g,mats[j]);mesh.castShadow=j<7||j>=13;mesh.receiveShadow=true;city.add(mesh);loaded.set(j,mesh)})
 landscape(wanted,x,z,trees);ground.position.set(x,-.11,z);refreshStreet(x,z);addStreetLife(x,z);ground.receiveShadow=true;sun.target.position.set(x,0,z);sun.position.set(x+85,130,z+47);Object.assign(sun.shadow.camera,{left:-82,right:82,top:82,bottom:-82});sun.shadow.camera.updateProjectionMatrix();roomLights.visible=false;renderer.shadowMap.needsUpdate=true
}
