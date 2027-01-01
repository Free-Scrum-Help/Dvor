// Cars, buses and lorries: the same ones as in Krysha, our other game. Who modelled each one is in cars/CREDITS.md.
// A car here is a holder (a position and a heading) with .auto on it, saying what it is. drawAutos() draws every one of a kind together,
// a part at a time, so a street full of them costs about as much as one of each.
const AUTO={ // colours; where the driver's hips are (left, up, forward), the floor, and the steering wheel; how worn; length and half-width; who drives it
 golf:{cols:['#8E2A22','#D9D8D0','#1F3A5A','#2F4A3A','#8E9296','#2A2D33'],seat:[.37,.42,.08,.24],wheel:[.39,.77,.54,.19],wear:.35,L:4.02,who:5},
 semyorka:{cols:['#8E2A22','#D9D8D0','#46678A','#2F4A3A','#C2A66E','#6B2A2E','#4A5560','#B9B4A2'],seat:[.34,.52,.10,.29],wheel:[.34,.87,.52,.19],wear:.6,L:4.14,who:11},
 kopeyka:{cols:['#CFC9B4','#8E2A22','#4B6552','#C2A66E','#46678A','#D9D8D0','#6B2A2E','#7E8FA0'],seat:[.33,.47,-.12,.24],wheel:[.34,.81,.28,.19],wear:1,L:4.08,who:9},
 devyatka:{cols:['#5E1220','#2A2D33','#8E9296','#1F3A5A','#DAD8D0'],seat:[.34,.395,-.14,.22],wheel:[.34,.75,.30,.18],wear:.55,L:4.16,who:7},
 omega:{cols:['#8E9296','#17181B','#1F3A5A','#2F4A3A','#D9D8D0','#5E1220'],seat:[.38,.46,.02,.24],wheel:[.38,.84,.44,.19],wear:.1,L:4.92,who:13},
 volvo850:{cols:['#5E1220','#1F3A2E','#D9D8D0','#17181B','#46586A','#8E9296'],seat:[.37,.47,.02,.24],wheel:[.37,.85,.44,.19],wear:.15,L:4.73,who:10},
 volga:{cols:['#17181B','#E8E6DE','#4B5A66','#6A6246'],seat:[.40,.56,.12,.36],wheel:[.42,.96,.40,.21],wear:.6,L:4.8,who:9},
 treshka:{cols:['#A31A1F','#101114','#1F3A5A','#D9D8D0','#C2A62A'],seat:[.36,.325,-.14,.15],wheel:[.36,.69,.27,.18],wear:0,L:4.45,who:7},
 bumer:{cols:['#101114','#2B2F3A','#3A1016'],seat:[.37,.455,0,.22],wheel:[.37,.85,.44,.19],wear:0,dark:1,L:4.75,who:5},
 shestisoty:{cols:['#0D0E10'],seat:[.42,.52,-.10,.25],wheel:[.42,.84,.30,.20],wear:0,dark:1,L:5.23,W:.95,who:13},
 pajero:{cols:['#1F3A2E','#17181B','#5E1220','#8E9296','#2B2F3A'],seat:[.40,.92,-.15,.62],wheel:[.40,1.26,.25,.19],wear:.1,L:4.44,W:.95,who:5},
 gazelle:{cols:['#E8D34A','#E6E4DA','#E8D34A','#D9D8D0','#1F3A5A'],seat:[.44,1.06,.76,.64],wheel:[.44,1.27,1.29,.205],wear:.55,L:5.51,W:1.04,who:11},
 van:{cols:['#7C8A76','#B9B4A2','#5E7FA0'],seat:[.44,.84,.92,.50],wheel:[.44,1.14,1.34,.20],wear:1,L:4.4,W:.95,who:9},
 bus:{cols:['#9A1F1A','#C2621F','#2E5A8C','#C9A23A'],seat:[.60,1.36,3.10,.98],wheel:[.60,1.56,3.62,.24],wear:.8,L:8.72,W:1.27,who:11},
 truck:{cols:['#C9702E','#4B6E4F','#3E6AA0'],seat:[.70,1.76,2.42,1.26],wheel:[.70,1.96,2.90,.23],wear:.9,L:7.4,W:1.35,who:9}
}
const FLEET_KINDS=mobileGraphics?['golf','semyorka','devyatka','kopeyka','omega','gazelle','bus']:Object.keys(AUTO)
const autos=[],autoKinds={},wheelKinds={},autoSet=group(city),autoMats={},NEAR_AUTO=mobileGraphics?17:36
const keepMat=(k,make)=>autoMats[k]??=make()
function autoGeometry(d,k){
 let g=new T.BufferGeometry(),a=d.a,q=d.parts[k],P=a[k+'.pos'],n=P.length/4,pos=new Float32Array(n*3),C=a[k+'.col'],col=new Float32Array(n*3).fill(1),U=a[k+'.uv'],N=a[k+'.nor'],nor=new Float32Array(n*3),uv=new Float32Array(n*2)
 for(let i=0;i<n;i++)for(let j=0;j<3;j++){pos[i*3+j]=P[i*4+j]/65535*q.size[j]+q.lo[j];nor[i*3+j]=N[i*4+j]/127;if(C)col[i*3+j]=(C[i*(C.length/n)+j]/255)**2.2;if(U&&j<2)uv[i*2+j]=U[i*2+j]/65535}
 g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(nor,3));g.setAttribute('color',new T.BufferAttribute(col,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setIndex(new T.BufferAttribute(a[k+'.tri'],1));return g
}
// Several parts that can share a material, as one
function joined(list){
 let g=new T.BufferGeometry(),n=0,m=0;for(let q of list){n+=q.attributes.position.count;m+=q.index.count}
 let ix=new Uint32Array(m),at=0,i0=0
 for(let [name,w] of [['position',3],['normal',3],['color',3],['uv',2]]){let out=new Float32Array(n*w),o=0;for(let q of list){out.set(q.attributes[name].array,o);o+=q.attributes[name].array.length}g.setAttribute(name,new T.BufferAttribute(out,w))}
 for(let q of list){let a=q.index.array;for(let i=0;i<a.length;i++)ix[i0+i]=a[i]+at;i0+=a.length;at+=q.attributes.position.count}
 g.setIndex(new T.BufferAttribute(ix,1));return g
}
// ---- what they're made of
const AUTO_NOISE='float dh(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float dn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(dh(i),dh(i+vec2(1,0)),f.x),mix(dh(i+vec2(0,1)),dh(i+vec2(1,1)),f.x),f.y);}\n'
// Road dirt: thickest along the sills and behind the wheels
const AUTO_DIRT='float q=dn(vLoc.zy*9.)*.5+dn(vLoc.zy*23.)*.3+dn(vLoc.zx*41.)*.2;float low=smoothstep(.95,.25,vLoc.y+(q-.5)*.55);float w=min(abs(vLoc.z-uWx.x),abs(vLoc.z-uWx.y));low=max(low,smoothstep(.66,.38,w)*smoothstep(.95,.45,vLoc.y+(q-.5)*.3));low*=.35+.65*uWear;'
const envOf=m=>{m.envMap=autoSky;return m}
let autoSky=null
function weathered(m,key,code,uniforms,own=false){
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,uniforms)
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vLoc;'+(own?'varying vec3 vPaint;':'')).replace('#include <begin_vertex>','#include <begin_vertex>\nvLoc=position;')
  // A car that came with its own pictures: only the painted bits of them take the colour
  if(own)s.vertexShader=s.vertexShader.replace('#include <color_vertex>','vColor=color;\n#ifdef USE_INSTANCING_COLOR\nvPaint=instanceColor;\n#else\nvPaint=vec3(1.);\n#endif')
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vLoc;'+(own?'varying vec3 vPaint;':'')+'uniform float uWear;uniform vec2 uWx;\n'+AUTO_NOISE).replace('#include <color_fragment>','#include <color_fragment>\nfloat rough_=roughness;{'+code+'}').replace('#include <roughnessmap_fragment>','float roughnessFactor=rough_;')}
 m.customProgramCacheKey=()=>'auto '+key;return m
}
const MUD='vec3(.115,.100,.085)'
function autoMaterial(part,kind){
 let M=autoKinds[kind],u={uWear:{value:AUTO[kind].wear},uWx:{value:new T.Vector2(...M.wx)}},std=o=>envOf(new T.MeshStandardMaterial({vertexColors:true,metalness:0,roughness:.5,envMapIntensity:.6,...o}))
 if(part==='body')return keepMat('body '+kind,()=>weathered(std({roughness:AUTO[kind].wear?.28:.14,side:M.both?T.DoubleSide:T.FrontSide,envMapIntensity:.62}),'body',AUTO_DIRT+'float rust=uWear*smoothstep(.63,.72,dn(mat2(.8,.6,-.6,.8)*vLoc.zy*4.3+7.7+vLoc.x)*.36+dn(mat2(.6,-.8,.8,.6)*vLoc.zy*9.1)*.24+dn(vLoc.zy*23.)*.20+smoothstep(.55,.30,vLoc.y)*.30);diffuseColor.rgb*=.92+.12*q;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.085,.030,.012),rust*.85);diffuseColor.rgb=mix(diffuseColor.rgb,'+MUD+',low*.78);rough_=mix(rough_+q*.10*uWear,.92,max(low,rust));',u))
 if(part==='skin')return keepMat('skin '+kind,()=>weathered(std({...M.sheet,roughness:1,metalness:1}),'skin','vec3 sk=texture2D(roughnessMap,vUv).rgb;diffuseColor.rgb*=mix(vec3(1.),vPaint*1.25,sk.r);rough_=sk.g*mix(1.,.62,sk.r);'+AUTO_DIRT+'low*=.75;diffuseColor.rgb=mix(diffuseColor.rgb,'+MUD+',low*.7);rough_=mix(rough_,.92,low);',u,true))
 if(part==='chrome')return keepMat('chrome '+kind,()=>weathered(std({roughness:.2,metalness:.92}),'chrome',AUTO_DIRT+'diffuseColor.rgb=mix(diffuseColor.rgb,'+MUD+',low*.55);rough_=mix(rough_,.92,low);',u))
 if(part==='rest')return keepMat('rest '+kind,()=>weathered(std({roughness:.58,side:M.both?T.DoubleSide:T.FrontSide}),'rest',AUTO_DIRT+'diffuseColor.rgb=mix(diffuseColor.rgb,'+MUD+',low*.6);rough_=mix(rough_,.92,low);',u))
 if(part==='glass')return keepMat('glass '+(AUTO[kind].dark||0),()=>std({vertexColors:false,color:'#0B0E0F',roughness:.06,transparent:true,opacity:AUTO[kind].dark?.82:.46,side:T.DoubleSide,envMapIntensity:1.7,depthWrite:false}))
 if(part==='lens')return keepMat('lens',()=>std({vertexColors:false,color:'#DDE3E6',roughness:.08,transparent:true,opacity:.22,depthWrite:false}))
 if(part==='plate')return keepMat('plate',()=>plateLook(std({vertexColors:false,roughness:.4,map:platePictures()})))
 if(part==='route')return keepMat('route',()=>std({vertexColors:false,roughness:.6,map:routeBoard()}))
 if(part==='lampF'||part==='lampR')return keepMat(part+(M.mapped.has(part)?kind:''),()=>glowing(std(M.mapped.has(part)?{map:M.sheet.map,roughness:.15}:part==='lampF'?{vertexColors:false,color:'#A9B0B4',roughness:.1,metalness:.55}:{roughness:.2}),part==='lampF'))
}
// Lamps light up for each car by itself: aState is (lights on, brakes on)
function glowing(m,front){m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 aState;varying vec2 vState;').replace('#include <begin_vertex>','#include <begin_vertex>\nvState=aState;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vState;').replace('#include <emissivemap_fragment>',front?'totalEmissiveRadiance+=vec3(1.,.78,.47)*3.2*vState.x;':'totalEmissiveRadiance+=vec3(1.,.03,.015)*(.8*vState.x+2.6*vState.y);')};m.customProgramCacheKey=()=>'lamp'+front;return m}
// Sixteen number plates on one picture; each car shows one of them
function platePictures(){return texture(1024,1024,c=>{let R=seeded(77),L='АВЕКМНОРСТХ';for(let i=0;i<16;i++){let x=i%4*256,y=Math.floor(i/4)*256;c.save();c.translate(x,y);c.scale(1,256/56);c.fillStyle='#E9E7DF';c.fillRect(0,0,256,56);c.strokeStyle='#16171A';c.lineWidth=3;c.strokeRect(4,4,248,48);c.fillStyle='#16171A';c.font='600 42px "Oswald",Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('0'+Math.floor(100+R()*899)+' '+L[Math.floor(R()*11)]+L[Math.floor(R()*11)]+'-2',128,31);c.globalAlpha=.35;for(let k=0;k<26;k++){c.fillStyle='#463a2e';c.beginPath();c.arc(R()*256,22+R()*40,1+R()*9,0,7);c.globalAlpha=R()*.22;c.fill()}c.restore()}})}
function plateLook(m){m.map.flipY=false;m.map.needsUpdate=true;m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float aPlate;').replace('#include <uv_vertex>','vUv=(vec2(uv.x,1.-uv.y)+vec2(mod(aPlate,4.),floor(aPlate/4.)))/4.;')};m.customProgramCacheKey=()=>'plate';return m}
function routeBoard(){let t=texture(1024,160,c=>{c.fillStyle='#F0E6C2';c.fillRect(0,0,1024,160);c.fillStyle='#17171A';c.font='600 70px "Oswald",Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('7   ВОКЗАЛ – ЧЕРЁМУШКИ',512,86)});t.flipY=false;t.needsUpdate=true;return t}
// Something for paint and glass to reflect: a sky, a dark line of town, and the road
function makeAutoSky(){
 let world=new T.Scene(),dome=new T.Mesh(new T.SphereGeometry(20,24,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 d;void main(){vec3 n=normalize(d);float h=n.y;vec3 c=h>0.?mix(vec3(.95,.97,1.),vec3(.22,.38,.62),pow(h,.55)):mix(vec3(.16,.15,.13),vec3(.07,.065,.06),min(1.,-h*2.));float a=atan(n.z,n.x);float roofs=.05+.045*step(.3,fract(a*2.9))+.03*step(.5,fract(a*5.3+.2));if(h>0.&&h<roofs)c=vec3(.20,.18,.16);c+=vec3(1.,.9,.72)*4.*pow(max(0.,dot(n,normalize(vec3(65.,105.,38.)))),220.);gl_FragColor=vec4(c*.62,1.);\n#include <encodings_fragment>\n}'}))
 world.add(dome);let p=new T.PMREMGenerator(renderer),tone=renderer.toneMapping;renderer.toneMapping=T.NoToneMapping;autoSky=p.fromScene(world,0,.1,50).texture;renderer.toneMapping=tone;p.dispose();dome.geometry.dispose();dome.material.dispose()
}
// ---- fetching them, and the lists each kind is drawn from
const autoPicture=(name,colour)=>new Promise((ok,no)=>new T.TextureLoader().load(autoURLs[name],t=>{t.flipY=false;t.encoding=colour?T.sRGBEncoding:T.LinearEncoding;t.anisotropy=mobileGraphics?2:6;ok(t)},undefined,no))
const SPARE=40
function pool(geos,mats,extra={},most=SPARE){ // instanced meshes that share their places; `extra` are numbers each car has of its own
 let at=new T.InstancedBufferAttribute(new Float32Array(most*16),16),paint=new T.InstancedBufferAttribute(new Float32Array(most*3),3),state=new T.InstancedBufferAttribute(new Float32Array(most*2),2),plate=new T.InstancedBufferAttribute(new Float32Array(most),1)
 for(let a of [at,paint,state,plate])a.setUsage(T.DynamicDrawUsage)
 let all=Object.keys(geos).map(k=>{let g=geos[k];if(k.startsWith('lamp'))g.setAttribute('aState',state);if(k==='plate')g.setAttribute('aPlate',plate);let o=new T.InstancedMesh(g,mats[k],0);o.instanceMatrix=at;o.count=0;if(k==='body'||k==='skin')o.instanceColor=paint;o.frustumCulled=false;o.receiveShadow=!['glass','lens'].includes(k);o.castShadow=!!extra.casts;if(k==='glass'||k==='lens')o.renderOrder=3;o.visible=false;autoSet.add(o);return o})
 return {at,paint,state,plate,all,n:0,most}
}
function placeIn(p,m,q){
 if(p.n>=p.most)return;let i=p.n++;m.toArray(p.at.array,i*16)
 if(q){q.paint.toArray(p.paint.array,i*3);p.state.array[i*2]=q.lit?1:0;p.state.array[i*2+1]=q.brake?1:0;p.plate.array[i]=q.plate}
}
async function loadAuto(kind){
 let d=await again(()=>unpack(kind,autoURLs)),near={},far={},rest=[],restFar=[],M={wx:d.wx,r:d.r,half:d.half,axles:d.axles,both:d.both,own:d.own,mapped:new Set(d.mapped||[])}
 if(d.parts.skin){let [c,n,m]=await Promise.all([autoPicture(kind+'-c',true),autoPicture(kind+'-n'),autoPicture(kind+'-m')]);M.sheet={map:c,normalMap:n,roughnessMap:m,metalnessMap:m}}
 let rims=(d.wheels||[]).map(()=>[{},{}]),shade=null
 for(let p in d.parts){
  let w=/^w(\d)\.(\w+)(~?)$/.exec(p),g=autoGeometry(d,p),name=p.replace('~',''),f=p.endsWith('~')
  if(w)rims[w[1]][w[3]?1:0][w[2]]=g;else if(p==='shade')shade=g
  else if(['black','trimc','gap','inside','door','pane','tarp','lampin','lampS'].includes(name))(f?restFar:rest).push(g)
  else (f?far:near)[name]=g
 }
 if(rest.length)near.rest=joined(rest);if(restFar.length)far.rest=joined(restFar)
 if(kind==='van'){M.own='jeep0';M.r=.375;M.half-=.035}
 if(!Object.keys(far).length)for(let k in near)if(k!=='plate')far[k]=near[k].clone()
 autoKinds[kind]=M
 rims.forEach((w,i)=>addWheel(kind+i,w,M))
 M.near=pool(near,Object.fromEntries(Object.keys(near).map(k=>[k,autoMaterial(k,kind)])));M.far=pool(far,Object.fromEntries(Object.keys(far).map(k=>[k,autoMaterial(k,kind)])))
 // One plain shape that throws the shadow
 if(shade)M.shade=pool({shade},{shade:keepMat('shade',()=>new T.MeshBasicMaterial({colorWrite:false,depthWrite:false,side:T.DoubleSide}))},{casts:true})
 M.lines=null;return M
}
function addWheel(name,[near,far],M){
 let mat=(k)=>k==='skin'?keepMat('wheel '+name,()=>envOf(new T.MeshStandardMaterial({vertexColors:true,...M.sheet,envMapIntensity:.6}))):k==='tyre'?keepMat('tyre',()=>envOf(new T.MeshStandardMaterial({vertexColors:true,roughness:.92,metalness:0,side:T.DoubleSide,envMapIntensity:.5}))):keepMat('rim',()=>envOf(new T.MeshStandardMaterial({vertexColors:true,roughness:.38,metalness:.65,side:T.DoubleSide})))
 let set=g=>Object.keys(g).length?wheelPool(g,Object.fromEntries(Object.keys(g).map(k=>[k,mat(k)]))):null
 wheelKinds[name]=[set(near),set(far)||set(Object.fromEntries(Object.entries(near).map(([k,g])=>[k,g.clone()])))]
}
function wheelPool(g,m){let p=pool(g,m);return p}
let autosReady=null
// Your own car first, then whatever's about, then the rest
function loadAutos(){return autosReady??=(async()=>{
 makeAutoSky();autoShadow();let jeep=await again(()=>unpack('jeep',autoURLs)),rim={},far={};for(let p of ['tyre','rim']){rim[p]=autoGeometry(jeep,'w0.'+p);far[p]=autoGeometry(jeep,'w0.'+p+'~')}addWheel('jeep0',[rim,far],{});autoKinds.jeep={r:jeep.r}
 for(let k of FLEET_KINDS){try{await loadAuto(k)}catch(e){console.warn('No '+k+':',e.message)}await new Promise(r=>setTimeout(r,20))}
})()}
let autoBlob=null
function autoShadow(){autoBlob=pool({blob:new T.PlaneGeometry(1,1).rotateX(-PI/2)},{blob:new T.MeshBasicMaterial({map:texture(128,128,c=>{let d=c.createImageData(128,128);for(let y=0;y<128;y++)for(let x=0;x<128;x++){let u=Math.max(0,Math.abs(x-63.5)/63.5-.52)/.48,v=Math.max(0,Math.abs(y-63.5)/63.5-.60)/.40,i=(y*128+x)*4;d.data[i]=d.data[i+1]=10;d.data[i+2]=12;d.data[i+3]=205*Math.max(0,1-Math.hypot(u,v))**1.6}c.putImageData(d,0,0)}),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2})})}
// A new car. `holder` is where it is; leave it out and it gets one of its own
function makeAuto(kind,colour,plate=0,holder=group(fleet)){
 let q=AUTO[kind],c=new T.Color(colour??q.cols[0]).convertSRGBToLinear(),h={};c.getHSL(h);c.setHSL(h.h,h.s*.72,h.l*.8)
 holder.rotation.order='YXZ';holder.auto={kind,paint:c,plate,spin:0,turn:0,lit:false,brake:false,driver:null,half:q.L/2,wide:q.W||.9};return holder
}
// ---- somebody at the wheel: a person sat down once in each sort of car, and then kept as they are
const seats={};let seatBusy=0
function seatedIn(kind,id,age){
 let key=kind+lookOf(id,age);if(key in seats)return seats[key];if(seatBusy>0)return null;seats[key]=null;seatBusy=3
 let a=AUTO[kind],p=character(id,age);p.dressed.then(()=>{
  p.sit({hip:a.seat,floor:a.seat[3],feet:kind==='bus'?.50:.58,wheel:a.wheel});p.updateMatrixWorld(true);p.skeleton.update();let geos={},mats={};p.traverse(o=>{if(o.isSkinnedMesh){let n='p'+Object.keys(geos).length;geos[n]=posed(o,p.skeleton.boneMatrices);let m=o.material.clone();m.skinning=false;m.onBeforeCompile=()=>{};m.customProgramCacheKey=()=>'seated';mats[n]=m}})
  seats[key]=pool(geos,mats);p.skeleton.dispose?.()
 });return null
}
function posed(mesh,B){
 let g=mesh.geometry,p=g.attributes.position,n=g.attributes.normal,I=g.attributes.skinIndex,K=g.attributes.skinWeight,N=p.count,P=new Float32Array(N*3),Q=new Float32Array(N*3),out=new T.BufferGeometry(),ia=I.array,ka=K.array,na=n.array,ns=n.itemSize,pa=p.array,ks=K.normalized?1/255:1
 for(let i=0;i<N;i++){let x=pa[i*3],y=pa[i*3+1],z=pa[i*3+2],a=na[i*ns]/127,b=na[i*ns+1]/127,c=na[i*ns+2]/127,X=0,Y=0,Z=0,A=0,C=0,D=0,sum=0
  for(let j=0;j<4;j++){let w=ka[i*4+j]*ks;if(!w)continue;sum+=w;let o=ia[i*4+j]*16;X+=w*(B[o]*x+B[o+4]*y+B[o+8]*z+B[o+12]);Y+=w*(B[o+1]*x+B[o+5]*y+B[o+9]*z+B[o+13]);Z+=w*(B[o+2]*x+B[o+6]*y+B[o+10]*z+B[o+14]);A+=w*(B[o]*a+B[o+4]*b+B[o+8]*c);C+=w*(B[o+1]*a+B[o+5]*b+B[o+9]*c);D+=w*(B[o+2]*a+B[o+6]*b+B[o+10]*c)}
  let L=Math.hypot(A,C,D)||1;P[i*3]=X/sum;P[i*3+1]=Y/sum;P[i*3+2]=Z/sum;Q[i*3]=A/L;Q[i*3+1]=C/L;Q[i*3+2]=D/L}
 out.setAttribute('position',new T.BufferAttribute(P,3));out.setAttribute('normal',new T.BufferAttribute(Q,3));out.setAttribute('uv',g.attributes.uv);out.setIndex(g.index);return out
}
// ---- drawing
const _m1=new T.Matrix4(),_m2=new T.Matrix4(),_m3=new T.Matrix4(),_p1=new T.Vector3(),_q1=new T.Quaternion(),_e1=new T.Euler(0,0,0,'YXZ'),_s1=new T.Vector3()
function drawAutos(){
 let pools=[];if(seatBusy>0)seatBusy--
 for(let k in autoKinds){let M=autoKinds[k];if(M.near)pools.push(M.near,M.far);if(M.shade)pools.push(M.shade)}for(let k in wheelKinds)for(let p of wheelKinds[k])if(p)pools.push(p);for(let k in seats)if(seats[k])pools.push(seats[k]);if(autoBlob)pools.push(autoBlob);for(let p of pools)p.n=0
 let out=indoors<0,list=out?[...fleet.children]:[];if(out&&carGroup.visible)list.unshift(carGroup)
 let at=camera.position,order=list.map(g=>[(g.position.x-at.x)**2+(g.position.z-at.z)**2,g]).sort((a,b)=>a[0]-b[0])
 for(let [d,g] of order){
  let q=g.auto,M=q&&autoKinds[q.kind];if(!M?.near||d>420*420)continue
  g.updateMatrix();let fine=d<NEAR_AUTO*NEAR_AUTO;placeIn(fine?M.near:M.far,g.matrix,q);if(M.shade&&d<80*80)placeIn(M.shade,g.matrix)
  if(d<150*150){_m2.makeScale(q.wide*2.5,1,q.half*2.28).setPosition(0,.018,0);placeIn(autoBlob,_m1.multiplyMatrices(g.matrix,_m2))}
  if(d>190*190)continue
  let axles=M.axles||M.wx.map(z=>[z,M.half,M.r,-1]),size=M.axles?1:M.r/(autoKinds[M.own.slice(0,-1)]?.r||M.r)
  for(let [i,[z,x,y,w]] of axles.entries()){
   let set=wheelKinds[w<0?M.own:q.kind+w]?.[fine?0:1];if(!set)continue
   for(let s of [-1,1]){_e1.set(0,(i?0:q.turn)+(s<0?PI:0),0);_q1.setFromEuler(_e1).multiply(_r.setFromAxisAngle(_p1.set(1,0,0),q.spin*s));_m2.compose(_p1.set(s*x,y,z),_q1,_s1.setScalar(size));placeIn(set,_m1.multiplyMatrices(g.matrix,_m2))}
  }
  if(q.driver&&fine){let p=seatedIn(q.kind,...q.driver);if(p)placeIn(p,g.matrix)}
 }
 for(let p of pools)for(let o of p.all){o.count=p.n;o.visible=p.n>0}
 for(let p of pools)if(p.n)for(let a of [p.at,p.paint,p.state,p.plate]){a.updateRange.count=p.n*a.itemSize;a.needsUpdate=true}
}
// Is this spot in the side of a car?
function carAt(x,z,pad=.24){for(let g of carGroup.visible&&!driving?[carGroup,...fleet.children]:fleet.children){let q=g.auto,u=x-g.position.x,v=z-g.position.z;if(!q||u*u+v*v>40)continue;let s=Math.sin(g.rotation.y),c=Math.cos(g.rotation.y);if(Math.abs(u*c-v*s)<q.wide+pad&&Math.abs(u*s+v*c)<q.half+pad)return true}return false}
// ---- parked along the streets and in the yards, and driving about
let traffic=[],lanes=[]
const PARKED={golf:6,semyorka:4,kopeyka:2,devyatka:4,omega:4,volvo850:2,volga:1,treshka:1.5,bumer:1,shestisoty:.4,pajero:1,gazelle:1.5,van:.8},MOVING={golf:5,semyorka:3,kopeyka:1,devyatka:3,omega:3,volvo850:1.5,volga:1,treshka:1,bumer:1,pajero:1,gazelle:3,truck:1.2,van:.7}
function anyAuto(R,odds){let k=FLEET_KINDS.filter(k=>odds[k]),n=R()*k.reduce((a,b)=>a+odds[b],0);for(let q of k)if((n-=odds[q])<=0)return q;return k[0]}
// The way the game shows you to the next job, which nobody may park on
let guided=null
function onGuide(x,z,r){
 if(!guided){guided=new Map();for(let way of Object.values(routes))for(let i=1;i<way.length;i++){let [a,b]=way[i-1],[u,v]=way[i],n=Math.ceil(dist(u-a,v-b)/1.2)||1;for(let j=0;j<=n;j++){let X=a+(u-a)*j/n,Z=b+(v-b)*j/n,k=Math.floor(X/4)*20000+Math.floor(Z/4),l=guided.get(k);if(!l)guided.set(k,l=[]);if(!l.some(q=>dist(q[0]-X,q[1]-Z)<.5))l.push([X,Z])}}}
 for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(let q of guided.get((Math.floor(x/4)+i)*20000+Math.floor(z/4)+j)||[])if(dist(q[0]-x,q[1]-z)<r)return true
 return false
}
// How far right of the middle to drive: wide ones keep clear of whatever's parked
const laneOffset=(w,q)=>w>=9?w/4:1.66-((q?.wide||.9)-.9)*.85
function streetCars(segments,courts,x,z){
 // The ones on the move stay as they are while there's still road for them
 traffic=traffic.filter(q=>dist(q.g.position.x-x,q.g.position.z-z)<190);let moving=new Set(traffic.map(q=>q.g));for(let g of [...fleet.children])if(!moving.has(g)&&!g.keep)fleet.remove(g)
 lanes=segments;let most=mobileGraphics?14:34,spots=[]
 // Where somebody's left one doesn't change from one visit to the next
 for(let [list,every,chance] of [[segments,17,.46],[courts,13,.55]])for(let [a,b,u,v,L,wide] of list){
  let R=seeded(Math.abs(Math.round(a*7.3+b*3.1+u*1.7+v*5.9))%99991+1),dx=(u-a)/L,dz=(v-b)/L
  for(let d=6+R()*5;d<L-6;d+=every*(.55+R()*.9)){let go=R()<chance,side=list===segments?1:R()<.5?1:-1,kind=anyAuto(R,PARKED),col=Math.floor(R()*9),plate=Math.floor(R()*16),skew=(R()-.5)*.07,flip=R()<.25;if(!go)continue
   let q=AUTO[kind],off=list===courts?wide/2+.42:wide>=9?wide/2-.98:wide/2+.06,X=a+dx*d-dz*off*side,Z=b+dz*d+dx*off*side,far=dist(X-x,Z-z);if(far>175)continue;spots.push([far,X,Z,Math.atan2(dx*side,dz*side)+skew+(flip?PI:0),kind,col,plate,dx,dz,side,q.L])}
 }
 spots.sort((a,b)=>a[0]-b[0]);let kept=[]
 for(let [,X,Z,a,kind,col,plate,dx,dz,side,L] of spots){if(kept.length>=most)break
  // Never across a turning or a crossing, in a path, or in something solid
  if(![-L/2-.9,0,L/2+.9].every(s=>{let x=X+dx*s-dz*1.25*side,z=Z+dz*s+dx*1.25*side,k=underfoot(x,z);return k.k!=='road'&&k.k!=='path'&&k.y<.23&&!blocked(x,z)&&!yardSolid(x,z)&&!postNear(X+dx*s*.8-dz*.6*side,Z+dz*s*.8+dx*.6*side,1.1)&&!zebraNear(x,z,5.5)&&!stopNear(x,z,9)}))continue
  if([-L*.38,0,L*.38].some(s=>onGuide(X+dx*s,Z+dz*s,1.9))||kept.some(([x,z])=>dist(x-X,z-Z)<6.2)||dist(X-archX,Z-archZ)<11||state.car&&dist(X-state.car[0],Z-state.car[1])<6||P.venues.some(p=>dist(p[0]-X,p[1]-Z)<5))continue
  kept.push([X,Z]);settle(makeAuto(kind,AUTO[kind].cols[col%AUTO[kind].cols.length],plate),X,Z,a)
 }
 let wanted=Math.min(mobileGraphics?5:12,Math.ceil(segments.reduce((n,s)=>n+s[4],0)/70)),R=seeded(Math.abs(Math.round(x+z*3))%9973+5),open=segments.filter(s=>s[4]>15)
 for(let n=0;traffic.length<wanted&&open.length&&n<40;n++){
  let [a,b,u,v,L,w]=open[Math.floor(R()*open.length)];if(R()<.5)[a,b,u,v]=[u,v,a,b];let dx=(u-a)/L,dz=(v-b)/L,d=4+R()*(L-8),off=laneOffset(w,AUTO.golf),X=a+dx*d-dz*off,Z=b+dz*d+dx*off;if(dist(X-x,Z-z)<14||[...fleet.children].some(g=>dist(g.position.x-X,g.position.z-Z)<11))continue
  let buses=traffic.filter(q=>q.g.auto.kind==='bus').length,kind=buses<(mobileGraphics?1:2)&&w>=7&&R()<.55?'bus':anyAuto(R,MOVING),q=AUTO[kind],g=makeAuto(kind,q.cols[Math.floor(R()*q.cols.length)],Math.floor(R()*16));g.auto.driver=[q.who,35];settle(g,X,Z,Math.atan2(dx,dz));traffic.push({g,a,b,dx,dz,L,w,distance:d,pace:7})
 }
}
function driveTraffic(dt){
 let night=state.evening!==false
 for(let q of traffic){
  let A=q.g.auto,len=A.half,p=q.g.position,off=laneOffset(q.w,A),ahead=(x,z,r=.5,w=.75)=>{let u=x-p.x,v=z-p.z,f=u*q.dx+v*q.dz;return f>0&&f<len+r+4.6&&Math.abs(u*q.dz-v*q.dx)<A.wide+w}
  // Behind somebody who isn't going anywhere, it waits a while and then eases round
  let held=!(q.cross>0)&&fleet.children.some(g=>g!==q.g&&g.auto&&ahead(g.position.x,g.position.z,g.auto.half,g.auto.wide-.08)),stop=ahead(px,pz,driving?2:.5)||held||trainNear(p.x+q.dx*(len+6),p.z+q.dz*(len+6),5)&&!stockAt(p.x,p.z,3),top=q.cross>0?3:A.kind==='bus'?7:A.kind==='truck'?6.6:8.2
  // A bus pulls up at its stop
  if(A.kind==='bus'){let s=stopsNear(p.x,p.z).find(s=>s!==q.served&&Math.abs(s.dx*q.dx+s.dz*q.dz-1)<.15&&(u=>u>-1&&u<9)((s.bx-p.x)*q.dx+(s.bz-p.z)*q.dz)&&Math.abs((s.bx-p.x)*q.dz-(s.bz-p.z)*q.dx)<3.2);if(s){let f=(s.bx-p.x)*q.dx+(s.bz-p.z)*q.dz;if(f<1.2){stop=true;q.wait=(q.wait||0)+dt;if(q.wait>6){q.served=s;q.wait=0}}else top=Math.min(top,Math.max(1.4,f*.9))}}
  if(q.cross>0)q.cross-=dt;q.held=held&&q.pace<.3?(q.held||0)+dt:0;if(q.held>5+q.g.auto.plate*.35){q.cross=3.2;q.held=0}
  let was=q.pace;q.pace+=((stop?0:top)-q.pace)*(1-Math.exp(-(stop?4.5:1.1)*dt));if(stop&&q.pace<.08)q.pace=0;q.distance+=dt*q.pace;A.brake=q.pace<was-.4*dt||stop;A.lit=night;A.spin+=q.pace*dt/(autoKinds[A.kind]?.r||.3)
  if(q.distance>q.L){
   let ex=q.a+q.dx*q.L,ez=q.b+q.dz*q.L,next=[]
   for(let [a,b,u,v,L,w] of lanes){if(L<4)continue;for(let [x,z,X,Z] of [[a,b,u,v],[u,v,a,b]])if((x-ex)**2+(z-ez)**2<1){let dx=(X-x)/L,dz=(Z-z)/L,c=dx*q.dx+dz*q.dz;if(c>-.5)next.push([c,x,z,dx,dz,L,w])}}
   next.sort((a,b)=>b[0]-a[0]);let n=next[Math.floor(Math.random()*Math.min(2,next.length))]
   if(n)[,q.a,q.b,q.dx,q.dz,q.L,q.w]=n;else{q.a=ex;q.b=ez;q.dx=-q.dx;q.dz=-q.dz}
   q.distance=0;off=laneOffset(q.w,A)
  }
  let X=q.a+q.dx*q.distance-q.dz*off,Z=q.b+q.dz*q.distance+q.dx*off,k=1-Math.exp(-5*dt),d=Math.atan2(q.dx,q.dz)-q.g.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));A.turn+=(Math.max(-.5,Math.min(.5,d*1.3))-A.turn)*k
  settle(q.g,p.x+(X-p.x)*Math.min(1,k*2),p.z+(Z-p.z)*Math.min(1,k*2),q.g.rotation.y+d*k,dt)
 }
}
