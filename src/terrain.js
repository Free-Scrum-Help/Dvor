// Copernicus GLO-30, sampled in the same UTM coordinates as all OSM objects.
// Elevations are relative to 170 m above sea level, in quarter-metre units.
const dem=cityDetail.terrain,demBytes=Uint8Array.from(atob(dem.samples),c=>c.charCodeAt(0)),demView=new DataView(demBytes.buffer)
function rawTerrain(x,z){
 let u=Math.max(0,Math.min(dem.w-1.00001,(x-dem.x)/dem.step)),v=Math.max(0,Math.min(dem.h-1.00001,(z-dem.z)/dem.step))
 let i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,at=(c,d)=>demView.getInt16(2*(d*dem.w+c),true)*.25
 return (at(i,j)*(1-a)+at(i+1,j)*a)*(1-b)+(at(i,j+1)*(1-a)+at(i+1,j+1)*a)*b
}
// The playable fictional arch and training courts need level foundations.
const [startX,startZ,startNX,startNZ]=P.venues[0]
const terrainPads=[[startX+4*startNX-28,startZ+4*startNZ+13,26,48],...(P.courts||[]).map(([x,z])=>[x,z,16,33])].map(([x,z,a,b])=>[x,z,a,b,rawTerrain(x,z)])
function terrainY(x,z){
 let h=rawTerrain(x,z)
 for(let [a,b,r,R,y] of terrainPads){
  if(Math.abs(x-a)>R||Math.abs(z-b)>R)continue
  let d=Math.hypot(x-a,z-b);if(d>=R)continue
  let t=Math.max(0,(d-r)/(R-r));t=t*t*(3-2*t);h=y+(h-y)*t
 }
 return h
}
function foundation(row){
 if(row.base!==undefined)return row.base
 let p=row[2],x=0,z=0;for(let a of p){x+=a[0];z+=a[1]}
 return row.base=terrainY(x/p.length,z/p.length)
}
const groundStep=10
function rebuildGround(x,z){
 const step=groundStep,N=94
 let l=Math.floor(x/step)*step-N/2*step,t=Math.floor(z/step)*step-N/2*step
 let pos=[],uv=[],ix=[]
 for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){
  let a=l+i*step,b=t+j*step;pos.push(a,terrainY(a,b)-.02,b);uv.push(a/7.5,b/7.5)
  if(i<N&&j<N){let k=j*(N+1)+i;ix.push(k,k+N+1,k+1,k+1,k+N+1,k+N+2)}
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(ix);geo.computeVertexNormals()
 ground.geometry.dispose();ground.geometry=geo
}
