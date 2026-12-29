const T=THREE,PI=Math.PI,TAU=PI*2
const palette=['#e05732','#14837e','#d99825','#445e90','#824660','#4c714a','#d65560','#437b9a','#594c78','#27715c','#b76a3a','#485567','#ae4148','#c69744','#505b87','#234338']
const cast=['Sasha','Anya','Misha','Viktor','Lera','Kirill','Dasha','Pasha','Nina','Ilya','Yana','Andrei','Zoya','Oleg','Rita','Sasha-adult']
const cube=new T.BoxGeometry(),ball=new T.SphereGeometry(1,10,7),materials={}
function mat(c){return materials[c]??(materials[c]=new T.MeshStandardMaterial({color:new T.Color(c).convertSRGBToLinear(),roughness:.87,flatShading:true}))}
function group(parent,x=0,y=0,z=0,name=''){let g=new T.Group();g.name=name;g.position.set(x,y,z);if(parent)parent.add(g);return g}
function shape(g,geo,c,x,y,z,w,h,d,name=''){let a=new T.Mesh(geo,typeof c=='object'?c:mat(c));a.name=name;a.position.set(x,y,z);a.scale.set(w,h,d);g.add(a);return a}
function box(g,c,...args){return shape(g,cube,c,...args)}
function oval(g,c,...args){return shape(g,ball,c,...args)}
function character(id,age=22){
 let root=group(null,0,0,0,cast[id]),body=group(root,0,.86,0,'Hips'),coat=palette[id],skin=['#e9af83','#eab690','#cd8e68','#edb792','#c98c67'][id%5],hair=['#633d2b','#743b24','#c49452','#9a958a','#3b2822','#402a21'][id%6],pants=id%2?'#2b3445':'#354667',sole='#eee6d5',dark='#24212a',long=[1,4,6,8,10,12,14].includes(id),kid=age<15,limbs=[]
 let chest=group(body,0,.03,0,'Spine')
 oval(chest,coat,0,.27,0,.265,.346,.165,'Jacket')
 box(chest,coat,0,.165,0,.438,.32,.261)
 box(chest,pants,0,.016,0,.446,.05,.277,'Ribbing')
 box(chest,sole,0,.275,.149,.018,.48,.018,'Zip')
 oval(chest,coat,0,.49,-.098,.26,.145,.15,'Hood')
 box(chest,id%2?sole:'#efb53d',-.119,.375,.147,.09,.053,.019,'Badge')
 if(age<19){
  box(chest,'#1f4353',0,.237,-.19,.35,.43,.17,'Schoolbag')
  box(chest,'#386972',0,.159,-.288,.29,.177,.05)
  box(chest,'#f6bd55',0,.19,-.317,.27,.031,.01)
  for(let s of [-1,1])box(chest,'#32414f',s*.154,.325,.134,.046,.41,.036)
 }
 oval(chest,skin,0,.592,0,.094,.114,.093)
 let head=group(chest,0,.778,.01,'Head')
 if(kid)head.scale.setScalar(1.14)
 oval(head,skin,0,0,0,.191,.225,.182,'Face')
 oval(head,hair,0,.091,-.044,.207,.184,.191,'Hair')
 if(long){oval(head,hair,0,-.028,-.143,.216,.322,.112);oval(head,hair,.1,-.154,-.193,.09,.183,.08)}
 for(let s of [-1,1]){
  oval(head,skin,s*.182,-.02,0,.033,.049,.032)
  oval(head,dark,s*.072,.001,.169,.014,.02,.012)
  box(head,hair,s*.074,.048,.166,.064,.013,.012).rotation.z=s*.09
  oval(head,hair,s*.168,.083,.013,.036,.094,.095)
  let arm=group(chest,s*.273,.466,0,s<0?'Arm.L':'Arm.R'),leg=group(body,s*.119,.015,0,s<0?'Leg.L':'Leg.R')
  arm.rotation.z=s*.113
  oval(arm,coat,0,-.159,0,.099,.242,.11)
  let elbow=group(arm,0,-.303,0,'Elbow'+s)
  elbow.rotation.x=-.18
  oval(elbow,coat,0,-.115,0,.082,.181,.086)
  box(elbow,pants,0,-.24,0,.141,.052,.142)
  oval(elbow,skin,0,-.302,0,.07,.094,.073)
  oval(leg,pants,0,-.188,0,.116,.27,.13)
  let knee=group(leg,0,-.399,0,'Knee'+s)
  oval(knee,pants,0,-.183,0,.092,.253,.102)
  box(knee,dark,0,-.382,.045,.182,.107,.28,'Trainer')
  box(knee,sole,0,-.44,.05,.187,.049,.288)
  limbs.push([s,arm,leg,knee])
 }
 oval(head,skin,0,-.044,.176,.025,.029,.03)
 box(head,'#9a5546',0,-.102,.158,.063,.01,.01)
 if([0,2,7,11].includes(id)){oval(head,coat,0,.155,0,.224,.155,.218);oval(head,pants,0,.102,.165,.201,.024,.153)}
 if([3,5,11,15].includes(id))oval(head,hair,0,-.143,-.006,.155,.104,.141)
 if([3,8,14].includes(id))for(let s of [-1,1])shape(head,new T.TorusGeometry(.048,.006,5,12),dark,s*.07,0,.183,1,1,1)
 root.scale.setScalar((age<12?.70:age<15?.79:age<18?.89:.965)*(1+(id%3-1)*.024))
 root.pose=(t,m)=>{let f=Math.sin(t);body.position.y=.86+.026*Math.abs(f)*m;chest.rotation.y=f*.085*m;head.rotation.y=Math.sin(t*.27)*.085*(1-m);for(let [s,a,l,k] of limbs){l.rotation.x=s*f*.58*m;a.rotation.x=-s*f*.51*m;k.rotation.x=Math.max(0,-s*Math.cos(t))*.72*m}}
 return root
}
