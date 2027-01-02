const types=['Flat','Café','Workshop','Club','Shop','Office'],signs=['ПОДЪЕЗД','КАФЕ','МАСТЕРСКАЯ','КЛУБ','ПРОДУКТЫ','ОФИС'],colors=['#50868a','#bb5633','#4d6381','#4a7963','#967444','#46475d']
const venueNames=['First landing','Two Sugars','Brass Gear','Arch Eleven','Blue Bag','Window Three','Birch House','Half Time','The Stitch','Goal Line','Buttons','The Rota','Aunt Mila’s','Market Tea','Axle Works','Ticket Club','Dill & Pear','The Ledger','Shift Flat','Tin Cup','Red Vice','Evening Class','Box Room','Stamp Desk','Riverside Flat','Extra Time','Steel Edge','Blue Scarves','Skate Rack','Ice Time','Station waiting hall','Last Train','Relay','Rehearsal Room','Brown Paper','Parcel Zero','Twelfth Floor','Lunch Rush','Seal & Spring','New Leads','Rain Check','Key House','West Landing','The Quiet Table','Spare Parts','Open Mic','Pink Slips','Two Chains','Park House','Mint Leaf','Cold Store','Sunday Walk','The Orchard','Founders’ Room','High Window','The Long Table','New Standard','First Capital','Open Shelf','The Board','River View','Old Friends','Scale Model','Public Room','The Arcade','The Holding']
const venue=v=>P.areas[Math.floor(v/6)][0]+' / '+venueNames[v]+' · '+(v===30?'Station':types[v%6])
const hh=[8,10,5,2,4,11]
let street=group(city),markers=[],walkers=[],shopkeeper,visitor,interactPos,roomObstacles=[],furniture=group(room),spriteCache={}
function label(g,text,x,y,z,color='#193139',w=2){
 let key=text+color
 if(!spriteCache[key]){
 let t=texture(512,96,c=>{c.fillStyle=color;c.fillRect(0,0,512,96);c.fillStyle='#fff9e8';c.textAlign='center';c.font='bold 45px Arial';c.fillText(text,256,64,482)})
 spriteCache[key]=new T.SpriteMaterial({map:t,depthTest:true,transparent:true,toneMapped:false})
 }
 let a=new T.Sprite(spriteCache[key]);a.position.set(x,y,z);a.scale.set(w,w*.1875,1);g.add(a);return a
}
const shadowMat=new T.MeshBasicMaterial({map:texture(64,64,c=>{let g=c.createRadialGradient(32,32,1,32,32,31);g.addColorStop(0,"#172234b8");g.addColorStop(.52,"#17223470");g.addColorStop(1,"#17223400");c.fillStyle=g;c.fillRect(0,0,64,64)}),transparent:true,opacity:.82,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1})
const disc=new T.CircleGeometry(1,24)
function shadow(g,x,z,size=.45){let a=shape(g,disc,shadowMat,x,.08,z,size,size*.64,1);a.rotation.x=-PI/2;return a}
function refreshStreet(x,z){
 for(let m of markers){m.ring.geometry.dispose();m.ring.material.dispose()}for(let w of walkers)dismiss(w.g);street.clear();markers=[];walkers=[]
 P.venues.forEach(([u,v,dx,dz,id],i)=>{
 if(Math.hypot(x-u,z-v)>330)return
 let g=group(street,u,terrainY(u,v),v);g.rotation.y=Math.atan2(dx,dz)
 if(id!==42176429){
 box(g,'#363d40',0,1.22,.11,1.86,2.52,.27)
 box(g,colors[i%6],0,1.2,.28,1.48,2.39,.09)
 box(g,'#2c3d44',0,1.62,.34,1.16,.94,.045)
 box(g,'#b9d1d6',0,1.66,.37,1.04,.82,.018)
 box(g,'#7c9097',0,1.66,.385,.034,.82,.021)
 box(g,'#373f42',.53,1.02,.38,.055,.29,.08)
 let threshold=Math.max(terrainY(u+dx*.6,v+dz*.6),renderedTerrainY(u+dx*.6,v+dz*.6))-g.position.y
 box(g,'#a29e94',0,threshold+.06,.57,1.9,.13,1.1)
 box(g,'#626b6d',0,2.69,.55,2.7,.16,1.38)
 box(g,colors[i%6],0,2.63,1.24,2.72,.24,.075)
 for(let s of [-1,1])box(g,'#737d7e',s*1.14,2.47,.53,.074,.42,1.1)
 label(g,signs[i%6],0,2.32,1.18,colors[i%6],2.42)
 }
 let tag=label(g,venueNames[i],0,3.37,1.2,'#102e38',3.5)
 let ring=shape(g,new T.RingGeometry(.82,.9,36),new T.MeshBasicMaterial({color:0xf1bd55,side:T.DoubleSide}),0,Math.max(surfaceHeight(u+dx*1.85,v+dz*1.85),renderedTerrainY(u+dx*1.85,v+dz*1.85))-g.position.y+.06,1.85,1,1,1);ring.rotation.x=PI/2
 markers.push({tag,i,ring})
 })
 let sorted=footpaths.sort((a,b)=>Math.hypot(x-a[0],z-a[1])-Math.hypot(x-b[0],z-b[1]))
 sorted=sorted.filter(([a,b,c,d])=>![0,.1,.2,.3,.4,.5,.6,.7,.8,.9,1].some(t=>inMarket(a+(c-a)*t,b+(d-b)*t,.5)))
 for(let j=0;j<Math.min(9,sorted.length);j++){
 let [a,b,c,d,L]=sorted[j],n=j*7+Math.abs(Math.floor(a)),id=profile==='story'&&SCENES[state.chapter+1]?8+n%7:1+n%14,g=character(id,id==2?12:25)
 street.add(g);let blob=shadow(street,0,0),across=false;for(let t=0;t<=1;t+=.02)across=across||inCourt(a+(c-a)*t,b+(d-b)*t);walkers.push({g,blob,a,b,c,d,L,id,across})
 }
}
function animateStreet(t){
 for(let {tag,i,ring} of markers){let active=i==destination();tag.visible=!opening()&&!acting()&&(active||Math.hypot(px-P.venues[i][0],pz-P.venues[i][1])<27);ring.visible=!opening()&&!acting();ring.material.color.setHex(active?0xffb129:0x9eece1)}
 let dt=Math.min(.1,Math.max(0,t-(animateStreet.was??t)));animateStreet.was=t
 for(let w of walkers){
 let {g,blob,a,b,c,d,L,id,across}=w;w.f??=(id*.31+(Math.abs(a)%1))%1;w.way??=id%2?1:-1;w.v??=1;w.aside??=0
 let ux=(c-a)/L*w.way,uz=(d-b)/L*w.way,dx=px-g.position.x,dz=pz-g.position.z,far=dist(dx,dz),ahead=dx*ux+dz*uz,side=Math.abs(dx*uz-dz*ux),block=far<1.7&&ahead>-.2&&side<.75,talk=spoken?.who===g||w.stop>t
 // They stop if you're in the way, and then go round
 w.held=block&&!talk?(w.held||0)+dt:0;w.aside+=((w.held>1.1||w.aside>.02&&far<2.2?.95:0)-w.aside)*(1-Math.exp(-dt*2.2));let go=talk||block&&w.aside<.6?0:1;w.v+=(go-w.v)*(1-Math.exp(-dt*6));if(w.v<.02)w.v=0
 let turn=w.turn||0;if(!turn)w.f+=w.way*w.v*1.15*dt/L;if(w.f>1||w.f<0){w.f=Math.max(0,Math.min(1,w.f));w.way*=-1}
 let x=a+(c-a)*w.f+uz*w.aside,z=b+(d-b)*w.f-ux*w.aside,want=talk?Math.atan2(dx,dz):Math.atan2((c-a)*w.way,(d-b)*w.way),off=turnOf(want-g.rotation.y);g.rotation.y+=off*(1-Math.exp(-dt*(Math.abs(off)>1?3.2:7)));if(Math.abs(off)>1.1)w.v*=.9
 g.visible=blob.visible=!(across&&acting())&&(!film||dist(x-px,z-pz)>8&&dist(x-camera.position.x,z-camera.position.z)>7);if(!g.visible){g.position.set(x,.054,z);continue}
 let [step,shuf]=shuffle(g,dt);g.gaze=far<5.5&&!film?actor:null;if(far<3.4&&!w.met&&!film){w.met=1;if(ahead>0)g.play(id%3?'nod':'wave',{upper:true})}else if(far>14)w.met=0
 w.tread=(w.tread??id)+w.v*1.15*dt/(g.scale.x*g.gaitLength(false))*TAU+(w.v<.1?step:0);groundPerson(g,x,z,blob);g.pose(w.tread,Math.max(w.v,w.v<.1?shuf:0),false,footGround(g),0,t)
 }
}
function buildRoom(v){
 dismiss(shopkeeper); furniture.clear();roomObstacles=[];if(P.venues[v][4]===42176429){buildStationRoom();return}let k=v%6,c=colors[k],wood=['#a16c47','#b97d54','#825b42'][Math.floor(v/6)%3],wall=['#efe4cf','#d5e1df','#e2dbcd'][v%3]
 let put=(color,x,y,z,w,h,d)=>box(furniture,color,x,y,z,w,h,d)
 function solid(color,x,y,z,w,h,d){roomObstacles.push([x,z,w/2+.28,d/2+.28]);return put(color,x,y,z,w,h,d)}
 put(wood,0,-.08,0,11,.16,12)
 for(let j=0;j<23;j++)put('#745440',0,.004,-5.6+j*.5,11,.006,.017)
 for(let s of [-1,1]){put(wall,s*5.55,2,0,.15,4,12);put(wall,0,2,s*6.05,11,4,.15);put(c,s*5.45,.49,0,.08,1,12);put(c,0,.49,s*5.95,11,1,.08)}
 put('#f5ede1',0,4.06,0,11,.1,12)
 for(let x of [-3,0,3]){put('#fff8df',x,3.9,0,1.6,.16,.85);put('#698390',x,2.31,-5.88,2.23,1.96,.14);put('#afd4e1',x,2.31,-5.78,2.03,1.78,.05);put('#f3eee3',x,2.31,-5.72,.1,1.85,.07);put('#f3eee3',x,2.34,-5.72,2.07,.08,.07)}
 put('#423631',0,1.25,5.87,1.81,2.5,.13);put(c,0,1.2,5.76,1.56,2.4,.13);label(furniture,'ВЫХОД',0,2.79,5.7,c,1.7)
 put(c,0,.015,2.18,3.75,.018,3.44);put('#e4c892',0,.027,2.18,3.5,.013,3.17);put(c,0,.039,2.18,3.33,.011,3)
 let desk=k==0?1.45:2.38
 solid(wood,0,.46,-2,desk,.92,1);put('#e9c995',0,.955,-2,desk+.13,.09,1.09)
 put('#f5efd8',-.22,1.024,-1.8,.54,.038,.33);put('#db6c39',-.2,1.055,-1.8,.31,.028,.05)
 interactPos=[0,-1.15]
 function shelf(x,z,parts){roomObstacles.push([x,z,1.2,.57]);put(wood,x,1.24,z-.25,1.85,2.48,.065);for(let s of [-1,1])put(wood,x+s*.89,1.24,z,.08,2.48,.56);put(wood,x,2.46,z,1.85,.09,.56)
 for(let i=0;i<4;i++){put(wood,x,.12+i*.56,z,1.79,.09,.56)
 for(let j=0;j<6;j++)put(palette[(i*3+j+v)%14],x-.691+j*.273,.338+i*.56,z+.11,.215,parts?.23:.35,.212)}}
 function seat(x,z){
 roomObstacles.push([x,z,.68,.68]);put(c,x,.49,z,.75,.13,.75)
 for(let a of [-1,1])for(let b of [-1,1])put(wood,x+a*.3,.24,z+b*.3,.08,.48,.08)
 for(let a of [-1,1])put(wood,x+a*.31,.91,z-.32,.07,.82,.08)
 put(c,x,1.12,z-.32,.73,.34,.11)
 }
 function table(x,z){roomObstacles.push([x,z,1.06,.83]);put(wood,x,.91,z,1.56,.12,1.1)
 for(let a of [-1,1])for(let b of [-1,1])put(wood,x+a*.63,.44,z+b*.43,.11,.88,.11)
 shape(furniture,new T.CylinderGeometry(.22,.22,.026,28),soleColour,x,.99,z,1,1,1)
 shape(furniture,new T.CylinderGeometry(.087,.069,.15,20),'#b07c59',x+.29,1.06,z+.15,1,1,1)
 }
 const soleColour='#faf1d7'
 if(k==0){
 solid('#795848',-3.94,.31,-2.8,2.18,.6,3.8);put('#f4e7cf',-3.94,.66,-2.8,2.15,.25,3.75);put(c,-3.94,.81,-2.25,2.16,.12,2.6);put('#fff8ec',-3.9,.89,-4.16,1.55,.21,.69);table(3.52,1);seat(3.52,-.22);shelf(3.4,-5,false)
 }else if(k==1){
 for(let x of [-3.51,3.51])for(let z of [-2.55,1.85]){table(x,z);seat(x,z-1.14);seat(x,z+1.14)}
 }else if(k==2){
 for(let x of [-3.73,3.73]){shelf(x,-5,true);solid('#476476',x,.52,0,2,1.04,3);for(let i=0;i<3;i++)put('#d4a13e',x,1.17,i-.99,1.1,.27,.64)}
 }else if(k==3){
 for(let x of [-3.41,3.41]){
 roomObstacles.push([x,1.23,.78,2.28]);put(wood,x,.47,1.23,1,.12,4)
 for(let z of [-.45,1.23,2.9])for(let dx of [-.37,.37])put('#465159',x+dx,.215,z,.10,.43,.10)
 for(let z of [0,1,2]){let ball=makeBall(furniture);ball.position.set(x,.78,z);ball.scale.setScalar(1.04);if(z===1)ball.rotation.y=1.2}
 }
 for(let j=0;j<5;j++)put(palette[j],-4+j*2,3.24,-5.65,.77,1,.05)
 }else if(k==4){
 for(let x of [-3.7,3.7])for(let z of [-4.67,-1,2.65])shelf(x,z,true)
 }else{
 for(let x of [-3.4,3.4]){shelf(x,-5,false);table(x,.5);seat(x,-.7);put('#354854',x,1.42,.11,1.15,.71,.11);put('#7fabb5',x,1.42,.18,1,.56,.05)}
 }
 furnishRoom(v)
 let id=1+(hh[k]+Math.floor(v/6)*3-1)%14,age=30
 if(!state.roam&&state.active<0&&state.chapter<100&&current().v===v){
 let q=current(),named=cast.findIndex((n,i)=>i>0&&i<15&&q.brief.includes(n))
 if(named>0){id=named;age=id===3?Math.max(50,q.age+40):q.age+([5,7].includes(id)?3:0)}
 }
 shopkeeper=character(id,age);shopkeeper.position.set(0,.04,-3.27);furniture.add(shopkeeper)
 label(furniture,cast[id]+'  •  '+types[k],0,2.38,-3.15,c,2.6)
}
let special=[],courtyard=null
function addStreetLife(x,z){
 special=[];courtyard=null
 let benches=[]
 for(let [a,b,c,d,L] of footpaths.slice(0,48)){
 let u=(a+c)/2+(b-d)*1.8/L,v=(b+d)/2+(c-a)*1.8/L
 if(Math.hypot(u-archX,v-archZ)<20||inStationIsland(u,v)||blocked(u,v)||benches.some(q=>Math.hypot(q[0]-u,q[1]-v)<22)||P.venues.some(q=>Math.hypot(q[0]-u,q[1]-v)<7))continue
 if(onPaving(u,v,.55)||postNear(u,v,1.2)||townSolid(u,v,.8))continue
 let g=group(street,u,terrainY(u,v)+Math.max(0,underfoot(u,v).y-.03),v);g.rotation.y=Math.atan2(b-d,c-a)
 box(g,'#46585c',0,2.54,0,.109,5.1,.109);box(g,'#455760',0,5.11,.43,.12,.11,1.07);box(g,'#e2e4da',0,5,.87,.42,.14,.68)
 benches.push([u,v]);if(benches.length==12)break
 }
 for(let j=0;j<11;j++){
 let [a,b,u,v]=P.venues[j*6+3]
 if(Math.hypot(a-x,b-z)>160)continue
 let X=a+u*5.7-v*1.05,Z=b+v*5.7+u*1.05
 if(blocked(X,Z)){X=a+u*5.9;Z=b+v*5.9}
 let g=group(street,X,surfaceHeight(X,Z)-.01,Z)
 box(g,'#263c43',0,.48,0,.16,.96,.16);box(g,'#d28038',0,1.18,0,.75,.58,.24);label(g,'POSTCARD',0,1.86,0,'#84482f',1.8)
 special.push({g,j,X,Z})
 }
}
