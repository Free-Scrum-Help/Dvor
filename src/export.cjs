const fs=require('fs'),vm=require('vm')
global.THREE=require('../assets/three.min.js')
global.window=global
global.requireExport=(name,b)=>save(name,b)
global.FileReader=class{readAsArrayBuffer(blob){blob.arrayBuffer().then(b=>{this.result=b;this.onloadend()})}}
vm.runInThisContext(fs.readFileSync(process.argv[2],'utf8'))
vm.runInThisContext(fs.readFileSync('src/cast.js','utf8')+`
cast.forEach((name,id)=>{
 let model=character(id,[0,1,2,7].includes(id)?11:22)
 let tracks=[]
 model.traverse(a=>{if(/^(Arm|Leg|Knee|Foot|Elbow|Spine|Head|Hips)/.test(a.name)){
 let times=Array.from({length:17},(_,i)=>i/16),values=[]
 for(let t of times){
 model.pose(t*TAU,1); values.push(...a.quaternion.toArray())}
 tracks.push(new T.QuaternionKeyframeTrack(a.uuid+'.quaternion',times,values))
 }})
 let mesh=model.children[0],scale=model.scale.x;model.remove(mesh);mesh.geometry.scale(scale,scale,scale);mesh.skeleton.bones.forEach(b=>{b.position.multiplyScalar(scale);b.rotation.set(0,0,0)});mesh.updateMatrixWorld(true);mesh.skeleton.calculateInverses();mesh.bind(mesh.skeleton);new T.GLTFExporter().parse(mesh,b=>requireExport(name,b),{binary:true,animations:[new T.AnimationClip('Walk',1,tracks)]})
})`)
function save(name,b){fs.writeFileSync('models/'+name+'.glb',Buffer.from(b))}
