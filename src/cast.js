const T=THREE,PI=Math.PI,TAU=PI*2
const palette=['#e05732','#14837e','#d99825','#445e90','#824660','#4c714a','#d65560','#437b9a','#594c78','#27715c','#b76a3a','#485567','#ae4148','#c69744','#505b87','#234338']
const cast=['Sasha','Anya','Misha','Viktor','Lera','Kirill','Dasha','Pasha','Nina','Ilya','Yana','Andrei','Zoya','Oleg','Rita','Sasha-adult','Mytnik','The girl','Grandma','Rival','Rival','Dad','An old man','A policeman','A customer','A customer','A customer','The foreman','A welder','A welder','A welder','A woman','A man','A man','The coach','The scout','The photographer','The new boy','A player','Tolik','A player','A player','A player','A musician','A man from the bank','The lawyer','The accountant','The official']
const cube=new T.BoxGeometry(),ball=new T.SphereGeometry(1,10,7),materials={}
function mat(c){return materials[c]??(materials[c]=new T.MeshStandardMaterial({color:new T.Color(c).convertSRGBToLinear(),roughness:.87,flatShading:true}))}
function group(parent,x=0,y=0,z=0,name=''){let g=new T.Group();g.name=name;g.position.set(x,y,z);if(parent)parent.add(g);return g}
function shape(g,geo,c,x,y,z,w,h,d,name=''){let a=new T.Mesh(geo,typeof c=='object'?c:mat(c));a.name=name;a.position.set(x,y,z);a.scale.set(w,h,d);g.add(a);return a}
function box(g,c,...args){return shape(g,cube,c,...args)}
function oval(g,c,...args){return shape(g,ball,c,...args)}
