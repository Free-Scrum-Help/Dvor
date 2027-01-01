// The ground has a shape. Kerbs stand up out of the road, pavements sit behind them, grass banks up against the back of the stone, and paths are
// slabs between two rows of edging. Where all of it goes is worked out from the map beforehand by tools/streets.py; this lifts it off the page.
// Along every line the road (or the path) is on the left, so outwards is to the right: (dz,-dx). Heights are metres above the bare ground.
const ROAD=.048,PAVED=.185,EDGE=.028,YARD=.082
const streetTiles=new Map(),laid=new Map(),streetSet=group(city),streetFit=group(city),bins=new Map(),streetBins=bins,BIN=8
const surface={} // the materials, by what they cover
const roughMat=(pic,rough,col,scale=1,more={})=>new T.MeshPhongMaterial({map:pic,normalMap:rough,normalScale:new T.Vector2(scale,scale),color:new T.Color(col).convertSRGBToLinear(),specular:0x0c0c0c,shininess:9,...more})
// Unpacks a file made by tools/streets_pack.py: hand it how many numbers head each row, and what each point's numbers are divided by
async function tables(url,data){
 let bytes=data?Uint8Array.from(atob(data),c=>c.charCodeAt(0)):new Uint8Array(await(await fetch(url)).arrayBuffer())
 if(bytes[0]===31)bytes=new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())
 let at=0;const num=()=>{let n=0,k=1,b;do{b=bytes[at++];n+=(b&127)*k;k*=128}while(b>127);return n%2?-(n+1)/2:n/2};num()
 return (heads,scale)=>{
  let n=num(),h=Array.from({length:n?heads:0},()=>Array.from({length:n},num)),len=Array.from({length:n},num),rows=len.map((l,i)=>({head:h.map(q=>q[i]),pts:Array.from({length:l},()=>[])}))
  if(n)for(let k of scale){let base=0;for(let r of rows){let v=0;r.pts.forEach((p,i)=>{v=i?v+num():base=base+num();p.push(v/k)})}}
  return rows
 }
}
// Everything goes to the hundred-metre square it's in
function streetTile(x,z){let k=cellId(x,z);if(!streetTiles.has(k))streetTiles.set(k,{segs:[],walks:[],corners:[],patches:[],zebras:[],signs:[],posts:[],drains:[],covers:[],track:[],banks:[],decks:[],beds:[]});return streetTiles.get(k)}
// Breaks lines into their straight bits, each knowing which way is outwards at both of its ends
function share(rows,make){for(let r of rows){let p=r.pts,n=p.length;if(n<2)continue
 let shut=n>3&&dist(p[0][0]-p[n-1][0],p[0][1]-p[n-1][1])<.02,unit=[],s=0
 for(let i=1;i<n;i++){let u=p[i][0]-p[i-1][0],v=p[i][1]-p[i-1][1],L=dist(u,v)||1e-6;unit.push([v/L,-u/L,L])}
 let turn=p.map((q,i)=>{let a=unit[i-1]||(shut?unit[n-2]:unit[0]),b=unit[i]||(shut?unit[0]:unit[n-2]),x=a[0]+b[0],z=a[1]+b[1],L=x*x+z*z;return L>.9?[x*2/L,z*2/L]:[b[0],b[1]]})
 for(let i=1;i<n;i++){let L=unit[i-1][2];if(L>.004)make(r,p[i-1],p[i],turn[i-1],turn[i],unit[i-1],s,L,!shut&&i===1,!shut&&i===n-1);s+=L}
}}
async function loadStreets(){
 const table=await tables('assets/streets.z?v=v4',streetData),c=100,mid=(a,b)=>streetTile((a[0]+b[0])/2,(a[1]+b[1])/2)
 let kerbs=table(2,[c,c,20,20]),edges=table(1,[c,c,200,20]),walks=table(1,[c,c,200]),rest={corners:table(0,[c,c]),patches:table(0,[c,c,200])},count=0
 share(kerbs,(r,a,b,m,n,u,s,L,first,last)=>mid(a,b).segs.push({k:r.head[0],main:r.head[1],a,b,m,n,u,s,L,first,last}))
 share(edges,(r,a,b,m,n,u,s,L,first,last)=>mid(a,b).segs.push({k:r.head[0]+3,a,b,m,n,u,s,L,first,last}))
 share(walks,(r,a,b,m,n,u,s,L,first)=>{if(first)count++;mid(a,b).walks.push({w:r.head[0]/10,a,b,m,n,u,s,L,lift:count%4*.0016})})
 for(let k of ['corners','patches'])for(let r of rest[k])if(r.pts.length>2)streetTile(r.pts[0][0],r.pts[0][1])[k].push(r.pts)
 for(let k of ['zebras','signs','posts','drains','covers'])for(let r of table(0,k==='zebras'?[c,c,c,c]:[c,c,c])[0]?.pts||[])streetTile(r[0],r[1])[k].push(r)
}
async function loadGround(){
 let loader=new T.TextureLoader(),got={}
 await Promise.all(Object.entries(groundURLs).map(async([k,url])=>{
  let t=await loader.loadAsync(url)
  if(mobileGraphics&&t.image.width>600){let c=document.createElement('canvas');c.width=t.image.width/2;c.height=t.image.height/2;c.getContext('2d').drawImage(t.image,0,0,c.width,c.height);t=new T.CanvasTexture(c)}
  t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=mobileGraphics?4:12;if(!k.endsWith('-n'))t.encoding=T.sRGBEncoding;t.needsUpdate=true;got[k]=t
 }))
 got.litter.wrapT=got.verge.wrapT=T.ClampToEdgeWrapping
 let lay={transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}
 Object.assign(surface,{
  kerb:roughMat(got.kerb,got['kerb-n'],'#dedbd3',1.1),pave:roughMat(got.paving,got['paving-n'],'#d9d3c8',1.1),slab:roughMat(got.slab,got['slab-n'],'#c6bfaf',1.15),
  dirt:roughMat(got.dirt,got['dirt-n'],'#d9d2c4',1),verge:roughMat(got.verge,got['dirt-n'],'#cfc6b4',.8,lay),litter:roughMat(got.litter,null,'#e0d6c4',1,lay),
  shade:new T.MeshBasicMaterial({color:0x14120f,transparent:true,opacity:.62,depthWrite:false,vertexColors:true,polygonOffset:true,polygonOffsetFactor:-1,toneMapped:false})
 })
 // Vertex colours carry how dark it is; the shade itself is black
 surface.shade.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>','diffuseColor.a*=vColor.r;')}
 let tar=photos.asphalt_02,unrepeat=s=>{ // the same photograph laid two ways and mixed, so its cracks don't line up all down the street
  s.fragmentShader='float wave2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 h=fract(sin(vec4(dot(i,vec2(127.1,311.7)),dot(i+vec2(1,0),vec2(127.1,311.7)),dot(i+vec2(0,1),vec2(127.1,311.7)),dot(i+vec2(1,1),vec2(127.1,311.7))))*4375.85);return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);}\n'+s.fragmentShader
  .replace('#include <map_fragment>','vec2 uv2=vec2(-vUv.y,vUv.x)*.83+.37;float lay2=smoothstep(.40,.60,wave2(vUv*1.15));vec4 texelColor=mapTexelToLinear(mix(texture2D(map,vUv),texture2D(map,uv2),lay2));texelColor.rgb*=.84+.30*wave2(vUv*.27+9.)+.10*wave2(vUv*1.9);diffuseColor*=texelColor;')
  .replace('#include <normal_fragment_maps>','vec3 n1=texture2D(normalMap,vUv).xyz*2.-1.,n2=texture2D(normalMap,uv2).xyz*2.-1.;vec3 mapN=mix(n1,vec3(n2.y,-n2.x,n2.z),lay2);mapN.xy*=normalScale;normal=perturbNormal2Arb(-vViewPosition,normal,mapN,faceDirection);')}
 mats[7]=surface.road=roughMat(tar,got['asphalt-n'],'#c4c3c5',1.1,{side:T.DoubleSide,specular:new T.Color(0x161616),shininess:16});surface.road.onBeforeCompile=unrepeat;railSkins(got)
 let turf=ground.material.map;ground.material=surface.lawn=roughMat(turf,got['grass-n'],'#b3c896',.65,{vertexColors:true})
 // The strip through the arch, laid like the rest: slabs between two rows of edging
 {let p=heap(),e=heap(),A=[-22.5,16.5];for(let j=0;j<=8;j++){let x=A[0]+j*39/8;for(let s of [-1,1])vert(p,x,YARD,-s*1.65,0,1,0,x/1.76,-s*1.76/1.76+1)}sew(p,2,9)
 for(let s of [-1,1])for(let [j,x] of A.entries())for(let [o,h,q,c] of [[0,YARD-.02,.08,-1],[0,YARD+EDGE-.006,.2,-1],[.008,YARD+EDGE,.22,0],[.082,YARD+EDGE,.34,0],[.09,YARD+EDGE-.006,.36,1],[.09,-.04,.46,1]])vert(e,s>0?x:-3*2-x,h,s*(1.65+o),0,c?.2:1,c*s,x/2,q)
 for(let s of [0,1])for(let q=0;q<5;q++){let a=s*12+q;e.i.push(a,a+6,a+1,a+1,a+6,a+7)}
 for(let [h,k] of [[p,'slab'],[e,'kerb']]){let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(h.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(h.n,3));g.setAttribute('uv',new T.Float32BufferAttribute(h.u,2));g.setIndex(h.i);let m=surface[k].clone();m.side=T.DoubleSide;let o=new T.Mesh(g,m);o.receiveShadow=true;yard.add(o)}}
 mats[dirtMat]=surface.dirt.clone();mats[dirtMat].side=T.DoubleSide
}
// Growing lists of points for one material; sew() joins the last few rows of k points into a surface
const heap=()=>({p:[],n:[],u:[],c:[],i:[]})
function sew(h,k,rows){let a=h.p.length/3-k*rows;for(let j=0;j<rows-1;j++)for(let q=0;q<k-1;q++){let A=a+j*k+q;h.i.push(A,A+k,A+1,A+1,A+k,A+k+1)}}
function vert(h,x,y,z,a,b,c,u,v){h.p.push(x,y,z);h.n.push(a,b,c);h.u.push(u,v)}
const blend=(a,b,f)=>a+(b-a)*f,chance=n=>{n=Math.sin(n*127.1)*43758.5453;return n-Math.floor(n)}
const kerbTop=rise=>.062+.138*rise
function turfColour(h,x,z){let n=.5+.24*Math.sin(x*.019+z*.013)+.17*Math.sin(x*.041-z*.026),v=.5+.5*Math.sin(x*.007-z*.009);h.c.push(.79+n*.21,.86+n*.14,.75+v*.17)}
// Grass banked up from `top` at offset `from`, down into the bare ground `wide` further out
function bank(h,x,z,X,Z,y,Y,from,top,wide,foot){
 let sl=(top-foot)/wide
 for(let [f,g,t] of [[0,0,.35],[.45,.34,1.1],[1,1,0]]){let o=from+wide*f,a=x+X*o,b=z+Z*o,q=blend(y,Y,f);vert(h,a,q+blend(top,foot,g),b,X*sl*t,1,Z*sl*t,a/6.1,b/6.1);turfColour(h,a,b)}
}
function raiseSeg(H,s,fine){
 let {a,b,m,n,L}=s,N=Math.max(1,Math.ceil(L/(fine?5:11))),k=s.k,rows=N+1,flat=s.u
 if(k===5&&!fine||k===4&&!fine)return
 for(let part=0;part<6;part++){
  let used=0
  for(let j=0;j<rows;j++){
   let f=j/N,x=blend(a[0],b[0],f),z=blend(a[1],b[1],f),X=blend(m[0],n[0],f),Z=blend(m[1],n[1],f),r=blend(a[2]??0,b[2]??0,f),w=blend(a[3]??0,b[3]??0,f),d=s.s+L*f,y=terrainY(x,z)
   if(k===1){ // a road without a kerb crumbles into the grass
    if(part||!fine)break;used=3;for(let [o,e,v] of [[-.42,.055,1],[.02,.057,.55],[.72,-.03,0]])vert(H.verge,x+X*o,terrainY(x+X*o,z+Z*o)+e,z+Z*o,0,1,0,d/2.4,v)
   }else if(k<4){
    let top=kerbTop(r),half=s.main?.5:0,v=q=>half+q*.5
    if(part===0){used=4;vert(H.kerb,x,y-.02,z,-flat[0],.15,-flat[1],d/2,v(.02));vert(H.kerb,x,y+top-.022,z,-flat[0],.25,-flat[1],d/2,v(.46));vert(H.kerb,x+X*.022,y+top,z+Z*.022,-flat[0]*.25,1,-flat[1]*.25,d/2,v(.55));vert(H.kerb,x+X*.15,y+top,z+Z*.15,0,1,0,d/2,v(.96))}
    else if(part===1){ // the shadow that gathers at the foot of the stone
     if(!fine)break;used=3;let D=.10+.42*r;for(let [o,q] of [[-D,0],[-D*.32,.42],[0,1]]){vert(H.shade,x+X*o,y+.056,z+Z*o,0,1,0,0,0);H.shade.c.push(q,q,q)}
    }else if(part===2){ // leaves the wind has left there
     if(!fine||chance(Math.floor(s.s/5)+a[0])<.45)break;used=2;for(let [o,q] of [[-.95,.98],[0,.02]])vert(H.litter,x+X*o,y+.061,z+Z*o,0,1,0,d/1.9,q)
    }else if(k===2){
     if(part===3){let o=.15,g=w>1.02;if(w<.12){used=2;vert(H.kerb,x+X*o,y+top,z+Z*o,flat[0],.2,flat[1],d/2,v(.5));vert(H.kerb,x+X*o,y-.03,z+Z*o,flat[0],.2,flat[1],d/2,v(.04))}else if(!fine){used=2;for(let [e,h] of [[o,top-.015],[o+.9,-.045]]){let A=x+X*e,B=z+Z*e;vert(H.lawn,A,terrainY(A,B)+h,B,0,1,0,A/6.1,B/6.1);turfColour(H.lawn,A,B)}}else{used=3;let A=x+X*(o+w),B=z+Z*(o+w);bank(H.lawn,x,z,X,Z,y,terrainY(A,B),o,top-.014,w,g?-.045:.03)}}
     else break
    }else{
     let o=.15+w,A=x+X*o,B=z+Z*o,Y=terrainY(A,B)
     if(part===3){used=2;vert(H.pave,x+X*.15,y+top-.006,z+Z*.15,0,1,0,d/2,0);vert(H.pave,A,Y+PAVED,B,0,1,0,d/2,w/2)}
     else if(part===4){if(!fine)break;used=4;for(let [e,h,q,c] of [[0,PAVED,.1,0],[0,PAVED+.02,.2,0],[.08,PAVED+.02,.3,0],[.08,.12,.45,1]])vert(H.kerb,A+X*e,Y+h,B+Z*e,c*flat[0],1-c,c*flat[1],d/2,q)}
     else if(part===5){let g=.08,E=fine?.75:.9,C=A+X*(g+E),D=B+Z*(g+E);used=3;bank(H.lawn,x,z,X,Z,Y,terrainY(C,D),o+g,PAVED-.012,E,-.045)}
    }
   }else if(k===5){
    if(part===0){used=4;for(let [e,h,q,c] of [[0,-.012,.08,-1],[0,EDGE,.18,-1],[.012,EDGE+.004,.22,0],[.075,EDGE,.34,0]])vert(H.kerb,x+X*e,y+r+h,z+Z*e,c*flat[0],c?.3:1,c*flat[1],d/2,q)}
    else if(part===1){used=3;let W=Math.max(.12,w),A=x+X*(.075+W),B=z+Z*(.075+W);bank(H.lawn,x,z,X,Z,y,terrainY(A,B),.075,r+.006,W,w>.64?-.045:.02)}
    else break
   }else{if(part)break;used=3;let W=Math.max(.15,w),A=x+X*W,B=z+Z*W;bank(H.lawn,x,z,X,Z,y,terrainY(A,B),0,r+.004,W,-.045)}
  }
  if(used)sew([H.kerb,H.verge,H.shade,H.litter,H.lawn,H.pave][k===1?1:k===3?[0,2,3,5,0,4][part]:k===2?(part===3?((a[3]<.12&&b[3]<.12)?0:4):[0,2,3][part]):k===5?[0,4][part]:4],used,rows)
 }
 // The end of a pavement
 if(k===3&&fine&&(s.first||s.last))for(let e of [s.first&&a,s.last&&b])if(e){let c=e===a?-1:1,q=e===a?m:n,X=q[0],Z=q[1],dx=-flat[1]*c,dz=flat[0]*c,h=H.kerb;for(let o of [.15,.15+e[3]+.08]){let x=e[0]+X*o,z=e[1]+Z*o,y=terrainY(x,z);for(let t of c<0?[PAVED+.004,-.03]:[-.03,PAVED+.004])vert(h,x,y+t,z,dx,.1,dz,o/2,t>0?.4:.1)}sew(h,2,2)}
}
function layWalk(H,s,fine){
 let {a,b,m,n,L,w}=s,N=Math.max(1,Math.ceil(L/(fine?5:11))),k=Math.round(w/.44)
 for(let j=0;j<=N;j++){let f=j/N,d=s.s+L*f,x=blend(a[0],b[0],f),z=blend(a[1],b[1],f),X=blend(m[0],n[0],f)*w/2,Z=blend(m[1],n[1],f)*w/2,h=blend(a[2],b[2],f)+s.lift;for(let e of [-1,1]){let A=x+X*e,B=z+Z*e;vert(H.slab,A,terrainY(A,B)+h,B,0,1,0,(e+1)/2*k/4,d/(w/k)/4)}}
 sew(H.slab,2,N+1)
}
function flatPiece(h,p,y,scale){let c=[],a=h.p.length/3;for(let [x,z,e] of p){c.push(x,z);vert(h,x,terrainY(x,z)+(e??0)+y,z,0,1,0,x/scale,z/scale)}let t=earcut(c);for(let i=0;i<t.length;i+=3)h.i.push(a+t[i],a+t[i+2],a+t[i+1])
 // earcut gives them all one way round; make sure it's the right way up
 if(t.length){let q=h.i.length-t.length,[A,B,C]=[h.i[q]-a,h.i[q+1]-a,h.i[q+2]-a].map(i=>p[i]),up=(B[1]-A[1])*(C[0]-A[0])-(B[0]-A[0])*(C[1]-A[1]);if(up<0)for(let i=q;i<h.i.length;i+=3)[h.i[i+1],h.i[i+2]]=[h.i[i+2],h.i[i+1]]}
}
const LAYERS=['kerb','pave','slab','lawn','road','verge','shade','litter','ballast','trackbed','rail','railtop','boards']
function raiseTile(key,fine){
 let name=key+(fine?'f':''),old=laid.get(name);if(old){laid.delete(name);laid.set(name,old);return old}
 let t=streetTiles.get(key);if(!t)return null
 let H={};for(let k of LAYERS)H[k]=heap()
 for(let s of t.segs)raiseSeg(H,s,fine);for(let s of t.walks)layWalk(H,s,fine);for(let p of t.corners)flatPiece(H.road,p,ROAD-.001,6);for(let p of t.patches)flatPiece(H.slab,p,-.001,1.76);if(t.track.length||t.banks.length||t.decks.length)layTrack(H,t,fine)
 let out={};for(let k of LAYERS){let h=H[k];if(h.i.length)out[k]={p:new Float32Array(h.p),n:new Float32Array(h.n),u:new Float32Array(h.u),c:h.c.length?new Float32Array(h.c):null,i:new Uint32Array(h.i)}}
 laid.set(name,out);if(laid.size>150)laid.delete(laid.keys().next().value)
 return out
}
// Which bits of kerb, edging and path are near a spot, for anybody who wants to stand on it
function binTile(key){
 let t=streetTiles.get(key);if(!t||t.binned)return;t.binned=true
 const put=(o,r,bins=streetBins)=>{let x0=Math.min(o.a[0],o.b[0])-r,x1=Math.max(o.a[0],o.b[0])+r,z0=Math.min(o.a[1],o.b[1])-r,z1=Math.max(o.a[1],o.b[1])+r,n=Math.max(1,Math.ceil(o.L/BIN)),R=r+BIN*.71
  for(let i=Math.floor(x0/BIN);i<=Math.floor(x1/BIN);i++)for(let j=Math.floor(z0/BIN);j<=Math.floor(z1/BIN);j++){let cx=(i+.5)*BIN-o.a[0],cz=(j+.5)*BIN-o.a[1],f=Math.max(0,Math.min(o.L,(-cx*o.u[1]+cz*o.u[0]))),ex=cx+o.u[1]*f,ez=cz-o.u[0]*f;if(ex*ex+ez*ez>R*R)continue;let q=i*20000+j;if(!bins.has(q))bins.set(q,[]);bins.get(q).push(o)}}
 for(let s of t.segs)put(s,3.2);for(let s of t.walks)put(s,s.w/2+.1);for(let s of t.track)put(s,3.7,railBins);for(let s of t.banks)put(s,3.1,railBins);for(let s of t.decks)put(s,s.w/2+.1,railBins);for(let p of t.posts)put({post:p,a:p,b:p,u:[0,0],L:0},.5)
}
const nothing=[],binAt=(x,z)=>bins.get(Math.floor(x/BIN)*20000+Math.floor(z/BIN))||nothing
const sole={k:'',y:0}
// What's under a spot and how high it is: road, kerb, pave, path, edge, bank, or '' for plain grass
function underfoot(x,z){
 if(x>651&&x<729&&z>12&&z<76){sole.k='pave';sole.y=.066;return sole} // Lenin Square's own paving
 if(x>-562&&x<-520&&z>-388&&z<-361&&inMarket(x,z)){sole.k='pave';sole.y=MKY;return sole}
 let over=railFoot(x,z);if(over){sole.k=over.k;sole.y=over.y;return sole}
 let near=null,side=0,best=9,at=0,edge=null,eo=9,ef=0,low=0,path=-1
 for(let s of binAt(x,z)){
  if(s.post)continue
  let u=x-s.a[0],v=z-s.a[1],f=(-u*s.u[1]+v*s.u[0]),g=Math.max(0,Math.min(s.L,f)),px=u+s.u[1]*g,pz=v-s.u[0]*g,d=Math.sqrt(px*px+pz*pz)
  if(s.w){if(d<=s.w/2&&f>-.02&&f<s.L+.02)path=Math.max(path,blend(s.a[2],s.b[2],g/s.L));continue}
  let o=u*s.u[0]+v*s.u[1]
  if(s.k<4){if(d<best-1e-4||d<best+1e-4&&near&&Math.abs(o)>Math.abs(side)){best=d;near=s;side=o;at=g/s.L}}
  else if(d<eo-1e-4){eo=d;edge=s;ef=g/s.L;low=o}
 }
 let h=0,k=''
 if(best>3.2)near=null // too far off to say which side of it this is
 if(near&&side<=0){sole.k='road';sole.y=ROAD;return sole}
 if(near){
  let r=blend(near.a[2],near.b[2],at),w=blend(near.a[3],near.b[3],at),top=kerbTop(r),o=best
  if(near.k===1){if(o<.7){k='verge';h=.05*(1-o/.7)}}
  else if(o<=.15){k='kerb';h=top}
  else if(near.k===3){if(o<=.15+w){k='pave';h=blend(top-.006,PAVED,(o-.15)/w)}else if(o<=.23+w){k='edge';h=PAVED+.02}else if(o<.98+w){k='bank';h=PAVED*(1-(o-.23-w)/.75)}}
  else if(w>.12&&o<.15+w){k='bank';h=top*(1-(o-.15)/w)}
 }
 if(path>h||path>=0&&k!=='pave'&&k!=='kerb'){if(path>h){h=path;k='path'}}
 if(edge&&low>0&&k!=='pave'&&k!=='kerb'&&k!=='path'){
  let r=blend(edge.a[2],edge.b[2],ef),w=blend(edge.a[3],edge.b[3],ef),y=edge.k===5&&eo<.075?r+EDGE:Math.max(0,r*(1-Math.max(0,eo-(edge.k===5?.075:0))/Math.max(.15,w)))
  if(y>h){h=y;k=edge.k===5&&eo<.075?'edge':'bank'}
 }
 if(!k&&onTrack(x,z)){k='road';h=ROAD}
 sole.k=k;sole.y=h;return sole
}
// On a road, going by the middle of it
function onTrack(x,z){
 let i=x-Math.floor(x/cell)*cell,j=z-Math.floor(z/cell)*cell
 for(let a=i<6?-1:0;a<=(i>cell-6?1:0);a++)for(let b=j<6?-1:0;b<=(j>cell-6?1:0);b++)for(let [k,w,p,,l,t,r,d] of grid.get(cellId(x,z)+a*10000+b)||nothing)if(k==='r'&&x>l-w&&x<r+w&&z>t-w&&z<d+w&&nearLine(x,z,p,w/2+.05))return true
 return false
}
function onPaving(x,z,r=0){for(let [a,b] of r?[[0,0],[r,0],[-r,0],[0,r],[0,-r]]:[[0,0]]){let k=underfoot(x+a,z+b).k;if(k&&k!=='bank'&&k!=='verge')return true}return false}
function postNear(x,z,r=.3){for(let s of binAt(x,z))if(s.post&&(x-s.post[0])**2+(z-s.post[1])**2<r*r)return true;return false}
function zebraNear(x,z,r){for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(let p of streetTiles.get((Math.floor(x/cell)+i)*10000+Math.floor(z/cell)+j)?.zebras||nothing)if(dist(p[0]-x,p[1]-z)<r+p[3]/2)return true;return false}
// Where the bus stops: just past a crossing on a main road, with a shelter behind the pavement
let busStops=[]
function stopsOf(t){
 if(t.stops)return t.stops;let out=t.stops=[]
 for(let [x,z,r,w] of t.zebras){if(w<7||chance(Math.round(x)*.37+Math.round(z)*.91)>.8)continue
  for(let side of [1,-1]){let dx=Math.sin(r)*side,dz=Math.cos(r)*side
   place:for(let along of [16,23,30,38])for(let back of [3.3,2.3,4.4,5.6,7]){
    let X=x+dx*along-dz*(w/2+back),Z=z+dz*along+dx*(w/2+back);if(!onTrack(x+dx*along-dz*(w/2-1.5),z+dz*along+dx*(w/2-1.5)))continue
    let ok=[-2.5,-1.2,0,1.2,2.5].every(f=>[-1.1,0,1.1].every(s=>{let a=X+dx*f-dz*s,b=Z+dz*f+dx*s,k=underfoot(a,b).k;return k!=='road'&&k!=='path'&&k!=='rails'&&k!=='kerb'&&!blocked(a,b)&&!postNear(a,b,1)}))&&!out.some(s=>dist(s.x-X,s.z-Z)<60&&s.dx*dx+s.dz*dz>0)
    if(!ok)continue
    out.push({x:X,z:Z,a:Math.atan2(dz,-dx),dx,dz,bx:x+dx*(along+2)-dz*(w/2-1.5),bz:z+dz*(along+2)+dx*(w/2-1.5)})
    for(let f of [-2,-1.2,-.4,.4,1.2,2]){let p=[X+dx*f-dz*.72,Z+dz*f+dx*.72],q=Math.floor(p[0]/BIN)*20000+Math.floor(p[1]/BIN);if(!bins.has(q))bins.set(q,[]);bins.get(q).push({post:p})}
    break place}}}
 return out
}
const stopsNear=(x,z)=>busStops.filter(s=>dist(s.bx-x,s.bz-z)<14),stopNear=(x,z,r)=>busStops.some(s=>dist(s.bx-x,s.bz-z)<r)
const SHELTER=[['stone',0,.06,0,4.5,.16,1.9],...[-2,2].flatMap(x=>[-.68,.72].map(z=>['steel',x,1.28,z,.08,2.4,.08])),['roof',0,2.52,.04,4.6,.14,2.1],['trim',0,2.47,1.1,4.64,.2,.05],['panel',0,.62,-.74,4.0,.95,.05],['pane',0,1.72,-.74,4.0,1.1,.03],...[-2.02,2.02].map(x=>['pane',x,1.45,-.25,.03,1.7,.95]),['plank',0,.53,-.34,2.6,.06,.4],...[-1.1,0,1.1].map(x=>['steel',x,.3,-.34,.06,.46,.34]),...[-1.0,0,1.0].map(x=>['steel',x,1.5,-.71,.04,1.6,.04]),['board',1.35,1.5,-.70,.7,.95,.03]]
let streetMeshes={}
const fineTile=(i,j,fx,fz)=>Math.max(i<0?-i-1+fx:i>0?i-fx:0,j<0?-j-1+fz:j>0?j-fz:0)<(mobileGraphics?.7:1.15)
// One square a frame, before it's needed, so that walking into a new street doesn't hold everything up
function layAhead(x,z){
 let i0=Math.floor(x/cell),j0=Math.floor(z/cell),fx=x/cell-i0,fz=z/cell-j0
 for(let r=0;r<=3;r++)for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){if(Math.max(Math.abs(i),Math.abs(j))!==r)continue;let key=(i0+i)*10000+j0+j,fine=fineTile(i,j,fx,fz);if(!streetTiles.has(key)||laid.has(key+(fine?'f':'')))continue;binTile(key);raiseTile(key,fine);return}
}
function raiseStreets(x,z){
 if(!streetTiles.size)return
 let found=[],i0=Math.floor(x/cell),j0=Math.floor(z/cell),fx=x/cell-i0,fz=z/cell-j0
 for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){
  let key=(i0+i)*10000+j0+j,fine=fineTile(i,j,fx,fz)
  binTile(key);let t=raiseTile(key,fine);if(t)found.push(t)
 }
 for(let k of LAYERS){
  let list=found.map(t=>t[k]).filter(Boolean),np=0,ni=0;for(let h of list){np+=h.p.length;ni+=h.i.length}
  let old=streetMeshes[k];if(old){streetSet.remove(old);old.geometry.dispose();delete streetMeshes[k]}
  if(!ni)continue
  let p=new Float32Array(np),n=new Float32Array(np),u=new Float32Array(np/3*2),c=list[0].c?new Float32Array(np):null,ix=new Uint32Array(ni),a=0,b=0
  for(let h of list){p.set(h.p,a);n.set(h.n,a);u.set(h.u,a/3*2);if(c)c.set(h.c,a);let base=a/3;for(let i=0;i<h.i.length;i++)ix[b+i]=h.i[i]+base;a+=h.p.length;b+=h.i.length}
  let g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(n,3));g.setAttribute('uv',new T.BufferAttribute(u,2));if(c)g.setAttribute('color',new T.BufferAttribute(c,3));g.setIndex(new T.BufferAttribute(ix,1))
  let mesh=new T.Mesh(g,surface[k]);mesh.receiveShadow=k!=='shade';mesh.renderOrder={verge:1,shade:2,litter:3}[k]||0;streetSet.add(mesh);streetMeshes[k]=mesh
 }
 furnishStreets(x,z);furnishRails(x,z);drawSleepers(x,z,true)
}
// Lamp posts, crossings, drains and manhole covers
let lampPools=null,lampGlass=null
const grateFace=texture(128,128,c=>{c.fillStyle='#4a4744';c.fillRect(0,0,128,128);c.fillStyle='#0b0a0a';for(let i=0;i<7;i++)c.fillRect(10,10+i*16,108,8);c.fillStyle='#4a4744';c.fillRect(58,0,12,128)})
const coverFace=texture(256,256,c=>{c.fillStyle='#4c4a48';c.fillRect(0,0,256,256);c.translate(128,128);c.strokeStyle='#24221f';c.lineWidth=5;for(let r of [122,104,54]){c.beginPath();c.arc(0,0,r,0,TAU);c.stroke()}for(let i=0;i<24;i++){c.rotate(TAU/24);c.fillStyle='#6d6a66';c.fillRect(60,-6,38,12);c.fillStyle='#2a2826';c.fillRect(60,6,38,3)}c.fillStyle='#77736e';c.font='bold 40px Arial';c.textAlign='center';c.fillText('К',0,14)})
const crossFace=texture(128,128,c=>{c.fillStyle='#1556a8';c.fillRect(0,0,128,128);c.fillStyle='#f4f5f2';c.beginPath();c.moveTo(64,14);c.lineTo(116,110);c.lineTo(12,110);c.closePath();c.fill();c.fillStyle='#16181a';c.beginPath();c.arc(66,43,7,0,TAU);c.fill();c.lineWidth=8;c.lineCap='round';c.strokeStyle='#16181a';for(let l of [[64,54,62,76],[62,76,50,97],[62,76,76,97],[64,58,52,70],[64,58,77,69]]){c.beginPath();c.moveTo(l[0],l[1]);c.lineTo(l[2],l[3]);c.stroke()}for(let i=0;i<5;i++){c.fillRect(24+i*18,100,10,6)}})
const poolFace=texture(64,64,c=>{let g=c.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#ffffff');g.addColorStop(.35,'#8a8a8a');g.addColorStop(1,'#000000');c.fillStyle=g;c.fillRect(0,0,64,64)})
const fitMat={
 post:new T.MeshPhongMaterial({color:new T.Color('#a9a79f').convertSRGBToLinear(),specular:0x0a0a0a}),steel:new T.MeshPhongMaterial({color:new T.Color('#7d8488').convertSRGBToLinear(),specular:0x333333,shininess:30}),
 glass:new T.MeshBasicMaterial({color:0xd9dbd2}),pool:new T.MeshBasicMaterial({map:poolFace,color:new T.Color('#ff9d4a').convertSRGBToLinear(),transparent:true,opacity:.55,blending:T.AdditiveBlending,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}),
 grate:new T.MeshLambertMaterial({map:grateFace}),cover:new T.MeshPhongMaterial({map:coverFace,specular:0x333333,shininess:24}),iron:new T.MeshLambertMaterial({color:0x2a2a2a}),sign:new T.MeshLambertMaterial({map:crossFace}),
 paint:new T.MeshPhongMaterial({color:new T.Color('#dcdcd4').convertSRGBToLinear(),specular:0x101010,polygonOffset:true,polygonOffsetFactor:-1,transparent:true,map:texture(64,256,c=>{let R=seeded(91),d=c.createImageData(64,256);for(let i=0;i<d.data.length;i+=4){let y=i/256|0,e=Math.min(1,Math.min(y,255-y)/9),k=R();d.data[i]=d.data[i+1]=d.data[i+2]=236+k*18;d.data[i+3]=255*Math.min(1,e*(k<.16?.25:1))}c.putImageData(d,0,0)})})
}
const stopPaint=c=>new T.MeshPhongMaterial({color:new T.Color(c).convertSRGBToLinear(),specular:0x181818,shininess:22})
Object.assign(fitMat,{stop_stone:stopPaint('#9d9a92'),stop_steel:stopPaint('#4c5a63'),stop_roof:stopPaint('#3c4a52'),stop_trim:stopPaint('#d9dcd8'),stop_panel:stopPaint('#2f6a8c'),stop_plank:stopPaint('#8a5f38'),stop_pane:new T.MeshPhongMaterial({color:0x9fb6bd,transparent:true,opacity:.34,specular:0x777777,shininess:60,depthWrite:false}),
 stop_board:new T.MeshLambertMaterial({map:texture(128,160,c=>{c.fillStyle='#f1efe6';c.fillRect(0,0,128,160);c.fillStyle='#1f4f8a';c.fillRect(0,0,128,26);c.fillStyle='#fff';c.font='bold 17px Arial';c.fillText('РАСПИСАНИЕ',8,19);c.fillStyle='#3a3a3a';for(let i=0;i<9;i++)for(let j=0;j<5;j++)c.fillRect(8+j*23,36+i*13,j?16:10,6)})}),
 stop_flag:new T.MeshLambertMaterial({map:texture(128,160,c=>{c.fillStyle='#1f5aa6';c.fillRect(0,0,128,160);c.fillStyle='#fff';c.fillRect(12,12,104,136);c.fillStyle='#1b1b1b';c.fillRect(30,40,68,58);c.fillStyle='#fff';c.fillRect(36,47,56,20);c.fillStyle='#1b1b1b';c.fillRect(36,98,13,12);c.fillRect(79,98,13,12);c.font='bold 22px Arial';c.textAlign='center';c.fillText('А · 7',64,138)})})})
const postShape=new T.CylinderGeometry(.075,.125,1,10),tubeShape=new T.CylinderGeometry(.5,.5,1,8),lidShape=new T.CylinderGeometry(.5,.5,1,28),paintShape=new T.PlaneGeometry(1,1).rotateX(-PI/2),plateShape=new T.BoxGeometry(1,1,1)
function furnishStreets(x,z){
 release(streetFit);busStops=[];let parts={}
 let post=[],arm=[],head=[],glass=[],pool=[],grate=[],bars=[],lid=[],plate=[],pole=[],paint=[],far=mobileGraphics?170:260,W='#ffffff'
 const list=[];for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){let t=streetTiles.get((Math.floor(x/cell)+i)*10000+Math.floor(z/cell)+j);if(t)list.push(t)}
 const near=(p,r)=>Math.abs(p[0]-x)<r&&Math.abs(p[1]-z)<r
 for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){let t=streetTiles.get((Math.floor(x/cell)+i)*10000+Math.floor(z/cell)+j);if(t)for(let s of stopsOf(t))if(near([s.x,s.z],210)){
  busStops.push(s);let X=Math.cos(s.a),Z=-Math.sin(s.a),y=surfaceHeight(s.x,s.z)
  for(let [k,a,h,b,w,t,d] of SHELTER)instance(parts[k]??=[],s.x+X*a+Math.sin(s.a)*b,y+h,s.z+Z*a+Math.cos(s.a)*b,w,t,d,s.a,0,0,W)
  let A=s.x-X*3.1+Math.sin(s.a)*1.2,B=s.z-Z*3.1+Math.cos(s.a)*1.2,Y=surfaceHeight(A,B);instance(pole,A,Y+1.45,B,.06,2.9,.06,0,0,0,W);instance(parts.flag??=[],A,Y+2.62,B,.5,.62,.03,s.a+PI/2,0,0,W)
 }}
 for(let t of list){
  for(let p of t.posts)if(near(p,far)){ // [x, z, which way the road is]
   let [a,b,r]=p,y=terrainY(a,b)+Math.max(0,underfoot(a,b).y),X=Math.sin(r),Z=Math.cos(r)
   instance(post,a,y+3.9,b,1,7.9,1,r,0,0,W);instance(arm,a+X*.8,y+8.02,b+Z*.8,.06,1.75,.06,r,PI/2-.12,0,W);instance(head,a+X*1.75,y+8.10,b+Z*1.75,.27,.12,.68,r,-.08,0,'#9aa0a3');instance(glass,a+X*1.75,y+8.035,b+Z*1.75,.2,.03,.5,r,-.08,0,W)
   if(near(p,130)){let A=a+X*2.4,B=b+Z*2.4;instance(pool,A,terrainY(A,B)+.075,B,13,1,13,r,0,0,W)}
  }
  for(let p of t.signs)if(near(p,160)){let [a,b,r]=p,y=terrainY(a,b)+Math.max(0,underfoot(a,b).y);instance(pole,a,y+1.4,b,.06,2.8,.06,0,0,0,W);instance(plate,a,y+2.5,b,.66,.66,.025,r,0,0,W)}
  for(let p of t.zebras)if(near(p,190)){let [a,b,r,w]=p,X=Math.sin(r),Z=Math.cos(r),n=Math.floor((w-.5)/1);for(let i=0;i<n;i++){let o=(i-(n-1)/2)*1,A=a+Z*o,B=b-X*o;let e=terrainY(A+X*2,B+Z*2)-terrainY(A-X*2,B-Z*2);instance(paint,A,terrainY(A,B)+.056,B,.42,1,4,r,-Math.atan2(e,4),0,W)}}
  if(mobileGraphics)continue
  for(let p of t.drains)if(near(p,90)){let [a,b,r]=p,X=Math.cos(r),Z=-Math.sin(r),A=a-X*.21,B=b-Z*.21,y=terrainY(A,B)+.052;instance(grate,A,y,B,.36,.02,.62,r,0,0,W);for(let i=0;i<5;i++)instance(bars,A,y+.012,B,.34,.016,.035,r,0,0,W),bars[bars.length-1][0].multiply(new T.Matrix4().makeTranslation(0,0,(i-2)*3.4))}
  for(let p of t.covers)if(near(p,110)){let [a,b]=p;instance(lid,a,terrainY(a,b)+.052,b,.70,.034,.70,a,0,0,W)}
 }
 batch(streetFit,postShape,fitMat.post,post);batch(streetFit,tubeShape,fitMat.steel,arm);batch(streetFit,cube,fitMat.steel,head);batch(streetFit,cube,fitMat.glass,glass,false);batch(streetFit,tubeShape,fitMat.steel,pole);batch(streetFit,plateShape,fitMat.sign,plate)
 for(let k in parts)batch(streetFit,cube,fitMat['stop_'+k],parts[k],k!=='pane')
 batch(streetFit,paintShape,fitMat.paint,paint,false);batch(streetFit,cube,fitMat.grate,grate,false);batch(streetFit,cube,fitMat.iron,bars,false);batch(streetFit,lidShape,fitMat.cover,lid,false)
 let before=streetFit.children.length;batch(streetFit,paintShape,fitMat.pool,pool,false);lampPools=streetFit.children[before]||null;if(lampPools){lampPools.renderOrder=4;lampPools.receiveShadow=false};lightLamps()
}
function lightLamps(){let night=indoors<0&&state.evening!==false;if(lampPools)lampPools.visible=night;fitMat.glass.color.setHex(night?0xffc27a:0xd9dbd2)}
