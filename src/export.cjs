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
 model.traverse(a=>{if(/^(Arm|Leg|Knee)/.test(a.name)){
 let s=a.name.endsWith('L')||a.name.endsWith('-1')?-1:1
 let times=Array.from({length:17},(_,i)=>i/16),values=[]
 for(let t of times){let angle=.52*s*Math.sin(t*TAU);if(a.name.startsWith('Arm'))angle*=-1;if(a.name.startsWith('Knee'))angle=Math.max(0,-s*Math.cos(t*TAU))*.7
 values.push(...new T.Quaternion().setFromEuler(new T.Euler(angle,0,a.rotation.z)).toArray())}
 tracks.push(new T.QuaternionKeyframeTrack(a.uuid+'.quaternion',times,values))
 }})
 new T.GLTFExporter().parse(model,b=>requireExport(name,b),{binary:true,animations:[new T.AnimationClip('Walk',1,tracks)]})
})`)
function save(name,b){fs.writeFileSync('models/'+name+'.glb',Buffer.from(b))}
