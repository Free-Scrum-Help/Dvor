const fs=require('fs'),vm=require('vm')
global.THREE=require('../assets/three.min.js')
vm.runInThisContext(fs.readFileSync('src/gait-data.js','utf8')+'\n'+fs.readFileSync('src/cast.js','utf8')+`
for(let [id,age] of [[0,10],[15,36],[3,53]])for(let running of [false,true]){
 let a=enableCPUSkin(character(id,age)),m=a.children[0],v=new T.Vector3(),maxError=0,maxSlide=0,previous=[null,null]
 let fids=m.skeleton.bones.map((b,i)=>b.name.startsWith('Foot')?i:-1).filter(i=>i>=0),distance=a.scale.x*a.gaitLength(running)
 for(let i=0;i<=100;i++){
  a.position.z=distance*i/100;a.pose(i*TAU/100,1,running);a.updateMatrixWorld(true);m.skeleton.update()
  let min=[Infinity,Infinity]
  for(let j=0;j<m.geometry.attributes.position.count;j++){
   let id=m.geometry.attributes.skinIndex.getX(j),k=fids.indexOf(id);if(k<0)continue
   v.fromBufferAttribute(a.cpuMesh.geometry.attributes.position,j);min[k]=Math.min(min[k],v.y)
  }
  for(let k=0;k<2;k++){let target=a.gait.targets[k];if(target.planted){
    maxError=Math.max(maxError,Math.abs(min[k]-.012)*a.scale.x)
    let ankle=m.skeleton.bones[fids[k]].getWorldPosition(new T.Vector3());ankle.z-=target.correctionZ*a.scale.x;ankle.x-=target.correctionX*a.scale.x
    if(previous[k])maxSlide=Math.max(maxSlide,Math.hypot(ankle.z-previous[k].z,ankle.x-previous[k].x))
    previous[k]=ankle
   }else previous[k]=null
  }
  if(!running&&!a.gait.targets.some(t=>t.planted))throw Error('Walking has an airborne frame')
 }
 if(maxError>.002||maxSlide>.003)throw Error('Ground contact or foot slide: '+[id,age,running,maxError,maxSlide])
 console.log(cast[id],running?'run':'walk','sole error:',maxError.toExponential(2),'stance drift:',maxSlide.toExponential(2))
}
const a=enableCPUSkin(character(0,10)),m=a.children[0],soleIndices=m.skeleton.bones.map((b,i)=>b.name.startsWith('Foot')?i:-1).filter(i=>i>=0)
let worst=0
for(let mix of [0,.15,.35,.5,.75,1])for(let i=0;i<64;i++){
 let grade=(side,z,x)=>.07*z+.025*x
 a.pose(i*TAU/64,1,mix>.5,grade,mix)
 let min=[Infinity,Infinity],positions=a.cpuMesh.geometry.attributes.position
 for(let j=0;j<positions.count;j++){
  const k=soleIndices.indexOf(m.geometry.attributes.skinIndex.getX(j))
  if(k>=0)min[k]=Math.min(min[k],positions.getY(j))
 }
 for(let k=0;k<2;k++)if(a.gait.targets[k].planted){
  let t=a.gait.targets[k];worst=Math.max(worst,Math.abs(min[k]-.012-grade(k,t.z,t.x)))
 }
 if(!positions.array.every(Number.isFinite))throw Error('Non-finite transitional pose')
}
if(worst>.004)throw Error('Slope or crossfade ground contact '+worst)
console.log('Walk/jog blend on slope: max sole error',worst.toExponential(3))

`)
