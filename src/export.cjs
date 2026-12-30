const fs=require('fs'),vm=require('vm')
global.THREE=require('../assets/three.min.js')
global.window=global
global.requireExport=(name,b)=>save(name,b)
global.FileReader=class{readAsArrayBuffer(blob){blob.arrayBuffer().then(b=>{this.result=b;this.onloadend()})}}
vm.runInThisContext(fs.readFileSync(process.argv[2],'utf8'))
vm.runInThisContext(fs.readFileSync('src/gait-data.js','utf8')+'\n'+fs.readFileSync('src/cast.js','utf8')+`
cast.forEach((name,id)=>{
 let model=character(id,[0,1,2,7].includes(id)?11:22),mesh=model.children[0],scale=model.scale.x
 let bones=mesh.skeleton.bones,rest=bones.map(b=>b.position.clone()),hips=bones.find(b=>b.name==='Hips'),animations=[]
 for(let run of [false,true]){
  let duration=model.gaitLength(run)/(run?3.45:1.62),times=Array.from({length:33},(_,i)=>duration*i/32),quats=bones.map(()=>[]),positions=[]
  for(let i=0;i<times.length;i++){
   model.pose(i/32*TAU,1,run)
   bones.forEach((bone,j)=>quats[j].push(...bone.quaternion.toArray()))
   positions.push(hips.position.x*scale,hips.position.y*scale,hips.position.z*scale)
  }
  let tracks=bones.map((bone,i)=>new T.QuaternionKeyframeTrack(bone.uuid+'.quaternion',times,quats[i]))
  tracks.push(new T.VectorKeyframeTrack(hips.uuid+'.position',times,positions))
  animations.push(new T.AnimationClip(run?'Run':'Walk',duration,tracks))
 }
 model.remove(mesh);mesh.geometry.scale(scale,scale,scale)
 bones.forEach((bone,i)=>{bone.position.copy(rest[i]).multiplyScalar(scale);bone.rotation.set(0,0,0)})
 mesh.updateMatrixWorld(true);mesh.skeleton.calculateInverses();mesh.bind(mesh.skeleton)
 new T.GLTFExporter().parse(mesh,b=>requireExport(name,b),{binary:true,animations})
})`)
function save(name,b){fs.writeFileSync('models/'+name+'.glb',Buffer.from(b))}
