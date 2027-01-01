// What stands in the streets, yards and gardens: trees, hedges, benches, kiosks, fences, playgrounds, poles and wires.
// tools/town.py works out where, tools/plants.py and tools/things.py make the shapes. Everything's kept in fifty-metre squares
// that are stood up a few at a time as you come near, and copied whole into one list for each kind of thing.
const GROWN='maple linden birch poplar rowan apple spruce lilac shrub barberry warm mixed'.split(' '),STOOD=[...GROWN,...'bench plank bin planter bed tyre table kiosk0 kiosk1 kiosk2 kiosk3 hut store porch phone skips board pillar hoarding pole swing slide sandbox roundabout climber bars washing carpets logs greenhouse veg pump boat'.split(' ')]
const STRUNG='hedge hoop rail picket boards sheet net gas wires wicket gates'.split(' '),PIECE={hedge:1,hoop:1,rail:2,picket:2,boards:2,sheet:2,net:2,gas:4,wicket:1.16,gates:3.24}
const SQ=50,townShapes={},townSets={},townSquares=new Map(),townFit=group(city),townSolids=new Map(),townTime={value:0},townGlow={value:0}
// [how far off it's drawn, how far its nearer and finer version goes]
const TREES={maple:1,linden:1,birch:1,poplar:1,rowan:1,apple:1,spruce:1},SEEN={lilac:[150,45],shrub:[105,38],barberry:[105,38],warm:[62],mixed:[62],hedge:[190,42],picket:[170,42],boards:[190,42],sheet:[190],net:[120],hoop:[72],rail:[110],gas:[150],wires:[240],gates:[190],wicket:[150],kiosk0:[260],kiosk1:[260],kiosk2:[260],kiosk3:[260],hut:[260],store:[260],porch:[230],pole:[260],hoarding:[300],pillar:[200],skips:[170],greenhouse:[150],washing:[130],veg:[80],bench:[95],plank:[80],bin:[62],tyre:[70]}
const seenFrom=k=>(TREES[k]?[330,46]:SEEN[k]||[115]).map(n=>n*(mobileGraphics?.62:1))
// Half the width and depth of what you'd bump into, and how far forward its middle is
const BULK={maple:[.2],linden:[.22],birch:[.16],poplar:[.28],rowan:[.12],apple:[.16],spruce:[.22],lilac:[.5],bench:[.95,.32,-.08],plank:[.8,.2],bin:[.24],planter:[.6],bed:[1.5,.64],tyre:[.46],table:[.86,.95],porch:[.98,.44,.22],phone:[.5,.5],skips:[2.35,1.05],board:[.86,.1],pillar:[.68],hoarding:[.3,.2],pole:[.17],swing:[1.6,.12],slide:[.45,1.5,-.2],sandbox:[1.25,1.25],roundabout:[1],climber:[.5,1.55],bars:[1.3,.07],carpets:[1.34,.1],logs:[1.15,.32],greenhouse:[1.25,2.2],pump:[.2],boat:[.75,1.95]},TOP={lilac:2.4,porch:2.65,phone:2.4,skips:1.6,board:2.1,pillar:3,hoarding:6,pole:8,greenhouse:2,logs:1.3,boards:1.85,sheet:1.95,net:1.5,wicket:1.7,gates:2.1,picket:1.2,hedge:.95},DEEP={hedge:.34,rail:.06,picket:.07,boards:.07,sheet:.07,net:.05,wicket:.07,gates:.08}
const LEAF=['#ffffff','#f4e6bb','#dbe8bd','#ffdca6','#eaf0c9','#d3e2b6','#fff0c4','#f7cf94'],GREEN=['#ffffff','#e5ebd2','#f0e2ae','#d4e2bf','#f6f2dc','#dfe6c4','#e9d9a4','#cfdcb8'],SLAT=['#7d5130','#3d6b4b','#2f5b82','#8c3d2f','#a87a3f','#5d6b45','#6d5440','#35708a'],BOARD=['#3f6d4f','#6f4c33','#31618a','#8d867b','#a39c8c','#5d7047','#7c3a2c','#c2a763','#4c5a5f','#857257','#2f7d78','#94908a'],BRIGHT=['#c23b2e','#2f6fae','#e0a92a','#3b8a4e','#d86f2c','#6c4f9a','#2a8f9a','#cfd3d0'],STEEL=['#7d5a43','#5b6c74','#7c3b34','#4c6b56','#8a8477','#3f5870','#6b5a7a','#90734a']
const PAINT={hedge:GREEN,lilac:GREEN,shrub:GREEN,barberry:LEAF,spruce:GREEN,bench:SLAT,plank:SLAT,table:SLAT,picket:BOARD,boards:BOARD,sheet:BOARD,wicket:BOARD,gates:BOARD,porch:STEEL,hut:STEEL,store:STEEL,skips:['#9aa39a','#8fa0aa'],hoop:['#e8e8e2','#3f7a55','#2f6fae','#d9b43a'],rail:['#d8dad6'],phone:['#a5372c','#2f5f95'],pump:['#2f6a98','#a5372c'],washing:['#8b9296'],carpets:['#8b9296'],boat:['#3d6b4b','#31618a','#7c3a2c','#8d867b'],tyre:['#e8e6de','#2f6fae','#d9b43a','#3b8a4e']},paintOf={}
const painted=(k,t)=>{let l=PAINT[k]||(GROWN.includes(k)?LEAF:BRIGHT);return paintOf[l[t%l.length]]??=new T.Color(l[t%l.length]).convertSRGBToLinear()}
function townLook(map,leafy){
 let m=new T.MeshLambertMaterial({map,vertexColors:true,side:leafy?T.DoubleSide:T.FrontSide,alphaTest:.42})
 m.onBeforeCompile=s=>{
  s.uniforms.windy=townTime
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float take;uniform float windy;').replace('#include <color_vertex>',(leafy?'vColor=color*1.11;':'vColor=pow(color,vec3(2.2));')+'\n#ifdef USE_INSTANCING_COLOR\nvColor*=mix(vec3(1.),instanceColor,take);\n#endif')
  // Kiosks are lit up inside after dark, and their signs a little
  if(!leafy){s.uniforms.glow=townGlow;s.fragmentShader='uniform float glow;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','if(vUv.x<.5&&vUv.y>.5)totalEmissiveRadiance+=diffuseColor.rgb*glow*(vUv.y<.75?1.15:.45);')}
  if(leafy){
   s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n#ifdef USE_INSTANCING\n{vec3 o=instanceMatrix[3].xyz;float h=max(0.,position.y-.3);transformed.x+=sin(windy*1.1+o.x*.6+position.y*.8+position.z)*.0075*h*take;transformed.z+=sin(windy*.9+o.z*.5+position.y*.7+position.x)*.006*h*take;}\n#endif')
   s.fragmentShader=s.fragmentShader.split('gl_FrontFacing').join('true')
  }
 };m.customProgramCacheKey=()=>leafy?'leafy':'made';return m
}
const townPicture=name=>again(()=>new Promise((ok,no)=>new T.TextureLoader().load(townURLs[name],t=>{
 if(mobileGraphics){let c=document.createElement('canvas');c.width=t.image.width/2;c.height=t.image.height/2;c.getContext('2d').drawImage(t.image,0,0,c.width,c.height);t=new T.CanvasTexture(c)}
 t.flipY=false;t.encoding=T.sRGBEncoding;t.anisotropy=mobileGraphics?1:4;t.needsUpdate=true;ok(t)},undefined,no)))
// The shapes and pictures come while you're already playing
async function furnishTown(){
 await new Promise(r=>setTimeout(r,60));townRest?.()
 let [plants,things,leaves,stuff]=await Promise.all([again(()=>unpack('plants',townURLs)),again(()=>unpack('things',townURLs)),townPicture('leaves'),townPicture('thingsPic')])
 let green=townLook(leaves,true),hard=townLook(stuff,false),dark=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:leaves,alphaTest:.42})
 for(let [d,m] of [[plants,green],[things,hard]])for(let k in d.parts){
  let g=new T.BufferGeometry(),a=d.a,q=d.parts[k],P=a[k+'.pos'],U=a[k+'.uv'],n=P.length/4,pos=new Float32Array(n*3),uv=new Float32Array(n*2),take=new Float32Array(n)
  for(let i=0;i<n;i++){for(let j=0;j<3;j++)pos[i*3+j]=P[i*4+j]/65535*q.size[j]+q.lo[j];uv[i*2]=U[i*2]/65535;uv[i*2+1]=U[i*2+1]/65535;take[i]=P[i*4+3]/65535}
  g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setAttribute('normal',new T.BufferAttribute(a[k+'.nor'],4,true));g.setAttribute('color',new T.BufferAttribute(a[k+'.col'],3,true));g.setAttribute('take',new T.BufferAttribute(take,1));g.setIndex(new T.BufferAttribute(a[k+'.tri'],1));townShapes[k]={g,m,dark:m===green?dark:null}
 }
 townDrawn=null
}
let townDrawn=null,townLeft=[]
// What the small buildings really are is needed before any are built. Where everything else goes can wait till the title's up
let townRest=null
async function layTown(){
 let read=await tables('assets/town.z',townData)
 for(let {head:[id,what]} of read(2,[1])){let row=buildingsById.get(id);if(row){row.style=['public','kiosk','kiosk','shop'][what];row.walls=null}}
 townRest=()=>{
 let square=(x,z)=>{let k=Math.floor(x/SQ)*10000+Math.floor(z/SQ),s=townSquares.get(k);if(!s)townSquares.set(k,s={key:k,x:(Math.floor(x/SQ)+.5)*SQ,z:(Math.floor(z/SQ)+.5)*SQ,one:[],long:[],up:null});return s}
 // Plants come as places only: how each is turned, its size and its shade follow from where it is
 for(let {head:[k],pts} of read(1,[10,10])){let kind=STOOD[k],low=TREES[kind]?.74:.8;for(let [x,z] of pts){let h=Math.abs(Math.sin(x*12.9898+z*78.233)*43758.5453)%1;square(x,z).one.push([kind,x,z,h*6.28,low+(h*17%1)*.42,Math.floor(h*389)%16,1])}}
 for(let {head:[k],pts} of read(1,[20,20,20,20,1,20]))for(let p of pts){let o=square(p[0],p[1]).one,[x,z,a]=p;o.push([STOOD[k],...p])
  let set=(i,j,up)=>o.push([(Math.round(x)&1)?'warm':'mixed',x+Math.cos(a)*i+Math.sin(a)*j,z-Math.sin(a)*i+Math.cos(a)*j,i*9+j*5,.85+((i*i*7+j*3+9)%1)*.2,0,1,up])
  if(STOOD[k]==='planter')for(let i=0;i<3;i++)set(Math.sin(i*2.1)*.24,Math.cos(i*2.1)*.24,.44)
  if(STOOD[k]==='bed')for(let i=-3;i<=3;i++)for(let j of [-.28,.28])set(i*.41,j+(i%2)*.06,.13)
 }
 for(let {head:[k,t],pts:[a,b]} of read(2,[10,10])){
  let kind=STRUNG[k],L=dist(b[0]-a[0],b[1]-a[1]);if(L<.1)continue
  if(kind==='wires'){square((a[0]+b[0])/2,(a[1]+b[1])/2).long.push([kind,a[0],a[1],b[0],b[1],t]);continue}
  let n=Math.max(1,Math.round(L/PIECE[kind]));for(let i=0;i<n;i++){let p=i/n,q=(i+1)/n,x=a[0]+(b[0]-a[0])*p,z=a[1]+(b[1]-a[1])*p,u=a[0]+(b[0]-a[0])*q,v=a[1]+(b[1]-a[1])*q;square((x+u)/2,(z+v)/2).long.push([kind,x,z,u,v,t])}
 }
 // The trees round the yard where it all starts. They were there before, and nobody can walk into them
 let R=seeded(206);for(let j=0;j<19;j++){let x=yard.position.x+j*2.75-23,z=yard.position.z+(j%2?1:-1)*(6.4+R()*3);if(j%3<2)square(x,z).one.push([['linden','maple','birch','rowan'][j%4],x,z,R()*6,.7+R()*.35,Math.floor(R()*16),0])}
 townRest=null}
}
const townObj=new T.Object3D()
function addSolid(s,x,z,a,w,d,top){
 let q=[x,z,Math.sin(a),Math.cos(a),w,d,terrainY(x,z)+top],r=Math.hypot(w,d)+.5;for(let i=Math.floor((x-r)/8);i<=Math.floor((x+r)/8);i++)for(let j=Math.floor((z-r)/8);j<=Math.floor((z+r)/8);j++){let k=i*100000+j;if(!townSolids.has(k))townSolids.set(k,[]);townSolids.get(k).push(q);s.cells.push([k,q])}
}
// Is there a bench, a trunk or a fence here?
function townSolid(x,z,pad=.24){for(let [a,b,s,c,w,d] of townSolids.get(Math.floor(x/8)*100000+Math.floor(z/8))||nothing){let u=x-a,v=z-b;if(Math.abs(u*c-v*s)<w+pad&&Math.abs(u*s+v*c)<d+pad)return true}return false}
// Would the camera be in it, or behind it? `beside`: count trunks and posts too, and anything close enough to fill the picture
function townTall(x,z,y,beside){let pad=beside?.45:.15;for(let [a,b,s,c,w,d,top] of townSolids.get(Math.floor(x/8)*100000+Math.floor(z/8))||nothing){if(top<y||!beside&&w<.6&&d<.6)continue;let u=x-a,v=z-b;if(Math.abs(u*c-v*s)<w+pad&&Math.abs(u*s+v*c)<d+pad)return true}return false}
function standUp(s){
 let up={},M=townObj;s.cells=[]
 const add=(k,t)=>{let l=up[k]??={m:[],c:[]};l.m.push(...M.matrix.elements);let c=painted(k,t);l.c.push(c.r,c.g,c.b)}
 for(let [k,x,z,a,size,t,wide,lift=0] of s.one){
  if(inMarket(x,z,TREES[k]?1.6:.9))continue
  if(k!=='porch'&&stopNear(x,z,BULK[k]||TREES[k]?4.4:3.2))continue
  let b=BULK[k],y=0,kiosk=k.startsWith('kiosk')||k==='hut'||k==='store'
  if(k==='porch')y=Math.max(surfaceHeight(x+Math.sin(a)*1.3,z+Math.cos(a)*1.3),surfaceHeight(x+Math.sin(a)*2.1,z+Math.cos(a)*2.1))-.06
  else if(kiosk){y=-1e9;for(let u of [-1.4,1.4])for(let v of [-1.2,1.2])y=Math.max(y,terrainY(x+u,z+v)+.01)}
  else if(b&&!TREES[k]&&b[0]>.9){y=Math.min(1e9,...[[0,0],[b[0]*.8,0],[-b[0]*.8,0]].map(([u])=>surfaceHeight(x+Math.cos(a)*u,z-Math.sin(a)*u)))}
  else y=TREES[k]||k==='veg'?terrainY(x,z):surfaceHeight(x,z)
  M.position.set(x,y+lift,z);M.rotation.set(0,a,0);if(kiosk)M.scale.set(size,1,wide);else M.scale.setScalar(size);M.updateMatrix();add(k,t)
  if(b&&wide&&!kiosk){let o=b[2]||0;addSolid(s,x+Math.sin(a)*o,z+Math.cos(a)*o,a,b[0]*size,(b[1]??b[0])*size,TREES[k]?9:TOP[k]||1)}
 }
 for(let [k,x,z,u,v,t] of s.long){
  let L=dist(u-x,v-z),X=(x+u)/2,Z=(z+v)/2,a=Math.atan2(-(v-z),u-x);if(k!=='wires'&&(stopNear(X,Z,4)||inMarket(X,Z,.8)))continue
  let p=terrainY(x,z),q=terrainY(u,v),y=(p+q)/2,e=M.matrix.elements;M.position.set(X,y,Z);M.rotation.set(0,a,0)
  if(k==='wires'){M.position.y=Math.max(p,q)+8.2-Math.abs(p-q)/2;M.scale.set(L,.55+L*.012,1)}else M.scale.set(L/PIECE[k],1,1)
  M.updateMatrix();e[1]+=(q-p)/(PIECE[k]||1) // leans with the slope, and stays upright
  add(k,t);if(DEEP[k])addSolid(s,X,Z,a,L/2,DEEP[k],TOP[k]||1)
 }
 for(let k in up){up[k].m=new Float32Array(up[k].m);up[k].c=new Float32Array(up[k].c)}
 s.up=up
}
function fallDown(s){for(let [k,q] of s.cells){let l=townSolids.get(k);if(!l)continue;let i=l.indexOf(q);if(i>=0)l.splice(i,1);if(!l.length)townSolids.delete(k)}s.up=null;s.cells=null}
const townGap=(s,x,z)=>Math.hypot(Math.max(0,Math.abs(s.x-x)-SQ/2),Math.max(0,Math.abs(s.z-z)-SQ/2))
// Stands up what's nearest first, for a few thousandths of a second at a time; what's right beside you, straight away
function raiseTown(x,z,all=false){
 let far=mobileGraphics?215:345,n=Math.ceil(far/SQ),i0=Math.floor(x/SQ),j0=Math.floor(z/SQ),want=[]
 for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++){let s=townSquares.get((i0+i)*10000+j0+j);if(s&&!s.up){let d=townGap(s,x,z);if(d<far)want.push([d,s])}}
 if(!want.length)return false
 want.sort((a,b)=>a[0]-b[0]);let t=performance.now(),did=false;for(let [d,s] of want){if(!all&&d>12&&performance.now()-t>(d<90?5:2.2))break;standUp(s);did=true}
 for(let s of townSquares.values())if(s.up&&townGap(s,x,z)>far+260)fallDown(s)
 return did
}
function townSet(k,n){
 let q=townSets[k],S=townShapes[k];if(q&&q.room>=n)return q.mesh
 if(q){townFit.remove(q.mesh);q.mesh.dispose()}
 let room=Math.ceil(n*1.4)+16,mesh=new T.InstancedMesh(S.g,S.m,room);mesh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(room*3),3);mesh.frustumCulled=false;mesh.receiveShadow=true;if(S.dark)mesh.customDepthMaterial=S.dark;townFit.add(mesh);townSets[k]={mesh,room};return mesh
}
function drawTown(x,z,now=false){
 townFit.visible=indoors<0;if(!townShapes.maple||indoors>=0)return
 townTime.value=performance.now()/1000;townGlow.value=state.evening===false?0:1;let fresh=raiseTown(x,z,now)
 if(!now&&!fresh&&townDrawn&&dist(townDrawn[0]-x,townDrawn[1]-z)<7)return
 if(!now&&fresh&&townDrawn&&dist(townDrawn[0]-x,townDrawn[1]-z)<7&&performance.now()-townDrawn[2]<180)return
 townDrawn=[x,z,performance.now()];let lists={}
 for(let s of townSquares.values()){if(!s.up)continue;let d=townGap(s,x,z);if(d>345)continue
  for(let k in s.up){let [far,near]=seenFrom(k);if(d>far)continue;let fine=!near||d<near||!townShapes[k+'-far'];(lists[fine?k:k+'-far']??=[]).push(s.up[k])}
 }
 for(let k in townSets)if(!lists[k])townSets[k].mesh.visible=false
 for(let k in lists){
  let n=0;for(let l of lists[k])n+=l.c.length/3;let m=townSet(k,n),i=0;for(let l of lists[k]){m.instanceMatrix.array.set(l.m,i*16);m.instanceColor.array.set(l.c,i*3);i+=l.c.length/3}
  m.count=n;m.visible=n>0;m.castShadow=!k.endsWith('-far')&&!['wires','warm','mixed','veg'].includes(k);m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true
 }
 renderer.shadowMap.needsUpdate=true
}
