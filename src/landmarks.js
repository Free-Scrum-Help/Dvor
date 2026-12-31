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
function clockFace(g,x,y,z,angle){
 let key='clock'
 if(!civicMat[key])civicMat[key]=new T.MeshBasicMaterial({map:texture(128,128,c=>{c.fillStyle='#eee6c5';c.fillRect(0,0,128,128);c.fillStyle='#504c3d';c.strokeStyle='#504c3d';c.lineWidth=4;c.beginPath();c.arc(64,64,59,0,TAU);c.stroke();for(let i=0;i<12;i++){let a=i*TAU/12;c.beginPath();c.moveTo(64+49*Math.sin(a),64-49*Math.cos(a));c.lineTo(64+55*Math.sin(a),64-55*Math.cos(a));c.stroke()}c.lineWidth=5;c.beginPath();c.moveTo(64,64);c.lineTo(37,49);c.moveTo(64,64);c.lineTo(94,90);c.stroke()})})
 let a=shape(g,new T.CircleGeometry(1,32),civicMat[key],x,y,z,1.24,1.24,1);a.rotation.y=angle
}
// ---- Pieces that old buildings are made of. Everything's in metres, with the front of the building towards +z
const gilt='#c79a3a',lime='#d2cfc6'
const lathes=new Map(),own=g=>(g.kept=true,g)
function turned(key,pts,n=20){if(!lathes.has(key))lathes.set(key,own(new T.LatheGeometry(pts.map(([x,y])=>new T.Vector2(x,y)),n)));return lathes.get(key)}
function smooth(c,shine=0){let k='smooth'+c;return civicMat[k]??=new T.MeshStandardMaterial({color:new T.Color(c).convertSRGBToLinear(),roughness:shine?.32:.8,metalness:shine?.35:0,side:T.DoubleSide})}
function cross(g,x,y,z,s=1,c=gilt,latin=false){let m=smooth(c,1);box(g,m,x,y+.62*s,z,.09*s,1.24*s,.07*s);box(g,m,x,y+.80*s,z,.62*s,.085*s,.07*s);if(!latin){box(g,m,x,y+1.03*s,z,.32*s,.075*s,.07*s);box(g,m,x,y+.42*s,z,.38*s,.075*s,.07*s).rotation.z=.4}}
const ONION=[[.60,0],[.74,.06],[.93,.26],[1,.5],[.97,.74],[.80,1.02],[.52,1.30],[.27,1.56],[.12,1.82],[.05,2.08],[0,2.2]]
function onion(g,c,x,y,z,r,squash=1,k=1){let a=shape(g,turned('onion',ONION,24),smooth(c,1),x,y,z,r,r*squash,r);cross(g,x,y+2.12*r*squash,z,k);return a}
function drum(g,c,x,y,z,r,h,r2=r,n=20){let a=shape(g,own(new T.CylinderGeometry(r2,r,h,n)),smooth(c),x,y+h/2,z,1,1,1);return a}
function tent(g,c,x,y,z,w,d,h,W=0,D=0){ // four slopes, coming together at the top or stopping short of it
 let P=[[-w/2,0,-d/2],[w/2,0,-d/2],[w/2,0,d/2],[-w/2,0,d/2],[-W/2,h,-D/2],[W/2,h,-D/2],[W/2,h,D/2],[-W/2,h,D/2]],pos=[],uv=[]
 for(let i=0;i<4;i++){let j=(i+1)%4,run=i%2?0:2;for(let k of [i,i+4,j,j,i+4,j+4]){pos.push(...P[k]);uv.push(P[k][i%2?2:0]/3,P[k][1]/3)}}
 for(let k of [4,7,5,5,7,6]){pos.push(...P[k]);uv.push(P[k][0]/3,P[k][2]/3)}
 let q=own(new T.BufferGeometry());q.setAttribute('position',new T.Float32BufferAttribute(pos,3));q.setAttribute('uv',new T.Float32BufferAttribute(uv,2));q.computeVertexNormals();return shape(g,q,mats[paintedRoof[c]]||smooth(c),x,y,z,1,1,1)
}
function gable(g,c,x,y,z,len,h,wide,side=false,end=null){ // a pitched roof, its ridge along x (or along z), with the wall filled in at either end
 let L=len/2,W=wide/2,pos=[-L,0,-W,-L,h,0,L,0,-W,L,0,-W,-L,h,0,L,h,0,-L,0,W,L,0,W,-L,h,0,L,0,W,L,h,0,-L,h,0],s=Math.hypot(W,h)/3,uv=[-L/3,0,-L/3,s,L/3,0,L/3,0,-L/3,s,L/3,s,-L/3,0,L/3,0,-L/3,s,L/3,0,L/3,s,-L/3,s]
 let q=own(new T.BufferGeometry());q.setAttribute('position',new T.Float32BufferAttribute(pos,3));q.setAttribute('uv',new T.Float32BufferAttribute(uv,2));q.computeVertexNormals();let o=group(g,x,y,z);o.rotation.y=side?PI/2:0;shape(o,q,mats[paintedRoof[c]]||smooth(c),0,0,0,1,1,1)
 if(end)for(let e of [-1,1]){let t=own(new T.BufferGeometry());t.setAttribute('position',new T.Float32BufferAttribute([e*(L-.32),0,-W+.25,e*(L-.32),0,W-.25,e*(L-.32),h-.25*h/W,0],3));t.computeVertexNormals();shape(o,t,smooth(end),0,0,0,1,1,1)}
 return o
}
// A flat cut-out with some thickness: scrolled and stepped gables, arches
function cutout(g,c,x,y,z,pts,thick,angle=0,holes=[]){let s=new T.Shape();pts.forEach((p,i)=>p.length===2?(i?s.lineTo(...p):s.moveTo(...p)):s.quadraticCurveTo(...p));for(let h of holes)s.holes.push(h);let q=own(new T.ExtrudeGeometry(s,{depth:thick,bevelEnabled:false,curveSegments:10}));q.translate(0,0,-thick/2);let a=shape(g,q,smooth(c),x,y,z,1,1,1);a.rotation.y=angle;return a}
const archHole=(x,y,w,h)=>{let p=new T.Path();p.moveTo(x-w/2,y);p.lineTo(x-w/2,y+h-w/2);p.absarc(x,y+h-w/2,w/2,PI,0,true);p.lineTo(x+w/2,y);p.lineTo(x-w/2,y);return p}
function arched(g,x,y,z,w,h,angle=0,frame='#f4f2ec',glass='#2f3b45',bars=true){ // a round-headed window or door
 let k='arch'+frame+glass+bars;civicMat[k]??=new T.MeshLambertMaterial({transparent:true,alphaTest:.5,side:T.DoubleSide,map:texture(128,256,c=>{c.clearRect(0,0,128,256);let P=(i,col)=>{c.fillStyle=col;c.beginPath();c.moveTo(i,256);c.lineTo(i,64);c.arc(64,64,64-i,PI,0);c.lineTo(128-i,256);c.fill()};P(0,frame);P(11,'#20262b');P(14,glass);if(bars){let q=c.createLinearGradient(0,0,128,256);q.addColorStop(0,'#b9c9d455');q.addColorStop(.5,'#b9c9d400');c.fillStyle=q;c.fillRect(14,14,100,242);c.fillStyle=frame;c.fillRect(60,10,8,246);for(let j of [86,148,206])c.fillRect(12,j,104,6)}})})
 let a=shape(g,signGeo,civicMat[k],x,y+h/2,z,w,h,1);a.rotation.y=angle;return a
}
function edged(g,c,w,h,d,y=0,t=.5,out=.16){for(let s of [-1,1])for(let k of [-1,1])box(g,smooth(c),s*(w/2-t/2+out/2),y+h/2,k*(d/2-t/2+out/2),t+out,h,t+out)}
const band=(g,c,w,d,y,h=.35,o=.35)=>box(g,smooth(c),0,y,0,w+o*2,h,d+o*2)
// ---- The Jesuit College: two white wings under dark red roofs, a scrolled gable, and the clock tower
function college(row,g,f){
 const h=row[1]
 gable(g,'dark',9.6,h,11.15,40,7.6,14.3,false,lime);gable(g,'dark',-9.7,h,0,41,8.8,18.9,true)
 band(group(g,9.8,0,11.1),lime,38.2,13.5,h-.2,.5,.22);band(group(g,-9.7,0,0),lime,18,41.8,h-.2,.5,.22)
 let half=[[9.2,0],[9.2,1.2],[5.4,1.6,4.6,6.6],[4.6,7.3],[3.9,7.3],[3.9,9.3],[4.4,9.5],[0,11.6]],left=half.slice(0,-1).reverse(),pts=[...half.map(p=>p)]
 pts.push([-4.4,9.5],[-3.9,9.3],[-3.9,7.3],[-4.6,7.3],[-4.6,6.6],[-5.4,1.6,-9.2,1.2],[-9.2,0])
 for(let s of [-1,1]){cutout(g,lime,-9.7,h,s*20.75,pts,.6);for(let i=-2;i<=2;i++)arched(g,-9.7+i*1.75,h+1.5,s*21.08,.85,1.7,s>0?0:PI,'#c9a874','#39424a');for(let i=-3;i<=3;i++)box(g,smooth('#dcd8cf'),-9.7+i*2.8,h*.5,s*21.0,.5,h,.16)}
 for(let i=0;i<4;i++){let x=1.5+i*7;box(g,smooth('#43201e'),x,h+3.1,15.2,1.7,1.5,2.4);box(g,smooth('#8fb9cf'),x,h+3.1,16.25,1.1,1.0,.06);box(g,smooth('#43201e'),x,h+3.1,7.1,1.7,1.5,2.4)}
 // The tower: pale yellow between white corners, three stages, then the clocks and a copper cap
 let t=group(g,-23.9,0,10.85),y=h+1.4,yellow='#d8c68c';box(t,smooth(yellow),0,y/2,0,10.3,y,10.7);edged(t,lime,10.3,y,10.7,0,1.3,.2);band(t,lime,10.3,10.7,h*.62,.4,.25);band(t,lime,10.3,10.7,y,.6,.45)
 for(let a=0;a<4;a++){let q=group(t);q.rotation.y=a*PI/2;arched(q,0,1.4,5.42,1.3,2.5,0,lime,'#7b3a2c',false);arched(q,0,h*.68,5.42,1.3,2.4)}
 for(let s of [-1,1])cutout(t,lime,0,y,s*4.9,[[5.6,0],[5.6,.9],[3.9,1.2,3.6,5.6],[-3.6,5.6],[-3.9,1.2,-5.6,.9],[-5.6,0]],.5)
 box(t,smooth(yellow),0,y+3.1,0,7.0,6.2,7.0);edged(t,lime,7.0,6.2,7.0,y,1.0,.2);band(t,lime,7.0,7.0,y+6.2,.5,.4)
 box(t,smooth(yellow),0,y+9.0,0,5.6,5.2,5.6);edged(t,lime,5.6,5.2,5.6,y+6.4,.9,.18);band(t,lime,5.6,5.6,y+11.7,.45,.38)
 for(let a=0;a<4;a++){let q=group(t);q.rotation.y=a*PI/2;arched(q,0,y+1.7,3.56,1.4,3.0);arched(q,0,y+7.0,2.86,1.25,2.9);for(let s of [-1,1])shape(q,turned('urn',[[0,0],[.34,0],[.22,.3],[.4,.8],[.3,1.2],[.1,1.4],[.16,1.6],[0,1.8]],10),smooth(lime),s*3.0,y+6.4,3.0,1,1,1)}
 box(t,smooth(yellow),0,y+13.6,0,4.5,3.6,4.5);edged(t,lime,4.5,3.6,4.5,y+11.8,.8,.16);band(t,lime,4.5,4.5,y+15.5,.4,.36)
 for(let a=0;a<4;a++){let q=group(t);q.rotation.y=a*PI/2;clockFace(q,0,y+13.7,2.36,0)}
 shape(t,turned('cap',[[3.1,0],[3.0,.35],[2.2,.7],[1.55,1.25],[1.7,1.7],[2.05,2.2],[1.75,2.75],[.95,3.2],[.62,3.7],[.62,4.7],[.95,4.95],[.85,5.5],[.35,6.1],[.14,6.9],[.07,8.3],[0,8.5]],22),smooth('#4b3323',1),0,y+15.6,0,1,1,1);cross(t,0,y+23.9,0,1.1)
}
// ---- Bursa, the seminary's long low house beside it
function bursa(row,g,f){const h=row[1];gable(g,'red',0,h,0,f.w+.5,4.0,f.d+1.0,false,lime);for(let s of [-1,1])cutout(g,lime,s*(f.w/2-.1),h-.1,0,[[4.6,0],[4.6,.8],[3.2,1.0,2.6,3.6],[2.6,4.4],[0,5.4],[-2.6,4.4],[-2.6,3.6],[-3.2,1.0,-4.6,.8],[-4.6,0]],.5,PI/2);cutout(g,lime,-9,h-.1,f.d/2+.02,[[3.6,0],[3.6,.7],[2.4,.9,2.0,3.0],[2.0,3.6],[0,4.5],[-2,3.6],[-2,3.0],[-2.4,.9,-3.6,.7],[-3.6,0]],.5);for(let x of [-19,4,15])for(let s of [-1,1])box(g,smooth('#7a3230'),x,h+1.7,s*2.9,1.2,.9,1.3)}
// ---- The Nativity of the Mother of God: white, with a blue dome and five gold heads
function nativity(row,g,f){
 const h=row[1],w=f.w,d=f.d;band(g,lime,w,d,h-.2,.6,.35);band(g,lime,w,d,h*.8,.22,.16);edged(g,lime,w,h,d,0,1.5,.25)
 tent(g,'blue',0,h+.1,0,w+.9,d+.9,1.9,11,11)
 for(let s of [-1,1]){box(g,smooth(lime),0,h*.5,s*(d/2+.15),11.4,h,.7);let q=group(g,0,h+.25,s*(d/2-1.6));gable(q,'blue',0,0,0,5,2.1,12.4,true,lime);for(let x of [-5.2,-1.9,1.9,5.2])box(g,smooth('#dcd9d1'),x,h*.5,s*(d/2+.55),.9,h,.3);for(let x of [-3.5,3.5]){box(g,smooth('#3b2f28'),x,h*.56,s*(d/2+.53),1.15,2.3,.1);box(g,smooth(lime),x,h*.56,s*(d/2+.60),.1,2.3,.06)}box(g,smooth('#2c221d'),0,1.7,s*(d/2+.54),1.7,3.1,.12);for(let k=0;k<4;k++)box(g,smooth('#a8a49c'),0,.12+k*.18,s*(d/2+2.5-k*.4),3.4,.2,.42)}
 for(let s of [-1,1])cutout(g,lime,s*(w/2+.05),h+.1,0,[[d/2+.3,0],[0,2.3],[-d/2-.3,0]],.5,PI/2)
 box(g,smooth(lime),0,h+2.6,0,11.6,3.4,11.6);band(g,lime,11.6,11.6,h+4.3,.35,.25)
 shape(g,turned('bowl',[[5.2,0],[5.1,.9],[4.7,2.0],[3.9,3.1],[2.8,3.9],[1.5,4.4],[0,4.5]],28),smooth('#2c4a94',1),0,h+4.4,0,1,1,1)
 for(let a=0;a<4;a++){let q=group(g,0,h+4.5,0);q.rotation.y=a*PI/2;cutout(q,lime,0,0,4.9,[[1.3,0],[1.3,1.6],[1.3,2.9,0,2.9],[-1.3,2.9,-1.3,1.6],[-1.3,0]],1.4);shape(q,own(new T.CircleGeometry(.62,20)),smooth('#3a4a58'),0,1.55,5.62,1,1,1)
  let c=group(g,(a%2?1:-1)*5.0,h+2.6,(a>1?1:-1)*5.0);box(c,smooth(lime),0,2.3,0,2.5,4.6,2.5);band(c,lime,2.5,2.5,4.6,.3,.2);for(let e=0;e<4;e++){let r=group(c);r.rotation.y=e*PI/2;arched(r,0,1.9,1.27,.9,2.1)}onion(c,gilt,0,4.8,0,1.12,1,.8)}
 drum(g,lime,0,h+8.6,0,1.75,2.7);for(let a=0;a<8;a++){let q=group(g,0,0,0);q.rotation.y=a*PI/4;arched(q,0,h+9.0,1.77,.7,1.8)}drum(g,lime,0,h+11.2,0,2.0,.25);onion(g,gilt,0,h+11.4,0,1.72,1,1.15)
}
// ---- St Michael's: brown timber, low and wide, under one shingled onion
function michael(row,g,f){
 const h=row[1],wood='#6b3a28',dark='#4d2a1e';tent(g,wood,0,h,-.2,f.w+3.0,f.d+2.6,2.5,8.4,8.4);box(g,smooth(dark),0,h+2.7,-.2,8,.9,8);tent(g,'grey',0,h+3.1,-.2,9.4,9.4,1.9,2,2)
 let y=h+5;box(g,smooth(dark),0,y+.3,-.2,1.9,.9,1.9);shape(g,turned('skirt',[[1.7,0],[1.25,.3],[1.0,.8],[.95,1.0],[.95,2.1],[1.1,2.2]],18),smooth('#7a3a2c'),0,y+.6,-.2,1,1,1);onion(g,'#7a3a2c',0,y+2.7,-.2,1.42,1.05,1.3)
 let z=f.d/2-1.2;box(g,smooth('#c1672c'),0,.35,z+1.6,8.6,.7,5.2);for(let k=0;k<3;k++)box(g,smooth('#c1672c'),0,.1+k*.17,z+4.9-k*.4,4.4,.2,.5);gable(g,wood,0,h-.2,z+1.7,5.6,1.9,5.6,true,wood);for(let s of [-1,1]){for(let a of [2.4,4.0])box(g,smooth(wood),s*a,h*.5,z+4.1,.3,h,.3);box(g,smooth('#9a5230'),s*3.2,1.3,z+4.1,1.5,1.0,.1)}box(g,smooth('#8a4c2a'),0,1.75,z+1.02,1.9,2.6,.16)
}
// ---- St Leonid's by the zero milestone: white with green edges and silver heads
function leonid(row,g,f){
 const h=row[1],green='#2f7a63',maroon='#5a1f24';let q=group(g);gable(q,'green',.4,h,0,14.6,3.6,f.d+1.3,false,lime);gable(q,'green',2.6,h,0,f.d+1.6,3.6,5.6,true,lime);band(group(g,.4,0,0),maroon,13.4,f.d,h-.05,.18,.12)
 for(let s of [-1,1]){for(let i=-1;i<=1;i++)arched(g,2.6+i*1.1,2.6,s*(f.d/2+.06),.62,3.4+(i?0:.7),s>0?0:PI,'#5cc0a8');for(let x of [-.2,.4,4.8,5.4])box(g,smooth('#5cc0a8'),x,h*.5,s*(f.d/2+.03),.2,h,.12);for(let i=0;i<3;i++)arched(g,-4.6+i*1.2,2.6,s*(f.d/2+.06),.55,2.3,s>0?0:PI,'#5cc0a8')}
 // The front, with the bells in it
 let e=group(g,-f.w/2-.1,0,0);e.rotation.y=-PI/2;box(e,smooth(lime),0,(h+2)/2,-2.2,6.2,h+2,4.2);gable(e,'green',0,h+2,-2.1,5.2,2.6,7.4,true,lime);box(e,smooth('#e9e5da'),0,h*.5+4.3,.02,.1,.1,.1);for(let s of [-1,1])arched(e,s*1.65,h-.7,-.07,1.5,3.0,0,lime,'#3a3230',false);box(e,smooth('#8c6aa0'),0,h+.7,-.05,1.0,3.2,.08);arched(e,0,1.2,-.08,4.5,5.4,0,'#5cc0a8','#d2cfc6',false);arched(e,0,1.2,-.04,1.9,3.5,0,maroon,'#241a18',false);for(let k=0;k<6;k++)box(e,smooth('#8f8c88'),0,.1+k*.2,2.6-k*.42,5.2,.22,.5)
 drum(e,'#3a4a46',0,h+4.3,-2.1,.55,.9);onion(e,'#aeb8bf',0,h+5.1,-2.1,.85,1,.9)
 drum(g,lime,2.6,h+2.4,0,2.05,3.6);drum(g,'#b08a3e',2.6,h+5.8,0,2.3,.45);for(let a=0;a<8;a++){let r=group(g,2.6,0,0);r.rotation.y=a*PI/4;arched(r,0,h+3.6,2.07,.6,1.7)}onion(g,'#aeb8bf',2.6,h+6.2,0,2.5,.9,1.4)
}
// ---- St Elijah's across the river: white and sky blue, with a tall bell tower
function elijah(row,g,f){
 const h=row[1],blue='#2f569a',sky='#7fb4dc';let trim=(w,d,y,z)=>{let q=group(g,0,0,z);band(q,lime,w,d,y,.4,.25);for(let s of [-1,1]){let n=Math.floor(w/1.5);for(let i=0;i<n;i++)cutout(q,lime,(i-(n-1)/2)*1.45,y+.15,s*d/2,[[.66,0],[.66,.3],[.66,1.0,0,1.0],[-.66,1.0,-.66,.3],[-.66,0]],.3);n=Math.floor(d/1.5);for(let i=0;i<n;i++)cutout(q,lime,s*w/2,y+.15,(i-(n-1)/2)*1.45,[[.66,0],[.66,.3],[.66,1.0,0,1.0],[-.66,1.0,-.66,.3],[-.66,0]],.3,PI/2)}}
 trim(15.2,14.1,h,-7.5);tent(g,'blue',0,h+.4,-7.5,15,14,3.1,5,5);gable(g,'blue',0,h-.6,2.4,6,2.4,11,true)
 for(let s of [-1,1])for(let i=0;i<4;i++){arched(g,s*7.72,2.6,-12.6+i*3.4,1.1,3.6,s*PI/2,lime);box(g,smooth(sky),s*7.68,h*.76,-12.6+i*3.4,.1,.9,1.0);box(g,smooth(sky),s*7.68,1.1,-12.6+i*3.4,.1,1.1,1.3)}
 drum(g,lime,0,h+3.2,-7.5,1.9,3.8,1.9,8);for(let a=0;a<8;a++){let r=group(g,0,0,-7.5);r.rotation.y=a*PI/4+PI/8;arched(r,0,h+3.9,1.78,.7,2.0,0,sky)}onion(g,blue,0,h+6.9,-7.5,2.25,.95,1.3)
 let t=group(g,0,0,8.4),tier=(w,y,H,holes)=>{box(t,smooth(lime),0,y+H/2,0,w,H,w);band(t,lime,w,w,y+H,.45,.3);edged(t,lime,w,H,w,y,.7,.16);for(let a=0;a<4;a++){let q=group(t);q.rotation.y=a*PI/2;holes(q,w/2+.03,y,H);for(let s of [-1,1])for(let k=0;k<Math.floor(H/1.5);k++)box(q,smooth(sky),s*(w/2-.36),y+.8+k*1.5,w/2+.1,.42,.7,.05);cutout(q,lime,0,y+H+.2,w/2-.1,[[w*.32,0],[w*.32,.4],[w*.32,1.6,0,1.6],[-w*.32,1.6,-w*.32,.4],[-w*.32,0]],.35)}}
 tier(10.2,0,h+1.5,(q,z,y,H)=>{arched(q,0,2.6,z,1.5,3.2);box(q,smooth(sky),0,H-1.4,z,3.4,.8,.06)});tier(7.4,h+1.5,5.6,(q,z,y,H)=>{for(let i=-1;i<=1;i++)arched(q,i*1.4,y+1.5,z,.95,2.6,0,sky)});tier(6.0,h+7.1,6.0,(q,z,y)=>arched(q,0,y+1.0,z,2.3,4.0,0,sky,'#1c2228',false))
 shape(t,own(new T.ConeGeometry(3.2,8.6,8)),smooth(blue),0,h+17.6,0,1,1,1);drum(t,'#c7cdd4',0,h+21.4,0,.4,.7);onion(t,gilt,0,h+21.9,0,.85,.95,1.1)
 let p=group(g,0,0,f.d/2-.3);for(let s of [-1,1])box(p,smooth(lime),s*2.8,1.9,2.6,1.0,3.8,1.0);box(p,smooth(lime),0,4.2,1.3,6.8,1.0,3.8);tent(p,'blue',0,4.7,1.3,7.2,4.4,2.8,.4,.4);cross(p,0,7.3,1.3,.8)
}
function assumption(row,g,f){const h=row[1],blue='#2f569a';band(g,lime,f.w,f.d,h,.5,.35);edged(g,lime,f.w,h,f.d,0,1.0,.2);tent(g,'blue',0,h+.2,0,f.w+.8,f.d+.8,2.4,5,5);for(let s of [-1,1])for(let i=-1;i<=1;i++)arched(g,i*4.6,2.4,s*(f.d/2+.05),1.2,3.4,s>0?0:PI,'#7fb4dc');drum(g,lime,0,h+2.3,0,2.0,3.2,2.0,8);for(let a=0;a<8;a++){let r=group(g);r.rotation.y=a*PI/4+PI/8;arched(r,0,h+2.9,1.88,.7,1.9)}onion(g,blue,0,h+5.4,0,2.4,.95,1.3)}
// ---- Holy Trinity at Kuteino, 1620s: a steep tiled roof between stepped gables
function kuteino(row,g,f){
 const h=row[1];gable(g,'tile',0,h,0,18.6,9.2,f.d+1.2,false);band(group(g,0,0,0),lime,18,f.d,h-.2,.5,.25)
 let half=[[f.d/2+.6,0],[f.d/2+.6,2.0]];for(let k=0;k<5;k++){let x=(f.d/2+.6)*(1-(k+1)/6.2),y=2.0+k*1.85;half.push([x+.35,y],[x+.35,y+1.85])}half.push([.8,11.4]);let pts=[...half,...half.map(([x,y])=>[-x,y]).reverse()]
 for(let s of [-1,1])cutout(g,lime,s*9.3,h-.2,0,pts,.9,PI/2);drum(g,lime,-9.3,h+10.8,0,1.0,2.4,1.0,8);shape(g,turned('lid',[[1.25,0],[.9,.5],[.35,.9],[.12,1.5],[0,1.6]],12),smooth('#39424a',1),-9.3,h+13.2,0,1,1,1);cross(g,-9.3,h+14.6,0,1,'#39424a')
 let wing=(x,w)=>{tent(g,'grey',x,h-1.0,0,w,f.d+.7,3.6,1.6,1.6);drum(g,lime,x,h+2.4,0,.75,1.5);onion(g,'#23262b',x,h+3.8,0,1.05,.95,.9)};wing(-13.4,8.4);wing(13.4,8.4)
 for(let s of [-1,1]){for(let x of [-4.7,4.7])for(let y of [1.3,5.0]){box(g,smooth('#dcd9d1'),x,y+1.15,s*(f.d/2+.08),2.1,3.0,.16);arched(g,x,y,s*(f.d/2+.18),1.15,2.1,s>0?0:PI);box(g,smooth('#dcd9d1'),x,y+2.75,s*(f.d/2+.16),2.4,.25,.3)}for(let x of [-9,0,9])box(g,smooth('#dcd9d1'),x,h*.5,s*(f.d/2+.08),1.0,h,.2)}
 box(g,smooth('#6d3a34'),0,.25,0,f.w+.3,.6,f.d+.3)
}
// ---- St Joseph's: a broad plastered front, an attic over the cornice and a compass star
function church(row,parent){
 let lm=P.landmarks.find(r=>r[0]==='Church of St Joseph'),f=facing(row,lm.slice(4,6));if(!f)return
 let g=group(parent,f.x,foundation(row),f.z);g.rotation.y=f.angle;const wall='#9c8b77',pale='#cfc8ba',h=row[1]+.6,w=Math.max(f.w,18)
 box(g,smooth(wall),0,h/2,-.1,w,h,1.4);box(g,smooth('#8f8171'),0,.6,.66,w+.3,1.2,.3);box(g,smooth(pale),0,h-.35,.72,w+.7,.55,.6);for(let i=0;i<w*2.4;i++)box(g,smooth(pale),-w/2+(i+.5)/2.4,h-.75,.80,.2,.2,.35)
 box(g,smooth(wall),0,h+1.9,-.1,w*.56,3.9,1.2);box(g,smooth(pale),0,h+3.9,.05,w*.58,.4,1.7);for(let s of [-1,1]){box(g,smooth(wall),s*w*.38,h+1.2,-.1,w*.2,2.4,1.0);box(g,smooth(pale),s*w*.38,h+2.5,0,w*.215,.25,1.3)}
 let star=civicMat.star??=new T.MeshLambertMaterial({transparent:true,map:texture(128,128,c=>{c.fillStyle='#3a2230';c.beginPath();c.arc(64,64,62,0,TAU);c.fill();c.fillStyle='#22304e';c.beginPath();c.arc(64,64,52,0,TAU);c.fill();for(let k=0;k<16;k++){let a=k*PI/8,r=k%2?26:50;c.fillStyle=k%4===0?'#e6d9a0':'#8aa07a';c.beginPath();c.moveTo(64+r*Math.cos(a),64+r*Math.sin(a));c.lineTo(64+9*Math.cos(a+.3),64+9*Math.sin(a+.3));c.lineTo(64+9*Math.cos(a-.3),64+9*Math.sin(a-.3));c.fill()}})});shape(g,signGeo,star,0,h+2.0,.53,2.1,2.1,1)
 for(let x of [-.47,-.36,-.17,.17,.36,.47])box(g,smooth('#a69682'),x*w,h*.52,.74,.85,h*.82,.32);for(let s of [-1,1]){box(g,smooth(pale),s*w*.265,h*.55,.64,1.9,h*.52,.12);box(g,smooth(wall),s*w*.265,h*.55,.68,1.35,h*.46,.12);arched(g,s*w*.415,h*.52,.66,1.3,2.8,0,'#3b3330')}arched(g,0,h*.54,.68,1.7,3.1,0,'#3b3330');box(g,smooth('#5a3526'),0,2.1,.72,2.6,4.0,.16);box(g,smooth(pale),0,4.35,.76,3.6,.3,.3);arched(g,0,4.5,.76,2.6,1.0,0,pale)
 cross(g,0,h+4.1,.1,1.5,'#4a4038',true);pave(parent,f.x+Math.sin(f.angle)*5,f.z+Math.cos(f.angle)*5,w+5,10,f.angle,'#a9a69b')
}
// ---- The Real School of 1906, now Gymnasium No. 2: red brick, white trim, three great arched windows
function realSchool(row,parent){
 let line=(roadLines['улица Владимира Ленина']||[]).flat(),c=[(row[4]+row[6])/2,(row[5]+row[7])/2],to=line.reduce((a,b)=>dist(a[0]-c[0],a[1]-c[1])<dist(b[0]-c[0],b[1]-c[1])?a:b,[1e6,1e6]),f=facing(row,to);if(!f)return
 let g=group(parent,f.x,foundation(row),f.z);g.rotation.y=f.angle;const h=row[1]+1.2,brick=tiled('red_brick',5,2.4,'#d8a596'),w=Math.min(18,Math.max(12,f.w));box(g,brick,0,h/2,.6,w,h,1.5);box(g,smooth(lime),0,h-.3,.7,w+.6,.6,2.1);box(g,brick,0,h+.7,.2,w*.42,1.5,1.4);box(g,smooth(lime),0,h+1.5,.2,w*.44,.22,1.7);tent(g,'grey',0,h+.1,-3.6,w+.4,9,2.6,3,.5)
 for(let s of [-1,1]){box(g,brick,s*(w/2-.4),h+.6,.6,.8,1.1,.9);arched(g,s*w*.31,h*.52,1.38,w*.17,h*.36,0,lime);arched(g,s*w*.31,1.2,1.38,w*.17,2.6,0,lime)}arched(g,0,h*.52,1.38,w*.30,h*.37,0,lime)
 box(g,smooth(lime),0,h*.485,2.3,w*.44,.25,2.0);for(let i=-8;i<=8;i++)box(g,smooth(lime),i*w*.026,h*.485+.55,3.2,.12,.9,.1);box(g,smooth(lime),0,h*.485+1.0,3.2,w*.44,.12,.18);for(let s of [-.2,-.09,.09,.2])shape(g,own(new T.CylinderGeometry(.17,.2,h*.47,12)),smooth(lime),s*w,h*.24,3.0,1,1,1);box(g,smooth('#3b2f28'),0,1.5,1.4,2.0,3.0,.1)
}
// ---- The water mill on the Orshitsa, painted as red as it is
function mill(row,g,f){const h=row[1];gable(g,'red',0,h,-1.5,f.w*.92,4.4,f.d*.72,false,'#b4453a');let q=group(g,-f.w*.5-.9,0,f.d*.12);q.rotation.y=PI/2;let wood='#4a3024';for(let k of [-.5,.5])shape(q,own(new T.TorusGeometry(2.6,.16,8,30)),smooth(wood),0,2.7,k,1,1,1);for(let i=0;i<14;i++){let a=i*TAU/14;let b=box(q,smooth(wood),Math.sin(a)*2.6,2.7+Math.cos(a)*2.6,0,.1,.7,1.3);b.rotation.z=-a}for(let i=0;i<4;i++)for(let k of [-.5,.5])box(q,smooth(wood),0,2.7,k,.16,5.2,.12).rotation.z=i*PI/4;box(q,smooth(wood),0,2.7,0,.4,.4,2.0)}
// ---- The Ice Arena: white panels ribbed in blue over two belts of gold glass
function arena(row,parent){
 let f=localFootprint(row),h=row[1],g=group(parent,f.x,foundation(row),f.z);g.rotation.y=f.angle
 let skin=civicMat.arena??=new T.MeshLambertMaterial({map:texture(1024,256,c=>{c.fillStyle='#e6eaee';c.fillRect(0,0,1024,256);for(let y=0;y<104;y+=16){c.fillStyle=y%48?'#aebfd8':'#4d6fb2';c.fillRect(0,y,1024,y%48?3:6)}for(let [y,H] of [[112,44],[176,56]]){for(let x=0;x<1024;x+=16){let t=.5+.5*Math.sin(x*.05+y);c.fillStyle=`rgb(${168+50*t|0},${132+42*t|0},${64+26*t|0})`;c.fillRect(x+1,y,14,H)}c.fillStyle='#6d5426';for(let k=1;k<3;k++)c.fillRect(0,y+k*H/3,1024,2)}for(let x=0;x<1024;x+=64){c.fillStyle='#c3cbd444';c.fillRect(x,0,2,104)}})}),top=civicMat.arenaCap??=new T.MeshLambertMaterial({color:new T.Color('#cfd6dd').convertSRGBToLinear(),side:T.DoubleSide})
 let a=shape(g,new T.CylinderGeometry(1,1,1,64,1,true),skin,0,h+4.3,0,f.w*.40,9.4,f.d*.39);a.receiveShadow=true;shape(g,turned('dome-low',[[1,0],[.8,.5],[.4,.9],[0,1]],64),top,0,h+9,0,f.w*.40,2.2,f.d*.39);let rim=shape(g,own(new T.TorusGeometry(1,.012,6,72)),smooth('#2f55a0'),0,h+9.0,0,f.w*.402,f.d*.392,40);rim.rotation.x=PI/2
 for(let s of [-1,1]){let o=s*(f.d/2+6);pave(parent,f.x+Math.sin(f.angle)*o,f.z+Math.cos(f.angle)*o,f.w*.84,12,f.angle,'#c3c0b9');signPlane(g,'Ледовая Арена',0,h+7.0,s*f.d*.396,24,3.6,'#e6eaee','#2f55a0',s<0?PI:0);signPlane(g,'Ресторан',-14,h+.4,s*f.d*.505,8,1.2,'#dfe4e8','#2f55a0',s<0?PI:0)}
}
// ---- Lenin Square: paving in squares, two flower bowls, and Vladimir Ilyich looking down Mira Street
const SQUARE=[704,26,-2.36]
function leninSquare(){
 let [x,z,a]=SQUARE,g=group(null);let floor=civicMat.square??=new T.MeshLambertMaterial({map:texture(512,512,c=>{let R=seeded(1987);c.fillStyle='#6f675c';c.fillRect(0,0,512,512);for(let i=0;i<32;i++)for(let j=0;j<32;j++){let t=R()*14-7;c.fillStyle=`rgb(${136+t|0},${127+t|0},${113+t|0})`;c.fillRect(i*16+1,j*16+1,14,14)}c.fillStyle='#84483b';c.fillRect(0,0,512,30);c.fillRect(0,0,30,512);for(let i=0;i<32;i++){c.fillStyle='#6b382d';c.fillRect(i*16,0,1,30);c.fillRect(0,i*16,30,1)}}),side:T.DoubleSide})
 pave(g,x-14,z+18,78,64,0);let p=g.children[g.children.length-1];p.material=floor;floor.map.repeat.set(.3,.3);p.position.y=.05
 let y=Math.max(terrainY(x,z),renderedTerrainY(x,z)),s=group(g,x,y,z);s.rotation.y=a;let granite=tiled('concrete_wall_004',1,1,'#8a4a3c');for(let [w,H,d,Y] of [[13,.9,10,.4],[11.4,.8,8.4,1.2]])box(s,granite,0,Y,0,w,H,d);let body=shape(s,own(new T.CylinderGeometry(1.75,2.5,5.6,4,1)),granite,0,4.4,0,1,1,1);body.rotation.y=PI/4;box(s,smooth('#26282b'),0,7.4,0,2.7,.5,2.7)
 let bronze=civicMat.bronze??=new T.MeshStandardMaterial({color:new T.Color('#33373a').convertSRGBToLinear(),roughness:.42,metalness:.45,skinning:true,side:T.DoubleSide}),him=character(13,45);him.scale.setScalar(3.5);him.position.y=7.65;him.pose(0,0);s.add(him);him.dressed.then(()=>him.traverse(o=>{if(o.isSkinnedMesh){o.material=bronze;o.castShadow=true}}))
 let coat=shape(him,turned('coat',[[.30,0],[.285,.12],[.25,.40],[.235,.62]],18),bronze.clone(),0,.42,-.01,1,1,.78);coat.material.skinning=false
 for(let [u,v] of [[-22,4],[14,30]]){let X=x+u,Z=z+v,b=group(g,X,Math.max(terrainY(X,Z),renderedTerrainY(X,Z)),Z);shape(b,own(new T.CylinderGeometry(2.6,2.6,1.2,24)),smooth('#6b382d'),0,-.45,0,1,1,1);shape(b,turned('bowlF',[[0,.1],[2.6,.1],[2.9,.6],[3.4,.9],[3.2,1.0],[2.5,.8],[0,.8]],28),smooth('#8a4a3c'),0,0,0,1,1,1);shape(b,own(new T.CircleGeometry(2.7,28)),smooth('#5e8ea6',1),0,.9,0,1,1,1).rotation.x=-PI/2;shape(b,turned('jet',[[0,0],[.1,0],[.06,1.6],[.3,2.0],[.02,1.7],[0,1.7]],10),smooth('#dfeaf0'),0,.9,0,1,1,1)}
 return g
}
// ---- The arch over the market gate
function marketGate(row,parent){let f=facing(row,[P.areas[2][2],P.areas[2][3]]);if(!f)return;let x=f.x+Math.sin(f.angle)*9,z=f.z+Math.cos(f.angle)*9;if(blocked(x,z))return;let g=group(parent,x,terrainY(x,z),z);g.rotation.y=f.angle;let red=smooth('#8a2a26');for(let s of [-1,1]){box(g,tiled('concrete_wall_004',1,2,'#b9a99c'),s*6.4,2.6,0,1.2,5.2,1.2);oval(g,'#e6e4dc',s*6.4,5.5,0,.45,.45,.45)}for(let r of [6.2,5.5]){let t=shape(g,own(new T.TorusGeometry(r,.09,6,40,PI*.62)),red,0,1.4,0,1,1,1);t.rotation.z=PI*.19}signPlane(g,'РЫНОК',0,7.7,.1,5.2,1.3,'#8a2a26','#ffd84a');signPlane(g,'ОРШАНСКОГО РАЙИСПОЛКОМА',0,6.2,.1,8.6,.8,'#ffd84a','#8a2a26');for(let q of g.children)if(q.geometry===signGeo){let r=q.clone();r.position.z=-.1;r.rotation.y=PI;g.add(r);break}}
const HAND={62116482:college,62116447:bursa,96989156:nativity,96989169:michael,99725785:leonid,102853426:elijah,101366042:assumption,100792351:kuteino,96989150:mill},standing=new Map()
function handMade(row){
 let id=row[3];if(!standing.has(id)){let f=localFootprint(row),g=group(null,f.x,foundation(row)+plinthHeight(row),f.z);g.rotation.y=f.angle;HAND[id](row,g,f);standing.set(id,g)}return standing.get(id)
}
function refreshLandmarks(wanted,x,z){
 // No persistent giant models or collision changes: stream local detail.
 for(let g of standing.values())civicModels.remove(g)
 for(let group of [civicModels,signModels]){group.traverse(o=>{if(o.isInstancedMesh)o.dispose();else if(o.isMesh&&!o.geometry.kept&&![cube,ball,roofGeo,signGeo].includes(o.geometry))o.geometry.dispose()});group.clear()}
 if(dist(x-SQUARE[0],z-SQUARE[1])<420){if(!standing.has('square'))standing.set('square',leninSquare());civicModels.add(standing.get('square'))}
 for(let row of wanted){
  if(row[0]!=='b'||dist((row[4]+row[6])/2-x,(row[5]+row[7])/2-z)>420)continue
  const style=row.style
  if(style==='station')buildOrshaStation(row,civicModels,wanted)
  else if(stationKiosk(row[3]))continue
  else if(HAND[row[3]])civicModels.add(handMade(row))
  else if(row[3]===62297519)realSchool(row,civicModels)
  else if(row[3]===238064655)marketGate(row,civicModels)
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
