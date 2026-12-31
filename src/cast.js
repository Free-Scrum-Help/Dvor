const T=THREE,PI=Math.PI,TAU=PI*2
const palette=['#e05732','#14837e','#d99825','#445e90','#824660','#4c714a','#d65560','#437b9a','#594c78','#27715c','#b76a3a','#485567','#ae4148','#c69744','#505b87','#234338']
const cast=['Sasha','Anya','Misha','Viktor','Lera','Kirill','Dasha','Pasha','Nina','Ilya','Yana','Andrei','Zoya','Oleg','Rita','Sasha-adult']
const cube=new T.BoxGeometry(),ball=new T.SphereGeometry(1,10,7),materials={}
function mat(c){return materials[c]??(materials[c]=new T.MeshStandardMaterial({color:new T.Color(c).convertSRGBToLinear(),roughness:.87,flatShading:true}))}
function group(parent,x=0,y=0,z=0,name=''){let g=new T.Group();g.name=name;g.position.set(x,y,z);if(parent)parent.add(g);return g}
function shape(g,geo,c,x,y,z,w,h,d,name=''){let a=new T.Mesh(geo,typeof c=='object'?c:mat(c));a.name=name;a.position.set(x,y,z);a.scale.set(w,h,d);g.add(a);return a}
function box(g,c,...args){return shape(g,cube,c,...args)}
function oval(g,c,...args){return shape(g,ball,c,...args)}
// Single vertex-coloured skinned mesh per person. Profiles are in bind-space metres.
const outfits=['#c14a27','#385862','#bd8a3b','#48503d','#8a514a','#283345','#97443d','#455f53','#826851','#596679','#633941','#393f48','#743343','#82664c','#535976','#303742']
const skins=new Map(),cloth=new T.MeshStandardMaterial({vertexColors:true,roughness:.86,side:T.DoubleSide,skinning:true})
function character(id,age=22){
 let root=group(null,0,0,0,cast[id]),kid=age<15,school=age<19,long=[1,4,6,8,10,12,14].includes(id)
 let bones=[],rest=[],arms=[],legs=[],knees=[],hands=[],feet=[]
 function joint(n,parent,x,y,z){
  let a=new T.Bone(),p=rest[parent]||[0,0,0];a.name=n;a.position.set(x-p[0],y-p[1],z-p[2])
  if(parent>=0)bones[parent].add(a);rest.push([x,y,z]);bones.push(a);return bones.length-1
 }
 let hip=joint('Hips',-1,0,.91,0),back=joint('Spine',hip,0,1.07,0),head=joint('Head',back,0,1.493,0)
 for(let s of [-1,1]){
 let l=s<0?'L':'R'
 let a=joint('Arm'+l,back,.203*s,1.39,0),b=joint('Elbow'+l,a,.264*s,1.115,-.028)
 arms.push(a);hands.push(b)
 let j=joint('Leg'+l,hip,.094*s,.894,0),k=joint('Knee'+l,j,.099*s,.483,.021)
 legs.push(j);knees.push(k);feet.push(joint('Foot'+l,k,.103*s,.103,0))
 }
 let key=id+'/'+kid+'/'+school,g=skins.get(key)
 if(!g){
 let pos=[],colors=[],bi=[],bw=[],ix=[],jacket=outfits[id],trim=long?'#352b30':'#232932',jean=id%3?'#2a3542':'#37434e',skin=['#d89c7a','#e2b294','#ca916d','#da9c7d'][id%4],hair=['#503324','#683d25','#805637','#817165','#302320'][id%5]
 function profile(j,c,rows,N=14,power=1){
 let off=pos.length/3,col=new T.Color(c).convertSRGBToLinear()
 for(let r=0;r<rows.length;r++){
 let [y,w,d,x=0,z=0,j2=j,m=0,tone=1]=rows[r]
 for(let i=0;i<N;i++){
 let u=i*TAU/N,a=Math.sin(u),b=Math.cos(u),f=v=>Math.sign(v)*Math.abs(v)**power
 pos.push(x+w*f(a),y,z+d*f(b));bi.push(m===1?0:j,m===0?0:j2,0,0);bw.push(1-m,m,0,0)
 let sh=tone*(.95+.05*Math.cos(u*5+.8*r))
 colors.push(col.r*sh,col.g*sh,col.b*sh)
 if(r){let p=off+(r-1)*N+i,q=off+(r-1)*N+(i+1)%N;ix.push(p,q,p+N,q,q+N,p+N)}
 }
 }
 for(let i=1;i<N-1;i++){let t=off+(rows.length-1)*N;ix.push(off,off+i+1,off+i,t,t+i,t+i+1)}
 }
 function ell(j,c,x,y,z,w,h,d,N=10){profile(j,c,[-1,-.79,-.36,.15,.65,.92,1].map(t=>[y+t*h,w*Math.sqrt(1-t*t),d*Math.sqrt(1-t*t),x,z]),N)}
 profile(hip,jean,[[.82,.152,.105],[.87,.182,.122],[.96,.171,.111]])
 profile(hip,jacket,[[.895,.197,.138],[.93,.202,.136],[.97,.193,.129,0,0,back,.15,.71],[1,.202,.145,0,0,back,.23],[1.08,.18,.124,0,0,back,.52],[1.19,.19,.133,0,0,back,.9],[1.27,.205,.138,0,0,back,1],[1.37,.219,.124,0,0,back,1],[1.424,.189,.096,0,0,back,1],[1.47,.089,.086,0,0,back,1]],20,.87)
 ell(back,trim,0,1.427,-.06,.187,.082,.137)
 profile(back,skin,[[1.41,.07,.07],[1.55,.064,.069]])
 profile(back,trim,[[1.405,.113,.113],[1.46,.107,.108],[1.49,.093,.092]])
 profile(back,'#b6ab8f',[[1.095,.005,.005,0,.128],[1.27,.005,.005,0,.14],[1.417,.005,.005,0,.11]],6)
 let sc=kid?1.095:1
 profile(head,skin,[[1.494,.044,.058,0,.041],[1.52,.076,.085,0,.024],[1.562,.092,.097,0,.015],[1.598,.098,.105,0,.006],[1.623,.097,.104,0,.003],[1.65,.103,.112],[1.699,.098,.109],[1.743,.076,.083],[1.758,.03,.04]].map(([y,w,d,x,z])=>[y,w*sc,d*sc,x,z]),20)
 let hat=[0,2,7,11].includes(id) // keep hair under a cap
 ell(head,hair,0,hat?1.64:1.675,-.038,.111*sc,hat?.09:.111,.108*sc)
 if(!hat)ell(head,hair,0,1.709,.012,.112*sc,.071,.112*sc)
 if(long){ell(head,hair,.012,1.55,-.106,.103,.182,.071);ell(head,hair,.058,1.442,-.124,.056,.154,.055)}
 if([0,2,7,11].includes(id)){
 profile(head,id===0?'#274052':trim,[[1.641,.112*sc,.133*sc,0,-.01],[1.656,.117*sc,.138*sc,0,-.01],[1.69,.115*sc,.132*sc,0,-.011],[1.702,.106*sc,.131*sc,0,-.014,head,0,.58],[1.753,.103,.106],[1.792,.067,.086,0,-.018],[1.805,.02,.025,0,-.031]],24)
 ell(head,'#c09251',.055,1.671,.116*sc,.017,.012,.008)
 }
 ell(head,skin,0,1.591,.11*sc,.016,.026,.019)
 ell(head,'#a8625a',0,1.5535,.1105*sc,.026,.0055,.006);ell(head,'#a8625a',0,1.5465,.1085*sc,.021,.005,.006)
 ell(head,skin,0,1.607,.107*sc,.0105,.03,.013)
 for(let i=0;i<2;i++){
 let s=i*2-1,a=arms[i],e=hands[i],l=legs[i],k=knees[i],f=feet[i]
 ell(head,skin,.098*s*sc,1.589,0,.016,.034,.02)
 ell(head,hair,.096*s*sc,1.64,-.003,.014,.044,.05)
 ell(head,'#f1ece2',s*.0385,1.6115,.0955*sc,.0175,.0108,.0095)
 ell(head,['#4d3622','#3f6276','#5b4a2a','#48604a'][id%4],s*.0375,1.6115,.1025*sc,.0088,.0092,.0052)
 ell(head,'#15110f',s*.0373,1.6115,.1062*sc,.0043,.0046,.0024)
 ell(head,'#2b1d18',s*.0392,1.6215,.1*sc,.019,.0026,.0075)
 ell(head,hair,s*.041,1.6385,.1005*sc,.023,.0046,.006)
 profile(a,jacket,[[.847,.045,.05,.281*s,.044,e,1],[.9,.059,.057,.28*s,.033,e,1],[1,.064,.07,.275*s,.006,e,.89],[1.075,.064,.069,.272*s,-.012,e,.73,.72],[1.1,.073,.073,.267*s,-.021,e,.61],[1.15,.071,.082,.262*s,-.02,e,.29],[1.28,.077,.088,.24*s,-.008],[1.382,.084,.086,.203*s],[1.43,.054,.061,.196*s],[1.443,.029,.033,.185*s]])
 profile(e,trim,[[.83,.047,.054,.28*s,.048],[.882,.054,.058,.28*s,.04]])
 ell(e,skin,.28*s,.782,.063,.035,.077,.044)
 ell(e,skin,.256*s,.8,.099,.012,.039,.017)
 profile(l,jean,[[.111,.063,.077,.101*s,0,k,1],[.164,.072,.082,.103*s,0,k,1],[.19,.063,.067,.103*s,0,k,.99,.72],[.275,.067,.082,.104*s,-.009,k,1],[.375,.073,.085,.101*s,-.003,k,.87],[.471,.075,.082,.1*s,.014,k,.6],[.511,.076,.086,.1*s,.019,k,.27,.73],[.572,.078,.089,.099*s,.012,k,.07],[.766,.092,.102,.093*s],[.875,.096,.106,.09*s],[.938,.078,.079,.084*s]])
 profile(f,'#c4bba4',[[.012,.065,.139,.104*s,.05],[.039,.069,.144,.104*s,.05]],14,.65)
 profile(f,trim,[[.039,.068,.141,.104*s,.05],[.078,.068,.14,.104*s,.05],[.111,.063,.099,.103*s,.016],[.157,.06,.074,.103*s,0]],14,.65)
 if(school){
 profile(back,trim,[[1.049,.021,.025,s*.122,.099],[1.28,.022,.024,s*.14,.115],[1.406,.022,.022,s*.142,.064],[1.435,.025,.06,s*.133,-.03]],8)
 }
 }
 if(school){
 profile(back,'#244050',[[.996,.11,.047,0,-.17],[1.025,.155,.083,0,-.176],[1.302,.156,.086,0,-.174],[1.371,.134,.07,0,-.167],[1.395,.096,.045,0,-.16]],18,.53)
 profile(back,'#325061',[[1.028,.122,.038,0,-.261],[1.055,.137,.049,0,-.256],[1.159,.133,.046,0,-.254],[1.18,.107,.036,0,-.251]],16,.54)
 profile(back,'#c79953',[[1.133,.132,.052,0,-.254],[1.147,.131,.052,0,-.254]],16,.55)
 ell(back,'#dbc28c',0,1.299,-.262,.034,.031,.006)
 }
 g=new T.BufferGeometry();for(let [n,arr,size] of [['position',pos,3],['color',colors,3],['skinWeight',bw,4]])g.setAttribute(n,new T.Float32BufferAttribute(arr,size))
 g.setAttribute('skinIndex',new T.Uint16BufferAttribute(bi,4));g.setIndex(ix);g.computeVertexNormals();skins.set(key,g)
 }
 let m=new T.SkinnedMesh(g,cloth);m.name='Body';root.add(m);m.add(bones[0]);m.bind(new T.Skeleton(bones));m.castShadow=false;m.receiveShadow=true;m.frustumCulled=false
 root.scale.setScalar((age<12?.776:age<15?.863:age<18?.953:1)*(1+(id%3-1)*.018))
 // The gait is sampled from optical human motion capture. Contact-aware
 // inverse kinematics adapts the recording to this body's proportions and
 // the actual pavement height, rather than copying the mocap root travel.
 const walk=capturedGait.walk,jog=capturedGait.run,lerp=(a,b,t)=>a+(b-a)*t,smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)}
 const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),Q=()=>new T.Quaternion(),E=(x,y,z)=>new T.Euler(x,y,z,'YXZ')
 const point=i=>V(...rest[i]),vector=(i,j)=>point(j).sub(point(i))
 const upperLeg=legs.map((l,i)=>vector(l,knees[i])),lowerLeg=knees.map((k,i)=>vector(k,feet[i]))
 const hipOffsets=legs.map(l=>vector(hip,l))
 const upperArm=arms.map((a,i)=>vector(a,hands[i])),lowerArm=arms.map((_,i)=>V((i*2-1)*.016,-.333,.091))
 const sole=[[],[]],attr=g.attributes
 for(let j=0;j<attr.position.count;j++){
  const i=feet.indexOf(attr.skinIndex.getX(j));if(i<0||attr.skinWeight.getX(j)<.999)continue
  sole[i].push(V().fromBufferAttribute(attr.position,j).sub(point(feet[i])))
 }
 const footQ=[Q(),Q()],supportTemp=V()
 function sample(track,phase){
  let f=((phase%1+1)%1)*track.length,i=Math.floor(f),u=f-i,a=track[i%track.length],b=track[(i+1)%track.length]
  return a.map((n,j)=>lerp(n,b[j],u))
 }
 function blendTrack(track,phase,mix){
  let a=sample(walk[track],phase),b=sample(jog[track],phase);return a.map((n,j)=>lerp(n,b[j],mix))
 }
 // Foot roll pivots at the lowest point of the real shoe geometry; its
 // flat-space projection is stationary throughout stance.
 function contact(i,pitch,yaw){
  let q=Q().setFromEuler(E(pitch,yaw,0)),min=Infinity,pivot=null
  for(let r of sole[i]){supportTemp.copy(r).applyQuaternion(q);if(supportTemp.y<min){min=supportTemp.y;pivot=r}}
  let rotated=pivot.clone().applyQuaternion(q)
  return {q,dy:.012-min,dx:pivot.x-rotated.x,dz:pivot.z-rotated.z,pivot:pivot.clone()}
 }
 function redirect(restDir,parentQ,desired){
  let current=restDir.clone().normalize().applyQuaternion(parentQ),dest=desired.clone().normalize()
  return Q().setFromUnitVectors(current,dest).multiply(parentQ)
 }
 root.gaitLength=running=>lerp(walk.length,jog.length,Number(running))
 root.joints=bones;root.head=head;root.hands=hands;root.arms=null;root.look=null
 root.pose=(t,v,running=false,ground=null,runMix=Number(running),idleClock=t)=>{
  v=Math.max(0,Math.min(1,v));runMix=Math.max(0,Math.min(1,runMix));const phase=((t/TAU)%1+1)%1
  const length=root.gaitLength(runMix),stance=lerp(walk.stance,jog.stance,runMix),targets=[]
  let body=blendTrack('body',phase,runMix)
  for(let i=0;i<2;i++){
   let side=i*2-1,f=(phase+i*.5)%1,track=i?'right':'left'
   let trackAt=h=>blendTrack(track,h-i*.5,runMix)
   let r=trackAt(f),start=trackAt(0),finish=trackAt(stance)
   let yaw=side*.09,tilt=a=>{let p=Math.max(-.45,Math.min(lerp(1.05,1.32,runMix),a[3]-.035));return Math.abs(p)<.075?0:p}
   let c=contact(i,tilt(r)*v,yaw),c0=contact(i,tilt(start)*v,yaw),c1=contact(i,tilt(finish)*v,yaw)
   let sideX=a=>side*Math.max(.065,Math.min(.15,.097+(Math.abs(a[0])-.07)*.62))
   let x0=sideX(start)-c0.dx,z0=start[1]-c0.dz,planted=f<stance||v===0
   // Exact distance-matched contact reference, including heel-to-toe roll.
   let x=x0+c.dx,z=z0-length*f+c.dz,lift=0
   if(f>=stance){
    let u=smooth((f-stance)/(1-stance)),gate=smooth((f-stance)/.07)*smooth((1-f)/.10)
    x=sideX(r)+lerp(x0+c1.dx-sideX(finish),0,u)
    z=r[1]+lerp(z0-length*stance+c1.dz-finish[1],0,u)
    lift=Math.min(lerp(.12,.27,runMix),r[2])*gate
   }
   x=lerp(side*.103,x,v);z=lerp(side*.014,z,v)
   let y=c.dy+lift*v+(ground?ground(i,z,x):0)
   targets.push({x,y,z,pitch:tilt(r)*v,planted,correctionZ:c.dz,correctionX:c.dx,pivot:c.pivot,localContact:c.q})
   footQ[i].copy(c.q)
  }
  // Real pelvis sway, vertical spring and counter-rotating shoulders.
  let hipYaw=body[0]*v,hipRoll=body[1]*v,hipPitch=lerp(.012,.065,runMix)*v
  let bodyPitch=body[3]*v,bodyYaw=body[2]*v,bodyRoll=body[4]*v
  let sway=body[6]*v,breath=.003*Math.sin(idleClock*2.35+id)*(1-v)
  const pelvisQ=Q().setFromEuler(E(hipPitch,hipYaw,hipRoll))
  let hipY=lerp(.887,.854,runMix*v)+body[5]*v+breath
  // Determine the highest pelvis that makes both ankle targets reachable.
  for(let i=0;i<2;i++){
   let off=hipOffsets[i].clone().applyQuaternion(pelvisQ),target=targets[i],dX=target.x-sway-off.x,dZ=target.z-off.z
   let reach=upperLeg[i].length()+lowerLeg[i].length()-.002
   hipY=Math.min(hipY,target.y+Math.sqrt(Math.max(.003,reach*reach-dX*dX-dZ*dZ))-off.y)
  }
  bones[hip].position.set(sway,hipY,0);bones[hip].quaternion.copy(pelvisQ)
  let chestQ=Q().setFromEuler(E(bodyPitch+breath,bodyYaw,bodyRoll))
  bones[back].quaternion.copy(pelvisQ.clone().invert().multiply(chestQ))
  let headQ=Q().setFromEuler(E(bodyPitch*.32,bodyYaw*.20+.018*Math.sin(idleClock*1.1+id),bodyRoll*.15))
  if(root.look)headQ.multiply(Q().setFromEuler(E(root.look[1],root.look[0],0)))
  bones[head].quaternion.copy(chestQ.clone().invert().multiply(headQ))
  for(let i=0;i<2;i++){
   const target=targets[i],side=i*2-1
   const ankle=V(target.x,target.y,target.z),start=bones[hip].position.clone().add(hipOffsets[i].clone().applyQuaternion(pelvisQ))
   let delta=ankle.clone().sub(start),d=Math.max(.001,delta.length()),dir=delta.clone().divideScalar(d)
   let L1=upperLeg[i].length(),L2=lowerLeg[i].length(),reach=Math.min(d,L1+L2-.00005)
   let along=(L1*L1-L2*L2+reach*reach)/(2*reach),bend=Math.sqrt(Math.max(0,L1*L1-along*along))
   let pole=V(side*.065,0,1).applyQuaternion(pelvisQ);pole.addScaledVector(dir,-pole.dot(dir)).normalize()
   let knee=start.clone().addScaledVector(dir,along).addScaledVector(pole,bend)
   let thighQ=redirect(upperLeg[i],pelvisQ,knee.clone().sub(start)),shinQ=redirect(lowerLeg[i],thighQ,ankle.clone().sub(knee))
   bones[legs[i]].quaternion.copy(pelvisQ.clone().invert().multiply(thighQ))
   bones[knees[i]].quaternion.copy(thighQ.clone().invert().multiply(shinQ))
   bones[feet[i]].quaternion.copy(shinQ.clone().invert().multiply(footQ[i]))
   // Retarget the captured shoulder/elbow vectors instead of swinging rigid
   // arms on one hinge. The relaxed idle blend keeps a slight elbow bend.
   let r=blendTrack(i?'right':'left',phase,runMix)
   let upper=V(side*.17,-.98,0).lerp(V(r[4],r[5],r[6]),v)
   let lower=V(side*.025,-.97,.23).lerp(V(r[7],r[8],r[9]),v)
   let set=root.arms&&root.arms[i];if(set){upper=V(set[0],set[1],set[2]).normalize();lower=V(set[3],set[4],set[5]).normalize()}
   // Keep the arms outside the coat throughout the cycle.
   upper.x=side*Math.max(.055,side*upper.x);lower.x=Math.max(-.62,Math.min(.62,lower.x))
   let armQ=redirect(upperArm[i],chestQ,upper),elbowQ=redirect(lowerArm[i],armQ,lower)
   bones[arms[i]].quaternion.copy(chestQ.clone().invert().multiply(armQ))
   bones[hands[i]].quaternion.copy(armQ.clone().invert().multiply(elbowQ))
  }
  root.gait={phase,targets,running,v,runMix,stance,length}
 }
 root.pose(0,0);return root
}

// Render the playable characters as ordinary dynamic meshes. This deliberately
// avoids the mobile GPU skinning path, while NPCs use the enabled skin shader.
const playerCloth=new T.MeshStandardMaterial({vertexColors:true,roughness:.86,side:T.DoubleSide})
function enableCPUSkin(root){
 const source=root.children[0],g=source.geometry.clone(),p=g.attributes.position,n=g.attributes.normal
 const restP=source.geometry.attributes.position.array,restN=source.geometry.attributes.normal.array
 const ids=g.attributes.skinIndex.array,weights=g.attributes.skinWeight.array
 p.setUsage(T.DynamicDrawUsage);n.setUsage(T.DynamicDrawUsage)
 const display=new T.Mesh(g,playerCloth);display.name='Visible character';display.frustumCulled=false;display.castShadow=false;display.receiveShadow=true
 root.add(display);source.visible=false;root.cpuMesh=display
 source.visible=true;source.layers.disableAll()
 const inv=new T.Matrix4(),matrices=source.skeleton.bones.map(()=>new T.Matrix4()),pose=root.pose
 root.pose=(...args)=>{
  pose(...args);root.updateMatrixWorld(true);inv.copy(source.matrixWorld).invert()
  matrices.forEach((m,i)=>m.multiplyMatrices(inv,source.skeleton.bones[i].matrixWorld).multiply(source.skeleton.boneInverses[i]))
  for(let i=0,j=0,k=0;i<p.count;i++,j+=3,k+=4){
   let x=restP[j],y=restP[j+1],z=restP[j+2],nx=restN[j],ny=restN[j+1],nz=restN[j+2],a=0,b=0,c=0,d=0,e=0,f=0
   for(let q=0;q<4;q++){
    let w=weights[k+q];if(!w)continue
    let m=matrices[ids[k+q]].elements
    a+=w*(m[0]*x+m[4]*y+m[8]*z+m[12]);b+=w*(m[1]*x+m[5]*y+m[9]*z+m[13]);c+=w*(m[2]*x+m[6]*y+m[10]*z+m[14])
    d+=w*(m[0]*nx+m[4]*ny+m[8]*nz);e+=w*(m[1]*nx+m[5]*ny+m[9]*nz);f+=w*(m[2]*nx+m[6]*ny+m[10]*nz)
   }
   p.array[j]=a;p.array[j+1]=b;p.array[j+2]=c;n.array[j]=d;n.array[j+1]=e;n.array[j+2]=f
  }
  p.needsUpdate=n.needsUpdate=true
 }
 root.pose(0,0);return root
}

// A mouth that opens and eyes that blink, for anybody who talks. They hang off the head bone.
const mouthMat=new T.MeshStandardMaterial({color:new T.Color('#4a1d1c').convertSRGBToLinear(),roughness:.7}),lidMats={}
function face(p){
 let kid=p.scale.y<.9,sc=kid&&p.scale.y<.88?1.095:1,g=group(p.joints[p.head]),id=cast.indexOf(p.name),skin=['#d89c7a','#e2b294','#ca916d','#da9c7d'][Math.max(0,id)%4],y=-1.493
 let m=shape(g,ball,mouthMat,0,1.548+y,.1095*sc,.021,.001,.0065),lid=lidMats[skin]??=new T.MeshStandardMaterial({color:new T.Color(skin).multiplyScalar(.93).convertSRGBToLinear(),roughness:.86})
 let lids=[-1,1].map(s=>shape(g,ball,lid,s*.0385,1.612+y,.0975*sc,.0192,.0125,.0105));p.face={m,lids,next:2+Math.random()*3};p.open=p.open||0;return p
}
function mouth(p){
 if(!p||!p.face)return
 let f=p.face,o=f.now=(f.now||0)+((p.open||0)-(f.now||0))*.5;f.m.scale.set(.021-.004*o,.0012+.0165*o,.0065);f.m.position.y=1.548-1.493-.006*o
 if(clock>f.next+.13)f.next=clock+1.4+3.8*Math.random();let shut=clock>f.next;for(let l of f.lids)l.visible=shut
}
