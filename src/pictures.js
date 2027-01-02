// Pictures: wallpaper, lace, carpets, what's out of the window, what's on the walls. They're in assets/pictures, and CREDITS.md there says where
// they came from. Every surface has a plainer one drawn on it to begin with, so if a picture's late, or never comes, there's still a room.
const artNow={},artComing={}
const artOf=name=>artComing[name]??=again(()=>new Promise((ok,no)=>new T.TextureLoader().load(artURLs[name],t=>{t.encoding=T.sRGBEncoding;t.anisotropy=4;t.wrapS=t.wrapT=T.RepeatWrapping;artNow[name]=t;ok(t)},undefined,no))).catch(()=>{delete artComing[name];return null})
// Put one on a material, so many times across and up, or only a piece of it
function hang(m,name,{u=1,v=1,x=0,y=0,col='#ffffff',then}={}){
 let on=t=>{if(!t)return;let q=t.clone();q.repeat.set(u,v);q.offset.set(x,y);q.needsUpdate=true;let old=m.map;m.map=q;if(old&&!Object.values(photos).includes(old))old.dispose();if(col&&!m.isMeshBasicMaterial)m.color.set(col).convertSRGBToLinear();m.needsUpdate=true;then?.(q)}
 artNow[name]?on(artNow[name]):artOf(name).then(on);return m
}
const matt=(r=.85)=>new T.MeshStandardMaterial({color:0xffffff,roughness:r})
// A picture in a frame, or a poster with drawing pins in it
function framed(q,name,w,h,x,y,z,a,{wood='#5b3c24',pins}={}){
 let g=group(q,x,y,z);g.rotation.y=a;let p=new T.Mesh(new T.PlaneGeometry(w,h),hang(matt(pins?.9:.55),name));p.position.z=pins?.006:.018;p.receiveShadow=true;g.add(p)
 if(pins)for(let s of [-1,1])for(let t of [-1,1])ovalS(g,steelOf(),s*(w/2-.018),t*(h/2-.018),.010,.007,.007,.005)
 else{let c=cloth(wood,.5);for(let s of [-1,1]){box(g,c,0,s*(h/2+.022),.012,w+.088,.044,.036).castShadow=true;box(g,c,s*(w/2+.022),0,.012,.044,h,.036).castShadow=true}box(g,c,0,0,-.002,w,h,.01)}return g
}
// Every room that's got something in it gets it when it's built
const alsoIn=(room,f)=>{let make=ROOMS[room];ROOMS[room]=name=>{let R=make(name);f(R.g,R,name);return R}}
const layRug=g=>{let [x,z,w,d]=g.rug;let p=new T.Mesh(new T.PlaneGeometry(w,d),hang(matt(.97),'floor-rug'));p.rotation.x=-PI/2;p.position.set(x,.0185,z);p.receiveShadow=true;g.add(p)}
alsoIn('kitchen',(g,R,name)=>{
 let gran=name.includes('gran'),worn=name.endsWith('worn'),older=name.endsWith('older');
 // The same wallpaper, oilcloth and floor: fading rather than a new kitchen. The cache is keyed by era.
 hang(g.paper,gran?'wallpaper-gran':'wallpaper-mum',{u:4.4,v:2.45,col:worn?'#d9cbb8':older?'#ede6d8':'#ffffff'});hang(g.lino,'lino',{u:3.7,v:4.2,col:worn?'#bdb2a2':older?'#cfc3b3':'#d6ccc0'});hang(g.splash.material,'kitchen-tiles',{u:5.2,v:1.2,col:worn?'#e1d6c1':'#ffffff'});hang(g.net,'lace',{u:3.4,v:1.55,col:worn?'#ece2d4':'#ffffff'});hang(g.oil,gran?'oilcloth-red':'oilcloth-blue',{u:1.5,v:1,col:worn?'#d4d2c5':older?'#e7e5de':'#ffffff'});hang(R.panes[0],'view-yard');layRug(g)
 // The river, over May. There's always a river
 artOf('calendar-river').then(t=>{if(!t)return;let c=g.calendar.map.image.getContext('2d');c.drawImage(t.image,10,10,236,160);g.calendar.map.needsUpdate=true})
 framed(g,gran?'painting-winter':'painting-flowers',gran?.84:.48,gran?.54:.64,.72,1.62,R.d/2-.012,PI,{wood:gran?'#6b4426':'#b9a27a'})
})
alsoIn('flat',(g,R)=>{hang(g.paper,'wallpaper-old',{u:4.6,v:2.45});hang(g.carpet,'wall-carpet');hang(R.panes[0],'view-roofs');layRug(g)})
alsoIn('cafe',(g,R)=>framed(g,'painting-river',1.24,.80,-R.w/2+.012,1.92,-.4,PI/2,{wood:'#8a6a2e'}))
alsoIn('workshop',(g,R)=>framed(g,'poster-work',.72,1.02,-R.w/2+.014,3.45,-2.42,PI/2,{pins:true}))
alsoIn('hall',(g,R)=>framed(g,'poster-football',.95,1.35,R.w/2-.016,2.45,3.2,-PI/2,{pins:true}))
alsoIn('luggage',(g,R)=>framed(g,'poster-film-a',.72,1.02,-R.w/2+.014,2.48,2.2,PI/2,{pins:true}))
alsoIn('garage',(g,R)=>framed(g,'poster-film-b',.66,.94,R.w/2-.014,1.75,1.2,-PI/2,{pins:true}))
alsoIn('carriage',g=>{for(let [m,i,s] of g.country)hang(m,'view-train',{u:.204,x:i*.16*s,then:q=>{let n=(s<0?0:6)+i;if(g.lands[n])g.lands[n][0]=q}})})
// The labels on everything in the shop: peas, sweetcorn, fish, milk, tomatoes, cucumbers, tea, biscuits, buckwheat, jam, honey and oil
const GOODS_=12
alsoIn('shop',(g,R)=>{
 if(!g.goods)return;let p=[],n=[],uv=[],ix=[],r=seeded(6),last='',cell=0,quad=(x,y,z,w,h,c,R_)=>{let bend=!!R_,a=c%4,b=Math.floor(c/4),K=bend?6:1,base=p.length/3,x0=bend?.20:.06;for(let i=0;i<=K;i++){let t=i/K,q=(t-.5)*1.9,X=bend?x+R_*Math.sin(q):x+(t-.5)*w,Z=bend?z+R_*Math.cos(q):z;for(let k of [0,1]){p.push(X,y+(k-.5)*h,Z);n.push(bend?Math.sin(q):0,0,bend?Math.cos(q):1);uv.push((a+x0+t*(1-2*x0))/4,1-(b+.06+(1-k)*.88)/3)}}for(let i=0;i<K;i++){let o=base+i*2;ix.push(o,o+2,o+1,o+1,o+2,o+3)}}
 for(let [tin,x,y,z,c] of g.goods){let was=c+tin+y.toFixed(1);if(was!==last){last=was;cell=tin===2?[3,9,10,5][Math.floor(r()*4)]:tin?[0,1,2,3,4,5][Math.floor(r()*6)]:[6,7,8,9,10,11][Math.floor(r()*6)]}tin?quad(x,y,z,.09,tin===2?.092:.118,cell,tin===2?.0512:.0462):quad(x,y+.004,z,.100,.150,cell)}
 let q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(p,3));q.setAttribute('normal',new T.Float32BufferAttribute(n,3));q.setAttribute('uv',new T.Float32BufferAttribute(uv,2));q.setIndex(ix);let m=new T.Mesh(q,hang(matt(.5),'labels'));m.visible=false;artOf('labels').then(t=>m.visible=!!t);(g.hung?.at(-1)||g).add(m);m.receiveShadow=true
})
// ---- Out in the yard: what the children have drawn on the path, and what they painted on the fence after they won the cup
const outdoors=[]
function paintYard(){
 let flat=(name,w,d,x,z,a,o={})=>{let m=new T.MeshStandardMaterial({transparent:true,roughness:1,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,opacity:o.opacity??1}),p=new T.Mesh(new T.PlaneGeometry(w,d,6,6),hang(m,name,{then:()=>p.ready=true}));p.rotation.set(-PI/2,0,a);let X=archX+x,Z=archZ+z,at=p.geometry.attributes.position,y0=surfaceHeight(X,Z);for(let i=0;i<at.count;i++){let u=at.getX(i),v=at.getY(i),c=Math.cos(a),s=Math.sin(a);at.setZ(i,surfaceHeight(X+u*c-v*s,Z-(u*s+v*c))-y0)}p.geometry.computeVertexNormals();p.position.set(X,y0+.008,Z);p.receiveShadow=true;p.visible=false;city.add(p);outdoors.push([p,()=>!stage.wet]);return p}
 flat('chalk',1.8,1.8,-20.5,.05,.22,{opacity:.86})
 let g=group(city,archX-.14,0,archZ+12.6);g.position.y=terrainY(archX,archZ+12.6)+1.22;let m=new T.Mesh(new T.PlaneGeometry(3.9,1.95),hang(matt(.9),'mural'));m.rotation.y=-PI/2;m.receiveShadow=true;m.position.x=-.03;g.add(m);let w=cloth('#6f6a5c',.9);box(g,w,0,0,0,.05,2.03,3.98).castShadow=true;g.visible=false;outdoors.push([g,()=>!!artNow.mural&&(profile==='sandbox'||state.chapter>=20)])
}
function picturesNow(){for(let [p,when] of outdoors)p.visible=when()&&(p.ready??true)}
// They come a few at a time once the game's going, so that nobody waits for a wallpaper
async function fetchPictures(){for(let n of ['wallpaper-mum','lino','view-yard','oilcloth-blue','lace','kitchen-tiles','floor-rug','calendar-river','painting-flowers','wallpaper-gran','oilcloth-red','painting-winter'])await artOf(n)}
