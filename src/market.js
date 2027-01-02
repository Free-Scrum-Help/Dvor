// The market on Mira Street, between the road and the shops. It's always there: stalls, a paved square, and Grandma's kiosk, which doesn't last.
// Places are measured from the middle of it, along the street (x, east) and towards the road (z):
//   bring('nina',8,40,...mk(-4,-4),mka(0))   stands Nina behind her stall, and mkh(x,h,z) is for a camera
const MARKET={x:-541,z:-374.5,a:-.1536,w:31,d:15},MKC=Math.cos(MARKET.a),MKS=Math.sin(MARKET.a)
const mk=(x,z)=>[MARKET.x-archX+x*MKC+z*MKS,MARKET.z-archZ-x*MKS+z*MKC],mka=a=>a+MARKET.a,mkh=(x,h,z)=>{let [u,v]=mk(x,z);return high(u,h,v)}
function inMarket(x,z,pad=0){let u=x-MARKET.x,v=z-MARKET.z;return Math.abs(u*MKC-v*MKS)<MARKET.w/2+pad&&Math.abs(u*MKS+v*MKC)<MARKET.d/2+pad}
// Everything in a group that's made of the same stuff, as one shape, so that a stall isn't sixty
function melt(g){
 g.updateMatrixWorld(true);let inv=g.matrixWorld.clone().invert(),by=new Map(),m4=new T.Matrix4(),n3=new T.Matrix3(),v=new T.Vector3()
 g.traverse(o=>{if(!o.isMesh||o.material.transparent||o.userData.keep)return;let k=o.material.uuid;if(!by.has(k))by.set(k,[o.material,[]]);by.get(k)[1].push(o)})
 for(let [mat_,list] of by.values()){
  let p=[],n=[],u=[],ix=[];for(let o of list){let q=o.geometry,P_=q.attributes.position,N=q.attributes.normal,U=q.attributes.uv,b=p.length/3;m4.multiplyMatrices(inv,o.matrixWorld);n3.getNormalMatrix(m4)
   for(let i=0;i<P_.count;i++){v.fromBufferAttribute(P_,i).applyMatrix4(m4);p.push(v.x,v.y,v.z);v.fromBufferAttribute(N,i).applyMatrix3(n3).normalize();n.push(v.x,v.y,v.z);u.push(U?U.getX(i):0,U?U.getY(i):0)}
   if(q.index)for(let i=0;i<q.index.count;i++)ix.push(b+q.index.getX(i));else for(let i=0;i<P_.count;i++)ix.push(b+i);o.parent.remove(o)}
  let q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(p,3));q.setAttribute('normal',new T.Float32BufferAttribute(n,3));q.setAttribute('uv',new T.Float32BufferAttribute(u,2));q.setIndex(ix);let o=new T.Mesh(q,mat_);o.castShadow=o.receiveShadow=true;g.add(o)
 }return g
}
const stuff={},paintOn=(c,r=.8)=>stuff[c+r]??=new T.MeshStandardMaterial({color:new T.Color(c).convertSRGBToLinear(),roughness:r})
const AWNING=['#3f7c62','#b5452f','#31618a','#c98a2e','#7a4f86','#4d7f8f','#8a5a36']
function stripes(c){return stuff['s'+c]??=papered(128,64,g=>{for(let i=0;i<8;i++){g.fillStyle=i%2?'#ebe5d4':c;g.fillRect(i*16,0,16,64)}for(let i=0;i<300;i++){g.fillStyle='#0000000a';g.fillRect(Math.random()*128,Math.random()*64,3,1)}},1,1)}
// What's on a table: kind of thing, colour, and how big
const GOODS={
 greens:(g,r,x,i)=>{for(let k=0;k<7;k++)dillBunch(g,x-.14+(k%3)*.14,.945,-.20+Math.floor(k/3)*.18+.04*r(),.18+.04*r(),r)},
 tomatoes:(g,r,x,i)=>{let c=['#c8402c','#c8402c','#d9772c'][i%3];for(let k=0;k<22;k++)ovalS(g,paintOn(c,.35),x-.14+(k%5)*.07,.965+(k>19?.06:0)+.012*r(),-.24+Math.floor(k/5)*.115,.038,.034,.038)},
 cucumbers:(g,r,x)=>{for(let k=0;k<16;k++){let o=ovalS(g,paintOn(k%3?'#3f6b34':'#557f3c',.5),x-.12+(k%4)*.08,.955+(k>12?.045:0),-.20+Math.floor(k/4)*.13,.022,.022,.075);o.rotation.y=.4*(r()-.5)}},
 garlic:(g,r,x)=>{for(let k=0;k<15;k++){let u=x-.14+(k%4)*.09,v=-.22+Math.floor(k/4)*.14,o=ovalS(g,paintOn(k%3?'#e9e1d6':'#d6c3cf',.6),u,.962,v,.030,.031,.030);o.rotation.set(1.1*(r()-.5),0,1.1*(r()-.5));ovalS(o,paintOn('#d9cfb2',.9),.05,1.05,0,.16,.75,.16)}},
 potatoes:(g,r,x)=>{for(let k=0;k<26;k++)ovalS(g,paintOn(['#b3915e','#a27f4f','#c0a06c'][k%3],.95),x-.15+(k%5)*.075,.95+(k>19?.055:0)+.01*r(),-.25+Math.floor(k/5)*.10,.045,.033,.038).rotation.y=r()*3},
 apples:(g,r,x,i)=>{for(let k=0;k<20;k++)ovalS(g,paintOn(i%2?'#a9b845':'#b8392f',.35),x-.14+(k%5)*.07,.965+.01*r(),-.22+Math.floor(k/5)*.13,.037,.034,.037)},
 jars:(g,r,x,i)=>{for(let k=0;k<8;k++){let u=x-.13+(k%3)*.13,v=-.2+Math.floor(k/3)*.17;shape(g,cylinderS,paintOn(['#d08a22','#8f2f2a','#c9a13a'][(k+i)%3],.2),u,.98,v,.045,.12,.045);shape(g,cylinderS,paintOn('#d8d2c0',.5),u,1.05,v,.047,.02,.047)}},
 bread:(g,r,x,i)=>{for(let k=0;k<6;k++){let o=ovalS(g,paintOn(k%2?'#a8692f':'#c58a47',.9),x-.10+(k%2)*.20,.965,-.20+Math.floor(k/2)*.2,i%2?.05:.085,.045,i%2?.12:.07);o.rotation.y=.2*(r()-.5)}},
 socks:(g,r,x,i)=>{for(let k=0;k<12;k++){let o=box(g,paintOn(['#3a4a5f','#8f3b34','#d9d3c2','#4e6b4a','#7a5b86','#2b2d30'][(k+i*2)%6],.95),x-.13+(k%3)*.13,.935+.018*Math.floor(k/6),-.22+Math.floor((k%6)/3)*.22,.09,.018,.18);o.rotation.y=.12*(r()-.5)}},
 flowers:(g,r,x,i)=>{shape(g,cylinderS,paintOn('#7f8b90',.4),x,1.0,0,.11,.18,.11);for(let k=0;k<14;k++){let a=k*2.4,q=.03+.09*Math.sqrt(k/14);box(g,paintOn('#4e7a3c'),x+q*.6*Math.cos(a),1.15,q*.6*Math.sin(a),.008,.2,.008);ovalS(g,paintOn(['#d9443a','#e7c13a','#d978a0','#efe9dc'][(i+k%2)%4],.6),x+q*Math.cos(a),1.27+.04*r(),q*Math.sin(a),.035,.03,.035)}}
}
// Dill, in bunches with a bit of red string round them
function dillBunch(g,x,y,z,h,r){
 let m=stuff.dill??=new T.MeshStandardMaterial({map:texture(128,160,c=>{c.clearRect(0,0,128,160);let q=seeded(5);c.lineCap='round';for(let i=0;i<17;i++){let a=(i/16-.5)*1.5+.08*(q()-.5),l=92+40*q(),X=64,Y=156,col=['#4c7d33','#6b9c45','#3c6a2c','#82ad58'][i%4];c.strokeStyle=col;c.lineWidth=2;c.beginPath();c.moveTo(X,Y);let ex=X+Math.sin(a)*l,ey=Y-Math.cos(a)*l;c.quadraticCurveTo(X+Math.sin(a*.5)*l*.5,Y-l*.55,ex,ey);c.stroke();c.lineWidth=1.3;for(let k=.35;k<1.02;k+=.085){let px_=X+(ex-X)*k*(.55+.45*k),py_=Y+(ey-Y)*k,s=(1.25-k)*20;for(let d of [-1,1])for(let j=0;j<3;j++){c.beginPath();c.moveTo(px_,py_);c.lineTo(px_+d*s*(.6+.25*j),py_-s*(.25+.38*j));c.stroke()}}}}),alphaTest:.35,side:T.DoubleSide,roughness:.85})
 for(let n=0;n<3;n++){let p=shape(g,planeUp,m,x,y,z,h*.95,h*1.15,1);p.rotation.set(.25*(r()-.5),n*PI/3+r(),.3*(r()-.5))}shape(g,cylinderS,paintOn('#b5452f'),x,y+h*.22,z,.017,.014,.017)
}
const planeUp=new T.PlaneGeometry(1,1).translate(0,.5,0)
const cylinderS=new T.CylinderGeometry(1,1,1,16)
// A carrier bag, full of something: flat at the bottom, gathered in at the top, with two handles
const bagShape=(()=>{let n=22,rows=[[0,.55,.5],[.012,.92,.9],[.06,1.04,1.1],[.13,1.0,1.06],[.19,.86,.78],[.235,.60,.40],[.262,.66,.34],[.285,.72,.30]],p=[],ix=[],r=seeded(17),fold=Array.from({length:n},()=>r()-.5);rows.forEach(([y,a,b],j)=>{for(let i=0;i<n;i++){let t=i/n*Math.PI*2,c=Math.cos(t),s=Math.sin(t),sq=(v,e)=>Math.sign(v)*Math.abs(v)**e,k=1+.09*fold[i]*(j>1?1:.3)+.05*fold[(i*5+j*3)%n];p.push(.112*a*k*sq(c,.72),y-.125+.006*fold[(i*3+j)%n]*(j>5?2:0),.066*b*k*sq(s,.72))}});for(let j=0;j<rows.length-1;j++)for(let i=0;i<n;i++){let a=j*n+i,b=j*n+(i+1)%n;ix.push(a,a+n,b,b,a+n,b+n)}let q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(p,3));q.setIndex(ix);q.computeVertexNormals();return q})()
const blueBag=(g,x,y,z)=>{let b=group(g,x,y,z),c=stuff.bag??=new T.MeshStandardMaterial({color:new T.Color('#2a5fae').convertSRGBToLinear(),roughness:.38,side:T.DoubleSide});shape(b,bagShape,c,0,0,0,1,1,1).castShadow=true;for(let s of [-1,1]){let h=shape(b,ringS,c,0,.165,s*.012,1.15,1.45,2.6);h.rotation.x=.16*s}return b}
const ballS=new T.SphereGeometry(1,14,10),ovalS=(g,c,...v)=>shape(g,ballS,c,...v)
const ringS=new T.TorusGeometry(.035,.006,6,14)
// Twelve tables. [x, z, which way it faces, colour, what's on it, who stands behind it]
const STALLS=[[-11.6,-4.6,0,1,['tomatoes','cucumbers','tomatoes','greens'],'zoya'],[-8.0,-4.6,0,2,['potatoes','potatoes','potatoes','apples'],'oleg'],[-4.4,-4.6,0,5,['jars','jars','apples','bread'],'nina'],[5.6,-4.6,0,3,['bread','bread','jars','bread'],'yana'],[9.2,-4.6,0,4,['socks','socks','socks','socks'],'rita'],[12.8,-4.6,0,6,['apples','apples','tomatoes','potatoes'],''],
 [-10.6,3.6,PI,3,['flowers','flowers','flowers','greens'],''],[-7.0,3.6,PI,0,['cucumbers','greens','tomatoes','cucumbers'],'andrei'],[-3.4,3.6,PI,6,['socks','socks','socks','socks'],''],[5.0,3.6,PI,2,['jars','apples','jars','apples'],''],[8.6,3.6,PI,1,['bread','jars','bread','bread'],'ilya'],[12.2,3.6,PI,5,['potatoes','greens','potatoes','cucumbers'],'']]
let marketSet=null
function makeStall([x,z,a,c,goods],i){
 let g=group(marketSet,x,0,z),b=(m,...v)=>box(g,typeof m==='string'?paintOn(m):m,...v),r=seeded(i*7+3);g.rotation.y=a
 b('#8a6a45',0,.84,0,2.3,.05,.95);b(stripes(AWNING[c]),0,.47,.46,2.3,.70,.015);b('#7a5f40',0,.47,-.44,2.3,.06,.03);for(let s of [-1,1])for(let u of [-1,1])b('#8b9294',s*1.12,1.12,u*.44,.04,2.24,.04)
 let roof=b(stripes(AWNING[c]),0,2.28,.14,2.6,.03,1.6);roof.rotation.x=.14;for(let k=0;k<10;k++)b(k%2?'#ebe5d4':AWNING[c],-1.17+k*.26,2.10,.93,.26,.13,.012)
 goods.forEach((k,n)=>{let X=-.84+n*.56;b('#a98556',X,.885,-.28,.50,.07,.02);b('#a98556',X,.885,.30,.50,.07,.02);for(let s of [-1,1])b('#a98556',X+s*.25,.885,.01,.02,.07,.60);GOODS[k](g,r,X,n)})
 for(let k=0;k<2;k++){let X=-.7+k*1.4+.2*r();b('#9a7a4e',X,.17,-.1,.5,.32,.42)}melt(g);g.bag=blueBag(g,1.22,1.42,.44);return g
}
// Grandma's kiosk: a green box with a window you can see her through, and the tin on a shelf
function makeKiosk(){
 let g=group(marketSet,.6,0,-4.9),green='#4b7a5c',dark='#375c46',b=(m,...v)=>box(g,typeof m==='string'?paintOn(m,.6):m,...v)
 g.shell=group(g);let s=(m,...v)=>box(g.shell,typeof m==='string'?paintOn(m,.6):m,...v)
 s(dark,0,.08,0,3.3,.16,2.1);s(green,0,.62,1.0,3.3,.95,.07);s(green,-1.62,1.3,0,.07,2.5,2.1);s(green,1.62,1.3,0,.07,2.5,2.1);s(green,-.1,1.3,-1.02,3.1,2.5,.07);s(dark,0,2.60,.1,3.6,.14,2.6);s(green,0,2.34,1.0,3.3,.40,.07);for(let x of [-1.55,1.55])s(dark,x,1.3,1.0,.12,2.5,.10);s(dark,.55,1.62,1.0,.06,1.05,.06)
 for(let i=0;i<9;i++)for(let z of [1.04])s(dark,-1.44+i*.36,.62,z,.02,.90,.015);s('#c9b48a',0,1.10,1.10,3.1,.05,.42);s('#d9d3c0',0,1.3,-.96,3.0,2.3,.02)
 let sign=new T.Mesh(new T.PlaneGeometry(2.9,.36),new T.MeshStandardMaterial({map:texture(512,64,c=>{c.fillStyle='#f1e9d2';c.fillRect(0,0,512,64);c.fillStyle='#2f6b45';c.font='bold 44px Georgia,serif';c.textAlign='center';c.fillText('УКРОП · ОГУРЦЫ · ЧЕСНОК',256,48,490)}),roughness:.8}));s(dark,0,2.90,1.36,3.05,.46,.05);sign.position.set(0,2.90,1.39);g.shell.add(sign)
 let roof=s(stripes(AWNING[0]),0,2.28,1.62,3.5,.03,1.0);roof.rotation.x=.30
 // Shelves, what's for sale, the nail with the apron on it, and the tin
 for(let y of [1.35,1.78]){s('#a98556',-.45,y,-.80,2.0,.03,.26)}let r=seeded(4);for(let i=0;i<16;i++){let x=-1.36+(i%8)*.245,y=1.365+.43*Math.floor(i/8),h=.15+.03*(i%3);if(i%5===3){s(['#b5452f','#3f6a8a','#d9c98a'][i%3],x,y+.07,-.80,.13,.14,.10);s('#e9e2cd',x,y+.07,-.748,.09,.07,.004);continue}shape(g.shell,cylinderS,paintOn(['#6f7f35','#a3382a','#7f8c40','#c08a2c'][i%4],.16),x,y+h/2,-.80,.062,h,.062);shape(g.shell,cylinderS,paintOn('#cfd3cf',.12),x,y+h+.012,-.80,.058,.024,.058);shape(g.shell,cylinderS,paintOn(i%2?'#c7a648':'#dcd7c8',.35),x,y+h+.03,-.80,.050,.018,.050)}
 for(let n=0;n<5;n++){let X=-1.2+n*.48;s('#a98556',X,1.16,1.06,.42,.07,.34);let h=group(g.shell,X,.215,1.06);GOODS[['greens','cucumbers','garlic','tomatoes','greens'][n]](h,r,0,n)}
 s(dark,1.665,1.16,-.1,.03,2.06,.84);s('#8b9294',1.70,1.10,.22,.04,.04,.14)
 let check=stuff.check??=papered(64,64,c=>{c.fillStyle='#e9e4d6';c.fillRect(0,0,64,64);c.fillStyle='#2f5f8a77';for(let i=0;i<4;i++){c.fillRect(i*16,0,8,64);c.fillRect(0,i*16,64,8)}},2,3);s(check,1.25,1.60,-.935,.34,.44,.02);s(check,1.25,1.88,-.935,.20,.14,.02);s('#2f5f8a',1.25,1.69,-.922,.35,.02,.004);for(let k of [-1,1]){s('#2f5f8a',1.25+k*.05,1.985,-.935,.012,.11,.006);s('#2f5f8a',1.25+k*.185,1.55,-.935,.012,.26,.006)}s(check,1.25,1.50,-.920,.16,.11,.008);s('#8f8a80',1.25,2.02,-.96,.02,.03,.05);melt(g.shell)
 g.tin=group(g,.95,1.365,-.80);shape(g.tin,cylinderS,cloth('#3c6b57',.35),0,.085,0,.09,.17,.09);shape(g.tin,cylinderS,cloth('#3c6b57',.35),0,.178,0,.093,.022,.093);shape(g.tin,cylinderS,cloth('#e6ddc0',.4),0,.085,0,.0905,.03,.0905);box(g.tin,cloth('#8d9598',.4),0,.10,.095,.045,.045,.02);return g
}
function slabShape(lift,tile=2.4){
 let g=new T.PlaneGeometry(MARKET.w,MARKET.d,31,15);g.rotateX(-PI/2);let p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++){let [x,z]=mk(p.getX(i),p.getZ(i)),X=x+archX,Z=z+archZ;p.setXYZ(i,X,terrainY(X,Z)+MKY+lift,Z);u.setXY(i,u.getX(i)*MARKET.w/tile,u.getY(i)*MARKET.d/tile)}g.computeVertexNormals();return g
}
// A hard frost, until the sun gets to it
function frost(parent){let r=seeded(8),t=texture(256,256,c=>{c.clearRect(0,0,256,256);for(let i=0;i<5200;i++){c.fillStyle='rgba(240,247,255,'+(.10+.35*r())+')';c.fillRect(r()*256,r()*256,1+r()*3,1+r()*2)}for(let i=0;i<40;i++){let x=r()*256,y=r()*256,q=10+r()*26,g=c.createRadialGradient(x,y,0,x,y,q);g.addColorStop(0,'rgba(244,249,255,.5)');g.addColorStop(1,'rgba(244,249,255,0)');c.fillStyle=g;c.fillRect(x-q,y-q,q*2,q*2)}}),m=new T.Mesh(slabShape(.012,5),new T.MeshStandardMaterial({map:t,transparent:true,depthWrite:false,roughness:.5,polygonOffset:true,polygonOffsetFactor:-1}));parent.add(m);return m}
// Where a stall used to be
function emptyPlace(){
 let [x,z]=STALLS[2],g=group(marketSet,x,marketSet.stalls[2].position.y,z),b=(m,X,Y,Z,w,h,d,ry=0)=>{let o=box(g,paintOn(m,.95),X,Y,Z,w,h,d);o.rotation.y=ry;return o}
 b('#7d6746',0,.05,0,1.9,.03,.95);for(let i=0;i<5;i++)b('#9a8158',0,.10,-.40+i*.20,1.9,.025,.12);b('#9a7a4e',-.62,.27,-.08,.5,.30,.40,.12);for(let s of [-1,1])for(let u of [-1,1])b('#55564f',s*1.12,.006,u*.44,.10,.012,.10);melt(g);return g
}
// What a fire leaves: four posts, some of a wall, the roof on the floor
function burntKiosk(){
 let g=group(marketSet,.6,marketSet.kiosk.position.y,-4.9),r=seeded(13),c=['#15130f','#1d1a15','#26221c','#2e2a24'],b=(k,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>{let o=box(g,paintOn(c[k%4],1),x,y,z,w,h,d);o.rotation.set(rx,ry,rz);return o}
 b(1,0,.07,0,3.3,.14,2.1);for(let [x,z,h] of [[-1.55,1,1.9],[1.55,1,1.15],[-1.55,-1,2.3],[1.55,-1,1.6]])b(0,x,h/2,z,.11,h,.11,.04*(r()-.5),0,.06*(r()-.5));for(let i=0;i<11;i++)b(i,-1.5+i*.30,.45+.3*r(),-1.0,.26,.9+.9*r(),.05,0,0,.05*(r()-.5));for(let i=0;i<9;i++)b(i,-1.45+i*.36,.36,1.0,.28,.45+.35*r(),.05);for(let i=0;i<5;i++)b(i+1,-1.6,.5+.2*r(),-.8+i*.4,.05,1.0+.8*r(),.34)
 b(2,-.3,.62,.05,3.0,.08,1.7,.34,.1,.16);b(3,.5,.34,.35,2.3,.06,.5,-.2,.5,.1);for(let i=0;i<24;i++)b(i,(r()-.5)*3.4,.14+.12*r(),(r()-.5)*2.6+.3,.10+.5*r(),.05,.06,0,r()*3,.3*(r()-.5))
 let ash=shape(g,disc,new T.MeshStandardMaterial({color:0x14120f,roughness:1,transparent:true,opacity:.72,depthWrite:false}),0,.012,.4,2.7,2.1,1);ash.rotation.x=-PI/2;melt(g);return g
}
function marketSlab(){
 let g=slabShape(0),m=new T.Mesh(g,photoOf('concrete_pavement',1,1,'#d6d9d8',.95));m.receiveShadow=true;marketGround.add(m)
 for(let [a,b,c,d] of [[-15.5,-7.5,15.5,-7.5],[-15.5,7.5,15.5,7.5],[-15.5,-7.5,-15.5,7.5],[15.5,-7.5,15.5,7.5]]){let n=Math.ceil(dist(c-a,d-b)/2.6);for(let i=0;i<n;i++){let x=a+(c-a)*(i+.5)/n,z=b+(d-b)*(i+.5)/n,[X,Z]=mk(x,z);X+=archX;Z+=archZ;let o=box(marketGround,paintOn('#a5a294',.95),X,terrainY(X,Z)+.075,Z,a===c?.12:31/n,.16,a===c?15/n:.12);o.rotation.y=MARKET.a;o.receiveShadow=true}}
}
const MKY=.135,marketGround=group(city)
function buildMarket(){
 let y=terrainY(MARKET.x,MARKET.z)+MKY;marketSet=group(city,MARKET.x,y,MARKET.z);marketSet.rotation.y=MARKET.a;marketSlab();marketSet.stalls=STALLS.map(makeStall);marketSet.kiosk=makeKiosk();melt(marketGround)
 // Each stands on the ground where it is, and you can't walk through it
 let keep={cells:[]};STALLS.forEach(([x,z,a],i)=>{let [X,Z]=mk(x,z);X+=archX;Z+=archZ;marketSet.stalls[i].position.y=terrainY(X,Z)+MKY-y;addSolid(keep,X,Z,a+MARKET.a,1.2,.50,1)});{let [X,Z]=mk(.6,-4.9);X+=archX;Z+=archZ;marketSet.kiosk.position.y=terrainY(X,Z)+MKY-y;addSolid(keep,X,Z,MARKET.a,1.75,1.15,2.7)}
 let bits=group(marketSet);for(let [x,z] of [[-13.9,-1],[13.9,1]]){box(bits,paintOn('#5e6b6f',.5),x,2.6,z,.09,5.2,.09);box(bits,paintOn('#5e6b6f',.5),x,5.15,z+.35,.10,.08,.8);let [X,Z]=mk(x,z);addSolid(keep,X+archX,Z+archZ,0,.12,.12,5)}
 // A string of flags from one lamp to the other
 for(let i=0;i<44;i++){let k=(i+.5)/44,f=box(bits,paintOn(AWNING[i%7]),-13.9+27.8*k,4.9-3.2*k*(1-k),-1+2*k,.20,.26,.008);f.rotation.set(.15*Math.sin(i),.1*Math.cos(i*2),0)}
 melt(bits);marketSet.stalls[2].gone=emptyPlace();marketSet.kiosk.burnt=burntKiosk();marketMood()
}
// How it is at this point in the story: the kiosk's gone after chapter 30, and Nina's stall before that
function marketMood(){if(!marketSet)return;let n=state.chapter;
 // The stall layout, kiosk closure and stock story stay put. Only the exposed fabric changes condition.
 for(const c of AWNING){let m=stuff['s'+c];if(m)m.color.set(n>=80?'#ded4c0':n>=40?'#eae2d3':'#ffffff').convertSRGBToLinear()}
 marketSet.kiosk.shell.visible=marketSet.kiosk.tin.visible=n<30;marketSet.kiosk.shell.scale.y=1;marketSet.stalls[2].visible=n<27||n>=60;marketSet.stalls[2].gone.visible=n>=27&&n<60;for(let s of marketSet.stalls){s.bag.visible=n>=20&&n<40}marketSet.kiosk.burnt.visible=n>=30&&n<45}
