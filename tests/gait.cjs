// Everybody's feet: on the ground when they should be, not sliding along it, and on a slope or a kerb the right way up
const fs=require('fs'),vm=require('vm'),path=require('path')
global.THREE=require('../assets/three.min.js')
global.mobileGraphics=false;global.document={createElement:()=>({getContext:()=>null}),createElementNS:()=>({addEventListener(){},removeEventListener(){}})}
global.peopleURLs={cast:JSON.parse(fs.readFileSync('people/cast.json'))};for(let f of fs.readdirSync('people'))global.peopleURLs[path.parse(f).name]??='people/'+f
global.fetch=async f=>({ok:true,arrayBuffer:async()=>{let b=fs.readFileSync(f);return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)}})
vm.runInThisContext(fs.readFileSync('src/cast.js','utf8')+'\n'+fs.readFileSync('src/people.js','utf8')+`
console.warn=()=>{}
;(async()=>{
 await loadPeople([])
 for(let [id,age] of [[0,10],[1,10],[5,14],[0,16],[15,22],[15,33],[8,70],[14,36],[3,54]])for(let running of [false,true]){
  if(running&&[8,14].includes(id))continue
  let a=character(id,age),sc=a.scale.x,D=sc*a.gaitLength(running),N=120,was=[null,null],slide=[0,0],down=[0,0],deep=0,high=0
  for(let i=0;i<=N;i++){
   a.pose(i*TAU/N,1,running,null,Number(running),i/60);let feet=a.footing()
   deep=Math.min(deep,feet[0].low,feet[1].low);if(!running)high=Math.max(high,Math.min(feet[0].low,feet[1].low))
   feet.forEach((f,k)=>{let z=D*i/N+f.z*sc,x=f.x*sc;if(f.low<.012){down[k]++;if(was[k])slide[k]+=Math.hypot(z-was[k][0],x-was[k][1]);was[k]=[z,x]}else was[k]=null})
  }
  let drift=Math.max(...slide)
  console.log(a.who.padEnd(11),running?'run ':'walk','stride',D.toFixed(2),'m, lowest',(deep*1000).toFixed(1),'mm, both off the ground by',(high*1000).toFixed(1),'mm, slides',(drift*1000).toFixed(0),'mm a stride')
  if(deep<-.004||high>.03||drift>(running?.26:.19)||down.some(n=>n<N*.12))throw Error('Feet: '+[a.who,running,deep,high,drift,down])
 }
 // Slopes and kerbs: each shoe comes down on the ground that's really under it
 let a=character(0,10),worst=0
 for(let [grade,name] of [[(i,z,x)=>.07*z+.025*x,'slope'],[(i,z,x)=>x>0?.13:0,'kerb']])for(let run of [0,.5,1])for(let i=0;i<64;i++){
  a.pose(i*TAU/64,1,run>.5,grade,run,i/30);for(let f of a.footing()){worst=Math.max(worst,-(f.low-f.ground))}
  a.updateMatrixWorld(true);if(!a.skeleton.bones.every(b=>b.matrixWorld.elements.every(Number.isFinite)))throw Error('Not a number, '+name)
 }
 console.log('slope and kerb: a shoe sinks at most',(worst*1000).toFixed(1),'mm');if(worst>.02)throw Error('Feet go through the ground')
 // An arm goes where it's told, and comes back
 a.arms=[null,[0,0,1,0,0,1]];for(let i=0;i<90;i++)a.pose(0,0,false,null,0,3+i/30);a.updateMatrixWorld(true)
 let V=n=>new T.Vector3().setFromMatrixPosition(a.skeleton.bones.find(b=>b.name===n).matrixWorld),out=V('L Hand').sub(V('L UpperArm')).normalize();if(out.z<.95)throw Error('Arm points '+out.toArray())
 console.log('arm points forward:',out.z.toFixed(3))
})().catch(e=>{console.error(e);process.exit(1)})
`)
