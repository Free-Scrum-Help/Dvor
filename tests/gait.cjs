const fs=require('fs'),vm=require('vm')
global.THREE=require('../assets/three.min.js')
vm.runInThisContext(fs.readFileSync('src/cast.js','utf8')+`
for(let [id,age] of [[0,10],[15,36],[3,53]])for(let running of [false,true]){
 let a=character(id,age),m=a.children[0],v=new T.Vector3(),maxError=0,maxSlide=0,previous=[null,null]
 let fids=m.skeleton.bones.map((b,i)=>b.name.startsWith('Foot')?i:-1).filter(i=>i>=0),distance=a.scale.x*a.gaitLength(running)
 for(let i=0;i<=100;i++){
  a.position.z=distance*i/100;a.pose(i*TAU/100,1,running);a.updateMatrixWorld(true);m.skeleton.update()
  let min=[Infinity,Infinity]
  for(let j=0;j<m.geometry.attributes.position.count;j++){
   let id=m.geometry.attributes.skinIndex.getX(j),k=fids.indexOf(id);if(k<0)continue
   v.fromBufferAttribute(m.geometry.attributes.position,j);m.boneTransform(j,v);min[k]=Math.min(min[k],v.y)
  }
  for(let k=0;k<2;k++){let target=a.gait.targets[k];if(target.planted){
    maxError=Math.max(maxError,Math.abs(min[k]-.012)*a.scale.x)
    let ankle=m.skeleton.bones[fids[k]].getWorldPosition(new T.Vector3())
    if(previous[k])maxSlide=Math.max(maxSlide,Math.abs(ankle.z-previous[k].z))
    previous[k]=ankle
   }else previous[k]=null
  }
  if(!running&&!a.gait.targets.some(t=>t.planted))throw Error('Walking has an airborne frame')
 }
 if(maxError>.001||maxSlide>.002)throw Error('Ground contact or foot slide: '+[id,age,running,maxError,maxSlide])
 console.log(cast[id],running?'run':'walk','sole error:',maxError.toExponential(2),'stance drift:',maxSlide.toExponential(2))
}
`)
