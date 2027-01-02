// The railway: a bed of stones, sleepers in it, rails standing on those, wires over the station, wagons in the yards and trains.
// Where it all goes is worked out beforehand by tools/rails.py; the coach, the engine and the wagons are made by tools/rolling.py.
const BED=.16,TIE=.205,HEAD=.365,HALF=1.75,GAUGE=.796,TIES=.545
const railBins=new Map(),railsAt=(x,z)=>railBins.get(Math.floor(x/BIN)*20000+Math.floor(z/BIN))||nothing
const trackRoutes=[],railFit=group(city),rollSet={},stockTiles=new Map()
let trackBits={},sleepSet=null,sleepAt=null,rollAt=null,movers=[],liner=null
async function loadRails(){
 const read=await tables('assets/rails.z?v=v4',railData),c=100
 let routes=read(1,[c,c,20,20]),banks=read(0,[c,c]),decks=read(2,[c,c,200]),fills=read(0,[c,c]),bits={}
 for(let [k,n] of [['gantries',4],['masts',4],['spans',4],['motors',3],['stops',3],['signals',3]])bits[k]=read(0,Array(n).fill(c))[0]?.pts||[]
 let stock=read(0,[1,20,1])[0]?.pts||[];trackBits=bits
 for(let r of routes){let p=r.pts,at=new Float64Array(p.length);for(let i=1;i<p.length;i++)at[i]=at[i-1]+dist(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);trackRoutes.push({p,at,L:at[at.length-1],wired:!!r.head[0]});r.n=trackRoutes.length-1}
 const tile=(a,b)=>streetTile((a[0]+b[0])/2,(a[1]+b[1])/2)
 share(routes,(r,a,b,m,n,u,s,L)=>tile(a,b).track.push({track:1,a,b,m,n,u,s,L,n0:r.n,wood:!r.head[0]&&chance(r.n*3.7)<.55}))
 share(banks,(r,a,b,m,n,u,s,L)=>tile(a,b).banks.push({bank:1,a,b,m,n,u,s,L}))
 share(decks,(r,a,b,m,n,u,s,L)=>tile(a,b).decks.push({deck:1,road:r.head[1],w:r.head[0]/10,a,b,m,n,u,s,L}))
 for(let r of fills)if(r.pts.length>2)streetTile(r.pts[0][0],r.pts[0][1]).beds.push(r.pts)
 for(let [i,s,k] of stock){let kind=['open','van','tank'][k>>2];
  // A gap is left wherever the way to a job goes across
  if([-7,-3.5,0,3.5,7].some(d=>{let p=placeOn(trackRoutes[i],s+d);return onGuide(p.x,p.z,2.6)}))continue
  leaveOn(trackRoutes[i],s,kind,k&3)}
 // Two trains standing at the platforms, and one that comes through
 let stood=[];for(let [b,from,dir,coaches] of [[-26.65,-3.5,1,4],[33.13,95,-1,5]]){let r=routeNear(from,b);if(!r)continue;stood.push(r.route);let s=r.s,way=placeOn(r.route,Math.min(r.route.L-1,s+4)),f=stationLocal(way.x,way.z)[0]>from===(dir>0)?1:-1
  for(let [kind,flip] of [['loco',0],['loco',1],...Array(coaches).fill(['coach',0])]){let L=LONG[kind];s+=f*L/2;leaveOn(r.route,s,kind,0,(f>0)!==!!flip);s+=f*L/2}}
 // The line for it is pieced together from clear stretches: on from the end of each to the next, over the points, till it's well out of sight of the station
 let clear=p=>{for(let i=1;i<p.length;i++){let [a,b]=p[i-1],[u,v]=p[i],n=Math.ceil(dist(u-a,v-b)/6);for(let j=0;j<=n;j++)if(stockAt(a+(u-a)*j/n,b+(v-b)*j/n,1.9))return false}return true},out=e=>dist(e[0]-stationSite.x,e[1]-stationSite.z)
 let farther=(p,seen)=>{
  let e=p[p.length-1],g=p[p.length-2],L=dist(e[0]-g[0],e[1]-g[1]),hx=(e[0]-g[0])/L,hz=(e[1]-g[1])/L,best=p;if(seen.length>5||out(e)>900)return p
  for(let r of trackRoutes){if(seen.includes(r))continue;let q=r.p
   for(let i=1;i<q.length;i++){let [a,b]=q[i-1],u=q[i][0]-a,v=q[i][1]-b,M=u*u+v*v||1,f=Math.max(0,Math.min(1,((e[0]-a)*u+(e[1]-b)*v)/M));if(dist(a+u*f-e[0],b+v*f-e[1])>1.6)continue;let c=(u*hx+v*hz)/Math.sqrt(M);if(Math.abs(c)<.985)break
    let rest=(c>0?q.slice(i):q.slice(0,i).reverse()).filter(w=>dist(w[0]-e[0],w[1]-e[1])>14);if(rest.length&&clear([e,...rest])){let way=farther([...p,...rest],[...seen,r]);if(out(way[way.length-1])>out(best[best.length-1])+20)best=way}break}}
  return best
 }
 let ways=trackRoutes.filter(r=>r.wired&&!stood.includes(r)&&r.L>1500&&clear(r.p)).map(r=>{let p=farther(r.p,[r]);p=farther([...p].reverse(),[r]);let at=new Float64Array(p.length);for(let i=1;i<p.length;i++)at[i]=at[i-1]+dist(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);return {p,at,L:at[p.length-1],near:Math.min(...p.map(out)),ends:Math.min(out(p[0]),out(p[p.length-1]))}})
 let good=r=>(r.near<140)*2+(r.ends>420);ways.sort((a,b)=>good(b)-good(a)||b.L-a.L)
 if(ways.length)liner={route:ways[0],s:-1,v:0,wait:12,cars:[]}
}
const LONG={loco:16.4,coach:24.54,open:13.92,van:14.9,tank:12.1}
function placeOn(r,s){
 let lo=0,hi=r.at.length-1;while(hi-lo>1){let m=lo+hi>>1;if(r.at[m]>s)hi=m;else lo=m}
 let f=(s-r.at[lo])/(r.at[hi]-r.at[lo]||1),a=r.p[lo],b=r.p[hi];return {x:a[0]+(b[0]-a[0])*f,z:a[1]+(b[1]-a[1])*f}
}
function routeNear(a,b){let best=null,d=9,x=stationSite.x+a*stationCos+b*stationSin,z=stationSite.z-a*stationSin+b*stationCos;for(let r of trackRoutes)if(r.wired)for(let i=1;i<r.p.length;i++){let p=r.p[i-1],q=r.p[i],u=q[0]-p[0],v=q[1]-p[1],L=u*u+v*v||1,f=Math.max(0,Math.min(1,((x-p[0])*u+(z-p[1])*v)/L)),e=dist(p[0]+u*f-x,p[1]+v*f-z);if(e<d){d=e;best={route:r,s:r.at[i-1]+f*Math.sqrt(L)}}}return best}
// A wagon sits on its two bogies, so it follows the curve
function onTrackAt(r,s,kind,tone=0,back=false,q={}){
 let L=LONG[kind],A=placeOn(r,s+L*.34),B=placeOn(r,s-L*.34),ya=terrainY(A.x,A.z),yb=terrainY(B.x,B.z),a=Math.atan2(A.x-B.x,A.z-B.z)
 q.x=(A.x+B.x)/2;q.z=(A.z+B.z)/2;q.y=(ya+yb)/2+HEAD;q.a=back?a+PI:a;q.p=Math.atan((ya-yb)/(L*.68))*(back?1:-1);q.kind=kind;q.tone=tone;q.L=L;return q
}
function leaveOn(r,s,kind,tone,back){
 if(s<LONG[kind]/2||s>r.L-LONG[kind]/2)return;let q=onTrackAt(r,s,kind,tone,back),k=cellId(q.x,q.z);if(!stockTiles.has(k))stockTiles.set(k,[]);stockTiles.get(k).push(q)
}
// Is something on the rails standing here? `above`: only if it's taller than that
function stockAt(x,z,pad=1.56,above=null){
 const hit=q=>{let u=x-q.x,v=z-q.z;if(u*u+v*v>230)return false;let s=Math.sin(q.a),c=Math.cos(q.a);return Math.abs(u*c-v*s)<pad&&Math.abs(u*s+v*c)<q.L/2-.2&&(above===null||above<q.y+4)}
 let i=Math.floor(x/cell),j=Math.floor(z/cell),fx=x-i*cell,fz=z-j*cell
 for(let a=fx<14?-1:0;a<=(fx>cell-14?1:0);a++)for(let b=fz<14?-1:0;b<=(fz>cell-14?1:0);b++)for(let q of stockTiles.get((i+a)*10000+j+b)||nothing)if(hit(q))return true
 for(let q of movers)if(hit(q))return true
 return false
}
// ---- the bed, the rails and the crossings, built with the rest of the street
function railSkins(got){
 let world={normalScale:new T.Vector2(1.25,1.25)};surface.ballast=roughMat(got.gravel,got['gravel-n'],'#ddd6cb',1.2);surface.boards=roughMat(got.planks,got['planks-n'],'#a08c74',1.2)
 surface.rail=new T.MeshPhongMaterial({color:new T.Color('#4d372c').convertSRGBToLinear(),specular:0x1a1512,shininess:12})
 surface.railtop=new T.MeshStandardMaterial({color:new T.Color('#c3c6c8').convertSRGBToLinear(),metalness:.85,roughness:.30})
 // From further off: the same stones with the sleepers and rails painted on
 surface.trackbed=new T.MeshPhongMaterial({specular:0x080808,map:texture(256,256,c=>{
  let g=got.gravel.image;c.drawImage(g,0,0,g.width*.9,g.height*.9,0,0,256,160);c.drawImage(g,0,0,g.width*.9,g.height*.9,0,128,256,160);let R=seeded(8)
  for(let i=0;i<4;i++){let y=i*64+20;c.fillStyle='#837d73';c.fillRect(29,y,198,25);c.fillStyle='#5d574f';c.fillRect(29,y+24,198,4);c.fillStyle='#6b6258';for(let k=0;k<30;k++)c.fillRect(29+R()*198,y+R()*25,3,2)}
  for(let o of [-1,1]){let x=128+o*GAUGE/HALF*128;c.fillStyle='#4b382d';c.fillRect(x-6,0,12,256);c.fillStyle='#b9bcbe';c.fillRect(x-3,0,6,256)}})})
 surface.trackbed.color.set('#ddd6cb').convertSRGBToLinear()
}
// Round the outside of a rail: along, and up or down. [across, height, which way it faces across, and up]
const RAIL_SIDE=[[-.075,TIE,-.5,.8],[-.016,TIE+.032,-.7,.7],[-.014,TIE+.115,-1,.1],[-.037,TIE+.128,-1,-.2],[-.037,HEAD-.008,-1,.2],[-.029,HEAD-.001,-.5,.85]]
function layTrack(H,t,fine){
 for(let s of t.track){
  let {a,b,m,n,u,L}=s,N=Math.max(1,Math.ceil(L/(fine?5:11))),rows=N+1,at=(j,o)=>{let f=j/N,X=blend(m[0],n[0],f),Z=blend(m[1],n[1],f),x=blend(a[0],b[0],f)+X*o,z=blend(a[1],b[1],f)+Z*o;return [x,terrainY(x,z),z]}
  let bed=fine?H.ballast:H.trackbed,lift=fine?0:s.n0%7*.003
  for(let j=0;j<rows;j++)for(let o of [-HALF,HALF]){let [x,y,z]=at(j,o);vert(bed,x,y+BED+lift,z,0,1,0,...(fine?[x/2.4,z/2.4]:[(o+HALF)/HALF/2,(s.s+L*j/N)/(TIES*4)]))}
  sew(bed,2,rows);if(!fine)continue
  for(let side of [-GAUGE,GAUGE]){
   for(let e of [1,-1]){let list=e>0?RAIL_SIDE:[...RAIL_SIDE].reverse();for(let j=0;j<rows;j++){let [x,y,z]=at(j,side);for(let [o,h,p,q] of list)vert(H.rail,x+u[0]*o*e,y+h,z+u[1]*o*e,u[0]*p*e,q,u[1]*p*e,0,0)}sew(H.rail,list.length,rows)}
   for(let j=0;j<rows;j++){let [x,y,z]=at(j,side);for(let o of [-.029,.029])vert(H.railtop,x+u[0]*o,y+HEAD,z+u[1]*o,u[0]*o*6,1,u[1]*o*6,0,0)}sew(H.railtop,2,rows)
  }
  // Over a crossing, the gap the wheels run in
  for(let d=0,step=1.1;d<L;d+=step){let p=q=>{let f=Math.min(1,q/L);return [blend(a[0],b[0],f),blend(a[1],b[1],f)]},A=p(d),B=p(d+step);if(!deckAt(...p(d+step/2)))continue
   for(let o of [-GAUGE+.07,GAUGE-.07]){for(let [x,z] of [A,B])for(let e of [-.035,.035]){let X=x+u[0]*(o+e),Z=z+u[1]*(o+e);vert(H.shade,X,terrainY(X,Z)+HEAD-.006,Z,0,1,0,0,0);H.shade.c.push(1,1,1)}sew(H.shade,2,2)}}
 }
 for(let s of t.banks){let {a,b,m,n,L}=s,N=Math.max(1,Math.ceil(L/(fine?5:11))),list=fine?[[0,BED,.5],[.42,BED*.55,.8],[1.05,-.05,.5]]:[[0,BED,.5],[1.05,-.05,.5]]
  for(let j=0;j<=N;j++){let f=j/N,X=blend(m[0],n[0],f),Z=blend(m[1],n[1],f);for(let [o,h,q] of list){let x=blend(a[0],b[0],f)+X*o,z=blend(a[1],b[1],f)+Z*o;vert(H.ballast,x,terrainY(x,z)+h,z,X*q*.4,1,Z*q*.4,x/2.4,z/2.4)}}sew(H.ballast,list.length,N+1)}
 for(let p of t.beds)flatPiece(H.ballast,p,BED-.001,2.4)
 for(let s of t.decks){
  let {a,b,m,n,u,L,w}=s,N=Math.max(1,Math.ceil(L/4)),h=s.road?H.road:H.boards
  for(let j=0;j<=N;j++){let f=j/N,y=blend(a[2],b[2],f);for(let e of [-1,1]){let x=blend(a[0],b[0],f)+blend(m[0],n[0],f)*w/2*e,z=blend(a[1],b[1],f)+blend(m[1],n[1],f)*w/2*e;vert(h,x,terrainY(x,z)+y,z,0,1,0,...(s.road?[x/6,z/6]:[(e+1)*w/4,(s.s+L*f)/2]))}}sew(h,2,N+1)
  for(let e of [1,-1]){for(let j=0;j<=N;j++){let f=j/N,y=blend(a[2],b[2],f),x=blend(a[0],b[0],f)+blend(m[0],n[0],f)*w/2*e,z=blend(a[1],b[1],f)+blend(m[1],n[1],f)*w/2*e,Y=terrainY(x,z);for(let t of e>0?[y,-.05]:[-.05,y])vert(H.kerb,x,Y+t,z,u[0]*e,.2,u[1]*e,(s.s+L*f)/2,t>0?.4:.1)}sew(H.kerb,2,N+1)}
 }
}
function deckAt(x,z){for(let s of railsAt(x,z))if(s.deck){let u=x-s.a[0],v=z-s.a[1],f=-u*s.u[1]+v*s.u[0];if(f>-.02&&f<s.L+.02&&Math.abs(u*s.u[0]+v*s.u[1])<=s.w/2)return s}return null}
// How high the railway is here, if it is here: the crossing, the bed, or the slope at the side of it
const onRail={k:'',y:0}
function railFoot(x,z){
 let here=railsAt(x,z);if(here===nothing)return null
 let bed=9,near=9,side=0;onRail.k=''
 for(let s of here){
  if(s.deck){let u=x-s.a[0],v=z-s.a[1],f=-u*s.u[1]+v*s.u[0];if(f>-.02&&f<s.L+.02&&Math.abs(u*s.u[0]+v*s.u[1])<=s.w/2){onRail.k=s.road?'road':'path';onRail.y=blend(s.a[2],s.b[2],Math.max(0,Math.min(1,f/s.L)));return onRail}}
  else{let u=x-s.a[0],v=z-s.a[1],f=Math.max(0,Math.min(s.L,-u*s.u[1]+v*s.u[0])),p=u+s.u[1]*f,q=v-s.u[0]*f,d=Math.sqrt(p*p+q*q);if(s.track)bed=Math.min(bed,d);else if(d<near){near=d;side=u*s.u[0]+v*s.u[1]}}
 }
 // On it; or between two tracks, where the gap between them is filled up too
 if(bed<=HALF||near<3.1&&side<=0||near>=3.1&&bed<3.6){onRail.k='rails';onRail.y=BED;return onRail}
 if(near<1.05){onRail.k=near<.62?'rails':'verge';onRail.y=BED*(1-near/1.05);return onRail}
 return null
}
// ---- sleepers: drawn one by one round whoever's walking, and painted on the bed beyond that
function sleeperShape(fine){
 let p=[],n=[],c=[],i=[];const q=(A,N,col)=>{let k=p.length/3;for(let v of A){p.push(...v);n.push(...N);c.push(col,col*.985,col*.95)}i.push(k,k+1,k+2,k,k+2,k+3)}
 // Lower in the middle, like the real concrete ones
 let xs=fine?[-.5,-.19,.19,.5]:[-.5,.5],ys=fine?[TIE,TIE-.022,TIE-.022,TIE]:[TIE,TIE],low=BED-.06
 for(let k=1;k<xs.length;k++){let a=xs[k-1],b=xs[k],A=ys[k-1],B=ys[k],w=.105,W=.15;q([[a,A,w],[b,B,w],[b,B,-w],[a,A,-w]],[0,1,0],.95);q([[a,low,W],[b,low,W],[b,B,w],[a,A,w]],[0,.4,.9],.72);q([[b,low,-W],[a,low,-W],[a,A,-w],[b,B,-w]],[0,.4,-.9],.72)}
 q([[.5,low,.15],[.5,low,-.15],[.5,TIE,-.105],[.5,TIE,.105]],[1,.2,0],.8);q([[-.5,low,-.15],[-.5,low,.15],[-.5,TIE,.105],[-.5,TIE,-.105]],[-1,.2,0],.8)
 // The clips that hold the rail down
 if(fine)for(let e of [-1,1])for(let o of [-.13,.13]){let x=(e*GAUGE+o)/2.7,w=.045/2.7*1.2,y=TIE+.045,d=.05;q([[x-w,y,d],[x+w,y,d],[x+w,y,-d],[x-w,y,-d]],[0,1,0],.20);q([[x-w,TIE-.01,d],[x+w,TIE-.01,d],[x+w,y,d],[x-w,y,d]],[0,0,1],.14);q([[x+w,TIE-.01,-d],[x-w,TIE-.01,-d],[x-w,y,-d],[x+w,y,-d]],[0,0,-1],.14);let s=Math.sign(o);q(s>0?[[x+w,TIE-.01,d],[x+w,TIE-.01,-d],[x+w,y,-d],[x+w,y,d]]:[[x-w,TIE-.01,-d],[x-w,TIE-.01,d],[x-w,y,d],[x-w,y,-d]],[s,0,0],.14)}
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(i);return g
}
function sleepersOf(t){
 if(t.ties)return t.ties;let out=[]
 for(let s of t.track){let {a,b,u,L}=s,A=Math.atan2(u[0],u[1])-PI/2
  for(let d=Math.ceil(s.s/TIES)*TIES;d<s.s+L;d+=TIES){let f=(d-s.s)/L,l=blend(a[2],b[2],f),r=blend(a[3],b[3],f);if(a[2]<-.5||b[2]<-.5)continue;if(l<.12)l=0;if(r<.12)r=0;let o=(r-l)/2,x=blend(a[0],b[0],f)+u[0]*o,z=blend(a[1],b[1],f)+u[1]*o,k=chance(d*1.7+s.n0);out.push(x,terrainY(x,z)-(s.wood?.006*k:0),z,A+(s.wood?(k-.5)*.035:0),2.7+l+r,s.wood?1+k:0)}}
 return t.ties=new Float32Array(out)
}
function drawSleepers(x,z,now=false){
 if(!streetTiles.size||!now&&sleepAt&&dist(sleepAt[0]-x,sleepAt[1]-z)<9)return
 let near=mobileGraphics?16:34,far=mobileGraphics?60:118
 if(!sleepSet){let m=new T.MeshPhongMaterial({vertexColors:true,specular:0x090909,shininess:8}),make=(g,n)=>{let o=new T.InstancedMesh(g,m,n);o.instanceColor=new T.InstancedBufferAttribute(new Float32Array(n*3),3);o.frustumCulled=false;o.receiveShadow=true;o.count=0;city.add(o);return o};sleepSet=[make(sleeperShape(true),mobileGraphics?1500:5200),make(sleeperShape(false),mobileGraphics?4200:16000)]}
 sleepAt=[x,z];let n=[0,0],i0=Math.floor(x/cell),j0=Math.floor(z/cell),k=Math.ceil(far/cell)
 for(let i=-k;i<=k;i++)for(let j=-k;j<=k;j++){let t=streetTiles.get((i0+i)*10000+j0+j);if(!t?.track.length)continue;let S=sleepersOf(t)
  for(let q=0;q<S.length;q+=6){let u=S[q]-x,v=S[q+2]-z,d=u*u+v*v;if(d>far*far)continue;let w=d<near*near&&S[q+4]<2.75?0:1,o=sleepSet[w];if(n[w]>=o.instanceMatrix.count)continue
   let a=S[q+3],c=Math.cos(a),s=Math.sin(a),l=S[q+4],M=o.instanceMatrix.array,e=n[w]*16;M[e]=c*l;M[e+1]=0;M[e+2]=-s*l;M[e+3]=0;M[e+4]=0;M[e+5]=1;M[e+6]=0;M[e+7]=0;M[e+8]=s;M[e+9]=0;M[e+10]=c;M[e+11]=0;M[e+12]=S[q];M[e+13]=S[q+1];M[e+14]=S[q+2];M[e+15]=1
   let C=o.instanceColor.array,y=n[w]*3,wood=S[q+5];if(wood){C[y]=.040+wood*.014;C[y+1]=.030+wood*.009;C[y+2]=.023+wood*.006}else{let g=.17+.05*chance(S[q]*.7+S[q+2]);C[y]=g*1.03;C[y+1]=g;C[y+2]=g*.93}n[w]++}}
 sleepSet.forEach((o,w)=>{o.count=n[w];o.instanceMatrix.needsUpdate=o.instanceColor.needsUpdate=true})
}
// ---- gantries, masts and wires; points machines, signals and the blocks at the end of a siding
const railMat={};let wires=null
function furnishRails(x,z){
 release(railFit);if(wires){railFit.remove(wires);wires.geometry.dispose();wires=null}
 if(!railMat.post)Object.assign(railMat,{post:fitMat.post,steel:stopPaint('#7b8386'),rust:stopPaint('#6b4a38'),pot:stopPaint('#7a4326'),black:stopPaint('#1c1d1e'),white:stopPaint('#dcdcd6'),red:stopPaint('#a8302a'),grey:stopPaint('#5f6668'),lamp:new T.MeshBasicMaterial({color:0xff3a22}),green:new T.MeshBasicMaterial({color:0x49ff9a}),line:new T.LineBasicMaterial({color:0x24272a,transparent:true,opacity:.85})})
 let L={};const far=mobileGraphics?260:470,near=(p,r=far)=>Math.abs(p[0]-x)<r&&Math.abs(p[1]-z)<r,W='#ffffff'
 const B=(m,x,y,z,w,h,d,a=0,p=0,r=0)=>instance(L[m]??=[],x,y,z,w,h,d,a,p,r,W)
 // A round bar between two points
 const bar=(m,A,C,w)=>{let u=C[0]-A[0],v=C[1]-A[1],t=C[2]-A[2],l=Math.hypot(u,v,t);instance(L['o'+m]??=[],(A[0]+C[0])/2,(A[1]+C[1])/2,(A[2]+C[2])/2,w,l,w,Math.atan2(u,t),Math.acos(Math.max(-1,Math.min(1,v/l))),0,W)}
 for(let [a,b,c,d] of trackBits.gantries){if(!near([a,b])&&!near([c,d]))continue
  let w=dist(c-a,d-b),X=(c-a)/w,Z=(d-b)/w,y0=terrainY(a,b),y1=terrainY(c,d),top=Math.max(y0,y1)+HEAD+8.15,N=Math.max(4,Math.round(w/1.5)),A=Math.atan2(X,Z)
  for(let [u,v,y] of [[a,b,y0],[c,d,y1]]){B('post',u,(y+top+.5)/2,v,.34,top+.5-y,.42,A);B('grey',u,y+.2,v,.8,.5,.9,A)}
  for(let o of [-.22,.22])for(let h of [0,.62])bar('steel',[a-Z*o,top+h-.62,b+X*o],[c-Z*o,top+h-.62,d+X*o],.07)
  for(let i=0;i<N;i++){let p=i/N*w,q=(i+1)/N*w;for(let o of [-.22,.22])bar('steel',[a+X*p-Z*o,top-(i%2?.62:0),b+Z*p+X*o],[a+X*q-Z*o,top-(i%2?0:.62),b+Z*q+X*o],.045)}
 }
 for(let [a,b,r,reach] of trackBits.masts){if(!near([a,b]))continue;let y=terrainY(a,b),X=Math.sin(r),Z=Math.cos(r),T0=y+HEAD,at=(o,h)=>[a+X*o,T0+h,b+Z*o]
  instance(L.pole??=[],a,y+4.35,b,2.2,8.9,2.2,0,0,0,W);bar('steel',at(.15,7.55),at(reach+.1,7.30),.055);bar('steel',at(.15,6.0),at(reach-.25,7.28),.06);bar('steel',at(1.35,6.62),at(reach,6.04),.035);for(let [o,h] of [[.42,7.53],[.46,6.18]])bar('pot',at(o-.2,h-(h<7?.16:-.01)),at(o+.2,h+(h<7?.16:-.02)),.13)}
 // The wire the engine touches is level; the one that carries it hangs in a curve
 let pts=[],ends=new Map();const seg=(a,b)=>pts.push(...a,...b)
 for(let [a,b,c,d] of trackBits.spans){if(!near([a,b],far+40)&&!near([c,d],far+40))continue
  let w=dist(c-a,d-b),ya=terrainY(a,b)+HEAD,yb=terrainY(c,d)+HEAD,N=Math.max(3,Math.round(w/6.5)),at=(f,h)=>[a+(c-a)*f,ya+(yb-ya)*f+h,b+(d-b)*f],sag=f=>7.32-4*f*(1-f)*(w/52)**2*.95
  seg(at(0,6),at(1,6));for(let i=0;i<N*2;i++)seg(at(i/N/2,sag(i/N/2)),at((i+1)/N/2,sag((i+1)/N/2)));for(let i=0;i<N;i++)seg(at((i+.5)/N,6),at((i+.5)/N,sag((i+.5)/N)));for(let p of [[a,b],[c,d]])ends.set(p[0]*1e5+p[1],p)}
 // What each wire hangs from, under a gantry
 for(let [a,b] of ends.values()){let under=trackBits.gantries.some(([p,q,r,s])=>{let u=r-p,v=s-q,l=u*u+v*v,f=((a-p)*u+(b-q)*v)/l;return f>0&&f<1&&dist(p+u*f-a,q+v*f-b)<1.2});if(!under)continue;let y=terrainY(a,b)+HEAD;B('steel',a,y+7.0,b,.06,1.1,.06);bar('pot',[a,y+7.40,b],[a,y+7.12,b],.14);bar('steel',[a+.5,y+6.5,b],[a,y+6.02,b],.03)}
 if(pts.length){let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));wires=new T.LineSegments(g,railMat.line);wires.frustumCulled=false;railFit.add(wires)}
 for(let [a,b,r] of trackBits.motors)if(near([a,b],130)){let y=terrainY(a,b)+BED,X=Math.sin(r),Z=Math.cos(r);B('grey',a,y+.17,b,.46,.26,.78,r);B('black',a,y+.31,b,.48,.03,.80,r);B('white',a+X*.9,y+.55,b+Z*.9,.05,1.1,.05);B('white',a+X*.9,y+1.12,b+Z*.9,.26,.26,.08,r+.6);B('black',a+X*.9,y+1.12,b+Z*.9,.14,.14,.09,r+.6)}
 for(let [a,b,r] of trackBits.stops)if(near([a,b],260)){let y=terrainY(a,b)+BED,X=Math.sin(r),Z=Math.cos(r);for(let e of [-.79,.79]){let p=[a+Z*e,b-X*e];B('rust',p[0],y+.62,p[1],.16,1.15,.16,r);bar('rust',[p[0],y+1.0,p[1]],[p[0]+X*1.5,y+.05,p[1]+Z*1.5],.14)}for(let i=0;i<6;i++){let e=-1.25+i*.5;B(i%2?'white':'red',a-X*.14+Z*e,y+1.02,b-Z*.14-X*e,.5,.34,.18,r)}}
 for(let [a,b,r] of trackBits.signals)if(near([a,b],380)){let y=terrainY(a,b)+BED,X=Math.sin(r),Z=Math.cos(r),go=chance(a*.31+b*.17)<.35;instance(L.pole??=[],a,y+2.8,b,1,5.6,1,0,0,0,W);B('black',a+X*.18,y+5.1,b+Z*.18,.42,1.25,.2,r);B('black',a+X*.3,y+5.1,b+Z*.3,.34,1.1,.06,r);for(let i=0;i<3;i++)B('black',a+X*.36,y+4.76+i*.36+.13,b+Z*.36,.24,.03,.22,r);B(go?'green':'lamp',a+X*.34,y+4.74+(go?.36:0),b+Z*.34,.15,.15,.02,r)}
 if(L.pole){batch(railFit,postShape,railMat.post,L.pole);delete L.pole}
 for(let k in L)k[0]==='o'&&railMat[k.slice(1)]?batch(railFit,tubeShape,railMat[k.slice(1)],L[k],false):batch(railFit,cube,railMat[k],L[k],['post','rust','grey'].includes(k))
}
// ---- what runs on it
const TONES={open:['#8a5440','#6c7a6a','#8b8780','#9a5b34'],van:['#7c4836','#5d7a5a','#8a6a50','#667486'],tank:['#c9c6bd','#3a3938','#a08a45','#8f959a'],coach:['#ffffff'],loco:['#ffffff']}
const rollGlass=[]
async function loadRolling(){
 let pic=(n,colour)=>new Promise((ok,no)=>new T.TextureLoader().load(rollURLs[n],t=>{t.flipY=false;t.encoding=colour?T.sRGBEncoding:T.LinearEncoding;t.anisotropy=mobileGraphics?3:10;ok(t)},undefined,no)),skins={}
 for(let n of ['coach','loco','wagon']){let [map,normalMap]=await Promise.all([pic(n+'-c',true),pic(n+'-n')]),m=new T.MeshStandardMaterial({vertexColors:true,map,normalMap,metalness:0,roughness:.62,envMap:autoSky,envMapIntensity:.5,shadowSide:T.DoubleSide})
  // Wagons come in several colours, but what's stencilled on them stays white
  m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vPaint;').replace('#include <color_vertex>','vColor=color;\n#ifdef USE_INSTANCING_COLOR\nvPaint=instanceColor;\n#else\nvPaint=vec3(1.);\n#endif');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vPaint;').replace('#include <color_fragment>','float mark_=smoothstep(.46,.60,diffuseColor.g);diffuseColor.rgb*=mix(vPaint*'+(n==='wagon'?'2.1':'1.')+',vec3(1.),'+(n==='wagon'?'mark_':'0.')+');\n#include <color_fragment>')};m.customProgramCacheKey=()=>'roll '+(n==='wagon')
  let g=new T.MeshStandardMaterial({map,roughness:.08,metalness:0,envMap:autoSky,envMapIntensity:1.5,emissive:0xffc98a,emissiveMap:map,emissiveIntensity:0});rollGlass.push([g,n]);skins[n]=[m,g]}
 for(let [k,skin] of [['coach','coach'],['loco','loco'],['open','wagon'],['van','wagon'],['tank','wagon']]){
  let d=await again(()=>unpack(k,rollURLs)),near={},far={};for(let p in d.parts)(p.endsWith('~')?far:near)[p.replace('~','')]=autoGeometry(d,p)
  rollSet[k]={near:pool(near,{body:skins[skin][0],glass:skins[skin][1]},{casts:true},mobileGraphics?24:90),far:pool(far,{body:skins[skin][0]},{},mobileGraphics?160:520),tones:TONES[k].map(c=>({paint:new T.Color(c).convertSRGBToLinear(),plate:0}))};await new Promise(r=>setTimeout(r,10))
 }
 rollAt=null
}
function drawRolling(){
 if(!rollSet.tank)return
 let c=camera.position,out=indoors<0;if(rollAt&&out===rollAt[2]&&!movers.length&&dist(c.x-rollAt[0],c.z-rollAt[1])<5)return;rollAt=[c.x,c.z,out]
 let night=state.evening!==false;for(let [g,n] of rollGlass)g.emissiveIntensity=night?n==='coach'?.75:.9:n==='loco'?.25:0
 let fine=(mobileGraphics?24:58)**2,reach=mobileGraphics?330:760,all=Object.values(rollSet);for(let k of all)k.near.n=k.far.n=0
 const draw=q=>{let d=(q.x-c.x)**2+(q.z-c.z)**2;if(d>reach*reach)return;let k=rollSet[q.kind],p=d<fine&&k.near.n<k.near.most?k.near:k.far;_e1.set(q.p,q.a,0);_m1.makeRotationFromEuler(_e1).setPosition(q.x,q.y,q.z);placeIn(p,_m1,k.tones[q.tone%k.tones.length])}
 if(out){let i0=Math.floor(c.x/cell),j0=Math.floor(c.z/cell),r=Math.ceil(reach/cell);for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++)for(let q of stockTiles.get((i0+i)*10000+j0+j)||nothing)draw(q);for(let q of movers)draw(q)}
 for(let k of all)for(let p of [k.near,k.far]){for(let o of p.all){o.count=p.n;o.visible=p.n>0}if(p.n)for(let a of [p.at,p.paint]){a.updateRange.count=p.n*a.itemSize;a.needsUpdate=true}}
}
// The one that comes through. It slows past the platforms, and stops for anybody on the line
function runTrain(dt){
 if(stage.train)return rideTrain(stage.train,dt);let t=liner;if(!t||indoors>=0||!rollSet.tank)return
 if(!t.cars.length){
  if((t.wait-=dt)>0)return;t.wait=3;let near=false;for(let i=0;i<t.route.p.length;i+=3)if(dist(t.route.p[i][0]-px,t.route.p[i][1]-pz)<900){near=true;break}if(!near)return
  let freight=Math.random()<.6,list=freight?['loco','loco',...Array(20).fill(0).map(()=>['open','van','tank'][Math.floor(Math.random()*3)])]:['loco','loco',...Array(9).fill('coach')],off=0,e=t.route.p,far=p=>dist(p[0]-px,p[1]-pz)>330;t.back=Math.random()<.5;if(!far(t.back?e[e.length-1]:e[0]))t.back=!t.back;if(!far(t.back?e[e.length-1]:e[0]))return
  t.cars=list.map((k,i)=>{let q={k,off:off+LONG[k]/2,tone:Math.floor(Math.random()*4),back:i===1};off+=LONG[k];return q});t.len=off;t.s=0;t.v=9;t.horn=0
 }
 // How far ahead of the engine somebody is, if they're on the line
 let want=13,nose=t.s;if((t.look=(t.look||0)-dt)<=0){t.look=.3;t.ahead=null;for(let d=2;d<110;d+=3){let s=nose+d;if(s>t.route.L)break;let p=placeOn(t.route,t.back?t.route.L-s:s);if(dist(p.x-px,p.z-pz)<3.2){t.ahead=d;break}}}
 let f=placeOn(t.route,t.back?t.route.L-Math.min(nose,t.route.L):Math.min(nose,t.route.L));if(dist(f.x-stationSite.x,f.z-stationSite.z)<330)want=7.5
 if(t.ahead){want=Math.min(want,Math.max(0,(t.ahead-9)*.22));if(!t.horn){t.horn=1;soundBurst('horn',.3);toast('A train. Get off the line!')}}else if(t.v>6)t.horn=0
 t.v+=Math.max(-3.2*dt,Math.min(.9*dt,want-t.v));t.s+=t.v*dt
 movers.length=0;for(let q of t.cars){let s=t.s-q.off;if(s<LONG[q.k]/2+.5||s>t.route.L-LONG[q.k]/2-.5)continue;q.at=onTrackAt(t.route,t.back?t.route.L-s:s,q.k,q.tone,t.back!==q.back,q.at);movers.push(q.at)}
 if(t.s-t.len>t.route.L){t.cars=[];movers.length=0;rollAt=null;t.wait=35+Math.random()*50}
}
const trainNear=(x,z,r)=>movers.some(q=>dist(q.x-x,q.z-z)<r+q.L/2)
