// What Orsha's houses really look like, street by street. Plots and storeys come from the map; which kind of house stands on each comes from
// how those streets look in photographs (docs/orsha-buildings.md). The pictures are painted by tools/facades.py: six storeys in each, one above another.
const wallMat={},wallRows=6,TILE=12.8
for(let k of ['silicate','panel','nine','grey','stalin','lenin','house','civic']){wallMat[k]=mats.length;mats.push(new T.MeshLambertMaterial({color:0xffffff,emissive:0xffffff,emissiveIntensity:0,side:T.DoubleSide}))}
const paintedRoof={};for(let [k,c] of [['red','#6f2b27'],['green','#3f6a50'],['grey','#7b8185'],['tile','#94482b'],['blue','#2b4c8c'],['dark','#4a3029']]){paintedRoof[k]=mats.length;mats.push(new T.MeshLambertMaterial({color:0xffffff,side:T.DoubleSide}));mats[paintedRoof[k]].paint=c}
const seamed=new Set(Object.values(paintedRoof))
async function loadWalls(){
 let loader=new T.TextureLoader()
 await Promise.all(Object.entries(wallMat).map(async([k,i])=>{
  let [a,b]=await Promise.all([loader.loadAsync(wallURLs[k]),loader.loadAsync(wallURLs[k+'-lit'])])
  if(mobileGraphics){let c=document.createElement('canvas');c.width=512;c.height=1024;c.getContext('2d').drawImage(a.image,0,0,512,1024);a=new T.CanvasTexture(c)}
  for(let t of [a,b]){t.wrapS=T.RepeatWrapping;t.encoding=T.sRGBEncoding;t.anisotropy=mobileGraphics?2:8;t.needsUpdate=true}
  Object.assign(mats[i],{map:a,emissiveMap:b,needsUpdate:true})
 }))
 for(let i of seamed)mats[i].map=texture(256,256,c=>{let R=seeded(77),base=mats[i].paint;c.fillStyle=base;c.fillRect(0,0,256,256);for(let j=0;j<2600;j++){c.fillStyle=j%3?'#00000012':'#ffffff12';c.fillRect(R()*256,R()*256,1+R()*4,1+R()*9)}for(let x=0;x<256;x+=43){c.fillStyle='#0000004a';c.fillRect(x,0,3,256);c.fillStyle='#ffffff38';c.fillRect(x+3,0,2,256)}})
}
const roadLines={};let roadsKnown=false
function streetNear(row,name,far){
 if(!roadsKnown){roadsKnown=true;for(let r of worldRows)if(r[0]==='r'&&r.realName)(roadLines[r.realName]??=[]).push(r[2])}
 let p=row[2];return (roadLines[name]||[]).some(line=>p.some(([x,z])=>nearLine(x,z,line,far)))
}
// Shops look at the street, not at the yard
function gapTo(x,z,line){let d=1e9;for(let j=1;j<line.length;j++){let [a,b]=line[j-1],u=line[j][0]-a,v=line[j][1]-b,f=Math.min(1,Math.max(0,((x-a)*u+(z-b)*v)/(u*u+v*v||1)));d=Math.min(d,Math.hypot(x-a-u*f,z-b-v*f))}return d}
function onStreet(row,x,z,nx,nz){return ['улица Мира','улица Владимира Ленина'].some(n=>(roadLines[n]||[]).some(l=>{let a=gapTo(x,z,l);return a<46&&gapTo(x+nx*6,z+nz*6,l)<a-3}))}
// Buildings somebody has drawn by hand in src/landmarks.js, and what their plain walls are made of
const OWN={62116482:'white',62116447:'white',96989156:'blank',96989169:'timber',99725785:'blank',100792351:'blank',102853426:'blank',101366042:'blank',96989172:'blank',96618154:'blank',96989150:'brick',62297519:'brick'}
// A plain box of a house gets a gable (src/city.js). Any other shape has a hipped roof, if one can be drawn on it
function gabled(row){let p=row[2];if(p.length!==5)return false;let E=[0,1].map(i=>dist(p[i][0]-p[i+1][0],p[i][1]-p[i+1][1])),a=Math.min(...E),b=Math.max(...E);return a>3&&b<24&&a*b>38}
function wallsOf(row){
 if(row.walls)return row.walls
 let id=Math.abs(row[3]),n=buildingLevels(row),s=row.style,name=row.realName||'',q={kind:null,n,roof:null},at=(row[4]+row[6])/2,up=(row[5]+row[7])/2,pick=(...a)=>a[Math.floor(id/7)%a.length],centre=dist(at-350,up-60)<900
 if(OWN[id]&&row.style!=='church')Object.assign(q,{kind:'civic',own:true,roof:id===62297519?'grey':null,row:{white:2,blank:3,timber:5,brick:4}[OWN[id]]})
 else if(s==='apartment'){
  if(n>=8)Object.assign(q,{kind:pick('nine','grey','nine'),end:true})
  else if(n<=5&&n>=3&&streetNear(row,'проспект Текстильщиков',70))Object.assign(q,{kind:'stalin',roof:'green'})
  else if(n===5||n>5)Object.assign(q,{kind:streetNear(row,'улица Мира',75)?'silicate':pick('silicate','panel','silicate','panel','panel'),end:true,shops:streetNear(row,'улица Мира',38)||streetNear(row,'улица Владимира Ленина',38)})
  else Object.assign(q,{kind:'lenin',band:pick(1,3,4),roof:centre?pick('red','green','red'):pick('grey','grey','green','red')})
 }else if(s==='house')Object.assign(q,{kind:'house',row:pick(0,3,1,4,2,3,5,0,4,3,1),roof:gabled(row)?null:pick('grey','tile','grey','green','red','dark','grey')})
 else if(s==='public')Object.assign(q,/школ|гимнази|колледж|лицей|сад|учили/i.test(name)||row[6]-row[4]>45?{kind:'civic',row:pick(0,1)}:n>1?{kind:'lenin',band:pick(1,3,4),roof:pick('red','grey','green')}:{kind:'civic',row:pick(1,0)})
 else if(s==='shop'&&n>=2&&!/ТЦ|ТРЦ|Дом/.test(name))Object.assign(q,{kind:'lenin',band:pick(1,3,4),roof:'red'})
 else if(s==='religious')Object.assign(q,{kind:'civic',row:3})
 return row.walls=q
}
// Which painted storey goes on this floor
function storeyOf(q,level,id,end,shops=false){
 let {kind,n}=q,top=level===n-1&&n>1,odd=(id*7+level*13)%5<2
 if(kind==='house'||kind==='civic')return q.row
 if(kind==='lenin')return n===1?0:level===0?0:top?2:q.band
 if(kind==='stalin')return level===0?0:top?3:odd?1:2
 if(end)return 5
 if(kind==='silicate')return level===0?(shops?1:0):top?4:odd?2:3
 if(kind==='panel')return level===0?0:id%2?(top?4:3):top?2:1
 if(kind==='nine')return level===0?0:top?4:level>=Math.ceil(n*.55)?3:odd?1:2
 return level===0?0:top?4:id%3===0?2:odd?1:3
}
// A wall of a building: a strip of picture for every floor, and boxes standing out where the glazed balconies go up
function raiseWall(quad,row,a,c,u,v,L,first,top){
 let q=wallsOf(row),m=wallMat[q.kind],p=row[2],id=Math.abs(row[3]),n=q.n,dy=(top-first)/n,bays=Math.max(1,Math.round(L/3.2)),end=q.end&&L>7&&L<17&&(row.long??=Math.max(...p.slice(1).map((b,i)=>dist(b[0]-p[i][0],b[1]-p[i][1]))))>L*1.9
 if(L<2.2||h_small(row)){for(let l=0;l<n;l++)quad(m,[a,first+l*dy,c],[u,first+l*dy,v],[u,first+(l+1)*dy,v],[a,first+(l+1)*dy,c],.035,1/wallRows-.002,.19,(q.kind==='civic'?(q.own?q.row:3):q.kind==='house'?q.row:end?5:storeyOf(q,Math.min(l+1,n-1),id,false))/wallRows+.001);return}
 let ex=(u-a)/L,ez=(v-c)/L,ox=-ez,oz=ex;if(inside((a+u)/2+ox*.12,(c+v)/2+oz*.12,p)){ox=-ox;oz=-oz}
 let shops=!!q.shops&&!end&&L>9&&onStreet(row,(a+u)/2,(c+v)/2,ox,oz);if(shops){(row.shopWalls??=new Set()).add(Math.round(L*10));if(q.kind==='silicate')for(let i=0,N=Math.ceil(L/4);i<N;i++){let P=(s,o)=>{let X=a+ex*s+ox*o,Z=c+ez*s+oz*o;return [X,Math.max(terrainY(X,Z),renderedTerrainY(X,Z))+.045,Z]},s0=i*L/N,s1=(i+1)*L/N;for(let o=0;o<6;o+=2)quad(8,P(s0,o),P(s1,o),P(s1,o+2),P(s0,o+2))}}
 let shift=q.kind==='house'?(id%4)/4:0
 for(let l=0;l<n;l++){let r=storeyOf(q,l,id,end,shops);quad(m,[a,first+l*dy,c],[u,first+l*dy,v],[u,first+(l+1)*dy,v],[a,first+(l+1)*dy,c],end?1:bays/4,1/wallRows-.002,shift,r/wallRows+.001)}
 if((q.kind==='nine'||q.kind==='grey')&&!end&&bays>=2){
  let dx=(u-a)/L,dz=(v-c)/L,nx=-dz,nz=dx,s=L/(bays*3.2);if(inside((a+u)/2+nx*.12,(c+v)/2+nz*.12,p)){nx=-nx;nz=-nz}
  for(let t=0;(t*TILE+6.35)*s<=L+.1;t++){
   let x0=(t*TILE+3.25)*s,x1=(t*TILE+6.35)*s,o=.95,P=(x,k,y)=>[a+dx*x+nx*k,y,c+dz*x+nz*k]
   for(let l=1;l<n;l++){let y=first+l*dy,Y=y+dy,V=storeyOf(q,l,id,false)/wallRows+.001,h=1/wallRows-.002;quad(m,P(x0,o,y),P(x1,o,y),P(x1,o,Y),P(x0,o,Y),3.1/TILE,h,3.25/TILE,V);for(let x of [x0,x1])quad(m,P(x,0,y),P(x,o,y),P(x,o,Y),P(x,0,Y),.055,h,3.27/TILE,V)}
   for(let y of [first+dy,top])quad(foundationMat,P(x0,0,y),P(x1,0,y),P(x1,o,y),P(x0,o,y),1,.4)
  }
 }
}
const h_small=row=>row[1]<1.8
// Hipped metal roofs: the outline drawn in and lifted up. Null if the plan's too awkward for it
function hipped(p,rise=.42){
 let q=p.slice(0,-1),n=q.length,area=0,round=0;for(let i=0;i<n;i++){let a=q[i],b=q[(i+1)%n];area+=a[0]*b[1]-b[0]*a[1];round+=dist(a[0]-b[0],a[1]-b[1])}
 let turn=Math.sign(area);area=Math.abs(area/2);let wide=2*area/round*1.08,d=Math.min(6.2,wide*.44);if(d<1.6)return null
 let r=q.map((b,i)=>{let a=q[(i+n-1)%n],c=q[(i+1)%n],u=[b[0]-a[0],b[1]-a[1]],v=[c[0]-b[0],c[1]-b[1]],U=dist(...u)||1,V=dist(...v)||1,m=[-u[1]/U*turn,u[0]/U*turn],k=[-v[1]/V*turn,v[0]/V*turn],s=1+m[0]*k[0]+m[1]*k[1];if(s<.25)s=.25;return [b[0]+(m[0]+k[0])/s*d,b[1]+(m[1]+k[1])/s*d]})
 let left=0;for(let i=0;i<n;i++){let a=r[i],b=r[(i+1)%n];left+=a[0]*b[1]-b[0]*a[1];let e=[q[(i+1)%n][0]-q[i][0],q[(i+1)%n][1]-q[i][1]];if((b[0]-a[0])*e[0]+(b[1]-a[1])*e[1]<-.01)return null}
 return Math.sign(left)===turn&&Math.abs(left/2)<area*.75?{ring:r,h:d*rise,d}:null
}
function raiseRoof(tri,quad,row,top){
 let q=wallsOf(row),m=paintedRoof[q.roof];if(!q.roof)return false
 let p=row[2],f=row.hip??=(hipped(p)||false);if(!f)return false
 let eave=.35,n=f.ring.length,y=top+.12
 for(let i=0;i<n;i++){let a=p[i],b=p[i+1],c=f.ring[(i+1)%n],d=f.ring[i],out=(e,g)=>[e[0]+(e[0]-g[0])/f.d*eave,e[1]+(e[1]-g[1])/f.d*eave],A=out(a,d),B=out(b,c);quad(m,[A[0],y-.1,A[1]],[B[0],y-.1,B[1]],[c[0],y+f.h,c[1]],[d[0],y+f.h,d[1]]);quad(foundationMat,[A[0],y-.1,A[1]],[B[0],y-.1,B[1]],[b[0],y-.16,b[1]],[a[0],y-.16,a[1]],1,.2)}
 let flat=f.ring.flat(),e=earcut(flat);for(let i=0;i<e.length;i+=3)tri(m,...[0,1,2].map(j=>[flat[e[i+j]*2],y+f.h,flat[e[i+j]*2+1]]))
 row.ridge=y+f.h;return true
}
// The things that stand out from a wall when you're close enough to see them
function wallDetail(block,row,L,plinth,levels,dy,h,near){
 let q=wallsOf(row),id=Math.abs(row[3]),bays=Math.max(1,Math.round(L/3.2)),s=L/(bays*3.2),end=q.end&&L>7&&L<17&&row.long>L*1.9
 if(end||L<5||q.own)return
 let each=(x0,x1,f)=>{for(let t=0;(t*TILE+x1)*s<=L+.1;t++)if(near((t*TILE+(x0+x1)/2)*s))f((t*TILE+(x0+x1)/2)*s,(x1-x0)*s,t)}
 if(q.kind==='panel')each(3.62,6.05,(m,w,t)=>{for(let l=1;l<levels;l++){
  let y=plinth+l*dy,k=(id+l*5+t*3)%7,c=['#c9c4b8','#b9a08c','#8fa3ab','#c9c4b8','#a9977f','#d8d6cf','#94a48e'][k]
  block(m,y+.04,.5,w,.14,1.0,'#a5a29a');block(m,y+.60,.97,w,.98,.06,c);for(let e of [-1,1])block(m+e*(w/2-.03),y+.60,.5,.06,.98,.94,c);block(m,y+1.12,.97,w+.04,.05,.09,'#8b8d8b')
  if(k%3===0){block(m,y+1.82,.5,w-.08,1.36,.90,'#5f6d78');for(let e of [-1,-.33,.33,1])block(m+e*(w/2-.05),y+1.82,.97,.07,1.40,.07,'#e9e8e2');block(m,y+2.52,.5,w+.08,.07,1.06,'#d9d8d2')}
 }})
 if(q.kind==='silicate')each(3.2,9.6,(m,w,t)=>{for(let l=1;l<levels;l++){let y=plinth+l*dy;for(let e of [-1,1])block(m+e*1.65*s,y+.07,.06,3.0*s,.15,.16,'#97958d')}})
 if(q.kind==='stalin')for(let [x0,x1] of [[3.85,5.6],[10.25,12.0]])each(x0,x1,(m,w,t)=>{for(let l=1;l<levels;l++){let y=plinth+l*dy,c=(id+l+t)%6===0?'#cfccc4':'#6f2c2b';block(m,y+.03,.42,w,.13,.84,'#b8b1a0');block(m,y+.55,.82,w,.92,.05,c);for(let e of [-1,1])block(m+e*(w/2-.02),y+.55,.42,.05,.92,.80,c);block(m,y+1.04,.82,w+.05,.05,.08,'#44494b')}})
 if(row.shopWalls?.has(Math.round(L*10))&&q.kind==='silicate')each(.2,12.6,(m,w)=>{block(m,plinth+dy-.06,.45,w,.09,.9,'#8a8f8f');block(m,plinth+dy-.17,.88,w,.20,.05,'#b7b2a8')})
}
