// People: scanned faces and real clothes, moving the way somebody once really moved. The bodies are Microsoft Rocketbox avatars (MIT);
// tools/people/bake.py dresses them. character(id,age) stands somebody up at once, and their clothes arrive a moment later.
const RECIPES=peopleURLs.cast,KINDS={uint8:Uint8Array,int8:Int8Array,uint16:Uint16Array,int16:Int16Array,float32:Float32Array,uint32:Uint32Array}
let moves=null;const skeletons={},shapeOf={},pictureOf={},bodyMats={}
// Undoes squeeze() in bake.py: every column was written as steps from the number before, a byte at a time
async function unpack(name,from=peopleURLs){
 let r=await fetch(from[name]);if(!r.ok)throw Error(name+': '+r.status)
 let raw=new Uint8Array(await r.arrayBuffer());if(raw[0]===31&&raw[1]===139)raw=new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())
 let n=new DataView(raw.buffer).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(raw.subarray(4,4+n))),at=8+n,a={}
 for(let [k,[t,,count,wide]] of Object.entries(h.arrays).sort((p,q)=>p[1][1]-q[1][1])){
  let b=KINDS[t].BYTES_PER_ELEMENT,w=wide&&count%wide===0?wide:1,rows=count/w,U=b===1?Uint8Array:b===2?Uint16Array:Uint32Array,v=new U(count),steps=t!=='float32'
  for(let c=0,i=0;c<w;c++)for(let j=0,was=0;j<rows;j++,i++){let q=raw[at+i];for(let s=1;s<b;s++)q|=raw[at+i+s*count]<<(8*s);v[j*w+c]=steps?(was+=q):q}
  a[k]=new KINDS[t](v.buffer);at+=count*b
 }
 return {...h,a}
}
const again=async f=>{for(let i=0;;i++)try{return await f()}catch(e){if(i===3)throw e;await new Promise(r=>setTimeout(r,500*3**i))}}
function geometryOf(d,k){
 let g=new T.BufferGeometry(),a=d.a,q=d.parts[k],P=a[k+'.pos'],U=a[k+'.uv'],n=P.length/4,pos=new Float32Array(n*3),uv=new Float32Array(n*2),N=a[k+'.nor']
 for(let i=0;i<n;i++){for(let j=0;j<3;j++)pos[i*3+j]=P[i*4+j]/65535*q.size[j]+q.lo[j];for(let j=0;j<2;j++)uv[i*2+j]=U[i*2+j]/65535*q.us[j]+q.ulo[j]}
 // Locks of hair are flat cards: light them as the round head they lie on, or they come out striped
 if(k==='hair'){let [x,y,z]=d.eye,v=new T.Vector3();for(let i=0;i<n;i++){v.set(pos[i*3],(pos[i*3+1]-y-.01)*.9,pos[i*3+2]-z+.085).normalize();for(let j=0;j<3;j++)N[i*4+j]=Math.round(v.getComponent(j)*127)}}
 g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setAttribute('normal',new T.BufferAttribute(N,4,true))
 g.setAttribute('skinIndex',new T.BufferAttribute(a[k+'.bi'],4));g.setAttribute('skinWeight',new T.BufferAttribute(a[k+'.bw'],4,true));g.setIndex(new T.BufferAttribute(a[k+'.tri'],1))
 g.boundingSphere=new T.Sphere(new T.Vector3(0,.9,0),1.35);return g
}
const getShape=n=>shapeOf[n]??=again(()=>unpack(n)).then(d=>Object.fromEntries(Object.keys(d.parts).map(k=>[k,geometryOf(d,k)]))).catch(e=>{delete shapeOf[n];throw e})
const getPicture=(n,colour)=>pictureOf[n]??=again(()=>new Promise((ok,no)=>new T.TextureLoader().load(peopleURLs[n],t=>{t.flipY=false;t.encoding=colour?T.sRGBEncoding:T.LinearEncoding;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=mobileGraphics?2:6;pictures.push(t);ok(t)},undefined,no))).catch(e=>{delete pictureOf[n];throw e})
// Everybody's faces and clothes together would be most of a gigabyte on the graphics card. So whoever's been gone longest is
// taken off it, until what's left fits. Nothing's thrown away: if they come back, so do their clothes
const pictures=[];let tidied=0
function tidyPictures(room=mobileGraphics?130:420){
 let now=++tidied,held=renderer.properties,size=t=>t.image.width*t.image.height*5.34/1e6
 scene.traverse(o=>{for(let m of [o.material].flat())if(m)for(let t of [m.map,m.normalMap])if(t)t.wanted=now})
 let on=pictures.filter(t=>held.get(t).__webglTexture),all=on.reduce((s,t)=>s+size(t),0)
 for(let t of on.filter(t=>t.wanted!==now).sort((a,b)=>(a.wanted||0)-(b.wanted||0))){if(all<=room)break;all-=size(t);t.dispose()}
 return Math.round(all)
}
// Stouter: the clothes move out, and the hands, feet and neck stay as they were
function stouter(g,S,wide){
 let q=g.clone(),p=q.attributes.position,n=q.attributes.normal,neck=S.pos('Neck').y;for(let i=0;i<p.count;i++){let x=Math.abs(p.getX(i)),y=p.getY(i),w=clamp01((.56-x)/.06)*clamp01((y-.15)/.5)*clamp01((neck-.02-y)/.1)*wide*.01;p.setX(i,p.getX(i)+n.getX(i)/127*w);p.setZ(i,p.getZ(i)+n.getZ(i)/127*w)}return q
}
const evenly=m=>{m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 geometryNormal=normal;')};m.customProgramCacheKey=()=>'hair';return m}
// Skin lets a little of the light through, and glows at the edges
const skinLight=m=>{m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
 {float edge_=1.-saturate(dot(geometry.normal,geometry.viewDir));vec3 soft_=reflectedLight.directDiffuse+reflectedLight.indirectDiffuse;reflectedLight.indirectDiffuse+=soft_*vec3(.15,.075,.05)*(.45+.55*edge_);}`)};m.customProgramCacheKey=()=>'skin';return m}
// 'misha_kid+yard' is Misha with a yard shirt on
// Skating clothes are a different shape altogether, so 'misha+ice' is somebody else with Misha's face
const ICED={sasha_teen:'ice_sasha',misha:'ice_misha',newboy:'ice_new'}
const wornBy=who=>{let [face,kit]=who.split('+');if(kit==='ice'&&ICED[face]){RECIPES[who]??={...RECIPES[ICED[face]]};return [ICED[face],ICED[face]]}RECIPES[who]??={...RECIPES[face]};return [face,kit?kit+'_'+RECIPES[who].body.slice(2):face]}
const outfitOf=who=>bodyMats[who]??=(async()=>{
 let [face,cloth]=wornBy(who);if(!peopleURLs[cloth+'-b'])cloth=face;let r=RECIPES[who],[body,head,bn,hn,bc,hc,hair]=await Promise.all([getShape(r.body),getShape(r.head),getPicture(r.body+'-n'),getPicture(r.bump||r.head+'-n'),getPicture(cloth+'-b',true),getPicture(face+'-h',true),r.hair&&getPicture(r.hair,true)])
 let P=o=>new T.MeshStandardMaterial({skinning:true,metalness:0,...o}),out=[[r.wide?stouter(body.body,skeletonOf(who),r.wide):body.body,P({map:bc,normalMap:bn,roughness:.84})],[head.head,skinLight(P({map:hc,normalMap:hn,roughness:.6}))]]
 if(hair){let m=evenly(P({map:hair,roughness:.7,alphaTest:.38,side:T.DoubleSide}));m.cards=true;out.push([head.hair,m])}
 if(head.glasses)out.push([head.glasses,P({color:'#2a2624',roughness:.25,transparent:true,opacity:.3,depthWrite:false})])
 return out
})().catch(e=>{delete bodyMats[who];throw e})
// Who they are at each age. Sasha: a boy, a teenager, a young man, and then the man with the suit
function lookOf(id,age){
 let boy=age<14,n=cast[id]
 if(id===0||id===15)return id===15?(age<21?'sasha':age<25?'sasha_office':age<29?'sasha_suit':'sasha_boss'):boy?'sasha_kid':'sasha_teen'
 if(id===1)return boy?'anya_kid':age>24?'anya_grown':'anya'
 if(id===4&&age>18)return age>24?'lera_suit':'lera_grown'
 if(id===7&&age>27)return 'pasha_shop'
 if(id===3)return age>66?'viktor_old':'viktor'
 if(id===16)return age>45?'gleb_care':age>29?'mytnik_suit':'mytnik'
 if(id===6&&age>13&&age<18)return 'dasha_teen'
 if(id===17)return 'linegirl'
 if(id===18)return 'grandma'
 if(id===19)return 'rival'
 if(id===20)return 'rival2'
 if(id===4&&boy)return 'lera_kid'
 if(id===21)return age>53?'dad_rich':age>44?'dad_coat':'dad'
 if(id===22)return 'starik'
 if(id===23)return 'police'
 if(id>23)return ['lady','gent','klava','foreman','welder','welder2','welder3','nightshift','heavy','heavy2','coach','scout','photographer','newboy','ice_mate','ice_tolik','ice_red','ice_red2','ice_red3','busker','banker','lawyer','accountant','official'][id-24]
 if(id===5&&age>17)return age===18?'kirill_work':age>24?'kirill_grown':'kirill_burnt'
 if(id===8&&age>=60)return 'gran'
 if(id===14&&age>=34)return age>48?'mum_old':'mum'
 if(id===2)return boy?'misha_kid':age>24?'misha_suit':age>18?'misha_grown':'misha'
 if([5,7].includes(id)&&age>=12)return n.toLowerCase()
 if(boy)return [5,7,9,11,13].includes(id)?'boy':id%4?'girl2':'girl'
 return n.toLowerCase()
}
const isKid=who=>RECIPES[who].body.includes('C0'),isHer=who=>/^b-B?F/.test(RECIPES[who].body)
function skeletonOf(who){
 let kid=isKid(who),her=isHer(who),id=(her?'F':'M')+(kid?'C':'');if(skeletons[id])return skeletons[id]
 let B=moves.all,L=moves.a['rig.'+id],loc=[],world=[],at={}
 B.forEach((b,i)=>{let m=new T.Matrix4().fromArray(L,i*16);at[b.n]=i;loc.push(m);world.push(b.p<0?m.clone():world[b.p].clone().multiply(m))})
 let pos=n=>new T.Vector3().setFromMatrixPosition(world[at[n]]),turn=world.map(m=>new T.Quaternion().setFromRotationMatrix(m)),S=skeletons[id]={kid,her,loc,at,turn,bind:world.map(m=>m.clone().invert()),parent:B.map(b=>b.p),hip:pos('Pelvis').y/.895,track:moves.bones.map(b=>at[b]),lift:{},pos}
 S.shoes=['R','L'].map(s=>{let a=pos(s+' Foot'),t=pos(s+' Toe0'),q=turn[at[s+' Foot']].clone().invert();return [[a.x,0,a.z-.055*S.hip],[t.x,0,t.z-.01]].map(p=>new T.Vector3(...p).sub(a).applyQuaternion(q))})
 // Where the head and the palms are, square to the person, for hanging things on
 let e=pos('LEye');S.brow=new T.Matrix4().makeTranslation(0,e.y-.119,e.z-.0975).premultiply(S.bind[at.Head])
 S.palm=['R','L'].map(s=>{let H=pos(s+' Hand'),F=pos(s+' Finger2').sub(H).normalize(),U=pos(s+' Finger1').sub(pos(s+' Finger4'));U.addScaledVector(F,-U.dot(F)).normalize();let N=new T.Vector3().crossVectors(F,U).multiplyScalar(s==='L'?1:-1);return new T.Matrix4().makeBasis(new T.Vector3().crossVectors(U,F),U,F).setPosition(H.addScaledVector(F,.088*S.hip).addScaledVector(N,.03*S.hip)).premultiply(S.bind[at[s+' Hand']])})
 S.legs=['R','L'].map(s=>[at[s+' Thigh'],at[s+' Calf'],at[s+' Foot']]);S.armBones=['R','L'].map(s=>[at[s+' UpperArm'],at[s+' Forearm'],at[s+' Hand']]);return S
}
// Whereabouts in each recorded stride the left foot's furthest forward, so a walk and a run can be mixed without anybody's feet getting muddled
function timing(){
 let S=skeletonOf('sasha'),q=new Float32Array(moves.bones.length*4),hip=new T.Vector3(),part=S.loc.map(m=>{let p=new T.Vector3(),r=new T.Quaternion();m.decompose(p,r,new T.Vector3());return {p,r}}),of={};S.track.forEach((b,k)=>of[b]=k)
 let forward=L=>{let z=new T.Vector3(),turn=new T.Quaternion(),t=new T.Quaternion(),line=[];for(let i=L;i>=0;i=S.parent[i])line.unshift(i);for(let i of line){z.add(part[i].p.clone().applyQuaternion(turn));let k=of[i];turn.multiply(k===undefined?part[i].r:t.set(q[k*4],q[k*4+1],q[k*4+2],q[k*4+3]).normalize())}return z.z}
 for(let [n,c] of Object.entries(moves.clips))if(c.speed){let x=0,y=0;for(let i=0;i<32;i++){sampleMove(n,i/32,q,hip);let d=forward(S.at['L Foot'])-forward(S.at['R Foot']);x+=d*Math.cos(i/32*TAU);y+=d*Math.sin(i/32*TAU)}c.first=(Math.atan2(y,x)/TAU+1)%1}
}
// The rest of the recordings: what people do while they're listening, and everything they only do now and then. They come once the title's up
function moreMoves(){return again(()=>unpack('moves2')).then(m=>{Object.assign(moves.clips,m.clips);Object.assign(moves.a,m.a)}).catch(e=>console.warn('People will be a bit stiff:',e.message))}
// Which bones are above the waist, for doing one thing with your arms and another with your legs
const aboveOf=()=>moves.above??=Float32Array.from(moves.bones,b=>/Thigh|Calf|Foot|Toe|Pelvis/.test(b)?0:b==='Spine'?.5:1),armsOf=()=>moves.arms??=Float32Array.from(moves.bones,b=>/Arm|arm|Hand|Finger|Clavicle/.test(b)?1:/Head|Neck/.test(b)?.8:b==='Spine2'?.5:0)
const headOf=()=>moves.headOnly??=Float32Array.from(moves.bones,b=>/Head|Neck/.test(b)?1:b==='Spine2'?.5:0)
function stirSome(a,b,w,part){for(let j=0;j<a.length;j+=4){let k=w*part[j/4];if(!k)continue;let g=a[j]*b[j]+a[j+1]*b[j+1]+a[j+2]*b[j+2]+a[j+3]*b[j+3]<0?-k:k;for(let i=j;i<j+4;i++)a[i]=a[i]*(1-k)+b[i]*g}}
const ease_=x=>x<=0?0:x>=1?1:x*x*(3-2*x),turnOf=a=>Math.atan2(Math.sin(a),Math.cos(a))
const REST={M:['idle','shift','wait','look','idle2'],F:['fidle','fwait','fidle2']}
const pv=()=>new T.Vector3(),pq=()=>new T.Quaternion(),clamp01=x=>x<0?0:x>1?1:x,mix=(a,b,t)=>a+(b-a)*t
const _q=pq(),_r=pq(),_s=pq(),_v=pv(),_w=pv(),_e=new T.Euler(),_a=pv(),_b=pv(),_c=pv(),_d=pv(),UNIT=new T.Vector3(1,1,1)
function sampleMove(name,f,q,hip){
 let c=moves.clips[name],Q=moves.a[name+'.q'],P=moves.a[name+'.p'],n=moves.bones.length*4,x=((f%1)+1)%1*(c.n-1),i=Math.min(c.n-2,Math.floor(x)),u=x-i,a=i*n,b=a+n
 for(let j=0;j<n;j++)q[j]=(Q[a+j]+(Q[b+j]-Q[a+j])*u)/32767
 hip.set(mix(P[i*3],P[i*3+3],u),mix(P[i*3+1],P[i*3+4],u),mix(P[i*3+2],P[i*3+5],u))
}
// How far off the floor the lowest bit of a shoe is, for a skeleton in a recorded pose. i: 0 right, 1 left
const _t=pq(),_u=pv();let soleZ=0
function soleAt(S,q,hip,i){
 let line=S.toes??=S.legs.map(L=>{let c=[];for(let k=L[2];k>=0;k=S.parent[k])c.unshift(k);return c}),of=S.of??=Object.fromEntries(S.track.map((b,k)=>[b,k])),part=S.part??=S.loc.map(m=>{let p=pv(),r=pq();m.decompose(p,r,pv());return {p,r}})
 _t.set(0,0,0,1);_u.set(0,0,0);for(let b of line[i]){if(b===0)_u.set(hip.x*S.hip,hip.y*S.hip,hip.z*S.hip);else _u.add(_v.copy(part[b].p).applyQuaternion(_t));let k=of[b];_t.multiply(k===undefined?part[b].r:_s.set(q[k*4],q[k*4+1],q[k*4+2],q[k*4+3]).normalize())}
 let y=9;for(let p of S.shoes[i])y=Math.min(y,_w.copy(p).applyQuaternion(_t).y+_u.y);soleZ=_u.z;return y
}
// How far a body really travels in one go of a recording: as fast as the shoe that's on the ground goes backwards
const strides={}
function strideOf(S,name){let k=name+(S.her?'F':'M')+(S.kid?'C':'');return strides[k]??=(()=>{let q=new Float32Array(moves.bones.length*4),h=pv(),n=96,L=[[],[]];for(let j=0;j<=n;j++){sampleMove(name,(j%n)/n,q,h);for(let i of [0,1])L[i].push([soleAt(S,q,h,i),soleZ])}let v=[];for(let l of L){let low=Math.min(...l.map(a=>a[0]));for(let j=1;j<=n;j++)if(l[j][0]<low+.022&&l[j-1][0]<low+.022&&l[j][1]<l[j-1][1])v.push((l[j-1][1]-l[j][1])*n)}v.sort((a,b)=>a-b);return v[v.length>>1]})()}
// The recordings are of a grown man. For everybody else: at each moment, how much to raise or lower the hips and then each foot, so that
// a shoe that was on the floor for him is on the floor for them
const FIT=48,fitted={}
function fitOf(S,name){return S.lift[name]??=(()=>{
 let M=skeletonOf('sasha'),q=new Float32Array(moves.bones.length*4),hip=pv(),his=fitted[name]??=(()=>{let a=[];for(let k=0;k<FIT;k++){sampleMove(name,k/FIT,q,hip);a.push([soleAt(M,q,hip,0),soleAt(M,q,hip,1)])}let low=[0,1].map(i=>Math.min(...a.map(v=>v[i])));return a.map(v=>v.map((y,i)=>y-low[i]))})()
 return Float32Array.from({length:FIT*3},(_,j)=>{let k=j/3|0;if(j%3===0){sampleMove(name,k/FIT,q,hip);hip.n0=his[k][0]*S.hip-soleAt(S,q,hip,0);hip.n1=his[k][1]*S.hip-soleAt(S,q,hip,1);hip.m=Math.min(hip.n0,hip.n1);return hip.m}return (j%3===1?hip.n0:hip.n1)-hip.m})
})()}
function fitAt(S,name,f,out,w){let F=fitOf(S,name),x=((f%1)+1)%1*FIT,i=Math.floor(x)%FIT,j=(i+1)%FIT,u=x-Math.floor(x);for(let k=0;k<3;k++)out[k]+=w*(F[i*3+k]+(F[j*3+k]-F[i*3+k])*u)}
function stirMoves(a,b,w,ha,hb){for(let j=0;j<a.length;j+=4){let g=a[j]*b[j]+a[j+1]*b[j+1]+a[j+2]*b[j+2]+a[j+3]*b[j+3]<0?-w:w;for(let i=j;i<j+4;i++)a[i]=a[i]*(1-w)+b[i]*g}ha.lerp(hb,w)}
function character(id,age=22,kit=''){
 const who=lookOf(id,age)+(kit?'+'+kit:'');wornBy(who);const S=skeletonOf(who),{at,parent}=S,root=group(null,0,0,0,cast[id]),fig=group(root),her=S.her,old=who==='gran'
 // Everything else in the game measures people against a grown man of one unit, so that stays, and the skeleton is fitted to it
 const size=(age<12?.776:age<15?.863:age<18?.953:1)*(1+(id%3-1)*.018),tall=old?.9:her&&!S.kid?.97:1
 root.scale.setScalar(size);const inner=S.kid?1/.776*(age<12?1:.985):tall;fig.scale.setScalar(inner);root.inner=inner
 const bones=S.loc.map((m,i)=>{let b=new T.Bone();b.name=moves.all[i].n;m.decompose(b.position,b.quaternion,b.scale);b.rest=b.quaternion.clone();b.home=b.position.clone();return b});parent.forEach((p,i)=>p>=0&&bones[p].add(bones[i]));fig.add(bones[0])
 const B=n=>bones[at[n]],skeleton=new T.Skeleton(bones,S.bind);root.skeleton=skeleton;root.who=who
 // A boy's head on a longer body gets smaller, and a teenager's is still a little big for him
 if(S.kid&&age>=12)B('Head').scale.setScalar(.95);else if(!S.kid&&age<16)B('Head').scale.setScalar(1.07);else if(!S.kid&&age<18)B('Head').scale.setScalar(1.03)
 const socket=(bone,m)=>{let o=new T.Object3D();o.matrixAutoUpdate=false;o.matrix.copy(m);bones[bone].add(o);return o}
 root.brow=socket(at.Head,S.brow);root.palms=['R','L'].map((s,i)=>socket(at[s+' Hand'],S.palm[i]))
 fig.visible=false;root.dressed=outfitOf(who).then(parts=>{for(let [g,m] of parts){let s=new T.SkinnedMesh(g,m);s.name='Body';s.bind(skeleton,new T.Matrix4());s.receiveShadow=true;s.castShadow=false;fig.add(s);if(m.cards)root.hair=s}fig.visible=true;if(root.hair&&root.hat)root.hair.visible=false;if(id===0&&age<19&&!kit)fig.add(satchel(S,bones,parts[0][0]));return root}).catch(e=>{fig.visible=true;console.warn(who,e.message)})
 const nb=moves.bones.length*4,buf=[0,1,2].map(()=>new Float32Array(nb)),hips=[pv(),pv(),pv()],walk=old?'fslow':her?'fwalk':'hurry',jog=her?'frun':'run',talks=her?['ftalk','ftalk2']:['talk','talk2'],stand=REST[her?'F':'M'][id%(her?3:5)]
 const lengthOf=n=>strideOf(S,n)*inner,walkLength=lengthOf(walk),jogLength=lengthOf(jog)
 root.arms=null;root.look=null;root.open=0;root.gaitLength=r=>mix(walkLength,jogLength,Number(r))
 // Something you do once, and then you've done it: nod, wave, laugh, knock. `play` says how long it'll take
 let doing=null,sits=null,sitsWas=null,sitMix=1,heard=0;root.base=null;root.seat=null;root.hears=0;root.gaze=undefined;root.face={smile:0,brow:0,frown:0};root.fast=null
 root.play=(name,{rate=1,upper=false,much=1,secs=0,head=false}={})=>{let c=moves.clips[name];if(!c)return 0;doing={name,t:0,dur:secs||c.dur/rate,round:!!secs,rate,upper,much,head};return doing.dur};root.stopPlaying=()=>{if(doing)doing.dur=Math.min(doing.dur,doing.t+.3)};Object.defineProperty(root,'playing',{get:()=>doing?.name||''})
 const gazing=[0,0,0],eyes=[0,0],dart=[0,0,0],feels={smile:0,brow:0,frown:0},headOut=S.turn[at.Head].clone().invert(),inHead=S.turn[parent[at.LMouthCorner]].clone().invert()
 const shiftBone=(n,x,y,z)=>{let b=B(n);if(b)b.position.copy(b.home).add(_v.set(x,y,z).applyQuaternion(inHead))}
 const fit=[0,0,0],armHeld=[0,0],armWas=[null,null],step=[0,0],lookAt=[0,0];let chat=0,lastClock=null,blink=1+Math.random()*4,jaw=0
 // Turn a bone by so much, measured the way the person faces rather than the way the bone happens to lie
 const nudge=(n,x,y,z)=>{let b=B(n);if(!b)return;let q=S.turn[at[n]];b.quaternion.multiply(_r.copy(q).invert().multiply(_q.setFromEuler(_e.set(x,y,z))).multiply(q))}
 root.footing=()=>[0,1].map(i=>({low:under(i)*inner,x:placed.x*inner,z:placed.z*inner,ground:step[i]*inner}))
 const chain=[],turned=pq(),placed=pv()
 const find=i=>{chain.length=0;for(let k=i;k>=0;k=parent[k])chain.push(k);turned.set(0,0,0,1);placed.set(0,0,0);for(let k=chain.length-1;k>=0;k--){let b=bones[chain[k]];placed.add(_v.copy(b.position).applyQuaternion(turned));turned.multiply(b.quaternion)}return placed}
 // How far the lowest bit of a shoe is off the floor
 const under=i=>{let f=find(S.legs[i][2]),y=9;for(let p of S.shoes[i])y=Math.min(y,_w.copy(p).applyQuaternion(turned).y+f.y);return y}
 function pour(q,hip){for(let k=0,j=0;k<S.track.length;k++,j+=4)bones[S.track[k]].quaternion.set(q[j],q[j+1],q[j+2],q[j+3]).normalize();bones[0].position.set(hip.x*S.hip,hip.y*S.hip,hip.z*S.hip)}
 // Two bones and where the end of them has to be. `pole` is the way the joint between them bends
 function reach([u,l,f],goal,pole){
  let U=bones[u],L=bones[l],F=bones[f],keep=find(f)&&turned.clone(),A=find(u).clone(),qu=turned.clone(),qp=(find(parent[u]),turned.clone()),l1=L.position.length(),l2=F.position.length(),D=goal.clone().sub(A),d=Math.max(Math.abs(l1-l2)+.01,Math.min(l1+l2-.0008,D.length()));D.normalize()
  let P=pole.clone().addScaledVector(D,-pole.dot(D)).normalize(),ca=Math.max(-1,Math.min(1,(l1*l1+d*d-l2*l2)/(2*l1*d))),knee=A.clone().addScaledVector(D,l1*ca).addScaledVector(P,l1*Math.sqrt(1-ca*ca)),tip=A.clone().addScaledVector(D,d)
  let nu=pq().setFromUnitVectors(_v.copy(L.position).applyQuaternion(qu).normalize(),knee.clone().sub(A).normalize()).multiply(qu);U.quaternion.copy(qp.invert()).multiply(nu)
  let ql=nu.clone().multiply(L.quaternion),nl=pq().setFromUnitVectors(_v.copy(F.position).applyQuaternion(ql).normalize(),tip.sub(knee).normalize()).multiply(ql);L.quaternion.copy(nu.invert()).multiply(nl);F.quaternion.copy(nl.invert()).multiply(keep)
 }
 function point(i,set){ // an arm, told which way each half of it should go
  if(set)set=[...set.slice(0,6),set[6]||0]
  let w=armHeld[i]+=((set?1:0)-armHeld[i])*.16;if(set)armWas[i]=armWas[i]?armWas[i].map((v,k)=>mix(v,set[k],armHeld[i]<.3?1:.3)):[...set];if(w<.01||!armWas[i]){armWas[i]=null;return}
  let s=armWas[i],[u,l,f]=S.armBones[i];find(u);let qu=turned.clone();find(parent[u]);let qp=turned.clone(),nu=pq().setFromUnitVectors(_v.copy(bones[l].position).applyQuaternion(qu).normalize(),_w.set(s[0],s[1],s[2]).normalize()).multiply(qu),to=qp.invert().multiply(nu)
  let ql=nu.clone().multiply(bones[l].quaternion),nl=pq().setFromUnitVectors(_v.copy(bones[f].position).applyQuaternion(ql).normalize(),_w.set(s[3],s[4],s[5]).normalize()).multiply(ql);bones[u].quaternion.slerp(to,w);bones[l].quaternion.slerp(nu.invert().multiply(nl),w)
  if(s[6])bones[f].quaternion.multiply(_s.setFromAxisAngle(_v.setFromMatrixColumn(S.palm[i],2),s[6]*w)) // and which way up the hand is
 }
 root.pose=(t,v,running=false,ground=null,runMix=Number(running),idleClock=t)=>{
  v=clamp01(v);runMix=clamp01(runMix);const phase=((t/TAU)%1+1)%1,dt=lastClock===null?1:Math.min(.1,Math.max(0,idleClock-lastClock)),first=lastClock===null;lastClock=idleClock
  let hip=hips[0],talking=root.open>.03,still=1-v*v*(3-2*v);fit[0]=fit[1]=fit[2]=0;chat+=((talking?1:0)-chat)*(1-Math.exp(-dt*(talking?5:1.6)))
  if(v<1){
   let base=root.base&&moves.clips[root.base]?root.base:stand,sat=base!==stand;if(base!==sits){sitsWas=first||!sits?null:sits;sits=base;sitMix=sitsWas?0:1}if(sitMix<1)sitMix=Math.min(1,sitMix+dt*1.7)
   let f=idleClock/moves.clips[base].dur+id*.37,c=chat>.02?chat*.9:0,w=ease_(sitMix);heard+=((root.hears&&!sat&&!talking?1:0)-heard)*(1-Math.exp(-dt*1.9));let hear=heard>.02&&moves.clips.listen?heard*.95*(1-c):0
   sampleMove(base,f,buf[0],hip);fitAt(S,base,f,fit,still*w*(sat?1:(1-c)*(1-hear)))
   if(w<1){let g=idleClock/moves.clips[sitsWas].dur+id*.37;sampleMove(sitsWas,g,buf[1],hips[1]);stirMoves(buf[0],buf[1],1-w,hip,hips[1]);fitAt(S,sitsWas,g,fit,still*(1-w))}
   if(hear){let n=id%2?'easy':'listen',g=idleClock/moves.clips[n].dur+id*.61;sampleMove(n,g,buf[1],hips[1]);stirMoves(buf[0],buf[1],hear,hip,hips[1]);fitAt(S,n,g,fit,still*hear)}
   if(c){let n=root.fast&&moves.clips[root.fast]?root.fast:talks[Math.floor(idleClock/7+id)%2],g=idleClock/moves.clips[n].dur+id*.2;sampleMove(n,g,buf[1],hips[1]);if(sat)stirSome(buf[0],buf[1],c*.8,armsOf());else{stirMoves(buf[0],buf[1],c,hip,hips[1]);fitAt(S,n,g,fit,still*c)}}
  }
  if(v>0){
   let k=v<1?1:0,h=hips[k],f=phase+moves.clips[walk].first,g=phase+moves.clips[jog].first;sampleMove(walk,f,buf[k],h);fitAt(S,walk,f,fit,(1-still)*(1-runMix))
   if(runMix>.001){sampleMove(jog,g,buf[2],hips[2]);stirMoves(buf[k],buf[2],runMix,h,hips[2]);fitAt(S,jog,g,fit,(1-still)*runMix)}
   if(k)stirMoves(buf[0],buf[1],1-still,hip,h)
  }
  if(doing){
   doing.t+=dt;let D=doing,q=D.t,w=ease_(Math.min(q/.26,(D.dur-q)/.34))*D.much,g=D.round?q*D.rate/moves.clips[D.name].dur:Math.min(.9999,q/D.dur);if(q>=D.dur)doing=null
   else if(w>0){let low=v>.03||root.base||root.squat||D.upper||D.head;sampleMove(D.name,g,buf[1],hips[1]);if(low)stirSome(buf[0],buf[1],w,D.head?headOf():root.squat?armsOf():aboveOf());else{for(let k=0;k<3;k++)fit[k]*=1-w;stirMoves(buf[0],buf[1],w,hip,hips[1]);fitAt(S,D.name,g,fit,w)}}
  }
  pour(buf[0],hip);bones[0].position.y+=fit[0]
  // Sat on something: the hips go where the seat is, and the feet stay on the floor
  if(root.seat!=null&&root.base?.startsWith('sit')){let k=inner*size,F=S.legs.map(L=>find(L[2]).clone()),to=root.seat/k+.105*S.hip,d=(to-bones[0].position.y)*ease_(sitMix);bones[0].position.y+=d;S.legs.forEach((L,i)=>{let p=F[i];if(d>0)p.z-=d*.35;reach(L,p,_c.set((i*2-1)*.22,.35,1))})}
  if(old){nudge('Spine1',.14,0,0);nudge('Spine2',.12,0,0);nudge('Neck',-.12,0,0)}
  // Kerbs, slopes and steps: down to the lower foot, and bend the other knee
  let feet=S.legs.map((L,i)=>{let p=find(L[2]).clone(),want=ground?ground(i,p.z*inner,p.x*inner)/inner:0;want=Math.max(-.3,Math.min(.3,want));step[i]+=(want-step[i])*(first||!root.easy?1:1-Math.exp(-dt*16));return p}),drop=Math.min(0,step[0],step[1])
  if(step[0]||step[1]||fit[1]>.002||fit[2]>.002){bones[0].position.y+=drop;feet.forEach((p,i)=>{p.y+=step[i]+fit[1+i];reach(S.legs[i],p,_c.set((i*2-1)*.12,.1,1))})}
  // Crouching down, or sat on something low: the hips go down and back, and the feet stay where they are
  let q=root.squat;if(q){let F=S.legs.map(L=>find(L[2]).clone());bones[0].position.y-=q.down*S.hip;bones[0].position.z-=(q.back||0)*S.hip;nudge('Spine1',q.lean||0,0,0);nudge('Neck',-(q.lean||0)*.8,0,0);S.legs.forEach((L,i)=>{let p=F[i];p.z+=(q.feet||0)*S.hip;reach(L,p,_c.set((i*2-1)*(q.knees??.35),.35,1))})}
  root.gait={phase,running,v,runMix,length:root.gaitLength(runMix),step}
  for(let i=0;i<2;i++)point(i,root.arms&&root.arms[i])
  let to=root.look||[0,0];for(let i=0;i<2;i++)lookAt[i]+=(to[i]-lookAt[i])*(1-Math.exp(-dt*9));if(Math.abs(lookAt[0])+Math.abs(lookAt[1])>.004){nudge('Neck',lookAt[1]*.35,lookAt[0]*.35,0);nudge('Head',lookAt[1]*.65,lookAt[0]*.65,0)}
  // Meeting your eye. The head goes most of the way, from wherever the recording's got it, and the eyes go first and do the rest
  let g=root.gaze,want=null;if(g&&g!==root){
   let P=g.brow?(g.brow.getWorldPosition(_a)):g.isVector3?_a.copy(g):g.getWorldPosition(_a);root.brow.getWorldPosition(_b);P.sub(_b);if(P.lengthSq()>.02){let turned_=root.rotation.y+(root.parent?.rotation.y||0),y=turnOf(Math.atan2(P.x,P.z)-turned_);if(Math.abs(y)<2.3)want=[Math.max(-1.25,Math.min(1.25,y)),Math.max(-.5,Math.min(.6,Math.atan2(-P.y,Math.hypot(P.x,P.z))))]}}
  gazing[2]+=((want?1:0)-gazing[2])*(1-Math.exp(-dt*4));if(want){let k=gazing[2]<.05||first?1:1-Math.exp(-dt*6.5);gazing[0]+=(want[0]-gazing[0])*k;gazing[1]+=(want[1]-gazing[1])*k}
  if((dart[2]-=dt)<0){let away=Math.random()<.10;dart[0]=(Math.random()-.5)*(away?.5:.09);dart[1]=(Math.random()-.5)*(away?.16:.05);dart[2]=away?.25+Math.random()*.4:.5+Math.random()*1.9}
  let ey=dart[0],ep=dart[1];if(gazing[2]>.01){
   find(at.Head);let F=_w.set(0,0,1).applyQuaternion(_r.copy(turned).multiply(headOut)),y=Math.atan2(F.x,F.z),x=-Math.asin(Math.max(-1,Math.min(1,F.y))),w=gazing[2],dy=turnOf(gazing[0]-y)*w,dx=(gazing[1]-x)*w
   let hy=dy*.74,hx=dx*.66;nudge('Spine2',0,hy*.14,0);nudge('Neck',hx*.38,hy*.32,0);nudge('Head',hx*.62,hy*.54,0);ey+=dy-hy;ep+=dx-hx}
  for(let i=0;i<2;i++)eyes[i]+=(Math.max(i?-.3:-.48,Math.min(i?.34:.48,i?ep:ey))-eyes[i])*(1-Math.exp(-dt*26))
  for(let n of ['LEye','REye']){let b=B(n);if(b){b.quaternion.copy(b.rest);nudge(n,eyes[1],eyes[0],0)}}
  // What their face is doing about it
  for(let k in feels)feels[k]+=((root.face[k]||0)-feels[k])*(1-Math.exp(-dt*5))
  {let m=feels.smile,u=feels.brow,f=feels.frown,sad=Math.max(0,-m),o=(root.open||0)*.0022*(1+Math.sin(idleClock*13+id));m=Math.max(0,m)
   for(let [s,d] of [['L',1],['R',-1]]){shiftBone(s+'MouthCorner',d*(.0062*m-o),.0066*m-.0050*Math.max(f*.5,sad),-.0030*m);shiftBone(s+'Cheek',d*.0015*m,.0042*m,.0010*m);shiftBone(s+'InnerEyebrow',-d*.0030*f,.0062*u-.0058*f+.0066*sad,0);shiftBone(s+'OuterEyebrow',0,.0056*u-.0012*f-.0022*sad,0)}shiftBone('MMiddleEyebrow',0,.0056*u-.0056*f+.0030*sad,0)}
  // Blinking and talking
  for(let n of ['MJaw','MUpperLip','LEyeBlinkTop','REyeBlinkTop','LEyeBlinkBottom','REyeBlinkBottom']){let b=B(n);if(b)b.quaternion.copy(b.rest)}
  if((blink-=dt)<-.15)blink=Math.random()<.15?.12:1.5+Math.random()*4;let lid=blink<0?Math.sin(-blink/.15*PI):0;for(let s of 'LR'){nudge(s+'EyeBlinkTop',lid*.62+Math.max(-.10,Math.min(.22,eyes[1]*.6))*(1-lid),0,0);nudge(s+'EyeBlinkBottom',-lid*.12,0,0)}
  jaw+=((root.open||0)-jaw)*(1-Math.exp(-dt*24));nudge('MJaw',jaw*.19,0,0);nudge('MUpperLip',-jaw*.05,0,0)
 }
 // Sat in a car, measured the way the car is: hips, floor, pedals and a steering wheel to hold
 root.sit=({hip,floor,feet,wheel})=>{
  sampleMove('idle',0,buf[0],hips[0]);pour(buf[0],hips[0]);nudge('Pelvis',-.22,0,0);nudge('Spine1',.07,0,0);nudge('Neck',.08,0,0)
  let k=inner*size,H=find(0).clone();root.position.set(hip[0]-H.x*k,hip[1]-H.y*k,hip[2]-H.z*k)
  let to=(x,y,z)=>new T.Vector3(x-root.position.x,y-root.position.y,z-root.position.z).divideScalar(k)
  S.legs.forEach((L,i)=>{let s=i*2-1;reach(L,to(hip[0]+s*.12,floor+.10*k,hip[2]+feet),new T.Vector3(s*.22,1,.5))})
  S.armBones.forEach((L,i)=>{let s=i*2-1;reach(L,to(wheel[0]+s*wheel[3]*.9,wheel[1]+.03,wheel[2]-.05),new T.Vector3(s*.7,-1,-.25));bones[L[2]].quaternion.copy(bones[L[2]].rest)})
 }
 root.pose(0,0);lastClock=null;return root
}
// A school bag, made to sit on whoever's back it is
let bagCloth=null
function satchel(S,bones,body){
 if(!bagCloth){
  let weave=(base,mark)=>texture(256,256,c=>{c.fillStyle=base;c.fillRect(0,0,256,256);let d=c.getImageData(0,0,256,256);for(let i=0;i<d.data.length;i+=4){let x=i/4%256,y=i/1024|0,k=((x>>1)+(y>>1))%2?5:-5;k+=(Math.random()-.5)*12;for(let j=0;j<3;j++)d.data[i+j]+=k}c.putImageData(d,0,0);mark&&mark(c)})
  let M=(map,r=.88)=>new T.MeshStandardMaterial({map,roughness:r});bagCloth={bag:M(weave('#22374f')),pocket:M(weave('#2d4a68',c=>{c.strokeStyle='#0e1a28';c.lineWidth=5;c.beginPath();c.moveTo(14,40);c.quadraticCurveTo(128,14,242,40);c.stroke();c.strokeStyle='#c9ced4';c.lineWidth=1.5;c.stroke();c.fillStyle='#d8a23c';c.fillRect(20,150,216,13);c.fillStyle='#e7e4da';c.fillRect(20,155,216,3)})),strap:M(weave('#18283b')),metal:new T.MeshStandardMaterial({color:'#b9bec4',roughness:.35,metalness:.7})}
 }
 let g=new T.Group(),k=S.hip,spine=S.at.Spine2;g.matrixAutoUpdate=false;g.matrix.copy(S.bind[spine]);bones[spine].add(g)
 let P=body.attributes.position,n=P.count,back=(x,y,r=.03)=>{let z=0;for(let i=0;i<n;i++)if(Math.abs(P.getX(i)-x)<r&&Math.abs(P.getY(i)-y)<r&&P.getZ(i)<z)z=P.getZ(i);return z},front=(x,y,r=.025)=>{let z=-1;for(let i=0;i<n;i++)if(Math.abs(P.getX(i)-x)<r&&Math.abs(P.getY(i)-y)<r&&P.getZ(i)>z)z=P.getZ(i);return z},top=(x,z,r=.025)=>{let y=0;for(let i=0;i<n;i++)if(Math.abs(P.getX(i)-x)<r&&Math.abs(P.getZ(i)-z)<r&&P.getY(i)>y)y=P.getY(i);return y}
 // A soft box: a ball pushed out towards a cube, fuller at the bottom
 let pillow=(w,h,d,x,y,z,m,p=.42)=>{let q=new T.SphereGeometry(1,28,20),a=q.attributes.position,v=pv();for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i);let f=c=>Math.sign(c)*Math.abs(c)**p,Y=f(v.y),sag=1+.10*Math.max(0,-Y);a.setXYZ(i,f(v.x)*w/2*(1-.10*Math.max(0,Y)),Y*h/2,f(v.z)*d/2*sag)}q.computeVertexNormals();let o=new T.Mesh(q,m);o.position.set(x,y,z);o.receiveShadow=true;g.add(o);return o}
 let neck=S.pos('Neck').y,yb=neck-.255*k,zb=Math.min(back(0,neck-.12*k),back(.06*k,neck-.16*k))+.016*k;pillow(.285*k,.40*k,.135*k,0,yb,zb-.062*k,bagCloth.bag);pillow(.225*k,.20*k,.06*k,0,yb-.075*k,zb-.135*k,bagCloth.pocket,.36)
 let hook=new T.Mesh(new T.TorusGeometry(.026*k,.006*k,6,14,PI),bagCloth.strap);hook.position.set(0,yb+.195*k,zb-.045*k);g.add(hook)
 for(let s of [-1,1]){
  let x=.082*k*s,pts=[[x*.62,yb+.165*k,zb+.012],[x*.92,neck-.045*k,back(x,neck-.05*k)-.010]];for(let z of [-.045,-.01,.03]){let zz=z*k+S.pos('Neck').z*.5;pts.push([x*(1.0+.04*z),top(x,zz)+.010,zz])}
  for(let d of [.055,.085,.115,.145,.175,.205]){let y=neck-d*k,X=x*(1+Math.max(0,d-.09)*2.2);pts.push([X,y,front(X,y)+.012])}
  pts.push([.148*k*s,neck-.262*k,.05*k],[.160*k*s,neck-.295*k,-.01*k],[.118*k*s,neck-.36*k,zb-.02*k])
  let c=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)),false,'centripetal'),N=52,W=.021*k,pos=[],uv=[],ix=[],t=pv(),o=pv(),side=pv(),up=pv(),mid=new T.Vector3(0,neck-.2*k,0)
  for(let i=0;i<=N;i++){c.getPointAt(i/N,o);c.getTangentAt(i/N,t);up.copy(o).sub(mid);up.x*=.35;up.addScaledVector(t,-up.dot(t)).normalize();side.crossVectors(t,up).normalize();let w=i>N*.74?W*.55:W;for(let [a,b] of [[-1,0],[-.82,.006],[.82,.006],[1,0]]){pos.push(o.x+side.x*a*w+up.x*b,o.y+side.y*a*w+up.y*b,o.z+side.z*a*w+up.z*b);uv.push((a+1)/2*.3,i/N*3)}if(i)for(let j=0;j<3;j++){let q=(i-1)*4+j;ix.push(q,q+1,q+4,q+1,q+5,q+4)}}
  let q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(pos,3));q.setAttribute('uv',new T.Float32BufferAttribute(uv,2));q.setIndex(ix);q.computeVertexNormals();let m=bagCloth.strap;m.side=T.DoubleSide;let e=new T.Mesh(q,m);e.receiveShadow=true;g.add(e)
 }
 return new T.Group()
}
function dismiss(p){if(p){p.parent&&p.parent.remove(p);p.skeleton.dispose()}}
// The recordings have to be here before anybody can stand up; the first scene's clothes come with them
async function loadPeople(first){moves=await again(()=>unpack('moves'));timing();await Promise.all(first.map(outfitOf))}
