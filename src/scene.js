// Scenes. In act 1 a chapter is a few beats, one after another, out in the yard: who's there, what you have to do, and what gets said.
// The chapters themselves are in actone.js. A beat is an async function, and everything it waits for is dropped if you wander off into
// free roam, so coming back starts that beat again. Places are measured from the arch, like in rope.js.
const SCENES={} // chapter number, counting from 1: [beat, beat, …]
const stage={on:false,n:-1,run:0,inn:null,say:'',board:null,beat:0,fresh:false,who:{},later:[],goals:[],cars:[],trail:[],tick:null,rope:null,line:null,clock:null,g:null,props:null}
function acting(){return questing()||profile==='story'&&state.chapter>0&&!!SCENES[state.chapter+1]&&!state.roam&&state.active<0&&!delivery}
const sceneKey=()=>questing()?'q'+state.quest:state.chapter
// Every scene that starts or stops is a new run. Anything that was being waited for in an old one never turns up
const inScene=run=>{let at=stage.run;return new Promise(done=>run(v=>{if(stage.run===at)done(v)}))},soon=(f,ms)=>{let at=stage.run;return setTimeout(()=>{if(stage.run===at)f()},ms)}
// The same goes for the keys a puzzle was listening for
let ears=[]
const listening=(...a)=>{addEventListener(...a);ears.push(a)}
function newRun(){for(let a of ears)removeEventListener(...a);ears=[];return ++stage.run}
const until=test=>new Promise(done=>stage.later.push({test,done})),after=s=>{let t=clock+s;return until(()=>clock>=t||film?.skip)}
function stageClear(){
 if(stageRoom)leaveRoom();endGame();endSneak();endHunt();wearing='';sweeping_=queue_=null;$('#eleven')?.remove();$('#butin')?.remove();$('#skim')?.remove();biting=skimming=pressing=null;if(stage.train){stage.train=null;movers.length=0;rollAt=null}if(actor){actor.arms=actor.squat=actor.look=actor.gaze=actor.base=actor.seat=null;actor.lift=0;actor.rotation.z=0}$('#finder')?.remove();racing=waltzing=witness=moving_=biting_=scraping=shooting=finder=hearing=phoning=fronts_=screwing=tasting=torchy_=null;if(shoes)inShoes(null)
 for(let p of Object.values(stage.who))dismiss(p);for(let g of stage.cars)fleet.remove(g);for(let g of [stage.g,stage.props])if(g){letGoOf(g);g.parent.remove(g)}
 Object.assign(stage,{who:{},later:[],goals:[],cars:[],trail:[],tick:null,rope:null,clock:null,board:null,say:'',far:0,g:group(city),props:group(city,yard.position.x,yard.position.y,yard.position.z)});pointer.visible=trail.visible=false;rope.gear.visible=false;rope.ball.visible=state.chapter<11;rope.balcony.userData.cup=null
 rope.cast.anya.visible=rope.cast.gran.visible=opening();if(practice?.story)endPractice();document.body.classList.remove('dark','timed','serving','then','torch');stage.night=stage.wet=false;raining(false);$('#serve')?.replaceChildren();marketMood();sayChapter()
}
function stageStart(){
 let run=newRun();if(film)filmCancel();stageClear();stage.on=true;stage.n=sceneKey();let quest=questing(),beats=quest?QUESTS[state.quest].beats:SCENES[state.chapter+1],first=quest?0:Math.min(state.beat||0,beats.length-1);ready(quest?'q_'+QUESTS[state.quest].key+'_':'c'+(state.chapter+1)+'_')
 ;(async()=>{for(let i=first;i<beats.length;i++){stage.fresh=!quest&&i===first;stage.beat=i;if(!quest)state.beat=i;stage.goals=[];stage.tick=null;save();hud();if(!i){dressAhead();tidyPictures();tidyRooms()}if(stage.fresh&&!i)sayChapter(state.chapter+1);await beats[i]()}})().catch(e=>{ // start the part again, once
  report(e);if(stage.run!==run)return;let part=stage.n+'/'+stage.beat;if(stage.fell===part)sorry();else{stage.fell=part;stageStart()}
 })
}
// Fetch the voices and the clothes before they're wanted
function ready(line){for(let k in voiceClips)if(!k.startsWith(line))delete voiceClips[k];for(let k in LINES)if(k.startsWith(line))voice(k)} // a whole story's worth of voices is more than a phone can hold
async function dressAhead(){let n=state.chapter;for(let who of n<10?['sasha_boss','linegirl','misha_kid','boy','girl2','mytnik','nina','zoya','ilya','oleg']:n<20?['misha_kid','boy','girl2','rival','rival2','grandma','mytnik','nina','zoya','ilya','oleg','rita','heavy2+yard','sasha_kid+yard','misha_kid+yard','anya_kid+yard']:n<30?['sasha_kid+older','anya_kid+older','misha_kid+olderb','lera_kid','grandma','mytnik','zoya','oleg','nina','yana','rita']:n<40?['sasha_teen+work','kirill_work','kirill_burnt','foreman','welder','welder2','welder3','nightshift','anya','misha','lera','mytnik','grandma','sasha_kid+older','heavy','heavy2','viktor','mum']:n<50?['sasha_teen+late','sasha_teen+ice','misha+ice','misha+late','anya+late','lera','kirill_burnt','coach','dasha_teen','boy','mytnik_suit','photographer','viktor','mum','ice_mate','ice_tolik','ice_red','ice_red2','ice_red3','newboy+ice','scout','nightshift']:n<60?['sasha','anya','misha_grown','lera_grown','kirill_burnt','mum','dad_coat','welder','busker','lady','gent','klava','heavy2','heavy','nightshift','zoya','ilya','mytnik_suit','banker']:n<70?['sasha_office','anya','misha_grown','lera_grown','kirill_burnt','mum','banker','mytnik_suit','klava','zoya','oleg','nina','yana','andrei','ilya','gent','lady','nightshift','heavy','rival2','accountant','boy','anya_grown']:n<80?['sasha_suit','anya_grown','misha_suit','lera_suit','kirill_grown','accountant','official','mytnik_suit','boy','lady','gent','heavy','heavy2','nightshift','zoya','oleg','rival2','lawyer']:n<90?['sasha_boss','anya_grown','misha_suit','lera_suit','kirill_grown','lawyer','accountant','gran','nina','viktor_old','pasha_shop','dad_rich','official','lady','gent','heavy','heavy2','nightshift','oleg','scout','foto','banker']:['sasha_boss','dad_rich','mum_old','gleb_care','anya_grown','misha_suit','lera_suit','kirill_grown','pasha_shop','lawyer','accountant','official','linegirl','gran','heavy2','lady','scout','banker','nina','zoya'])await outfitOf(who).catch(()=>{})}
function stageStop(){newRun();stage.on=false;stage.n=-1;if(film)filmCancel();stageClear();if(actor)dress();setGate();hud()}
// ---- Putting people and things in the yard
function bring(key,id,age,x,z,a=0,o={}){
 let p=stage.who[key],there=!!p
 if(p&&o.kit!==undefined&&(p.who.split('+')[1]||'')!==o.kit){sendOff(key);p=null;there=false}
 if(!p){p=stage.who[key]=character(id,age,o.kit||'');Object.assign(p,{open:0,tread:0,key,easy:true});p.blob=shadow(stage.g,0,0);stage.g.add(p)}
 Object.assign(p,{path:null,follow:null,arms:null,stare:'me',speed:1.5,squat:null,visible:true},o);p.blob.visible=true;if(!there||stage.fresh||o.move)place(p,x,z,a);return p
}
function sendOff(key){let p=stage.who[key];if(p){p.blob.parent.remove(p.blob);dismiss(p);delete stage.who[key]}}
const towards=(x,z,u,v)=>Math.atan2(u-x,v-z)
function stand(x,z,a){[px,pz]=spot(x,z);velocityX=velocityZ=0;if(film)film.face=a;yaw=PI-a;pitch=stage.far?.31:.17;actor.rotation.y=a}
// Where you are when a beat starts from cold. If you've just come from the beat before, you stay where you are
function startAt(x,z,a,night=false){state.evening=night;if(stage.fresh){outside(...spot(x,z),PI-a);pitch=.17}}
function bringCar(kind,colour,x,z,a){
 let X=archX+x,Z=archZ+z;for(let g of [...fleet.children])if(!g.keep&&dist(g.position.x-X,g.position.z-Z)<5.2)fleet.remove(g)
 let g=makeAuto(kind,colour,7);g.keep=true;g.position.set(X,surfaceHeight(X,Z),Z);g.rotation.y=a;g.updateMatrixWorld(true);stage.cars.push(g);return g
}
const WHITE=['devyatka','#E4E2DA']
// ---- People walking, following you, or standing about
function walk(p,pts,speed=1.5){p.follow=null;p.arms=null;p.speed=speed;p.path=pts.map(q=>[...q]);return until(()=>!p.path)}
function movePerson(p,dt){
 let [a,b]=local(p)
 if(p.played);else if(p.path){
  if(film?.skip){let q=p.path.at(-1);place(p,...q,towards(a,b,...q));p.path=null}
  else if(step(p,...p.path[0],p.speed,dt)){p.path.shift();if(!p.path.length){p.path=null;p.moving=p.gone=0}}
 }else if(p.follow){ // along the way you came, so that nobody cuts through a wall
  let [back,side]=p.follow,T=stage.trail,i=Math.min(T.length-1,Math.round(back/.5)),q=T[i]||[px-archX,pz-archZ],r=T[Math.max(0,i-2)]||q,dx=r[0]-q[0],dz=r[1]-q[1],l=dist(dx,dz)||1,x=q[0]-dz/l*side,z=q[1]+dx/l*side,d=dist(x-a,z-b)
  if(d>.55)step(p,x,z,Math.min(3.5,1.1+d*.9),dt);else{p.moving=p.gone=0;if(!playerMoving())faceTo(p,px-archX,pz-archZ,dt,4)}
 }else{p.moving=p.gone=0;let s=p.stare;if(s==='me')faceTo(p,px-archX,pz-archZ,dt,5);else if(Array.isArray(s))faceTo(p,...s,dt,5);else if(typeof s==='number')turnTo(p,s,dt,5);else if(s?.position)turnTo(p,Math.atan2(s.position.x-p.position.x,s.position.z-p.position.z),dt,5)}
 if(typeof p.act==='function')p.act(dt)
 groundPerson(p,p.position.x,p.position.z,p.blob);p.blob.visible=p.visible;if(!p.moving&&!p.path){let [go,w]=shuffle(p,dt);p.tread+=go;p.pose(p.tread,w,false,footGround(p),0,clock)}else{p.faced=p.rotation.y;p.pose(p.tread,p.moving||0,!!p.gone,footGround(p),p.gone||0,clock)}
}
const playerMoving=()=>dist(velocityX,velocityZ)>.15
// Hands. [right, left], and for each which way the top half and the bottom half point: across, up, forwards
const GIVE=[[-.15,-.6,.78,.06,.16,1,1.35],null],FOLDED=[[-.25,-.93,.25,.86,.05,.5],[.25,-.93,.25,-.86,-.05,.5]],POCKETS=[[-.28,-.95,-.12,.12,-.9,.42],[.28,-.95,-.12,-.12,-.9,.42]],KNEES=[[-.15,-.7,.7,.15,-.35,.9],[.15,-.7,.7,-.15,-.35,.9]]
const wave=()=>[null,[.35,.7,.3,.2*Math.sin(clock*9),.98,.1]]
// ---- What you have to do: somewhere to walk to, and perhaps something to press when you're there
const pointer=group(scene);{let r=new T.Mesh(new T.RingGeometry(.50,.62,40),new T.MeshBasicMaterial({color:0xffb53a,transparent:true,opacity:.85,side:T.DoubleSide,depthWrite:false}));r.rotation.x=-PI/2;pointer.add(r);pointer.ring=r;let c=new T.Mesh(new T.OctahedronGeometry(.15),new T.MeshBasicMaterial({color:0xffb53a}));c.scale.y=1.5;pointer.add(c);pointer.gem=c;pointer.visible=false}
function errand(x,z,text,{use,r=use?2.3:2.6,on,mark=true,hide}={}){
 return inScene(done=>{stage.goals.push({x,z,text,use,r,on,mark,hide,done});stage.way=null;hud()})
}
function goalDone(g){if(g.use)reachFor(g.use);stage.goals=stage.goals.filter(q=>q!==g);stage.way=null;hud();g.done()}
function nearGoal(){let x=px-archX,z=pz-archZ;return stage.goals.filter(g=>!g.hide).sort((a,b)=>dist(a.x-x,a.z-z)-dist(b.x-x,b.z-z))[0]}
// Finding a way across the yard, round hedges, trees and parked cars. The ground's cut into squares, and it remembers which are clear.
const PACE_=.7,squares=new Map()
function clearAt(x,z){
 let i=Math.round(x/PACE_),k=Math.round(z/PACE_),id=i*8192+k,v=squares.get(id),X=archX+i*PACE_,Z=archZ+k*PACE_;if(stageRoom)return !roomSolid(X,Z,.3)
 if(v===undefined){v=!(townSolid(X,Z,.55)||yardSolid(X,Z)||gateShut(X,Z)||blocked(X,Z)||blocked(X+.28,Z)||blocked(X-.28,Z)||blocked(X,Z+.28)||blocked(X,Z-.28));squares.set(id,v)}
 return v&&!carAt(X,Z,.3)
}
function clearLine(a,b,u,v){let d=dist(u-a,v-b),n=Math.ceil(d/.35)||1;for(let i=1;i<n;i++)if(!clearAt(a+(u-a)*i/n,b+(v-b)*i/n))return false;return true}
function routeTo(a,b,u,v){ // the corners to turn at, from one place to the other
 if(clearLine(a,b,u,v))return [[a,b],[u,v]]
 let R=q=>Math.round(q/PACE_),s=[R(a),R(b)],e=[R(u),R(v)],id=(i,k)=>i*8192+k,end=id(...e),g=new Map([[id(...s),0]]),from=new Map(),heap=[[0,...s]],done=new Set(),far=(i,k)=>{let x=Math.abs(i-e[0]),z=Math.abs(k-e[1]);return Math.max(x,z)+.414*Math.min(x,z)}
 let push=n=>{let i=heap.length;heap.push(n);while(i){let p=i-1>>1;if(heap[p][0]<=n[0])break;heap[i]=heap[p];i=p}heap[i]=n},pop=()=>{let t=heap[0],n=heap.pop();if(heap.length){let i=0;for(;;){let c=2*i+1;if(c>=heap.length)break;if(c+1<heap.length&&heap[c+1][0]<heap[c][0])c++;if(heap[c][0]>=n[0])break;heap[i]=heap[c];i=c}heap[i]=n}return t}
 for(let tries=0;heap.length&&tries<26000;tries++){
  let [,i,k]=pop(),at=id(i,k);if(done.has(at))continue;done.add(at);if(at===end)break
  for(let x=-1;x<2;x++)for(let z=-1;z<2;z++){if(!x&&!z)continue;let n=id(i+x,k+z);if(done.has(n)||n!==end&&!clearAt((i+x)*PACE_,(k+z)*PACE_)||x&&z&&!(clearAt((i+x)*PACE_,k*PACE_)&&clearAt(i*PACE_,(k+z)*PACE_)))continue;let d=g.get(at)+(x&&z?1.414:1);if(d<(g.get(n)??Infinity)){g.set(n,d);from.set(n,[i,k]);push([d+far(i+x,k+z),i+x,k+z])}}
 }
 if(!from.has(end))return [[a,b],[u,v]];let line=[[u,v]];for(let q=from.get(end);q;q=from.get(id(...q)))line.unshift([q[0]*PACE_,q[1]*PACE_]);line[0]=[a,b]
 let out=[line[0]];for(let i=0;i<line.length-1;){let j=line.length-1;while(j>i+1&&!clearLine(...line[i],...line[j]))j--;out.push(line[j]);i=j}return out
}
function wayTo(g){
 let N=routeTo(px-archX,pz-archZ,g.x,g.z),out=[];for(let i=1;i<N.length;i++){let [a,b]=N[i-1],[u,v]=N[i],d=dist(u-a,v-b),m=Math.ceil(d/1.5)||1;for(let j=i>1?1:0;j<=m;j++)out.push([a+(u-a)*j/m,b+(v-b)*j/m])}
 return {g,path:out,at:clock}
}
function stagePrompt(){
 action=null;guide.visible=trail.visible=false;let g=nearGoal(),x=px-archX,z=pz-archZ,msg='',pin='';$('#keys').hidden=true
 if(stage.clock){$('#clock').innerHTML='<b>'+stage.clock()+'</b> min<small>until Mum leaves</small>';$('#clock').classList.remove('late')}
 if(stage.board){$('#clock').innerHTML=stage.board();$('#clock').classList.remove('late')}
 if(game){let [m,a]=gamePrompt();action=a;showHint(m);$('#pin').hidden=true;pointer.visible=false;return}
 if(practice?.story){let [m,a]=practicePrompt();action=a;showHint(m);$('#pin').hidden=true;pointer.visible=false;return}
 pointer.visible=!!g&&!film&&g.mark
 if(g&&!film&&!bell){
  let d=dist(g.x-x,g.z-z),X=archX+g.x,Z=archZ+g.z;if(!stage.way||stage.way.g!==g)stage.way=wayTo(g)
  let W=stage.way.path,near=Infinity,i=0;W.forEach(([a,b],k)=>{let e=dist(a-x,b-z);if(e<near+.5){near=Math.min(near,e);i=k}});if(near>5&&clock>stage.way.at+1.5)stage.way=null
  // The far end of a street gets its kiosks and benches as you come up to it, and then there's one where the trail was going
  else if(!stageRoom&&clock>stage.way.at+3&&clock>(stage.way.look||0)){stage.way.look=clock+.5;for(let k=i+1;k<Math.min(W.length-1,i+7);k++)if(townSolid(archX+W[k][0],archZ+W[k][1],.3)){squares.clear();stage.way=null;break}}
  let left=near;for(let k=i+1;k<W.length;k++)left+=dist(W[k][0]-W[k-1][0],W[k][1]-W[k-1][1])
  pin=arrow(Math.atan2(g.x-x,z-g.z)-yaw)+' '+metres(d<3?d:left)+' · '+g.text
  if(g.mark){let y=floorAt(X,Z);pointer.position.set(X,y,Z);pointer.ring.position.y=.05;pointer.gem.position.y=2.15+.08*Math.sin(clock*3);pointer.gem.rotation.y=clock*1.5
   trail.visible=true;beads.forEach((b,k)=>{let q=W[i+k+1];b.visible=!!q&&i+k+1<W.length-1;if(b.visible)b.position.set(archX+q[0],baseAt(archX+q[0],archZ+q[1])+.14,archZ+q[1])})}
  for(let q of stage.goals)if(q.use&&dist(q.x-x,q.z-z)<q.r){msg='E · '+(typeof q.use==='function'?q.use():q.use);action=()=>q.on?q.on(q):goalDone(q);break}
 }
 if(stage.say&&!msg&&!film)msg=stage.say
 showHint(msg);$('#pin').textContent=pin;$('#pin').hidden=!pin
}
// F takes you most of the way there, if there's somewhere to go
function stageTravel(){
 let g=nearGoal();if(film||practice||game||stageRoom||!g||!g.mark)return toast('You’ll have to walk this one')
 let W=(stage.way?.g===g?stage.way:wayTo(g)).path,q=W.filter(([a,b])=>dist(a-g.x,b-g.z)>=3).at(-1)||W[0];stand(...q,towards(...q,g.x,g.z));stage.trail=[]
}
// ---- Every frame
function stageFrame(dt){
 filmActor(dt);let x=px-archX,z=pz-archZ,t=stage.trail;if(!t.length||dist(t[0][0]-x,t[0][1]-z)>.5){t.unshift([x,z]);if(t.length>60)t.pop()}
 setGate();let r=stage.rope
 if(r){let K=stage.who.kirill,P=stage.who.pasha;r.down+=((r.up?0:1)-r.down)*(1-Math.exp(-(r.up?4:7)*dt));if(r.up)for(let p of [K,P])if(!p.path)p.holding=true}
 stageLife(dt,x,z)
 rope.gear.visible=!!(r||stage.line);if(stage.line)stage.line();if(r){let K=stage.who.kirill,P=stage.who.pasha,a=handOf(K,1),b=handOf(P,0),k=Math.min(1,r.down);lineOfRope(r.dropped?a.lerp(high(-1.9,.08,-1.1),k):a,r.dropped?b.lerp(high(-1.6,.08,1.25),k):b,.1+.5*k)}
 for(let p of [rope.cast.anya,rope.cast.gran,rope.twin])if(p?.visible&&p.parent===rope.balcony){let s=p.stare??[-1.7,0];if(typeof s!=='number'){let [u,v]=s==='me'?[x,z]:s;s=Math.max(-1.2,Math.min(1.2,Math.atan2(u-BALCONY[0],v-BALCONY[1])-rope.balcony.rotation.y))}turnTo(p,s,dt,6);p.pose(0,0,false,null,0,clock)}
 // With a crowd behind you, whoever's right in front of the camera gets out of the way
 for(let p of Object.values(stage.who))p.children[0].visible=!!film||!stage.far||camera.position.distanceTo(p.position)>2.4
 if(!film)for(let g of [...stage.goals])if(!g.use&&dist(g.x-x,g.z-z)<g.r)goalDone(g)
}
function stageLife(dt,x,z){
 let r=stage.rope;for(let p of Object.values(stage.who)){if(p.holding){if(r?.up&&!p.path){p.stare=null;hold(p,dt)}else{p.holding=false;p.arms=null}}movePerson(p,dt)}
 if(stageRoom?.g.hung)for(let q of stageRoom.g.hung){let [nx,nz,a,b]=q.userData.faces;q.visible=(camera.position.x-archX-INN[0]-a)*nx+(camera.position.z-archZ-INN[1]-b)*nz>-.02}
 if(stage.tick)stage.tick(dt,x,z);if(game)gameFrame(dt);for(let w of stage.later.filter(w=>w.test())){stage.later.splice(stage.later.indexOf(w),1);w.done()}
}
function setGate(){let shut=opening()||acting()&&!questing();gate.forEach((g,i)=>g.rotation.y=(i?-1:1)*(shut?0:1)*1.62);gate.lock.visible=shut}
// What only stops you in act 1: the gate, and the rope while both ends are held
function stageSolid(x,z){return !stageRoom&&acting()&&(!questing()&&gateShut(x,z)||!!stage.rope&&stage.rope.down<.5&&x-archX>-2.35&&x-archX<-1.1&&Math.abs(z-archZ)<1.75)}
// ---- Filming two people talking
function squareUp(p,d=1.55){
 let [a,b]=local(p),x=px-archX,z=pz-archZ,n=dist(x-a,z-b);if(n<.05){x=a+Math.sin(p.rotation.y);z=b+Math.cos(p.rotation.y);n=1}let u=a+(x-a)/n*d,v=b+(z-b)/n*d;stand(u,v,towards(u,v,a,b));p.rotation.y=towards(a,b,u,v)
}
// From one side of whoever's talking, wherever there's room for a camera
function bothOf(p,q=actor,{back=2.7,up=1.45,secs=8,look=1.15}={}){
 let a=p.position,b=q===actor?{x:px,z:pz}:q.position,mx=(a.x+b.x)/2,mz=(a.z+b.z)/2,dx=b.x-a.x,dz=b.z-a.z,l=dist(dx,dz)||1,best=null
 for(let s of [1,-1]){let far=back;for(let n=.5;n<=back+.3;n+=.2){let x=mx-dz/l*n*s,z=mz+dx/l*n*s;if(!stageRoom&&(yardSolid(x,z)||blocked(x,z)||townSolid(x,z)||carAt(x,z))){far=n-.4;break}}if(!best||far>best[1]+.2)best=[s,far]}
 let [s,far]=best,at=(n,k)=>{let x=mx-dz/l*n*s+dx/l*k,z=mz+dx/l*n*s+dz/l*k;return new T.Vector3(x,baseAt(x,z)+up,z)},y=baseAt(mx,mz);return shotFrom(at(far,.45),at(far*.93,.1),new T.Vector3(mx,y+look,mz),secs)
}
const shotOn=(p,side=.42,back=1.45)=>shotOf(p,{side,back})
function lens(f=59){lensNow=camera.fov=f;camera.updateProjectionMatrix()}
// ---- Black, with words on it or not
const blackBox=$('#black')
function dark(on=true,big='',small=''){document.body.classList.toggle('dark',on);if(on)blackBox.innerHTML=(small?'<small>'+small+'</small>':'')+(big?'<h1>'+big+'</h1>':'')}
async function caption(big,small='',secs=2.6){dark(true,big,small);if(!film?.skip)await inScene(done=>waits.push({at:clock+secs,done,tap:true}));blackBox.innerHTML=''}
function sayChapter(n){let t=$('#chapter');t.className='';t.innerHTML=n?'<small>Chapter '+n+'</small><h1>'+chap[n-1].title+'</h1>':'';if(n){void t.offsetWidth;t.className='on';t.onanimationend=()=>t.className=''}}
// Somebody speaking while you're still walking about. It doesn't hold anything up.
function shout(p,id,far=0){if(!film)say(p,id,{far:far||(p?.position?dist(px-p.position.x,pz-p.position.z)*.6:0)})}
// ---- Sitting somebody down for a word, and the answers
async function reply(options){return pick(options)}
// What was on page thirty-one: what you say you crossed out, and what comes of it if you didn't
const TERM_=[['the one about the books','They’ve been through our books twice.'],['the one about selling shares','Nobody can sell their share without asking the fund.'],['the speeches','I’ve given four speeches since the spring.'],['the badges','Everybody has to wear a badge. I keep mine in a drawer.'],['the new name','It says Dvor Holdings on everything now.'],['the one about parties','There wasn’t a party at New Year.'],['the Sundays','We have our meetings on Sundays.']]
const struck=()=>(state.struck||[2,3,6]).filter(i=>TERM_[i]),listed=l=>l.length<2?l.join(''):l.slice(0,-1).join(', ')+' and '+l.at(-1)
// ---- The notebook: names, what they did and what was promised. Never numbers.
function pages(d=state.decisions,n=state.chapter){
 let way={paid:'I paid them one ruble.',gran:'I got them in trouble with Anya’s gran.',ball:'I got past by kicking Pasha a ball.',hole:'I got past through the hole in the fence.',long:'I went the long way round.',dash:'I ran straight past them.',late:'I was late, and Mum missed her bus.'}[state.arch]||'',paid=state.arch==='paid',L=[]
 let add=(c,who,a,b=a)=>{if(n>=c)L.push([c,who,d[c-1]?b:a])}
 add(1,'Kirill and Pasha','They’ve put a rope across the arch. '+way);add(1,'Mytnik','The money’s for him. I don’t know who he is.')
 add(2,'Anya','She writes down everyone who pays. I promised I’d help her.','She writes down everyone who pays. I asked her to keep my name out of it.');add(2,'Mum','Her name’s underlined on the list. Nobody will tell me why.')
 add(3,'Misha','I told him everybody can play. He ran to tell the little ones.','I told him our block plays first. He said that’s what Pasha said.');add(3,'A man','He’s got a white car. He clapped when I scored.')
 add(4,'Kirill','He dropped a ruble and I left it where he’d find it. He came back for it.','He dropped a ruble and I kept it. He was one short because of me.');add(4,'The man in the garage','He asked Kirill what my name was. He knows it now.')
 add(5,'Misha','He told the man it was all my idea. I said it was all right. He’s promised never to do it again.','He told the man it was all my idea. I haven’t said it’s all right.')
 add(6,'The whole stairwell','Three knocks, and any of them will open the door.');if(n>=6&&d[5])L[L.length-1]=[6,'Anya and Misha','Three knocks. Only the three of us know.']
 add(7,'Viktor','He asked me to write down what I saw. I signed it.','He asked me to write down what I saw. I left my name off.');add(7,'The police','Somebody there gave it away.')
 add(8,'Kirill','He was two rubles short and I gave him what I could. He says he won’t forget it.','He was two rubles short. I said the yard had paid enough.');add(8,'Mytnik','There are nine arches. He only ever asks about mine.')
 add(9,'Misha','I picked him to go first. Nobody ever had.','I went first. He said of course, it was my idea.')
 add(10,'Gleb',...[0,1].map(no=>'He’s Mytnik. '+(paid?'He gave me my ruble back.':'He gave me a ruble, and he says I owe him one.')+(no?' I said I didn’t want it, and he left it in my hand.':'')));add(10,'Mum','She dropped her cup when I said his name.')
 add(11,'The bus','Somebody paid for it. The envelope came under a door, and nobody on our stairs knows whose it was.','Somebody paid for it. I didn’t ask who, and I got on.')
 add(12,'Grandma','She’s got a green tin with a lock on it. “Old paper,” she says.');add(12,'The shirts','Eleven shirts and one ruble. We sent them back, and sewed on buttons instead.','Eleven shirts and one ruble. We’re wearing them.')
 add(13,'Pasha','He’s our keeper now. I told him he was in the team, and he went red.','He’s our keeper now. Gleb doesn’t mind. That worries me.');add(13,'Gleb','He says one day I’ll be captain of everything.')
 add(14,'Tolik','He hadn’t eaten since yesterday. I gave him my half and said I wasn’t hungry. He knew.','He hadn’t eaten since yesterday. I told everybody to share, and he wished I hadn’t said it out loud.');add(14,'Tolik’s dad','He’s still paying Mytnik for a winter coat.')
 add(15,'Misha','He drew us a badge. It’s the arch, with everybody’s name inside.','He drew us a badge. It’s just the arch.');add(15,'Mum','My father used to draw the same thing. That’s all she’d say.')
 add(16,'Gleb','He bets on our matches. His money’s on us losing.');add(16,'Anya and Misha','I told them everything.','I said it was nothing. Anya didn’t believe me.')
 add(17,'Kirill','He plays on the left, and he’s good. It was Gleb’s idea for him to ask.','He looks after the coats. It was Gleb’s idea for him to ask.')
 add(18,'The net','Cut from top to bottom. Big trainers, blue thread, and a knife with a K on it.');add(18,'Kirill','He says he lost it months ago. I believe him. Nobody else does.','He says he lost it months ago. I told him to stay away from us.')
 add(19,'Pasha','He took the jar down because Gleb asked him to. Mum knows, and she’s let it go.','He took the jar down because Gleb asked him to. I didn’t tell Mum it was him.');add(19,'The jar','212 rubles, and he left one.')
 add(20,'The net','It was Gleb’s lookout, from the sports hall. His tracksuit’s blue and white, and he’s torn the sleeve.'+(d[17]?' It wasn’t Kirill.':''));add(20,'The final','We won, and Mum still owes him.','I let them score, and Mum doesn’t owe him anything now. Pasha saw.');add(20,'My father','Gleb offered him the same deal. I don’t know what he did.')
 add(21,'The sixth name','It just says G. I asked if it was Gleb, and she told me to eat something.','It just says G. She says some questions cost money.');add(21,'Grandma','She doesn’t give him anything. She says that’s why he’s on the list.')
 add(22,'The blue bags','Every stall’s got one except ours. I asked Nina whose they are, and she told me not to ask again.','Every stall’s got one except ours. I didn’t ask, and Nina thanked me for it.');add(22,'Grandma','She’s only got one nail, and her apron’s on it.')
 add(23,'Nina','Her bag ended up on my trolley. I gave it to Gleb, and he looked at me as if I’d won something.','Her bag ended up on my trolley. I told Gleb it was my fault and not hers.');add(23,'Gleb','He wants to know where Grandma’s bag is.')
 add(24,'Lera','She never forgets a number. She’s added up what he takes in a week, and it’s more than the factory pays in wages.','She never forgets a number. I didn’t want to know, and she told me anyway.')
 add(25,'The old man','He taught them all to weld. I’ve got the photograph. It’s Gleb at nineteen, with his best friend.','He taught them all to weld. There’s a photograph on his wall of Gleb at nineteen, with his best friend.');add(25,'Dad','He’s the best friend.')
 add(26,'Gleb','He cried because the soup was hot. I laughed as well, and he saw me.','He cried because the soup was hot. Everybody laughed but me, and he noticed that too.');add(26,'The soup','He left a ruble for it. He says he always pays.')
 add(27,'Nina','She was the only one who said yes. Her stall’s gone, and I’m going to find her.','She was the only one who said yes. Her stall’s gone, and nobody’s having her place.');add(27,'The market','They all say they’ve never heard of her.')
 add(28,'My wages','Twelve rubles. I had them for eleven minutes, and then it was pasties.','Twelve rubles. They’re for a bigger trolley. Misha says I’ll be boring.');add(28,'Grandma’s book','It’s in the green tin with the lock on. I can read it when I’m older than him. She won’t say who.')
 add(29,'The promise book','I told them all yes, and I went to every single one.','I promised three, and I went to three.');add(29,'Anya','She could smell it before I could.')
 add(30,'Kirill','He was running, and he had a can. I told the policeman.','He was running, and he had a can. I said I hadn’t seen anybody. Anya had.');add(30,'The green tin','It was still on the shelf.')
 add(31,'Kirill','He’s at the next bench. I asked about his hands, and he said he’d picked up something hot.','He’s at the next bench. I didn’t ask about his hands. He says everybody looks.');add(31,'The foreman','He used to know somebody who held a file the way I do.')
 add(32,'The van','One trip and not two. He wrote down two.');add(32,'The foreman','He’s got a blue bag in his office. I said the men ought to know, and they already do.','He’s got a blue bag in his office. I kept quiet, and he gave me a biscuit.')
 add(33,'Breakfast','Sixty-one rubles before six in the morning.');add(33,'The blue bag','It turned up on the third day. We’re using it for rubbish.','It turned up on the third day. I put something in it. Just this once.')
 add(34,'The place','I asked for it, and I got it. But it was never up to the foreman.','I said it should be Kirill’s. They gave it to me anyway.');add(34,'The phone call','Somebody told the foreman to write my name down. He didn’t say who he was.')
 add(35,'The slips','The light in the arch, mended on the first Friday of every month. It was never broken.');add(35,'Dad','He signed for it. I’ve got one of the slips.','He signed for it. The slips are in Viktor’s drawer.')
 add(36,'Kirill','He didn’t light it. He went back in for the tin, and that’s what happened to his hands. I told him I was sorry.','He didn’t light it. He went back in for the tin, and that’s what happened to his hands. I said thank you, and it wasn’t enough.');add(36,'The green tin','It’s on our kitchen table. Mum says to wait.')
 add(37,'The boiler','Nobody had lit it since the nineties. It works.');add(37,'Friday','I told them nobody pays.','I told them to pay him this once. I need a week.')
 add(38,'The parts','They went on the first number seven.');add(38,'Kirill','He said he’d be at the stop before me. I sent the bus off, and then I found his coat.','He said he’d be at the stop before me. We waited. There was only his coat.')
 add(39,'The stamp','Somebody’s copied ours. Lera’s got a key now.','Somebody’s copied ours. I’ve still got the only key.');add(39,'The phone call','Come on your own. You know the garage.')
 add(40,'Gleb','No more tolls. I gave him his ruble back.','No more tolls. I kept the ruble, so that I don’t forget.');add(40,'The yard','Anya went round all the doors. Three knocks, and everybody came.');add(40,'The arch','He could have charged people anywhere. He told me to ask Mum why it was ours.')
 add(41,'Dasha','She’s letting us have half the ice, every day. She’ll hit me with a skate if I hit her with a puck.','She’s letting us have the ice on Saturdays. She says it’s mostly falling over.');add(41,'The new sponsor','It says Gleb, in letters as tall as Vanya.')
 add(42,'Dad','He was the fastest boy in Orsha, and he never passed. I’ve got his skates.');add(42,'The Moscow number','I rang it. He moved out years ago, and he owes her for the telephone.','It’s inside the left boot. I haven’t rung it.')
 add(43,'The rivets','Every new pair was the same. I showed the coach, and he’d already seen.','Every new pair was the same. We mended them in eleven minutes, goalkeeper first.');add(43,'The box','They came from Gleb’s shop.')
 add(44,'The photograph','I smiled. It’s on the front page.','I looked away. They printed it anyway.');add(44,'Kirill','He says it was only a few boxes, when it was him.')
 add(45,'Vanya','I walked him as far as the arch, and he said he wasn’t little.','I told them to stay together. They didn’t.');add(45,'The arch','Three knocks. It was coming from inside.')
 add(46,'Vanya','He was in the meter cupboard. He’s all right. There’s a drawing on the inside of the door, and Dad did it.');add(46,'Mum','She’s got the key to the tin. After my exams, she says.');add(46,'Grandma','Dill goes in last.')
 add(47,'Misha','I picked him. He didn’t believe me.','I picked the new boy. Misha said he was being polite.');add(47,'Minsk','There’s a place for me. I’ve got until June.')
 add(48,'Gleb','Nine hundred dollars a month. He says nobody answers, the first time.','He wrote it on a napkin, and I didn’t turn it over. I didn’t stand up, either.');add(48,'The other plate','It’s for somebody who’s eleven years late.')
 add(49,'The five of us','Equal shares, whatever happens. My name’s at the top.','Equal shares, whatever happens. We’re in alphabetical order.');add(49,'Misha','He was the last one to sign. He was reading the top line.')
 add(50,'The tin','It’s the first toll book, from 1995. It’s everybody in the yard, and it’s in Dad’s writing.');add(50,'Mum','She doesn’t know where he is. She’s stopped looking at trains.','Everybody who paid knew. That’s everybody.');add(50,'The train','I missed it.')
 add(51,'The counter','Left luggage, platform one. They keep half a ticket, and the bag keeps the other half.');add(51,'The old suitcase','Number 41. It’s been here since 1996, and nobody’s got the other half. You can’t open it without a key.','Number 41. It’s been here since 1996, and nobody’s got the other half. I put it back. Somebody might come.')
 add(52,'The parcels','Three of them said books, and they weren’t. I wrapped it up again and sent it. Lera says she can’t forget things.','Three of them said books, and they weren’t. It’s on my shelf, and he’ll need his half of the ticket.');add(52,'Gleb','It’s his name on the money. He’s sending it through our counter.')
 add(53,'The queue','Seven minutes, and everybody got their bag.');add(53,'The man in the dark coat','He said he’d lost his ticket a long time ago. I asked his name, and he said I’d got people waiting.','He said he’d lost his ticket a long time ago. I said next, please.')
 add(54,'The lock','It’s my birthday.');add(54,'Three tickets','Orsha to Moscow, September 1996. One’s a child’s. I showed Mum. She folded the jumper up again and didn’t say anything.','Orsha to Moscow, September 1996. One’s a child’s. I haven’t told Mum.')
 add(55,'The musician','He knows a man who stands by the door the whole way and never gets off. He’s never asked his name.','He knows a man who stands by the door the whole way and never gets off. I said I thought he was my father.');add(55,'Thursdays','It stops for eleven minutes.')
 add(56,'The cake',(state.cake??0)<9?'Five pieces, all the same.':'Five pieces. Misha got the small one.');add(56,'The promise','I put my name on the line. In the morning somebody had torn the promise in half.','I left the line empty. In the morning somebody had torn the promise in half.')
 add(57,'Thursday','An hour and ten minutes late. I waited.','An hour and ten minutes late. I’d nearly gone home.')
 add(58,'Dad','He got off. Eleven minutes wasn’t enough, and it was more than I’d had.');add(58,'The envelope','“What’s it for?” I said. “Thirteen years,” he said. I took it.','“What’s it for?” I said. “Thirteen years,” he said. I gave it back, and he left it on the bench.')
 add(59,'The sign','It says “Dvor”. It’s where we all come from.','It says “Sasha’s”. People ought to know who to shout at.');add(59,'Mum',d[57]?'She asked where I’d got the money. We’d all put in eighty.':'She asked where I’d got the money. It was in an envelope, and I didn’t say so.')
 add(60,'Dad','He says Gleb ruined him.');add(60,'Mum','She says he ruined Gleb. I believe her, and she says I shouldn’t. I should look it up.','She says he ruined Gleb. I asked her why he’d lie to me, and she said eleven minutes is long enough to tell the truth in.')
 add(61,'The keys','Twelve branches and twelve keys. Everybody keeps their own.','Twelve branches and twelve keys. They’re all on my board, and people have to ask.');add(61,'The loan','Forty thousand dollars, over three years. He says the ruble’s fine.')
 add(62,'The missing parcels','Nineteen of them. Nobody broke in. The lock’s been opened three times with nobody’s name next to it.');add(62,'The thirteenth key','Kirill found it on the back step. I’m changing the locks, as many as we can pay for.','Kirill found it on the back step. I had him put it back, to see who’d pick it up.')
 add(63,'The ruble','Five thousand to the dollar at breakfast, and ten by four o’clock. '+(state.saved?'We bought five things in '+state.saved[0]+' seconds.':''));add(63,'The loan','It’s in dollars. I owed two hundred million at breakfast, and four hundred by tea. I paid our people, and not the bank.','It’s in dollars. I owed two hundred million at breakfast, and four hundred by tea. I paid the bank, and not our people.')
 add(64,'The wages',(d[62]?'I’d paid the bank, and they knew. ':'What I’d paid them wouldn’t buy a loaf. ')+'Sugar, a stove, a bicycle, two tyres and a television. Everybody went home with something.');add(64,'Gleb','He rang. He’ll give me one ruble for all of it, and let me keep the sign.','He rang. I said it isn’t for sale. He says it will be.')
 add(65,'Three people',(state.sacked||[0,1,2]).map(i=>STAFF[i][3]).join(', ')+'. I told them myself. One of them thanked me.');add(65,'Anya','She’s going to Minsk in September. I asked her to stay, and she said it was only because I’d had a bad week.','She’s going to Minsk in September. I said she should. She’d wanted me to argue.')
 add(66,'The night','All twelve, one after the other. They locked every door behind them.'+(state.late===0?' I got to number twelve before they’d finished, and there’s one shelf left.':''));add(66,'Who did it','Somebody with a key. I said I’d ring the police, and Kirill asked me what I’d tell them.','Somebody with a key. I said I want to look at them when I ask. Kirill said to start with him.')
 add(67,'Misha','He said he was in bed by eleven. He was on the train back from Minsk. He’d had an interview.');add(67,'Kirill','He said he was in the garage. He was asleep in the van, outside number nine.');add(67,'Lera','She said she’d gone home. She was copying the books.');add(67,'Who did it','Not one of them told me the truth. I said I’d trust them anyway.','Not one of them told me the truth. I took their keys back.')
 add(68,'The rain','Three parcels, on foot'+(state.dry!==undefined?', and they were '+state.dry+'% dry':'')+'.');add(68,'The flat','Mum signed it over to the bank, for my loan. It was on page four. I said she should’ve told me.','Mum signed it over to the bank, for my loan. It was on page four. I’ve promised I’ll get it back.')
 add(69,'One locker','Kirill’s built it himself. He says it’ll still be working in ten years.');add(69,'Dad','He rang. I said no to the money. I couldn’t stop thinking about the other thing he said.','He rang. The money was here by six.')
 add(70,'The market','Everybody there owes somebody. Now they all owe me. '+(d[68]?'I paid for it with his money. ':'I swapped our van for it. ')+((state.debts||[]).filter(c=>c).length?'I’ve given some of them a week.':'I took it there and then.'));add(70,'Nina','She’d come back because she heard nobody collects there any more. '+(d[26]?'She knew I’d kept her place for her.':'She knew I’d gone looking for her.'));add(70,'Number twelve','Grandma’s place. Klava looks after it. I tore the page out.','Grandma’s place. Klava looks after it. She paid, and she said I’ve got my father’s hands.')
 add(71,'Gleb’s shops','Eleven of them, and nobody in there except the staff. I counted three bags in ten minutes.');add(71,'The accountant','She does his books, and she’d rather do mine. She’d already brought her box.','She does his books, and she’d rather do mine. I said stay there, and ring me when it gets worse.')
 add(72,'The stickers','Somebody put new dates on all of it. Gleb signed for the stickers. I sent them to the inspectors, and I didn’t say who from. Half his shops have got a notice on the door.','Somebody put new dates on all of it. Gleb signed for the stickers. They’re in my safe. She says he’s got something of mine in his.')
 add(73,'Kirill','I made him head of workshops. He said no, and he was nice about it.','I made him head of workshops. He wants a bench, a good light, and nobody asking him for a report.')
 add(74,'Gleb','He was nineteen. Dad told him to sign, and said it would be a fine. It was four years. '+(state.rude?'I couldn’t let him finish.':'I let him finish.'));add(74,'Mum','She wrote to him in prison. Dad didn’t.')
 add(75,'The machines','Somebody cut the wires with the cutters from my own desk. We paid everybody by hand.','Somebody cut the wires with the cutters from my own desk. I sent everybody home till Monday.')
 add(76,'Anya','She’s been back since March. Her landlord doubled the rent, and her landlord’s me. I said she needn’t pay. She said there are forty of them.','She’s been back since March. Her landlord doubled the rent, and her landlord’s me. I’ve put it back down, for everybody.')
 add(77,'The south bank','Four pegs, and the whole river. He asked me for a blue bag, and I said I’d bring him one.','Four pegs, and the whole river. He asked me for a blue bag, and I said I don’t carry those. It’ll take a year.')
 add(78,'The sale','Fifty-one to forty-nine.');add(78,'The machines','Gleb told the baker they’d stopped, and that was the day before they did.');add(78,'The ruble','Gleb gave me eleven keys and one ruble. I’ve kept it.','Gleb gave me eleven keys and one ruble. I gave him the ruble back.')
 add(79,'The boy','He carried my supper up four flights. I offered him '+(!state.offer?2e6:state.offer<1e5?state.offer*1e4:state.offer).toLocaleString('en-GB')+' rubles a month. He asked me if I’d said yes.','He carried my supper up four flights. I told him to finish school. He asked me if I had.')
 add(80,NAMES_[state.traitor]||'The thirteenth key',(state.traitor==='lera'?'She':'He')+' opened the doors. All twelve. I said I wouldn’t tell anybody.',(state.traitor==='lera'?'She':'He')+' opened the doors. All twelve. '+(state.traitor==='lera'?'She':'He')+' gets wages, and no vote.');add(80,'The promise','Now I know who tore it.')
 add(81,'The fund','Three stones to two, and the third was mine. They’ll pay for everything.','Three stones to two, and the third was mine. I said no. Lera says they’ll ask again.');add(81,'Misha','He got seven off that beach when we were nine. He says my stone was flatter.')
 add(82,'The fund',(d[80]?'I said no, so they bought what I owe the bank. It’s what I did to the market. ':'')+'They’ve sent a lawyer, and it’s on page thirty-one that she can’t say who they are. '+((state.met??d[81])?'I asked to meet them, and she said I already had. ':'')+'I signed it.');add(82,'The contract','She let me cross out three things. I chose '+listed([...struck(),...state.gave<2?[state.gave]:[]].sort().map(i=>TERM_[i][0]))+'.'+(state.gave<2?' Then I gave one of them back.':''));add(82,'Mum’s flat',state.flat?'It’s in her own name. I asked for that. '+(state.gave<2?'It cost me '+TERM_[state.gave][0]+'.':'They said yes at once, because I’d left them everything they wanted.'):'It isn’t the bank’s any more. It’s the company’s.'+(state.gave===9?' They’d have put it in her name, but I didn’t like what they wanted for it.':''));add(82,'Lera',state.flat||state.gave===9?'She says the lawyer knew I’d ask about the flat.':(state.met??d[81])?'She wants to know who I’ve already met.':'She wants to know why the lawyer asked if there was anything else.')
 add(83,'The fridges','Seven shops in one night, and one chicken in our yard. She’d had an egg.');add(83,'The apology','The fund wrote it for me, and it was dated the day before the fridge broke. I signed it.','The fund wrote it for me, and it was dated the day before the fridge broke. I wrote my own.')
 add(84,'Nina','She wanted two shelves. Page nine says she can’t have them. I said no, and she said I used to be sorry with my whole face.','She wanted two shelves. Page nine says she can’t have them. I told her to come after ten, by the back door. She said that’s how it was with him, too.')
 add(85,'Lera','She mended the promise, and then she left her key on it. I asked what would make her stay. Being asked before she’d packed, she said.','She mended the promise, and then she left her key on it. She’s going to count to ten, and then she’s going to stop.');add(85,'The promise','Equal shares, whatever happens. She started with twenty per cent, and she’s got three.');add(85,'Her share',{mine:'I bought it from her, for twelve rubles.',hers:'I told her to keep it. She was there at the start.'}[state.share]||'She’d have sold it to me. She had to ask the fund first, and they wanted it themselves.')
 add(86,'Viktor','He carried the suitcase to the station, and he carried me. I read to him until he was asleep.','He carried the suitcase to the station, and he carried me. He said not to believe her if she says it was nothing.');add(86,'Mum','She stopped at the station door. Somebody had to cook for Gleb’s father. She did it for four years, and nobody asked her to.')
 add(87,'Page thirty-one',TERM_.filter((_,i)=>!struck().includes(i)).map(t=>t[1]).join(' '));add(87,'The contracts','A hundred and ten out of a hundred and eleven. They can only sell what we send them, for ten years. Pasha wrote “No, thank you”, very neatly.')
 add(88,'Pasha','I offered him '+(state.bid||9e6).toLocaleString('en-GB')+' rubles. He says it isn’t the shop I’m buying. It’s somebody who says no to me. He’s keeping it.','I offered him '+(state.bid||9e6).toLocaleString('en-GB')+' rubles. He says it isn’t the shop I’m buying. I told him whose building it is, and he’s been paying me since May.');add(88,'The ball','He asked me if I’ve still got it.')
 add(89,'The machines','Theirs break at ten thousand, exactly. Kirill’s doesn’t.');add(89,'Kirill','It was my vote. He stays.','It was my vote. He said it’ll still be there when I’ve gone.');if(n>=89&&d[83])add(89,'Nina',struck().includes(0)?'She still comes after ten, by the back door. It isn’t in any book they can see.':'It was in the books, so they saw it. '+(d[88]?'They’ll forget about her shelves, now that Kirill’s gone.':'There’s a new lock on the back door, and she hasn’t got a key.'))
 add(90,'The speech',['I told them what they wanted to hear, and they clapped every time.','I told them one true thing.','I told them two true things.','I told them about the trolley, and that’s all I told them.'][state.honest??3]);add(90,'Dad','He’s the fund. He’s been watching since I had one counter and a bell.','He’s the fund. I went home. He says he’ll see me on Monday, because it’s his table as well.')
 add(91,'The empty seat','Six people, seven chairs. Mum wouldn’t sit in the last one. She says she can see who’s in charge from there.','Six people, seven chairs. Gleb does the stairs in Mum’s building now, and he’s the one who told her.');add(91,'The other half','Mum’s had it since 1996. She didn’t lose it. She changed her mind.')
 add(92,'The model','It’s Orsha, in ten years’ time. The market’s gone, and the workshop, and the pitch, and Pasha’s shop, and the bench outside our door.');add(92,'The arch','It’s still on there. I said there won’t be a road.','It’s still on there. I asked how wide the road is. He knew I’d ask.')
 add(93,'The party',(state.came||[]).length?'The people I rang who came: '+(state.came||[]).map(k=>FIVE.find(q=>q[0]===k)?.[2]).join(', ')+'.':'Everybody came except the people I’d rung.');add(93,'Gleb','He’s had Dad’s notebook since 1995. That’s why it was always our arch. I asked him to stay, and he had the fourth floor in the morning.','He’s had Dad’s notebook since 1995. That’s why it was always our arch. I said thank you, and I used his name.')
 if(n>=93&&!d[39]&&d[77])add(93,'The ruble','It was in the back of the notebook. He didn’t want to start again. Not like that.');add(94,'Dad',({mine:'He’d bought everybody else out. That was forty-seven per cent for him, and fifty-three for me. ',hers:'He’d bought everybody out except Lera. That was forty-seven per cent for him, three for her and fifty for me. '}[state.share]||'He’d bought everybody else out, so it was half each. ')+'I did everything the notebook said, in order, and he sold me everything he had. He asked who’d given it to me. There’s nobody above me now.');add(94,'The notebook','I’ve kept it. He says I knew every page.','I tried to give it back. He says he knows how it ends.')
 add(95,'Dad','Eleven minutes. I called him Dad. He’d forgotten he was called that.','Eleven minutes. I told him to mind the step.');if(n>=95&&(state.lastly||[]).includes(0))add(95,'The light in the arch','It was a ruble twenty. He could have done it the first week.');add(95,'The door','“You did it better than me,” he said.')
 add(96,'Anya','Two hundred and six names, on the back of her first list. I said I’d think about it, and she knows what that means.','Two hundred and six names, on the back of her first list. I said it’s too late. She says I’ve got till Friday.');add(96,'Mum','Hers is the first one. It’s underlined.')
 add(97,'The model','I pushed it off with one finger. It’s on the floor.','I pushed it off with one finger. It’s in my pocket.');add(97,'An old lady','She won’t go. She said I’d know which one.'+(state.flat?' It’s her flat. I made sure of that, once.':''))
 add(98,'Mum','She isn’t angry. She asked me what we’d do if they’re there again tomorrow. '+(state.same?'I said what I said when I was ten.':'It isn’t what I said when I was ten.'));add(98,'The washing line','I got the knot out of it. She won’t say what it’s for.')
 add(99,'One last game',(state.last?state.last[0]+'–'+state.last[1]+'. ':'')+'I asked them to stay. “We live here,” Pasha said.',(state.last?state.last[0]+'–'+state.last[1]+'. ':'')+'I told them to go home. “This is home,” Pasha said.')
 add(100,'The arch',...Array(2).fill({a:'Nobody decides any more. Everybody does. It takes all evening.',b:'One ruble. I can go through, and the lorries can’t. She says it’s the same again tomorrow.',c:'I said yes. You can see right through to the road now.',d:'I’ve got one end of it, and there’s somebody next to me. I’m from here.'}[state.end||'a']))
 return L
}
const pageOf=([,who,text])=>'<p class=note><b>'+who+'</b> '+text+'</p>'
// ---- The end of a chapter: what you wrote down, and what's next
function chapterOver(j=0){
 let n=state.chapter+1;lens();filmEnd();stage.goals=[];document.body.classList.remove('dark')
 modal('<small>Chapter '+n+'</small><h1>'+chap[n-1].title+'</h1><div class=paper>'+pages([...state.decisions,j],n).filter(q=>q[0]===n).map(pageOf).join('')+'</div>');panel.classList.add('ending')
 btn(n%10===0&&SCENES[n]?'The end of act '+n/10:'Next: '+chap[n].title,()=>{if(state.chapter===n-1)finishChoice(j)},'hot');if(openQuests().length)btn(openQuests().some(i=>dist(...placeOf(QUESTS[i]))>90)?'Look round the market first':'Look round the yard first',()=>{if(state.chapter!==n-1)return;finishChoice(j);closePanel();state.roam=true;stageStop();hud();save();toast('Anybody with a mark over their head could do with a hand')});btn('Play it again',()=>{state.beat=0;closePanel();stageStart()})
 return new Promise(()=>{})
}
