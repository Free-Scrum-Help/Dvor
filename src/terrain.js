// Copernicus GLO-30, sampled in the same UTM coordinates as all OSM objects.
// Elevations are relative to 170 m above sea level, in quarter-metre units.
const dem=cityDetail.terrain,demBytes=Uint8Array.from(atob(dem.samples),c=>c.charCodeAt(0)),demView=new DataView(demBytes.buffer)
// Read out once, and no helper functions in here: it's asked for a hundred thousand times as you walk into a new street
const demTall=new Float32Array(dem.w*dem.h);for(let i=0;i<demTall.length;i++)demTall[i]=demView.getInt16(2*i,true)*.25
// (Plain numbers rather than dem.w and the like, here and for the station below: the browser keeps throwing away its fast version otherwise)
const demW=dem.w,demU=dem.w-1.00001,demV=dem.h-1.00001,demX=dem.x,demZ=dem.z,demStep=dem.step
function rawTerrain(x,z){
 let u=Math.max(0,Math.min(demU,(x-demX)/demStep)),v=Math.max(0,Math.min(demV,(z-demZ)/demStep))
 let i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,k=j*demW+i
 return (demTall[k]*(1-a)+demTall[k+1]*a)*(1-b)+(demTall[k+demW]*(1-a)+demTall[k+demW+1]*a)*b
}
// The playable fictional arch and training courts need level foundations.
const [startX,startZ,startNX,startNZ]=P.venues[0]
const terrainPads=[[startX+4*startNX-28,startZ+4*startNZ+13,26,48],...(P.courts||[]).map(([x,z])=>[x,z,16,33])].map(([x,z,a,b])=>[x,z,a,b,rawTerrain(x,z)])
// Railway island grade reconstructed from the mapped footprint and DEM.
// The DEM is a surface model and picks up roofs; do not make platform
// passengers climb those roof-shaped terrain artefacts.
const stationSite={x:-2760.7872816479594,z:-1334.8048224593986,a:.3624244165169201}
const stationX=stationSite.x,stationZ=stationSite.z,stationCos=Math.cos(stationSite.a),stationSin=Math.sin(stationSite.a)
function stationLocal(x,z){let a=x-stationX,b=z-stationZ;return [a*stationCos-b*stationSin,a*stationSin+b*stationCos]}
function inStationIsland(x,z){if(Math.abs(x-stationX)>220||Math.abs(z-stationZ)>130)return false;let [a,b]=stationLocal(x,z);return a>=-149&&a<=182&&b>=-19.45+Math.max(0,a)*.015&&b<=25.25}
// How high the platform is: a low one, a step above the rail
const DECK=.46,DECK_RAMP=3.5
function stationKiosk(id){return id>=299545004&&id<=299545007}
function stationBridgeOffset(x,z){
 if(Math.abs(x-stationX)>240||Math.abs(z-stationZ)>185)return 0
 let [a,b]=stationLocal(x,z)
 if(Math.abs(a+146)<=1.80&&b>=-87.5&&b<=96.5)return 5.85*Math.max(0,Math.min(1,(b+87)/29,(96-b)/29))
 if(a>=-144.5&&a<=-117.3&&Math.abs(b-1.6)<=1.55)return DECK-.072+(5.85+.072-DECK)*Math.max(0,Math.min(1,(-117.4-a)/27))
 return 0
}
function stationPlatformY(x,z){
 let bridge=stationBridgeOffset(x,z);if(bridge>0)return bridge+.072
 if(!inStationIsland(x,z)){ // a slope at each end
  if(Math.abs(x-stationX)>230||Math.abs(z-stationZ)>140)return -.02
  let [a,b]=stationLocal(x,z),o=Math.max(-149-a,a-182);return o>0&&o<DECK_RAMP&&b>-19.45+Math.max(0,a)*.015&&b<25.25?Math.max(-.02,DECK*(1-o/DECK_RAMP)):-.02
 }
 for(let row of grid.get(cellId(x,z))||[])if(row[0]==='g'&&inside(x,z,row[2])&&!row[3].some(h=>inside(x,z,h)))return DECK+.2
 return DECK
}
function terrainY(x,z){
 let h=rawTerrain(x,z)
 for(let [a,b,r,R,y] of terrainPads){
  if(Math.abs(x-a)>R||Math.abs(z-b)>R)continue
  let d=Math.hypot(x-a,z-b);if(d>=R)continue
  let t=Math.max(0,(d-r)/(R-r));t=t*t*(3-2*t);h=y+(h-y)*t
 }
 if(Math.abs(x-stationX)<245&&Math.abs(z-stationZ)<170){
  let [a,b]=stationLocal(x,z),w=Math.max(0,Math.abs(a)-182)/50,v=Math.max(0,Math.abs(b)-48)/35,t=Math.min(1,Math.max(w,v));t=t*t*(3-2*t)
  let grade=20.92+.0011*(a+100);h=grade+(h-grade)*t
 }
 return h
}
const groundStep=10
// Match the exact triangulation of the rendered terrain, not just the DEM.
function renderedTerrainY(x,z){
 let a=Math.floor(x/groundStep)*groundStep,b=Math.floor(z/groundStep)*groundStep,u=(x-a)/groundStep,v=(z-b)/groundStep
 let h00=terrainY(a,b),h10=terrainY(a+groundStep,b),h01=terrainY(a,b+groundStep),h11=terrainY(a+groundStep,b+groundStep)
 return (u+v<=1?h00+(h10-h00)*u+(h01-h00)*v:h11+(h01-h11)*(1-u)+(h10-h11)*(1-v))-.02
}
function foundation(row){
 if(row.base!==undefined)return row.base
 const p=row[2];let high=-Infinity,low=Infinity
 function sample(x,z){let a=terrainY(x,z),b=renderedTerrainY(x,z);high=Math.max(high,a,b);low=Math.min(low,a,b)}
 // A hillside building must stand above every part of its footprint. Its
 // continuous, windowless masonry skirt descends into the actual ground.
 for(let i=1;i<p.length;i++){
  let [x,z]=p[i-1],[u,v]=p[i],n=Math.max(1,Math.ceil(Math.hypot(u-x,v-z)/2))
  for(let j=0;j<=n;j++)sample(x+(u-x)*j/n,z+(v-z)*j/n)
  // The rendered surface is piecewise linear. Its extrema on the edge are
  // at intersections with horizontal, vertical and diagonal mesh edges.
  for(let [a,b] of [[x,u],[z,v],[x+z,u+v]])if(Math.abs(b-a)>1e-8){
   for(let q=Math.ceil(Math.min(a,b)/groundStep)*groundStep;q<Math.max(a,b);q+=groundStep){
    let f=(q-a)/(b-a);if(f>0&&f<1)sample(x+(u-x)*f,z+(v-z)*f)
   }
  }
 }
 let [l,t,r,d]=row.slice(4,8)
 if(Number.isFinite(l))for(let x=Math.ceil(l/10)*10;x<r;x+=10)for(let z=Math.ceil(t/10)*10;z<d;z+=10)if(inside(x,z,p))sample(x,z)
 row.groundLow=low;row.groundHigh=high
 return row.base=high+.16
}
function plinthHeight(row){
 const h=row[1],s=row.style
 return Math.min(h*.30,s==='garage'?.15:s==='shop'?.20:s==='house'?.48:s==='apartment'?.64:.50)
}
function buildingLevels(row){return Math.max(1,Math.round(row[1]/3.1))}
function rebuildGround(x,z){
 const step=groundStep,N=94
 let l=Math.floor(x/step)*step-N/2*step,t=Math.floor(z/step)*step-N/2*step
 let pos=[],uv=[],ix=[],colors=[]
 for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){
  let a=l+i*step,b=t+j*step;pos.push(a,terrainY(a,b)-.02,b);uv.push(a/6.1,b/6.1)
  let n=.5+.24*Math.sin(a*.019+b*.013)+.17*Math.sin(a*.041-b*.026),v2=.5+.5*Math.sin(a*.007-b*.009);colors.push(.79+n*.21,.86+n*.14,.75+v2*.17)
  if(i<N&&j<N){let k=j*(N+1)+i;ix.push(k,k+N+1,k+1,k+1,k+N+1,k+N+2)}
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setIndex(ix);geo.computeVertexNormals()
 ground.geometry.dispose();ground.geometry=geo
}
